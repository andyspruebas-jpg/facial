#!/usr/bin/env python3
# Ensure user site-packages are visible (needed when running under pm2/sudo)
import sys, os as _os
_user_site = _os.path.join(_os.path.expanduser('~'), '.local', 'lib', 'python3.10', 'site-packages')
if _user_site not in sys.path:
    sys.path.insert(0, _user_site)

"""
Face Aging Microservice
Uses MediaPipe Face Mesh (468 landmarks) + OpenCV for anatomically-accurate
aging simulation. No GPU required.

POST /age  →  { image_b64, age_delta, wrinkle_sev, pigment_sev, sensitivity_sev }
         ←  { result_b64, landmarks_found, width, height }
"""

import base64
import io
import json
import math
import sys
import traceback
from http.server import BaseHTTPRequestHandler, HTTPServer
from typing import Optional

import cv2
import numpy as np
from PIL import Image, ImageFilter

# ── MediaPipe setup (v0.10+ Tasks API) ────────────────────────────────────────
import pathlib as _pathlib

_MODEL_PATH = str(_pathlib.Path(__file__).parent / 'face_landmarker.task')

try:
    import mediapipe as _mp
    from mediapipe.tasks import python as _mp_python
    from mediapipe.tasks.python import vision as _mp_vision
    _base_opts = _mp_python.BaseOptions(model_asset_path=_MODEL_PATH)
    _lm_opts   = _mp_vision.FaceLandmarkerOptions(
        base_options=_base_opts,
        num_faces=1,
        running_mode=_mp_vision.RunningMode.IMAGE,
    )
    # Create a global detector (reused across requests for speed)
    _face_detector = _mp_vision.FaceLandmarker.create_from_options(_lm_opts)
    MEDIAPIPE_OK = True
    print("[face-aging] mediapipe FaceLandmarker ready")
except Exception as _e:
    MEDIAPIPE_OK = False
    _face_detector = None
    print(f"[WARNING] mediapipe not available ({_e}) – using fallback positioning")

# ── Key MediaPipe face mesh point indices ──────────────────────────────────────
LM = {
    'right_eye_outer':   33,
    'right_eye_inner':  133,
    'right_eye_top':    159,
    'right_eye_bottom': 145,
    'left_eye_outer':   263,
    'left_eye_inner':   362,
    'left_eye_top':     386,
    'left_eye_bottom':  374,
    'right_brow_inner':  55,
    'right_brow_outer':  46,
    'right_brow_top':    66,
    'left_brow_inner':  285,
    'left_brow_outer':  276,
    'left_brow_top':    296,
    'nose_tip':           4,
    'nose_bridge':        6,
    'right_nostril':    218,
    'left_nostril':     438,
    'right_mouth':       61,
    'left_mouth':       291,
    'upper_lip':          0,
    'lower_lip':         17,
    'chin':             152,
    'right_temple':     127,
    'left_temple':      356,
    'right_cheek':       93,
    'left_cheek':       323,
    'forehead_top':      10,
    'forehead_center':  151,
    'right_jaw':        172,
    'left_jaw':         397,
}


# ── Landmark detection ─────────────────────────────────────────────────────────

def detect_landmarks(img_rgb: np.ndarray) -> Optional[dict]:
    if not MEDIAPIPE_OK or _face_detector is None:
        return None
    H, W = img_rgb.shape[:2]
    try:
        mp_image = _mp.Image(image_format=_mp.ImageFormat.SRGB, data=img_rgb)
        result   = _face_detector.detect(mp_image)
    except Exception:
        return None

    if not result.face_landmarks:
        return None

    raw = result.face_landmarks[0]  # list of NormalizedLandmark
    pts = {}
    for name, idx in LM.items():
        if idx < len(raw):
            pts[name] = (raw[idx].x * W, raw[idx].y * H)
        else:
            pts[name] = (0.5 * W, 0.5 * H)
    pts['all'] = [(lmk.x * W, lmk.y * H) for lmk in raw]
    return pts


