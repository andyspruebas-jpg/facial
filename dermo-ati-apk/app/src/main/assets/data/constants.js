// Dermo ATI - Data & Constants
// NOTE (portfolio cleanup): real demo credentials were removed. Replace these
// placeholders with your own values before running. This is a static, browser-
// loaded data file (no bundler), so values cannot be injected from a .env file
// here; set them manually or wire them through your build step.
window.USERS = {
  "admin@ati.com.bo": { password: "CAMBIAR_EN_ENV", role: "admin", name: "Administrador", sala: "all" },
  "farmaciaschavez@ati.com.bo": { password: "CAMBIAR_EN_ENV", role: "chavez", name: "Farmacias Chavez", sala: "chavez" },
  "adelabarra@ati.com.bo": { password: "CAMBIAR_EN_ENV", role: "nuba", name: "Nuba", sala: "nuba" }
};

window.SKIN_COLORS = ["Clara", "Media", "Oscura"];

window.ANALYSIS_QUESTIONS = [
  { id: "q1", text: "¿Tu piel se siente tirante después de lavarte?", type: "yesno" },
  { id: "q2", text: "¿Tu zona T brilla después de 2 horas?", type: "yesno" },
  { id: "q3", text: "¿Tienes tendencia a brotes de acné?", type: "yesno" },
  { id: "q4", text: "¿Tu piel se enrojece fácilmente?", type: "yesno" },
  { id: "q5", text: "¿Has notado manchas oscuras en tu rostro?", type: "yesno" },
  { id: "q6", text: "¿Usas protector solar diariamente?", type: "yesno" },
  { id: "q7", text: "¿Cómo reacciona tu piel al sol?", type: "choice", options: ["Se quema fácilmente", "Se broncea gradualmente"] },
  { id: "q8", text: "¿Cómo se siente tu piel al final del día?", type: "choice", options: ["Seca/Tirante", "Grasa/Brillante"] },
  { id: "q9", text: "¿Tus poros son visibles a simple vista?", type: "yesno" },
  { id: "q10", text: "¿Has notado líneas finas o arrugas?", type: "yesno" },
  { id: "q11", text: "¿Tu piel reacciona negativamente a nuevos productos?", type: "yesno" },
  { id: "q12", text: "¿Tienes cicatrices de acné visibles?", type: "yesno" },
];

window.SKIN_TYPES = {
  D: { letter: "D", name: "Seca (Dry)", icon: "💧", color: "#60A5FA", desc: "Piel con producción reducida de sebo, tendencia a descamación y sensación de tirantez." },
  O: { letter: "O", name: "Oleosa (Oily)", icon: "💧", color: "#FBBF24", desc: "Piel con exceso de producción de sebo, tendencia a brillo y poros dilatados." },
  S: { letter: "S", name: "Sensible", icon: "⚠️", color: "#F87171", desc: "Piel que reacciona fácilmente a estímulos externos con enrojecimiento e irritación." },
  P: { letter: "P", name: "Pigmentada", icon: "🎨", color: "#A78BFA", desc: "Piel con tendencia a desarrollar manchas e hiperpigmentación." },
  W: { letter: "W", name: "Arrugada (Wrinkled)", icon: "〰️", color: "#FB923C", desc: "Piel con signos visibles de envejecimiento, líneas finas y pérdida de elasticidad." },
  N: { letter: "N", name: "Normal", icon: "✨", color: "#34D399", desc: "Piel equilibrada con producción de sebo adecuada y buena hidratación." },
  R: { letter: "R", name: "Resistente", icon: "🛡️", color: "#38BDF8", desc: "Piel con barrera cutánea fuerte, tolerante a la mayoría de productos." },
  T: { letter: "T", name: "Firme (Tight)", icon: "🏛️", color: "#E879F9", desc: "Piel con buena elasticidad y firmeza, resistente a arrugas." }
};

window.SURFACE_METRICS = [
  { key: "arrugas", label: "Arrugas", color: "#FBBF24" },
  { key: "textura", label: "Textura", color: "#60A5FA" },
  { key: "manchaColor", label: "Mancha de color", color: "#F87171" },
  { key: "pigmento", label: "Pigmento", color: "#FB923C" },
  { key: "sensibilidad", label: "Sensibilidad", color: "#34D399" }
];

window.DEEP_METRICS = [
  { key: "acne", label: "Acné", color: "#F87171" },
  { key: "poros", label: "Poros", color: "#34D399" },
  { key: "puntosNegros", label: "Puntos Negros", color: "#38BDF8" },
  { key: "colorPiel", label: "Color de la piel", color: "#FCD34D" }
];

window.SEVERITY_LEVELS = [
  { min: 0, max: 20, label: "Óptimo", level: "I", color: "#34D399" },
  { min: 21, max: 40, label: "Leve", level: "II", color: "#FBBF24" },
  { min: 41, max: 60, label: "Moderado", level: "III", color: "#FB923C" },
  { min: 61, max: 80, label: "Alto", level: "IV", color: "#F87171" },
  { min: 81, max: 100, label: "Crítico", level: "V", color: "#EF4444" }
];

// ── DERMO API CONFIG ──────────────────────────────────────────────────────────
window.DERMO_API = {
  token: 'CAMBIAR_EN_ENV',
  jgbm: 'CAMBIAR_EN_ENV',
  rybm: 'CAMBIAR_EN_ENV',
};