# ── Catmull-Rom smooth curve ───────────────────────────────────────────────────

def catmull_rom(control_pts, steps=18):
    """Return polyline points for a smooth Catmull-Rom spline."""
    if len(control_pts) < 2:
        return control_pts
    pts = [control_pts[0]] + list(control_pts) + [control_pts[-1]]
    curve = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = [np.array(pts[j], dtype=float) for j in (i-1, i, i+1, i+2)]
        for s in range(steps):
            t = s / steps
            t2, t3 = t*t, t*t*t
            point = 0.5 * (
                2*p1
                + (-p0 + p2) * t
                + (2*p0 - 5*p1 + 4*p2 - p3) * t2
                + (-p0 + 3*p1 - 3*p2 + p3) * t3
            )
            curve.append(tuple(point.astype(int).tolist()))
    curve.append(tuple(np.array(control_pts[-1], dtype=int).tolist()))
    return curve


# ── Alpha compositing ──────────────────────────────────────────────────────────

def alpha_over(dst: np.ndarray, src: np.ndarray):
    """In-place Porter-Duff src OVER dst. Both float32 BGRA (0-1)."""
    sa = src[:, :, 3:4]
    da = dst[:, :, 3:4]
    oa = sa + da * (1.0 - sa)
    oa_safe = np.where(oa > 1e-7, oa, 1.0)
    blend = (src[:, :, :3] * sa + dst[:, :, :3] * da * (1.0 - sa)) / oa_safe
    mask = oa[:, :, 0] > 1e-7
    dst[:, :, :3] = np.where(mask[:, :, np.newaxis], blend, dst[:, :, :3])
    dst[:, :, 3] = np.clip(oa[:, :, 0], 0, 1)


# ── Wrinkle groove drawing ─────────────────────────────────────────────────────

def _odd(v: int) -> int:
    v = max(1, int(v))
    return v if v % 2 == 1 else v + 1


def draw_wrinkle_groove(overlay: np.ndarray, control_pts: list,
                        opacity: float, thickness: float):
    """
    3-pass wrinkle groove: wide blurred shadow + crisp crease + ridge highlight.
    overlay: float32 BGRA (H,W,4), values 0-1.
    """
    if opacity < 0.01 or len(control_pts) < 2:
        return
    H, W = overlay.shape[:2]
    poly = np.array(catmull_rom(control_pts), dtype=np.int32)

    # ── Pass 1: blurred shadow ────────────────────────────────────────────────
    s1 = np.zeros((H, W, 4), np.float32)
    cv2.polylines(s1, [poly], False,
                  (0.020, 0.039, 0.086, opacity * 0.62),
                  thickness=max(1, int(thickness * 2.2)),
                  lineType=cv2.LINE_AA)
    kr = _odd(int(thickness * 2.2))
    s1[:, :, 3] = cv2.GaussianBlur(s1[:, :, 3], (kr, kr), kr / 3.0)

    # ── Pass 2: crisp thin crease ─────────────────────────────────────────────
    s2 = np.zeros((H, W, 4), np.float32)
    cv2.polylines(s2, [poly], False,
                  (0.016, 0.031, 0.071, opacity * 0.82),
                  thickness=max(1, int(thickness * 0.55)),
                  lineType=cv2.LINE_AA)
    if thickness > 3:
        kr2 = _odd(max(1, int(thickness * 0.3)))
        s2[:, :, 3] = cv2.GaussianBlur(s2[:, :, 3], (kr2, kr2), kr2 / 3.0)

    # ── Pass 3: ridge highlight above the crease ──────────────────────────────
    ridge = poly.copy().astype(float)
    ridge[:, 1] -= thickness * 0.75
    ridge = ridge.astype(np.int32)
    s3 = np.zeros((H, W, 4), np.float32)
    cv2.polylines(s3, [ridge], False,
                  (0.686, 0.824, 1.0, opacity * 0.13),
                  thickness=max(1, int(thickness * 0.38)),
                  lineType=cv2.LINE_AA)
    kr3 = _odd(max(1, int(thickness * 0.45)))
    s3[:, :, 3] = cv2.GaussianBlur(s3[:, :, 3], (kr3, kr3), kr3 / 3.0)

    for layer in (s1, s2, s3):
        alpha_over(overlay, layer)


# ── Soft spot (pigmentation blob) ─────────────────────────────────────────────

# Deterministic sub-spot offsets (avoids frame flicker on re-render)
_SPOT_OFFSETS = [
    (0.00,  0.00),
    (0.55,  0.35),
    (-0.45, 0.50),
    (0.30, -0.45),
    (-0.35, -0.25),
    (0.10,  0.65),
]


def draw_spot_cluster(overlay: np.ndarray,
                      cx: float, cy: float, spread: float,
                      count: int, size: float, opacity: float):
    H, W = overlay.shape[:2]
    for i in range(min(count, len(_SPOT_OFFSETS))):
        ox, oy = _SPOT_OFFSETS[i]
        sx = cx + ox * spread
        sy = cy + oy * spread
        rx = size * (0.65 + (i % 3) * 0.28)
        ry = rx * 0.62
        if sx < 0 or sy < 0 or sx >= W or sy >= H:
            continue
        br = int(98 + (i % 4) * 11)
        bg = int(br * 0.52)
        bb = int(br * 0.12)

        layer = np.zeros((H, W, 4), np.float32)
        for scale, alpha_mult in [(1.0, 1.0), (0.70, 0.65), (0.40, 0.35)]:
            cv2.ellipse(
                layer,
                (int(sx), int(sy)),
                (max(1, int(rx * scale)), max(1, int(ry * scale))),
                0, 0, 360,
                (bb / 255.0, bg / 255.0, br / 255.0, opacity * alpha_mult),
                -1, cv2.LINE_AA,
            )
        blur_r = _odd(max(1, int(min(rx, ry) * 0.48)))
        layer[:, :, 3] = cv2.GaussianBlur(layer[:, :, 3], (blur_r, blur_r), blur_r / 3.0)
        alpha_over(overlay, layer)


# ── Redness zone ──────────────────────────────────────────────────────────────

def draw_redness_zone(overlay: np.ndarray,
                      cx: float, cy: float, rx: float, ry: float, opacity: float):
    H, W = overlay.shape[:2]
    layer = np.zeros((H, W, 4), np.float32)
    cv2.ellipse(layer, (int(cx), int(cy)), (max(1, int(rx)), max(1, int(ry))),
                0, 0, 360, (0.255, 0.271, 0.843, opacity), -1, cv2.LINE_AA)
    # gradient fade: draw smaller ellipses with less opacity
    for scale, am in [(0.65, 0.35), (0.35, 0.15)]:
        cv2.ellipse(layer, (int(cx), int(cy)),
                    (max(1, int(rx * scale)), max(1, int(ry * scale))),
                    0, 0, 360, (0.255, 0.271, 0.843, opacity * am), -1, cv2.LINE_AA)
    blur_r = _odd(max(3, int(min(rx, ry) * 0.55)))
    layer[:, :, 3] = cv2.GaussianBlur(layer[:, :, 3], (blur_r, blur_r), blur_r / 3.0)
    alpha_over(overlay, layer)


# ── Under-eye dark circles ─────────────────────────────────────────────────────

def draw_undereye(overlay: np.ndarray,
                  cx: float, cy: float, rx: float, ry: float, opacity: float):
    H, W = overlay.shape[:2]
    layer = np.zeros((H, W, 4), np.float32)
    cv2.ellipse(layer, (int(cx), int(cy)), (max(1, int(rx)), max(1, int(ry))),
                0, 0, 360, (0.216, 0.110, 0.216, opacity), -1, cv2.LINE_AA)
    blur_r = _odd(max(3, int(min(rx, ry) * 0.65)))
    layer[:, :, 3] = cv2.GaussianBlur(layer[:, :, 3], (blur_r, blur_r), blur_r / 3.0)
    alpha_over(overlay, layer)