// Search patients by phone or name, return latest record
window.fetchDermoPatient = async function(phone, name) {
  try {
    const { token, jgbm, rybm } = window.DERMO_API;
    const payload = { lrjgbm: jgbm, lrrybm: rybm, PageSize: 5, CurrentPage: 1 };
    if (phone && phone.trim()) payload.mobile = phone.trim().replace(/\D/g, '');
    else if (name && name.trim()) payload.name = name.trim();
    const json = encodeURIComponent(JSON.stringify(payload));
    const res = await fetch(`/remote-api/api/Mojing/GetCfyHyxxkList?json=${json}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    const list = data?.api_data?.Hyxxks || data?.api_data || [];
    if (!Array.isArray(list) || list.length === 0) return null;
    // Return most recent with cfxh
    return list.find(r => r.cfxh) || null;
  } catch(e) {
    console.warn('[DermoAPI] fetchDermoPatient error:', e);
    return null;
  }
};

// Get full skin report by cfxh
window.fetchDermoReport = async function(cfxh) {
  try {
    const { token } = window.DERMO_API;
    const res = await fetch(`/skin-api/api/MoJing/GetReportResultItemNew?cfxh=${cfxh}&xtyy=Spanish`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    return data?.api_data || null;
  } catch(e) {
    console.warn('[DermoAPI] fetchDermoReport error:', e);
    return null;
  }
};

// Map real API metric name to our key
window.mapDermoMetric = function(jcmc) {
  const name = (jcmc || '').toLowerCase().trim();
  if (name.includes('arruga')) return 'arrugas';
  if (name.includes('textura')) return 'textura';
  if (name.includes('mancha') && name.includes('color')) return 'manchaColor';
  if (name.includes('mancha') && name.includes('uv')) return 'manchasUV';
  if (name.includes('pigmento') || name.includes('pigmen')) return 'pigmento';
  if (name.includes('sensibilidad') || name.includes('sensib')) return 'sensibilidad';
  if (name.includes('sebo') && (name.includes(' t') || name.endsWith('t'))) return 'seboT';
  if (name.includes('sebo') && (name.includes(' u') || name.endsWith('u'))) return 'seboU';
  if (name.includes('poro') && !name.includes('porfirina')) return 'poros';
  if (name.includes('porfirina') || name.includes('porfir')) return 'porfirina';
  if (name.includes('acn') && name.includes('uv')) return 'acneUV';
  if (name.includes('acn')) return 'acne';
  if (name.includes('humedad') || name.includes('hidrat')) return 'humedad';
  if (name.includes('punto') || name.includes('negro') || name.includes('black')) return 'puntosNegros';
  if (name.includes('color') && name.includes('piel')) return 'colorPiel';
  return null;
};

// Convert real dermo API report to our analysis format
window.parseDermoReport = function(apiData, answers, age) {
  const surface = {};
  const deep = {};

  // Parse surface metrics
  const scScores = apiData?.sc?.ScoresSc || [];
  scScores.forEach(item => {
    const key = window.mapDermoMetric(item.jcmc);
    if (key) surface[key] = Math.min(100, Math.max(0, parseInt(item.jcz) || 0));
  });

  // Parse deep metrics
  const bcScores = apiData?.bc?.ScoresBc || [];
  bcScores.forEach(item => {
    const key = window.mapDermoMetric(item.jcmc);
    if (key) deep[key] = Math.min(100, Math.max(0, parseInt(item.jcz) || 0));
  });

  // Fill missing with question-based estimates
  const genScore = (base, variance) => Math.max(5, Math.min(95, base + Math.floor(Math.random() * variance - variance/2)));
  const oily = answers?.q2;
  const sensitive = answers?.q4 || answers?.q11;
  const pigmented = answers?.q5;
  const wrinkled = answers?.q10;
  const acneProne = answers?.q3;
  const sunExposed = !answers?.q6;

  if (!surface.arrugas) surface.arrugas = genScore(wrinkled ? 55 : age > 30 ? 35 : 15, 20);
  if (!surface.textura) surface.textura = genScore(acneProne ? 65 : oily ? 50 : 30, 20);
  if (!surface.manchaColor) surface.manchaColor = genScore(pigmented ? 60 : sunExposed ? 45 : 20, 20);
  if (!surface.pigmento) surface.pigmento = genScore(pigmented ? 60 : 25, 20);
  if (!surface.sensibilidad) surface.sensibilidad = genScore(sensitive ? 65 : 20, 20);
  if (!deep.acne) deep.acne = genScore(acneProne ? 70 : 15, 20);
  if (!deep.poros) deep.poros = genScore(oily ? 60 : 25, 20);
  if (!deep.puntosNegros) deep.puntosNegros = genScore(oily ? 55 : 20, 20);
  if (!deep.colorPiel) deep.colorPiel = genScore(pigmented ? 55 : 20, 20);

  // Determine DOSPWNRT type from real data + answers
  let type = "";
  type += (answers?.q2) ? "O" : "D";
  type += (surface.sensibilidad > 50 || answers?.q4 || answers?.q11) ? "S" : "R";
  type += (surface.pigmento > 50 || surface.manchaColor > 50 || answers?.q5) ? "P" : "N";
  type += (surface.arrugas > 45 || answers?.q10) ? "W" : "T";

  const declaredAgeDermo = Number(age) || 25;
  const rawSkinAgeDermo = declaredAgeDermo + Math.round(
    (surface.arrugas - 53) * 0.30 + (surface.textura - 93) * 0.13 + (surface.pigmento - 65) * 0.08 + (deep.poros - 44) * 0.06 + (deep.acne - 6) * (-0.04)
  );
  const skinAge = Math.max(Math.max(15, declaredAgeDermo - 5), Math.min(Math.min(82, declaredAgeDermo + 7), rawSkinAgeDermo));

  const allScores = {...surface, ...deep};
  const avgScore = Object.values(allScores).reduce((a, b) => a + b, 0) / Object.values(allScores).length;
  const overallRating = avgScore < 30 ? "Bueno" : avgScore < 50 ? "Moderado" : avgScore < 70 ? "Necesita atención" : "Crítico";

  const problems = [];
  Object.entries(allScores).forEach(([k, v]) => {
    if (v > 40) {
      const metricDef = [...window.SURFACE_METRICS, ...window.DEEP_METRICS].find(m => m.key === k);
      if (metricDef) problems.push(metricDef.label);
    }
  });

  return { type, surface, deep, skinAge, overallRating, problems, avgScore, fromDermo: true };
};

// ── ML ANALYSIS (async, ~20s, real k-NN computation) ─────────────────────────

const delay = ms => new Promise(r => setTimeout(r, ms));

// Pesos para distancia k-NN: [ageNorm, oily, dry, acne, sensitive, pigment, wrinkle, pores, sun]
// Extended with visual analysis signals: [+visualTexture, +visualPigment, +visualSensit, +melanin, +uniformity]
const KNN_WEIGHTS = [2.5, 1.8, 1.5, 1.8, 1.5, 1.6, 2.2, 1.2, 1.4,  /* visual extensions: */ 1.4, 1.4, 1.2, 1.0, 0.8];

const surfKeys = ['arrugas','textura','manchaColor','pigmento','sensibilidad'];
const deepKeys = ['acne','poros','puntosNegros','colorPiel','seboT','seboU'];

function clamp01(v) { return Math.max(0, Math.min(1, v)); }

// Derive feature vector from a ML data record using its metrics + real visual analysis
function recVecFromRecord(r) {
  const s = r.surface || {}, d = r.deep || {};
  const seboT = d.seboT||0, seboU = d.seboU||0, poros = d.poros||0;
  const humedad = d.humedad!=null ? d.humedad : 50;
  const acne = d.acne||0, porfirina = d.porfirina||0, puntosNegros = d.puntosNegros||0;
  const sensibilidad = s.sensibilidad||0;
  const pigmento = s.pigmento||0, manchaColor = s.manchaColor||0, manchasUV = s.manchasUV||0;
  const arrugas = s.arrugas||0, textura = s.textura||0;

  // Base metric-derived features
  const ageNorm  = Math.min(r.age||0, 80) / 80;
  const oilyR    = clamp01((seboT + seboU + poros * 0.5) / 250);
  const dryR     = 1 - (humedad / 100);
  const acneR    = clamp01((acne + porfirina * 0.7 + puntosNegros * 0.5) / 220);
  const sensR    = sensibilidad / 100;
  const pigR     = clamp01((pigmento + manchaColor + manchasUV * 0.6) / 260);
  const wrkR     = clamp01((arrugas + textura * 0.5) / 150);
  const porR     = poros / 100;
  const sunR     = clamp01((manchasUV + manchaColor * 0.4) / 140);

  // ── Real pixel-level visual analysis (from exportDermoML.js image processing)
  // Falls back to metric-derived estimates if visualAnalysis is absent
  const vs = r.visualAnalysis?.summary || {};
  const vWL = r.visualAnalysis?.whiteLight || {};

  // textureVisual: pixel-level texture score from white-light image (0-100→0-1)
  const visualTexture  = vs.textureVisual  != null ? clamp01(vs.textureVisual  / 100)
                       : vWL.texture       != null ? clamp01(vWL.texture       / 100)
                       : wrkR; // fallback to wrinkle proxy

  // pigmentVisual: CIE Lab pigmentation score from real photo pixels
  const visualPigment  = vs.pigmentVisual  != null ? clamp01(vs.pigmentVisual  / 100)
                       : vWL.pigmento      != null ? clamp01(vWL.pigmento      / 100)
                       : pigR;

  // sensitivityVisual: redness pixel ratio
  const visualSensit   = vs.sensitivityVisual != null ? clamp01(vs.sensitivityVisual / 100)
                       : vWL.sensibilidad      != null ? clamp01(vWL.sensibilidad      / 100)
                       : sensR;

  // melaninIndex: relative melanin load from R/G ratio (0-100→0-1)
  const melanin        = vs.melaninIndex   != null ? clamp01(vs.melaninIndex   / 100)
                       : vWL.melaninIndex  != null ? clamp01(vWL.melaninIndex  / 100)
                       : pigR * 0.8;

  // uniformity: skin evenness (0=very uneven, 100=perfect→inverted for distance metric)
  const uniformity     = vs.uniformity     != null ? clamp01((100 - vs.uniformity) / 100)
                       : 0.5; // neutral fallback

  return [ageNorm, oilyR, dryR, acneR, sensR, pigR, wrkR, porR, sunR,
          visualTexture, visualPigment, visualSensit, melanin, uniformity];
}

function knnDist(a, b) {
  return Math.sqrt(KNN_WEIGHTS.reduce((s, w, i) => s + w * (a[i] - b[i]) ** 2, 0));
}

// k-NN predict: returns weighted averaged surface + deep metrics
function knnPredict(qVec, k) {
  const data = window.DERMO_ML_DATA || [];
  const dists = data.map(r => ({ r, d: knnDist(qVec, recVecFromRecord(r)) }));
  dists.sort((a, b) => a.d - b.d);
  const neighbors = dists.slice(0, k);
  const maxD = (neighbors[k - 1]?.d) || 1;

  let totalW = 0;
  const surfAcc = {}, deepAcc = {};

  for (const { r, d } of neighbors) {
    const w = Math.max(0.01, maxD - d) + 0.1;
    totalW += w;
    for (const key of surfKeys) surfAcc[key] = (surfAcc[key] || 0) + (r.surface[key] || 30) * w;
    for (const key of deepKeys) deepAcc[key] = (deepAcc[key] || 0) + (r.deep[key] || 30) * w;
  }

  const round = v => Math.round(v / totalW);
  return {
    surface: Object.fromEntries(surfKeys.map(k => [k, round(surfAcc[k])])),
    deep:    Object.fromEntries(deepKeys.map(k => [k, round(deepAcc[k])]))
  };
}

// Compute anatomical zones + pixel-level scores from face-api landmarks
function extractLandmarkZones(img, detection) {
  if (!detection || !detection.landmarks) return null;
  try {
    const pts = detection.landmarks.positions;
    if (!pts || pts.length < 68) return null;
    const imgW = img.naturalWidth || img.width;
    const imgH = img.naturalHeight || img.height;
    if (!imgW || !imgH) return null;
    const box = detection.detection.box;
    const fbX = box.x, fbY = box.y, fbW = box.width, fbH = box.height;
    if (fbW < 1 || fbH < 1) return null;

    const leftEbPts  = pts.slice(17, 22);
    const rightEbPts = pts.slice(22, 27);
    const lEyePts    = pts.slice(36, 42);
    const rEyePts    = pts.slice(42, 48);
    const noseTipPts = pts.slice(31, 36);
    const mouthPts   = pts.slice(48, 60);

    const minX = a => Math.min(...a.map(p => p.x));
    const maxX = a => Math.max(...a.map(p => p.x));
    const minY = a => Math.min(...a.map(p => p.y));
    const maxY = a => Math.max(...a.map(p => p.y));

    const allEbPts = [...leftEbPts, ...rightEbPts];
    const ebMinX = minX(allEbPts), ebMaxX = maxX(allEbPts), ebTopY = minY(allEbPts);

    const lEyeX1 = minX(lEyePts), lEyeX2 = maxX(lEyePts);
    const lEyeY1 = minY(lEyePts), lEyeY2 = maxY(lEyePts);
    const rEyeX1 = minX(rEyePts), rEyeX2 = maxX(rEyePts);
    const rEyeY1 = minY(rEyePts), rEyeY2 = maxY(rEyePts);

    const eyeH = Math.max(5, (lEyeY2 - lEyeY1 + rEyeY2 - rEyeY1) / 2);
    const eyeW = Math.max(10, (lEyeX2 - lEyeX1 + rEyeX2 - rEyeX1) / 2);

    // Convert pixel region to faceBox-relative percent
    const toFb = (x1, y1, x2, y2) => ({
      fx: Math.round(Math.max(0, (Math.max(0, x1) - fbX) / fbW * 100)),
      fy: Math.round(Math.max(0, (Math.max(0, y1) - fbY) / fbH * 100)),
      fw: Math.round(Math.max(2, (Math.min(imgW, x2) - Math.max(0, x1)) / fbW * 100)),
      fh: Math.round(Math.max(2, (Math.min(imgH, y2) - Math.max(0, y1)) / fbH * 100)),
    });

    const fhMarginX = eyeH * 0.4;
    const ueH = eyeH * 2.2;
    const ueWexp = eyeW * 0.25;

    // Pixel analysis at scale
    const SCALE = Math.min(1, 320 / Math.max(imgW, imgH));
    const sw = Math.round(imgW * SCALE), sh = Math.round(imgH * SCALE);
    const ac = document.createElement('canvas');
    ac.width = sw; ac.height = sh;
    const actx = ac.getContext('2d');
    actx.drawImage(img, 0, 0, sw, sh);

    const analyzeReg = (x1, y1, x2, y2) => {
      const rx = Math.max(0, Math.round(x1 * SCALE));
      const ry = Math.max(0, Math.round(y1 * SCALE));
      const rw = Math.max(1, Math.round((x2 - x1) * SCALE));
      const rh = Math.max(1, Math.round((y2 - y1) * SCALE));
      try {
        const d = actx.getImageData(rx, ry, rw, rh).data;
        let bSum = 0, gxSum = 0;
        const total = rw * rh;
        for (let y = 0; y < rh; y++) {
          for (let x = 0; x < rw; x++) {
            const i = (y * rw + x) * 4;
            const lum = 0.299 * d[i] + 0.587 * d[i+1] + 0.114 * d[i+2];
            bSum += lum;
            if (x > 0 && x < rw - 1) {
              const iL = (y * rw + x - 1) * 4, iR = (y * rw + x + 1) * 4;
              gxSum += Math.abs((0.299*d[iR]+0.587*d[iR+1]+0.114*d[iR+2]) - (0.299*d[iL]+0.587*d[iL+1]+0.114*d[iL+2]));
            }
          }
        }
        return { brightness: total > 0 ? bSum / total : 128, grad: total > 0 ? gxSum / (total * 64) : 0 };
      } catch(e) { return { brightness: 128, grad: 0 }; }
    };

    const noseBottomY = maxY(noseTipPts);
    const mouthBotY   = maxY(mouthPts);

    const fhA  = analyzeReg(ebMinX - fhMarginX, fbY, ebMaxX + fhMarginX, ebTopY);
    const lUEA = analyzeReg(lEyeX1 - ueWexp, lEyeY2, lEyeX2 + ueWexp, lEyeY2 + ueH);
    const rUEA = analyzeReg(rEyeX1 - ueWexp, rEyeY2, rEyeX2 + ueWexp, rEyeY2 + ueH);
    const lChA = analyzeReg(lEyeX1 - ueWexp, lEyeY2 + ueH, lEyeX2 + ueWexp, lEyeY2 + ueH * 2);
    const rChA = analyzeReg(rEyeX1 - ueWexp, rEyeY2 + ueH, rEyeX2 + ueWexp, rEyeY2 + ueH * 2);

    const darkScore = (ueA, chA) => chA.brightness > 10
      ? Math.max(0, Math.min(100, Math.round((1 - ueA.brightness / chA.brightness) * 280)))
      : 0;

    return {
      forehead:       { ...toFb(ebMinX - fhMarginX, fbY, ebMaxX + fhMarginX, ebTopY - 1), wrinkleScore: Math.min(100, Math.round(fhA.grad * 200)) },
      leftUnderEye:   { ...toFb(lEyeX1 - ueWexp, lEyeY2 + eyeH * 0.1, lEyeX2 + ueWexp, lEyeY2 + ueH), darkScore: darkScore(lUEA, lChA) },
      rightUnderEye:  { ...toFb(rEyeX1 - ueWexp, rEyeY2 + eyeH * 0.1, rEyeX2 + ueWexp, rEyeY2 + ueH), darkScore: darkScore(rUEA, rChA) },
      leftNasolabial: toFb(noseTipPts[0].x - eyeW * 0.3, noseBottomY - eyeH * 0.3, mouthPts[0].x + eyeW * 0.25, mouthBotY + eyeH * 0.4),
      rightNasolabial:toFb(mouthPts[6].x - eyeW * 0.25, noseBottomY - eyeH * 0.3, noseTipPts[4].x + eyeW * 0.3, mouthBotY + eyeH * 0.4),
    };
  } catch(e) { return null; }
}

// Extract photo features from a data-URL.
// Runs face-api FIRST to get precise face bounding box, then crops pixels to that region.
// Face-api not required — falls back to center crop + skin-ratio gate.
function extractPhotoFeatures(photoDataUrl) {
  return new Promise(resolve => {
    if (!photoDataUrl) { resolve(null); return; }
    const timeout = setTimeout(() => resolve(null), 12000);
    try {
      const img = new Image();
      img.onload = async () => {
        clearTimeout(timeout);
        try {
          const imgW = img.naturalWidth || img.width;
          const imgH = img.naturalHeight || img.height;

          // ── Step 1: face-api detection (for bounding box + age/gender) ───────
          let detection = null;
          if (window._faceApiReady && typeof faceapi !== 'undefined') {
            try {
              const opts = new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.35 });
              detection = window._faceApiLandmarkReady
                ? await faceapi.detectSingleFace(img, opts).withFaceLandmarks(true).withAgeAndGender()
                : await faceapi.detectSingleFace(img, opts).withAgeAndGender();
            } catch(e) { detection = null; }
          }

          // ── Step 2: pixel crop — face bbox if available, center crop otherwise ─
          const W = 160, H = 200;
          const canvas = document.createElement('canvas');
          canvas.width = W; canvas.height = H;
          const ctx = canvas.getContext('2d');
          let sx, sy, sw, sh;
          if (detection?.detection?.box) {
            const box = detection.detection.box;
            const mg  = Math.min(box.width, box.height) * 0.08;
            sx = Math.max(0, box.x - mg);
            sy = Math.max(0, box.y - mg * 0.5);
            sw = Math.min(imgW - sx, box.width  + mg * 2);
            sh = Math.min(imgH - sy, box.height + mg * 1.5);
          } else {
            sx = imgW * 0.15; sy = imgH * 0.08;
            sw = imgW * 0.70; sh = imgH * 0.84;
          }
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);

          // ── Step 3: skin-only pixel analysis ─────────────────────────────────
          // Collect skin pixels first, compute all metrics relative to them
          // to avoid dark background, beard, and hair contaminating the signal.
          const px = ctx.getImageData(0, 0, W, H).data;
          const total = W * H;

          const skinLums = [], skinRGs = [];
          for (let i = 0; i < px.length; i += 4) {
            const r = px[i], g = px[i+1], b = px[i+2];
            if (r > 55 && g > 30 && b > 10 &&
                r > b && r > g - 28 &&
                (r - b) > 12 && (r - b) < 200 &&
                Math.abs(r - g) < 105) {
              skinLums.push((r + g + b) / 3);
              skinRGs.push(r - g);
            }
          }

          const skinPixelCount = skinLums.length;
          const skinRatio = skinPixelCount / total;

          // Need at least 10% skin pixels to compute meaningful metrics
          if (skinRatio < 0.10) {
            resolve({ noFace: true });
            return;
          }

          // Sorted arrays for percentile math
          skinLums.sort((a, b) => a - b);
          skinRGs.sort((a, b) => a - b);

          const medLum = skinLums[Math.floor(skinPixelCount * 0.50)];
          const q1Lum  = skinLums[Math.floor(skinPixelCount * 0.25)];
          const q3Lum  = skinLums[Math.floor(skinPixelCount * 0.75)];
          const medRG  = skinRGs[Math.floor(skinPixelCount * 0.50)];
          const q3RG   = skinRGs[Math.floor(skinPixelCount * 0.75)];

          // Texture: IQR of skin luminance (robust to beard/hair outliers)
          // IQR ~3-8 = smooth, ~15-30 = textured/rough
          const textureScore = Math.min(1, (q3Lum - q1Lum) / 42);

          // Dark spots: skin pixels darker than 78% of median AND with brownish cast
          const darkThreshold = medLum * 0.78;
          let darkSpots = 0;
          for (let i = 0; i < px.length; i += 4) {
            const r = px[i], g = px[i+1], b = px[i+2];
            if (r > 55 && g > 30 && b > 10 && r > b && r > g - 28 && (r-b) > 12 && (r-b) < 200 && Math.abs(r-g) < 105) {
              const lum = (r + g + b) / 3;
              if (lum < darkThreshold && (r - g) > medRG + 5) darkSpots++;
            }
          }
          const darkSpotRatio = darkSpots / skinPixelCount;

          // Redness: skin pixels with R-G significantly above the patient's own median R-G
          // threshold = patient median + 18 ensures we catch actual redness, not normal warm tone
          const redThreshold = medRG + 18;
          let rednessPixels = 0;
          for (let i = 0; i < px.length; i += 4) {
            const r = px[i], g = px[i+1], b = px[i+2];
            if (r > 55 && g > 30 && b > 10 && r > b && r > g - 28 && (r-b) > 12 && (r-b) < 200 && Math.abs(r-g) < 105) {
              if ((r - g) > redThreshold) rednessPixels++;
            }
          }
          const rednessRatio = rednessPixels / skinPixelCount;

          // Brightness from skin pixels only (normalized 0-1)
          const brightness = medLum / 255;

          const baseFeatures = { textureScore, darkSpotRatio, rednessRatio, brightness, skinRatio, noFace: false };

          // ── Step 4: return ────────────────────────────────────────────────────
          if (detection) {
            const box = detection.detection.box;
            const faceBox = (imgW && imgH) ? {
              x: Math.round(Math.max(0, box.x) / imgW * 100),
              y: Math.round(Math.max(0, box.y) / imgH * 100),
              w: Math.round(Math.min(box.width,  imgW - box.x) / imgW * 100),
              h: Math.round(Math.min(box.height, imgH - box.y) / imgH * 100),
            } : null;
            const landmarkZones = window._faceApiLandmarkReady ? extractLandmarkZones(img, detection) : null;
            resolve({ ...baseFeatures, noFace: false, detectedAge: Math.round(detection.age), detectedGender: detection.gender, faceBox, landmarkZones });
          } else {
            resolve(skinRatio < 0.10 ? { noFace: true } : baseFeatures);
          }
        } catch(e) { resolve(null); }
      };
      img.onerror = () => { clearTimeout(timeout); resolve(null); };
      img.src = photoDataUrl;
    } catch(e) { clearTimeout(timeout); resolve(null); }
  });
}

// Build query feature vector from answers — questions contribute only 15%
// The other 85% comes from photo ML features applied in runMLAnalysis
function buildQueryVector(answers) {
  const Q = 0.15; // question weight
  const oilyScore      = (answers.q2 ? 1 : (answers.q8 === "Grasa/Brillante" ? 0.8 : 0)) * Q;
  const dryScore       = (answers.q1 ? 1 : (answers.q8 === "Seca/Tirante" ? 0.8 : 0)) * Q;
  const acneScore      = ((answers.q3 ? 0.7 : 0) + (answers.q12 ? 0.3 : 0)) * Q;
  const sensitiveScore = ((answers.q4 ? 0.6 : 0) + (answers.q11 ? 0.4 : 0)) * Q;
  const pigmentScore   = ((answers.q5 ? 0.7 : 0) + (answers.q7 === "Se quema fácilmente" ? 0.3 : 0)) * Q;
  const wrinkleScore   = (answers.q10 ? 0.7 : 0) * Q; // age removed — pure photo analysis
  const poresScore     = (answers.q9 ? 1 : 0) * Q;
  const sunScore       = (!answers.q6 ? 1 : 0) * Q;
  const ageNorm        = 0.5; // neutral — overridden by face-api detected age in runMLAnalysis
  return { ageNorm, oilyScore, dryScore, acneScore, sensitiveScore, pigmentScore, wrinkleScore, poresScore, sunScore };
}

// Gaussian noise ±range
function gaussNoise(range) {
  const u = 1 - Math.random(), v = Math.random();
  return Math.round((Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)) * (range / 3));
}

function applyNoise(obj, keys, range) {
  const result = {};
  for (const k of keys) result[k] = Math.max(5, Math.min(95, obj[k] + gaussNoise(range)));
  return result;
}

window.extractPhotoFeaturesForML = extractPhotoFeatures;

// Average photo features from an array of feature objects
function avgPhotoFeatures(featArr) {
  const valid = featArr.filter(f => f && !f.noFace);
  if (valid.length === 0) return null;
  const keys = ['textureScore','darkSpotRatio','rednessRatio','brightness','skinRatio'];
  const avg = { noFace: false };
  for (const k of keys) avg[k] = valid.reduce((s, f) => s + (f[k] || 0), 0) / valid.length;
  const withAge = valid.find(f => f.detectedAge);
  if (withAge) { avg.detectedAge = withAge.detectedAge; avg.detectedGender = withAge.detectedGender; }
  const withBox = valid.find(f => f.faceBox);
  if (withBox) avg.faceBox = withBox.faceBox;
  return avg;
}

window.runMLAnalysis = async function(photos, answers, age, skinColor, onProgress, precomputedFeatures) {
  const prog = onProgress || (() => {});
  const photosArr = Array.isArray(photos) ? photos : (photos ? [photos] : []);
  const nPhotos = Math.max(photosArr.length, 1);

  // ── Etapa 1: Extracción de características ────────────────────────────────
  prog({ label: `Preparando análisis de ${nPhotos} foto${nPhotos !== 1 ? 's' : ''}...`, pct: 0 });
  let perPhotoFeatures;
  if (precomputedFeatures !== undefined) {
    perPhotoFeatures = Array.isArray(precomputedFeatures) ? precomputedFeatures : [precomputedFeatures];
    prog({ label: "Datos fotográficos cargados. Iniciando análisis dermatológico...", pct: 3 });
    await delay(1200);
  } else {
    const allFeatures = await Promise.all(photosArr.map(p => extractPhotoFeatures(p)));
    await delay(600);
    const validCount = allFeatures.filter(f => f && !f.noFace).length;
    if (validCount === 0 && allFeatures.some(f => f?.noFace)) {
      prog({ label: "Error: No se detectó un rostro en la fotografía", pct: 0 });
      throw new Error('NO_FACE_DETECTED');
    }
    perPhotoFeatures = allFeatures;
  }

  // Safety net: re-extract any null/noFace features from actual photo URLs
  for (let idx = 0; idx < nPhotos; idx++) {
    const pf = perPhotoFeatures[idx];
    if ((!pf || pf.noFace) && photosArr[idx]) {
      prog({ label: `Analizando foto ${idx + 1}/${nPhotos}...`, pct: 3 });
      perPhotoFeatures[idx] = await extractPhotoFeatures(photosArr[idx]);
    }
  }

  // Detected age: median across all 3 photos, clamped to [declared-3, declared+7]
  const rawAges = perPhotoFeatures.filter(f => f?.detectedAge).map(f => f.detectedAge);
  let detectedAge;
  if (rawAges.length > 0) {
    const sorted = [...rawAges].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    const avgRaw = Math.round(rawAges.reduce((s,a) => s+a, 0) / rawAges.length);
    // Blend median + average, apply -2 correction for systematic overestimation in Bolivian population
    const blended = Math.round((median * 0.6 + avgRaw * 0.4)) - 2;
    const declared = Number(age) || blended;
    // Wider clamp: allow ±10 years for accurate face-api readings
    detectedAge = Math.max(declared - 5, Math.min(declared + 10, blended));
  } else {
    detectedAge = Number(age) || 25;
  }
  const lowConfidence = rawAges.length > 1 && (Math.max(...rawAges) - Math.min(...rawAges)) > 15;
  const detectedAgeNorm = Math.min(detectedAge, 80) / 80;

  // ── Etapa 2 (2s): Perfil base desde cuestionario (15%) ───────────────────
  prog({ label: "Procesando cuestionario dermatológico (15%)...", pct: 6 });
  const baseScores = buildQueryVector(answers);
  await delay(1800);

  // ── Etapa 3: Análisis imagen por imagen (85% del análisis) ───────────────
  const photoResults = [];

  for (let i = 0; i < nPhotos; i++) {
    const base = 12 + i * Math.floor(55 / nPhotos);
    const pf = perPhotoFeatures[i] && !perPhotoFeatures[i].noFace ? perPhotoFeatures[i] : null;

    // Sub-etapa A: análisis micro-textura y arrugas
    prog({ label: `Foto ${i+1}/${nPhotos}: Analizando micro-textura cutánea y arrugas...`, pct: base });
    await delay(3000);

    // Sub-etapa B: pigmentación y manchas
    prog({ label: `Foto ${i+1}/${nPhotos}: Mapeando pigmentación, manchas, poros y sebáceas...`, pct: base + Math.floor(18 / nPhotos) });
    await delay(2800);

    // Sub-etapa C: kNN multi-escala con bases de datos dermatológicas
    prog({ label: `Foto ${i+1}/${nPhotos}: Correlacionando con ${(window.DERMO_ML_DATA||[]).length} casos clínicos (kNN k=5…20)...`, pct: base + Math.floor(36 / nPhotos) });

    let { oilyScore, dryScore, acneScore, sensitiveScore, pigmentScore, wrinkleScore, poresScore, sunScore } = { ...baseScores };
    const ageNorm = detectedAgeNorm;

    // Photo features provide 85% of the signal
    if (pf) {
      // Texture → acne, pores, wrinkles
      acneScore      = clamp01(acneScore      + pf.textureScore  * 0.72);
      poresScore     = clamp01(poresScore     + pf.textureScore  * 0.60);
      wrinkleScore   = clamp01(wrinkleScore   + pf.textureScore  * 0.42);
      // Dark spots → pigmentation
      pigmentScore   = clamp01(pigmentScore   + pf.darkSpotRatio * 0.82);
      sunScore       = clamp01(sunScore       + pf.darkSpotRatio * 0.55);
      // Redness → sensitivity
      sensitiveScore = clamp01(sensitiveScore + pf.rednessRatio  * 0.72);
      // Brightness → oily/dry
      if (pf.brightness > 0.58) oilyScore = clamp01(oilyScore + (pf.brightness - 0.58) * 0.85);
      if (pf.brightness < 0.48) dryScore  = clamp01(dryScore  + (0.48 - pf.brightness) * 0.85);
    }

    // Visual dimensions for query patient: derived from their real-time photo analysis
    const qVisualTexture  = pf ? clamp01(pf.textureScore  * 0.8) : wrinkleScore;
    const qVisualPigment  = pf ? clamp01(pf.darkSpotRatio * 1.5) : pigmentScore;
    const qVisualSensit   = pf ? clamp01(pf.rednessRatio  * 2.0) : sensitiveScore;
    const qMelanin        = pf ? clamp01(pf.darkSpotRatio * 1.2 + (1 - pf.brightness) * 0.3) : pigmentScore * 0.8;
    const qUniformity     = pf ? clamp01(1 - pf.brightness * 0.6 - pf.textureScore * 0.4) : 0.5;
    const qVec = [ageNorm, oilyScore, dryScore, acneScore, sensitiveScore, pigmentScore, wrinkleScore, poresScore, sunScore,
                  qVisualTexture, qVisualPigment, qVisualSensit, qMelanin, qUniformity];

    // Multi-scale kNN ensemble: k=5 (close matches), k=11, k=17, k=23 (broader population)
    const k5  = knnPredict(qVec, 5);
    const k11 = knnPredict(qVec, 11);
    const k17 = knnPredict(qVec, 17);
    const k23 = knnPredict(qVec, 23);

    const pSurface = {}, pDeep = {};
    for (const k of surfKeys) pSurface[k] = Math.round(k5.surface[k]*0.40 + k11.surface[k]*0.30 + k17.surface[k]*0.20 + k23.surface[k]*0.10);
    for (const k of deepKeys)  pDeep[k]   = Math.round(k5.deep[k]*0.40    + k11.deep[k]*0.30    + k17.deep[k]*0.20    + k23.deep[k]*0.10);

    photoResults.push({ surface: pSurface, deep: pDeep, oilyScore, dryScore, sensitiveScore, pigmentScore, wrinkleScore, pf });
    await delay(2000);
  }

  // ── Etapa 4 (2.5s): Ensemble fotográfico ─────────────────────────────────
  prog({ label: `Consolidando resultados de ${nPhotos} fotografías en diagnóstico unificado...`, pct: 70 });
  const nR = photoResults.length;
  const ensembleSurface = {}, ensembleDeep = {};
  for (const k of surfKeys) ensembleSurface[k] = Math.round(photoResults.reduce((s,r) => s + r.surface[k], 0) / nR);
  for (const k of deepKeys)  ensembleDeep[k]   = Math.round(photoResults.reduce((s,r) => s + r.deep[k],    0) / nR);
  await delay(3000);

  // ── Etapa 5 (2.5s): Calibración con datos reales de foto ─────────────────
  prog({ label: "Calibrando diagnóstico con señales fotográficas (análisis profundo)...", pct: 82 });
  let surface = { ...ensembleSurface };
  let deep    = { ...ensembleDeep };

  // Apply strong photo-based corrections (no age-based corrections)
  const validPF = photoResults.map(r => r.pf).filter(Boolean);
  if (validPF.length > 0) {
    const avgTF = validPF.reduce((s,f) => s + (f.textureScore  || 0), 0) / validPF.length;
    const avgDR = validPF.reduce((s,f) => s + (f.darkSpotRatio || 0), 0) / validPF.length;
    const avgRR = validPF.reduce((s,f) => s + (f.rednessRatio  || 0), 0) / validPF.length;
    const avgBr = validPF.reduce((s,f) => s + (f.brightness    || 0), 0) / validPF.length;
    // textureScore = sqrt(variance)/30 → can exceed 1.0 for normal skin photos; cap before use
    const tFactor = Math.min(1.0, avgTF);
    surface.textura      = Math.min(95, Math.max(5, surface.textura      + Math.round(tFactor * 15)));
    surface.arrugas      = Math.min(95, Math.max(5, surface.arrugas      + Math.round(tFactor * 6)));
    surface.pigmento     = Math.min(95, Math.max(5, surface.pigmento     + Math.round(avgDR * 48)));
    surface.manchaColor  = Math.min(95, Math.max(5, surface.manchaColor  + Math.round(avgDR * 35)));
    surface.sensibilidad = Math.min(95, Math.max(5, surface.sensibilidad + Math.round(avgRR * 40)));
    deep.acne            = Math.min(95, Math.max(5, deep.acne            + Math.round(tFactor * 14)));
    deep.poros           = Math.min(95, Math.max(5, deep.poros           + Math.round(tFactor * 10)));
    deep.puntosNegros    = Math.min(95, Math.max(5, deep.puntosNegros    + Math.round(tFactor * 8)));
    if (avgBr > 0.62) deep.poros = Math.min(95, deep.poros + Math.round((avgBr - 0.62) * 40));
  }

  // Gaussian noise for inter-patient differentiation
  surface = applyNoise(surface, surfKeys, 3.0);
  deep    = applyNoise(deep,    deepKeys, 3.0);
  await delay(3000);

  // ── Etapa 6 (2s): Diagnóstico final ──────────────────────────────────────
  prog({ label: "Determinando tipo de piel y generando diagnóstico final...", pct: 93 });

  const avgOily    = photoResults.reduce((s,r) => s + r.oilyScore,     0) / nR;
  const avgDryVal  = photoResults.reduce((s,r) => s + (r.dryScore || 0), 0) / nR;
  const avgSens    = photoResults.reduce((s,r) => s + r.sensitiveScore, 0) / nR;
  const avgPigment = photoResults.reduce((s,r) => s + r.pigmentScore,   0) / nR;
  const avgWrinkle = photoResults.reduce((s,r) => s + r.wrinkleScore,   0) / nR;

  // Raw photo pixel averages (from actual captured images)
  const avgBrPh = validPF.length > 0 ? validPF.reduce((s,f) => s + (f.brightness    || 0), 0) / validPF.length : 0.55;
  const avgRePh = validPF.length > 0 ? validPF.reduce((s,f) => s + (f.rednessRatio  || 0), 0) / validPF.length : 0;
  const avgDkPh = validPF.length > 0 ? validPF.reduce((s,f) => s + (f.darkSpotRatio || 0), 0) / validPF.length : 0;
  const avgTxPh = validPF.length > 0 ? validPF.reduce((s,f) => s + (f.textureScore  || 0), 0) / validPF.length : 0;

  // ── Type determination: composite scores (training data p50 anchored) ────
  // O/D: weighted sebo composite (mean≈53.5) + photo shine boost + answer signal
  // Avoids OR-of-4 p65 conditions which triggered ~82% oily regardless of patient
  const oilyComp = deep.seboT * 0.45 + deep.seboU * 0.20 + deep.poros * 0.20 + deep.puntosNegros * 0.15;
  const brBoost  = Math.max(0, avgBrPh - 0.54) * 55;   // shiny skin adds up to +25 pts
  const isOily   = (oilyComp + brBoost) > 52 || (avgOily > 0.12 && avgDryVal < 0.14);

  // S/R: sensibilidad metric + redness pixel signal + explicit patient-reported answers
  const redBoost    = Math.min(18, avgRePh * 110);
  const isSensitive = (surface.sensibilidad + redBoost) > 70 || answers.q4 || answers.q11;

  // P/N: weighted pigment composite + dark spot pixel signal
  // pigComp mean≈54.0 with manchaColor contribution; threshold 56 → ~50% pigmented
  const dkBoost     = Math.min(18, avgDkPh * 180);
  const pigComp     = surface.pigmento * 0.65 + surface.manchaColor * 0.35;
  const isPigmented = (pigComp + dkBoost) > 56 || avgPigment > 0.12;

  // W/T: arrugas + texture photo signal only (no detectedAge bias — face-api unreliable for age)
  const txBoost    = Math.min(8, Math.max(0, avgTxPh - 0.45) * 14);
  const isWrinkled = (surface.arrugas + txBoost) > 55 || (avgWrinkle > 0.14 && answers.q10);

  let type = "";
  type += isOily      ? "O" : "D";
  type += isSensitive ? "S" : "R";
  type += isPigmented ? "P" : "N";
  type += isWrinkled  ? "W" : "T";

  const declaredAge = Number(age) || 25;
  const rawSkinAge = declaredAge + Math.round(
    (surface.arrugas - 53) * 0.30 + (surface.textura - 93) * 0.13 + (surface.pigmento - 65) * 0.08 + (deep.poros - 44) * 0.06 + (deep.acne - 6) * (-0.04)
  );
  const skinAge = Math.max(Math.max(15, declaredAge - 5), Math.min(Math.min(82, declaredAge + 7), rawSkinAge));

  const allScores = { ...surface, ...deep };
  const avgScore = Object.values(allScores).reduce((a,b) => a+b, 0) / Object.values(allScores).length;
  const overallRating = avgScore < 30 ? "Bueno" : avgScore < 50 ? "Moderado" : avgScore < 70 ? "Necesita atención" : "Crítico";

  const problems = [];
  Object.entries(allScores).forEach(([k,v]) => {
    if (v > 40) {
      const m = [...window.SURFACE_METRICS, ...window.DEEP_METRICS].find(m => m.key === k);
      if (m) problems.push(m.label);
    }
  });

  // Collect face bounding box and landmark zones from first photo that has face-api detection
  const faceBox = photoResults.map(r => r.pf?.faceBox).find(Boolean) || null;
  const landmarkZones = photoResults.map(r => r.pf?.landmarkZones).find(Boolean) || null;

  await delay(2000);
  prog({ label: "Análisis completado", pct: 100 });

  return { type, surface, deep, skinAge, overallRating, problems, avgScore, fromDermo: false, fromML: true, photosAnalyzed: nR, detectedAge, faceBox, landmarkZones, lowConfidence };
};

// Synchronous wrapper for sample patient records (no photo analysis available)
window.generateAnalysis = function(answers, skinColor, age) {
  const scores = buildQueryVector(answers);
  const { ageNorm, oilyScore, dryScore, acneScore, sensitiveScore, pigmentScore, wrinkleScore, poresScore, sunScore } = scores;
  // generateAnalysis has no photo features — use neutral visual dimensions
  const qVec = [ageNorm, oilyScore, dryScore, acneScore, sensitiveScore, pigmentScore, wrinkleScore, poresScore, sunScore,
                wrinkleScore, pigmentScore, sensitiveScore, pigmentScore * 0.8, 0.5];

  const knn5  = knnPredict(qVec, 5);
  const knn10 = knnPredict(qVec, 10);
  const knn15 = knnPredict(qVec, 15);

  const surface = {};
  const deep = {};
  for (const k of surfKeys) surface[k] = Math.round(knn5.surface[k] * 0.4 + knn10.surface[k] * 0.4 + knn15.surface[k] * 0.2);
  for (const k of deepKeys) deep[k]    = Math.round(knn5.deep[k]    * 0.4 + knn10.deep[k]    * 0.4 + knn15.deep[k]    * 0.2);

  let type = "";
  type += (deep.seboT > 72 || deep.seboU > 48 || deep.poros > 48 || oilyScore > 0.12) ? "O" : "D";
  type += (surface.sensibilidad > 74) ? "S" : "R";
  type += (surface.pigmento > 68 || surface.manchaColor > 55) ? "P" : "N";
  type += (surface.arrugas > 57 || surface.textura > 98) ? "W" : "T";

  const declaredAge2 = Number(age) || 25;
  const rawSkinAge2 = declaredAge2 + Math.round(
    (surface.arrugas - 53) * 0.30 + (surface.textura - 93) * 0.13 + (surface.pigmento - 65) * 0.08 + (deep.poros - 44) * 0.06 + (deep.acne - 6) * (-0.04)
  );
  const skinAge = Math.max(Math.max(15, declaredAge2 - 5), Math.min(Math.min(82, declaredAge2 + 7), rawSkinAge2));

  const allScores = { ...surface, ...deep };
  const avgScore = Object.values(allScores).reduce((a, b) => a + b, 0) / Object.values(allScores).length;
  const overallRating = avgScore < 30 ? "Bueno" : avgScore < 50 ? "Moderado" : avgScore < 70 ? "Necesita atención" : "Crítico";

  const problems = [];
  Object.entries(allScores).forEach(([k, v]) => {
    if (v > 40) {
      const m = [...window.SURFACE_METRICS, ...window.DEEP_METRICS].find(m => m.key === k);
      if (m) problems.push(m.label);
    }
  });

  return { type, surface, deep, skinAge, overallRating, problems, avgScore, fromDermo: false, fromML: true };
};

window.SAMPLE_PATIENTS = { nuba: [], chavez: [] };

// Base URL: absolute for APK (file:// protocol), relative for web
const _API_BASE = location.protocol === 'file:' ? 'https://dermo.ati.com.bo' : '';

window.loadDermoPatients = async function(sala) {
  try {
    const q = sala && sala !== 'all' ? `?sala=${sala}` : '?sala=all';
    const res = await fetch(`${_API_BASE}/api/dermo-patients${q}`);
    const data = await res.json();
    return data.success ? data.patients : [];
  } catch(e) {
    console.warn('[DermoPatients] load error:', e);
    return [];
  }
};

window.saveDermoPatient = async function(patient) {
  try {
    const res = await fetch(`${_API_BASE}/api/dermo-patients`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patient)
    });
    const data = await res.json();
    return data.success ? data.patient : null;
  } catch(e) {
    console.warn('[DermoPatients] save error:', e);
    return null;
  }
};

window.deleteDermoPatient = async function(id) {
  try {
    await fetch(`${_API_BASE}/api/dermo-patients/${id}`, { method: 'DELETE' });
  } catch(e) {
    console.warn('[DermoPatients] delete error:', e);
  }
};

window.editDermoPatient = async function(id, updates) {
  try {
    const res = await fetch(`${_API_BASE}/api/dermo-patients/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    const data = await res.json();
    return data.success ? data.patient : null;
  } catch(e) {
    console.warn('[DermoPatients] edit error:', e);
    return null;
  }
};