# ── Aging filter (sepia + contrast + brightness) ──────────────────────────────

def apply_aging_filter(img_bgr: np.ndarray, aging_years: float, treat_years: float) -> np.ndarray:
    out = img_bgr.astype(np.float32) / 255.0

    if aging_years > 0:
        # Sepia matrix (BGR order)
        sepia_str = min(0.22, aging_years * 0.011)
        sepia_mat = np.array([
            [0.272, 0.534, 0.131],
            [0.349, 0.686, 0.168],
            [0.393, 0.769, 0.189],
        ], dtype=np.float32)
        sepia = np.dot(out[..., ::-1], sepia_mat.T)[..., ::-1]  # RGB → sepia → BGR
        out = out * (1 - sepia_str) + sepia * sepia_str

        # Contrast + brightness
        contrast = 1 + aging_years * 0.012
        brightness = max(0.80, 1 - aging_years * 0.010)
        out = np.clip(out * contrast * brightness, 0, 1)

        # Slight saturation reduction
        sat_factor = max(0.70, 1 - aging_years * 0.013)
        gray = np.mean(out, axis=2, keepdims=True)
        out = out * sat_factor + gray * (1 - sat_factor)

    elif treat_years > 0:
        brightness = min(1.07, 1 + treat_years * 0.007)
        sat_boost = min(1.09, 1 + treat_years * 0.009)
        contrast = max(0.93, 1 - treat_years * 0.007)
        out = np.clip(out * brightness * contrast, 0, 1)
        gray = np.mean(out, axis=2, keepdims=True)
        out = out * sat_boost + gray * (1 - sat_boost)
        out = np.clip(out, 0, 1)

    return (out * 255).astype(np.uint8)


# ── Main aging pipeline ────────────────────────────────────────────────────────

def age_face(img_bgr: np.ndarray, age_delta: int,
             wrinkle_sev: float, pigment_sev: float, sensitivity_sev: float) -> tuple:
    H, W = img_bgr.shape[:2]
    aging_years = max(0.0, float(age_delta))
    treat_years = max(0.0, float(-age_delta))

    # Convert to RGB for mediapipe
    img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
    landmarks = detect_landmarks(img_rgb)
    lm_found = landmarks is not None

    # ── Compute effect intensities ─────────────────────────────────────────────
    wrinkle_opacity = max(0.0, min(0.88,
        (wrinkle_sev / 100) * 0.40 + aging_years * 0.030 - treat_years * 0.042))
    stroke_px = max(0.6,
        0.6 + aging_years * (W / 500) * 0.18 + (wrinkle_sev / 100) * (W / 500) * 0.60 - treat_years * 0.12)
    spot_opacity = max(0.0, min(0.80,
        (pigment_sev / 100) * 0.38 + aging_years * 0.024 - treat_years * 0.048))
    redness_opacity = max(0.0, min(0.28,
        (sensitivity_sev / 100) * 0.13 + aging_years * 0.008 - treat_years * 0.014))
    undereye_opacity = max(0.0, min(0.30,
        (sensitivity_sev / 100) * 0.10 + aging_years * 0.010 - treat_years * 0.012))

    # ── RGBA overlay (float32 0-1) ─────────────────────────────────────────────
    overlay = np.zeros((H, W, 4), dtype=np.float32)

    # ── Helper: get landmark pixel coords (with fallback percentages) ──────────
    def pt(name, fallback_x, fallback_y):
        if landmarks:
            return landmarks[name]
        return (fallback_x * W, fallback_y * H)

    # ─────────────────────────────────────────────────────────────────────────
    #  REDNESS ZONES (cheeks)
    # ─────────────────────────────────────────────────────────────────────────
    if redness_opacity > 0.01:
        rc = pt('right_cheek', 0.27, 0.56)
        lc = pt('left_cheek', 0.73, 0.56)
        rx_size = W * 0.15
        ry_size = H * 0.09
        draw_redness_zone(overlay, rc[0], rc[1], rx_size, ry_size, redness_opacity)
        draw_redness_zone(overlay, lc[0], lc[1], rx_size, ry_size, redness_opacity)

    # ─────────────────────────────────────────────────────────────────────────
    #  UNDER-EYE DARK CIRCLES
    # ─────────────────────────────────────────────────────────────────────────
    if undereye_opacity > 0.01:
        re_out = pt('right_eye_outer', 0.28, 0.40)
        re_in  = pt('right_eye_inner', 0.40, 0.40)
        re_bot = pt('right_eye_bottom', 0.34, 0.44)
        le_out = pt('left_eye_outer',  0.72, 0.40)
        le_in  = pt('left_eye_inner',  0.60, 0.40)
        le_bot = pt('left_eye_bottom', 0.66, 0.44)

        eye_cx_r = (re_out[0] + re_in[0]) / 2
        eye_cx_l = (le_out[0] + le_in[0]) / 2
        eye_span = abs(re_in[0] - re_out[0])

        draw_undereye(overlay, eye_cx_r, re_bot[1] + H*0.016, eye_span*0.5, H*0.020, undereye_opacity)
        draw_undereye(overlay, eye_cx_l, le_bot[1] + H*0.016, eye_span*0.5, H*0.020, undereye_opacity)

    # ─────────────────────────────────────────────────────────────────────────
    #  PIGMENTATION SPOTS
    # ─────────────────────────────────────────────────────────────────────────
    if spot_opacity > 0.01:
        rc  = pt('right_cheek', 0.28, 0.56)
        lc  = pt('left_cheek',  0.72, 0.56)
        rt  = pt('right_temple', 0.17, 0.32)
        lt  = pt('left_temple',  0.83, 0.32)
        fc  = pt('forehead_center', 0.50, 0.20)
        rml = pt('right_mouth', 0.34, 0.65)
        lml = pt('left_mouth',  0.66, 0.65)

        clusters = [
            # (cx, cy, spread, count, size_frac, start_year)
            (rc[0], rc[1], W*0.07, 5, W*0.022, 0),
            (lc[0], lc[1], W*0.07, 5, W*0.022, 0),
            (fc[0], fc[1], W*0.09, 4, W*0.028, 3),
            (rt[0], rt[1], W*0.06, 3, W*0.020, 4),
            (lt[0], lt[1], W*0.06, 3, W*0.020, 4),
            ((rml[0]+lml[0])/2, (rml[1]+lml[1])/2+H*0.01, W*0.08, 3, W*0.022, 6),
        ]
        for cx, cy, spread, count, size, start in clusters:
            if age_delta < start:
                continue
            fade = min(1.0, (age_delta - start) / 3.0 + 0.45)
            draw_spot_cluster(overlay, cx, cy, spread, count, size, spot_opacity * fade)

    # ─────────────────────────────────────────────────────────────────────────
    #  WRINKLE GROOVES
    # ─────────────────────────────────────────────────────────────────────────
    if wrinkle_opacity > 0.01:
        # Get landmark positions
        rb_in  = pt('right_brow_inner', 0.44, 0.34)
        rb_out = pt('right_brow_outer', 0.28, 0.34)
        rb_top = pt('right_brow_top',   0.37, 0.32)
        lb_in  = pt('left_brow_inner',  0.56, 0.34)
        lb_out = pt('left_brow_outer',  0.72, 0.34)
        lb_top = pt('left_brow_top',    0.63, 0.32)
        re_out = pt('right_eye_outer',  0.28, 0.40)
        le_out = pt('left_eye_outer',   0.72, 0.40)
        rt     = pt('right_temple',     0.15, 0.32)
        lt     = pt('left_temple',      0.85, 0.32)
        ft     = pt('forehead_top',     0.50, 0.12)
        fc     = pt('forehead_center',  0.50, 0.22)
        r_nos  = pt('right_nostril',    0.38, 0.58)
        l_nos  = pt('left_nostril',     0.62, 0.58)
        r_mth  = pt('right_mouth',      0.34, 0.66)
        l_mth  = pt('left_mouth',       0.66, 0.66)
        chin   = pt('chin',             0.50, 0.84)
        rb_y   = rb_top[1]
        lb_y   = lb_top[1]
        brow_y = (rb_y + lb_y) / 2  # average eyebrow height
        ft_y   = ft[1]
        forehead_h = brow_y - ft_y
        if forehead_h < H * 0.04:
            forehead_h = H * 0.12  # fallback

        brow_lx = rb_out[0]   # x-start (right side of face = smaller x)
        brow_rx = lb_out[0]   # x-end (left side of face = larger x)
        brow_w  = abs(brow_rx - brow_lx)

        # ── Forehead lines ───────────────────────────────────────────────────
        forehead_lines = [
            # (y_fraction_from_brow, weight, age_start)
            (0.18, 1.0, 0),
            (0.38, 0.8, 0),
            (0.58, 0.6, 2),
            (0.76, 0.45, 6),
        ]
        for y_frac, weight, age_start in forehead_lines:
            if age_delta < age_start:
                continue
            fade = min(1.0, (aging_years - max(0, age_start) + 2.5) / 4.5)
            line_y = brow_y - forehead_h * y_frac
            mid_x  = (brow_lx + brow_rx) / 2
            mid_y  = line_y - brow_w * 0.015  # slight bow upward in center
            ctrl = [
                (brow_lx - brow_w * 0.05, line_y),
                (brow_lx + brow_w * 0.25, line_y - brow_w * 0.010),
                (mid_x, mid_y),
                (brow_rx - brow_w * 0.25, line_y - brow_w * 0.010),
                (brow_rx + brow_w * 0.05, line_y),
            ]
            op = wrinkle_opacity * weight * fade
            draw_wrinkle_groove(overlay, ctrl, op, stroke_px * weight)

        # ── Glabellar frown lines (between brows) ────────────────────────────
        gb_x_r = rb_in[0]
        gb_x_l = lb_in[0]
        gb_y   = min(rb_in[1], lb_in[1])
        gb_spread = abs(gb_x_l - gb_x_r) * 0.35
        gb_base_offset = H * 0.010
        for x_off, weight in [(gb_x_r - gb_spread, 0.9), (gb_x_l + gb_spread, 0.9)]:
            fade = min(1.0, aging_years / 3.0 + 0.5)
            ctrl = [
                (x_off, gb_y + gb_base_offset),
                (x_off * 0.98 + brow_lx * 0.02, gb_y - forehead_h * 0.18),
                (x_off, gb_y - forehead_h * 0.30),
            ]
            draw_wrinkle_groove(overlay, ctrl, wrinkle_opacity * 0.88 * fade, stroke_px * 0.9)

        # ── Crow's feet – right eye ──────────────────────────────────────────
        crows_base = re_out
        crows_len = W * 0.07 * (1 + aging_years * 0.035)
        crows_right = [
            # (angle_deg, weight, age_start)
            (-10, 1.0, 0),
            (  2, 0.9, 0),
            ( 14, 0.8, 1),
            ( 26, 0.6, 3),
            ( 38, 0.42, 6),
        ]
        for angle_deg, weight, age_start in crows_right:
            if age_delta < age_start:
                continue
            fade = min(1.0, (aging_years - max(0, age_start) + 2.0) / 4.0)
            rad = math.radians(angle_deg)
            length = crows_len * weight
            ex = crows_base[0] - length * math.cos(rad)  # fan leftward (toward image edge)
            ey = crows_base[1] + length * math.sin(rad)
            # Mid-point adds slight curve
            mx = (crows_base[0] + ex) / 2 - W * 0.008 * math.cos(rad + math.pi/2)
            my = (crows_base[1] + ey) / 2 + H * 0.005 * math.sin(rad)
            ctrl = [tuple(map(int, crows_base)), (int(mx), int(my)), (int(ex), int(ey))]
            draw_wrinkle_groove(overlay, ctrl, wrinkle_opacity * weight * fade, stroke_px * weight)

        # ── Crow's feet – left eye ────────────────────────────────────────────
        crows_base_l = le_out
        for angle_deg, weight, age_start in crows_right:
            if age_delta < age_start:
                continue
            fade = min(1.0, (aging_years - max(0, age_start) + 2.0) / 4.0)
            rad = math.radians(angle_deg)
            length = crows_len * weight
            ex = crows_base_l[0] + length * math.cos(rad)  # fan rightward
            ey = crows_base_l[1] + length * math.sin(rad)
            mx = (crows_base_l[0] + ex) / 2 + W * 0.008 * math.cos(rad + math.pi/2)
            my = (crows_base_l[1] + ey) / 2 + H * 0.005 * math.sin(rad)
            ctrl = [tuple(map(int, crows_base_l)), (int(mx), int(my)), (int(ex), int(ey))]
            draw_wrinkle_groove(overlay, ctrl, wrinkle_opacity * weight * fade, stroke_px * weight)

        # ── Nasolabial folds (start at year 3) ───────────────────────────────
        if age_delta >= 3:
            nl_fade = min(1.0, (aging_years - 3.0 + 2.0) / 5.0)
            for nostril, mouth, side in [(r_nos, r_mth, -1), (l_nos, l_mth, 1)]:
                # Curve outward slightly
                mid_x = nostril[0] + side * W * 0.025
                mid_y = (nostril[1] + mouth[1]) / 2
                ctrl = [
                    (nostril[0], nostril[1]),
                    (int(mid_x), int(mid_y)),
                    (mouth[0], mouth[1]),
                ]
                draw_wrinkle_groove(overlay, ctrl, wrinkle_opacity * nl_fade, stroke_px)

        # ── Under-eye tear troughs ────────────────────────────────────────────
        if age_delta >= 2:
            ue_fade = min(1.0, (aging_years - 2.0 + 1.5) / 4.0)
            re_in = pt('right_eye_inner', 0.40, 0.40)
            le_in = pt('left_eye_inner',  0.60, 0.40)
            re_b  = pt('right_eye_bottom', 0.34, 0.44)
            le_b  = pt('left_eye_bottom',  0.66, 0.44)
            offset_y = H * 0.013
            ctrl_r = [(re_out[0], re_b[1]+offset_y), (re_b[0], re_b[1]+offset_y*1.2), (re_in[0], re_b[1]+offset_y)]
            ctrl_l = [(le_out[0], le_b[1]+offset_y), (le_b[0], le_b[1]+offset_y*1.2), (le_in[0], le_b[1]+offset_y)]
            draw_wrinkle_groove(overlay, ctrl_r, wrinkle_opacity * 0.65 * ue_fade, stroke_px * 0.65)
            draw_wrinkle_groove(overlay, ctrl_l, wrinkle_opacity * 0.65 * ue_fade, stroke_px * 0.65)

        # ── Marionette lines (start at year 10) ──────────────────────────────
        if age_delta >= 10:
            mar_fade = min(1.0, (aging_years - 10.0 + 2.0) / 5.0)
            rj = pt('right_jaw', 0.36, 0.80)
            lj = pt('left_jaw',  0.64, 0.80)
            ctrl_r = [(r_mth[0], r_mth[1]), (r_mth[0]-W*0.015, (r_mth[1]+rj[1])/2), (rj[0], rj[1])]
            ctrl_l = [(l_mth[0], l_mth[1]), (l_mth[0]+W*0.015, (l_mth[1]+lj[1])/2), (lj[0], lj[1])]
            draw_wrinkle_groove(overlay, ctrl_r, wrinkle_opacity * mar_fade, stroke_px)
            draw_wrinkle_groove(overlay, ctrl_l, wrinkle_opacity * mar_fade, stroke_px)

        # ── Perioral lip lines (start at year 8) ─────────────────────────────
        if age_delta >= 8:
            lp_fade = min(1.0, (aging_years - 8.0 + 1.0) / 4.0)
            ul = pt('upper_lip', 0.50, 0.63)
            for x_off, weight in [(-W*0.04, 0.5), (-W*0.025, 0.4), (W*0.025, 0.4), (W*0.04, 0.5)]:
                ctrl = [
                    (ul[0] + x_off, ul[1] - H*0.010),
                    (ul[0] + x_off*0.9, ul[1]),
                    (ul[0] + x_off*0.95, ul[1] + H*0.012),
                ]
                draw_wrinkle_groove(overlay, ctrl, wrinkle_opacity * weight * lp_fade, stroke_px * 0.45)

    # ── Composite overlay over original image ─────────────────────────────────
    base_float = img_bgr.astype(np.float32) / 255.0
    base_rgba = np.concatenate([base_float, np.ones((H, W, 1), np.float32)], axis=2)
    alpha_over(base_rgba, overlay)
    result_bgr = (base_rgba[:, :, :3] * 255).astype(np.uint8)

    # ── Global aging color filter ──────────────────────────────────────────────
    result_bgr = apply_aging_filter(result_bgr, aging_years, treat_years)

    return result_bgr, lm_found


# ── HTTP Handler ───────────────────────────────────────────────────────────────

class AgingHandler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        print(f"[face-aging] {fmt % args}", file=sys.stderr)

    def do_OPTIONS(self):
        self.send_response(200)
        self._cors()
        self.end_headers()

    def do_POST(self):
        if self.path != '/age':
            self.send_response(404)
            self.end_headers()
            return

        try:
            length = int(self.headers.get('Content-Length', 0))
            body = json.loads(self.rfile.read(length))

            img_b64      = body['image_b64']
            age_delta    = int(body.get('age_delta', 0))
            wrinkle_sev  = float(body.get('wrinkle_sev', 0))
            pigment_sev  = float(body.get('pigment_sev', 0))
            sensitivity_sev = float(body.get('sensitivity_sev', 0))

            # Decode image
            img_bytes = base64.b64decode(img_b64)
            img_pil   = Image.open(io.BytesIO(img_bytes)).convert('RGB')
            img_bgr   = cv2.cvtColor(np.array(img_pil), cv2.COLOR_RGB2BGR)

            # Resize if too large (speed)
            H, W = img_bgr.shape[:2]
            MAX_SIDE = 800
            if max(H, W) > MAX_SIDE:
                scale = MAX_SIDE / max(H, W)
                img_bgr = cv2.resize(img_bgr, (int(W * scale), int(H * scale)), interpolation=cv2.INTER_AREA)

            result_bgr, lm_found = age_face(img_bgr, age_delta, wrinkle_sev, pigment_sev, sensitivity_sev)

            # Encode result
            result_pil = Image.fromarray(cv2.cvtColor(result_bgr, cv2.COLOR_BGR2RGB))
            buf = io.BytesIO()
            result_pil.save(buf, format='JPEG', quality=88)
            result_b64 = base64.b64encode(buf.getvalue()).decode()

            H2, W2 = result_bgr.shape[:2]
            resp = json.dumps({
                'result_b64': result_b64,
                'landmarks_found': lm_found,
                'width': W2,
                'height': H2,
            }).encode()

            self.send_response(200)
            self._cors()
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(resp)))
            self.end_headers()
            self.wfile.write(resp)

        except Exception as exc:
            traceback.print_exc()
            err = json.dumps({'error': str(exc)}).encode()
            self.send_response(500)
            self._cors()
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(err)))
            self.end_headers()
            self.wfile.write(err)

    def _cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 9346
    print(f"[face-aging] starting on port {port}, mediapipe={'OK' if MEDIAPIPE_OK else 'FALLBACK'}")
    srv = HTTPServer(('0.0.0.0', port), AgingHandler)
    srv.serve_forever()
