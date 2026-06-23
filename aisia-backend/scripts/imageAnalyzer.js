/**
 * imageAnalyzer.js
 * Pixel-level skin image analysis using sharp.
 * Called by exportDermoML.js for each patient's images.
 *
 * Provides:
 *  - analyzeWhiteImage(buffer)  → general skin analysis from white-light photo
 *  - analyzeDimensionImage(buffer, metricName) → targeted analysis per metric image
 *  - analyzeAllImages(images)   → aggregated visual analysis across all patient images
 */

import sharp from 'sharp'

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Clamp a value to [0, 100]
 */
function clamp100(v) { return Math.max(0, Math.min(100, Math.round(v))) }

/**
 * Convert a Buffer of {r,g,b, r,g,b, ...} pixels to an array of {r,g,b} objects.
 */
function toPixels(rawBuffer, width, height) {
  const pixels = []
  for (let i = 0; i < rawBuffer.length; i += 3) {
    pixels.push({ r: rawBuffer[i], g: rawBuffer[i+1], b: rawBuffer[i+2] })
  }
  return pixels
}

/**
 * Convert RGB to CIE Lab using a D65 illuminant.
 * Lab separates luminance (L) from chroma (a* = red-green, b* = blue-yellow).
 */
function rgbToLab(r, g, b) {
  // Normalise & linearise
  let R = r / 255, G = g / 255, B = b / 255
  R = R > 0.04045 ? Math.pow((R + 0.055) / 1.055, 2.4) : R / 12.92
  G = G > 0.04045 ? Math.pow((G + 0.055) / 1.055, 2.4) : G / 12.92
  B = B > 0.04045 ? Math.pow((B + 0.055) / 1.055, 2.4) : B / 12.92

  // RGB → XYZ (D65)
  const X = (R * 0.4124564 + G * 0.3575761 + B * 0.1804375) / 0.95047
  const Y = (R * 0.2126729 + G * 0.7151522 + B * 0.0721750) / 1.00000
  const Z = (R * 0.0193339 + G * 0.1191920 + B * 0.9503041) / 1.08883

  const f = v => v > 0.008856 ? Math.pow(v, 1/3) : (7.787 * v + 16/116)

  return {
    L: 116 * f(Y) - 16,   // luminance: 0–100
    a: 500 * (f(X) - f(Y)), // red-green axis
    b: 200 * (f(Y) - f(Z))  // yellow-blue axis
  }
}

/**
 * Convert RGB to HSV. H ∈ [0,360), S ∈ [0,1], V ∈ [0,1].
 */
function rgbToHsv(r, g, b) {
  const R = r/255, G = g/255, B = b/255
  const max = Math.max(R, G, B), min = Math.min(R, G, B)
  const d = max - min
  let h = 0
  if (d !== 0) {
    if (max === R) h = ((G - B) / d) % 6
    else if (max === G) h = (B - R) / d + 2
    else h = (R - G) / d + 4
    h = (h * 60 + 360) % 360
  }
  return { h, s: max === 0 ? 0 : d / max, v: max }
}

// ─── Main pixel analysis routines ───────────────────────────────────────────

/**
 * Compute a texture score [0-100] based on pixel-to-pixel variation (local contrast).
 * High variation = rough texture. Low variation = smooth skin.
 * A score of 0 is perfect skin, 100 is very rough.
 */
async function computeTextureScore(pixels, width) {
  if (pixels.length < width + 1) return null
  let sumDiff = 0, count = 0
  for (let i = 0; i < pixels.length - width - 1; i++) {
    const p = pixels[i]
    const right = pixels[i + 1]
    const below = pixels[i + width]
    const labP = rgbToLab(p.r, p.g, p.b)
    const labR = rgbToLab(right.r, right.g, right.b)
    const labB = rgbToLab(below.r, below.g, below.b)
    const dh = Math.abs(labP.L - labR.L)
    const dv = Math.abs(labP.L - labB.L)
    sumDiff += Math.sqrt(dh * dh + dv * dv)
    count++
  }
  // Normalize: typical rough skin gives ~15-25, smooth ~2-5
  const avg = count > 0 ? sumDiff / count : 0
  return clamp100(avg * 3.5)
}

/**
 * Compute a pigmentation / spot score from CIE Lab a* and b* channels.
 * Higher a* (more red) and lower L (darker patch) → pigmentation spots.
 */
function computePigmentScore(pixels) {
  if (!pixels.length) return null
  let labSum = { L: 0, a: 0, b: 0 }
  pixels.forEach(p => {
    const lab = rgbToLab(p.r, p.g, p.b)
    labSum.L += lab.L
    labSum.a += lab.a
    labSum.b += lab.b
  })
  const n = pixels.length
  const avgL = labSum.L / n
  const avgA = labSum.a / n
  const avgB = labSum.b / n

  // Pigmentation raises a* and lowers L*
  // Reference L for fair/medium skin ~65-75, for pigmented spots ~40-55
  const lightnessDeficit = Math.max(0, 75 - avgL)   // 0 = bright, 75 = very dark patch
  const redness = Math.max(0, avgA)                  // positive a* = reddish/brown
  return clamp100((lightnessDeficit * 0.8) + (redness * 1.5))
}

/**
 * Detect redness / sensitivity by measuring pixels where Hue is in red range
 * and saturation is significant.
 */
function computeSensitivityScore(pixels) {
  if (!pixels.length) return null
  let redPixels = 0
  pixels.forEach(p => {
    const { h, s, v } = rgbToHsv(p.r, p.g, p.b)
    // Red hue range and meaningful saturation
    if ((h < 20 || h > 340) && s > 0.25 && v > 0.25) redPixels++
  })
  return clamp100((redPixels / pixels.length) * 300)
}

/**
 * Sebum / oiliness estimation: oily skin reflects more light → bright with low color variation.
 * High brightness + low saturation + low chroma variation → oily/sebum.
 */
function computeSebumScore(pixels) {
  if (!pixels.length) return null
  let brightHighSat = 0, total = 0
  pixels.forEach(p => {
    const { s, v } = rgbToHsv(p.r, p.g, p.b)
    // Oily skin: high brightness + low saturation (glossy white reflection)
    if (v > 0.80 && s < 0.15) brightHighSat++
    total++
  })
  return clamp100((brightHighSat / total) * 400)
}

/**
 * Uniformity / color homogeneity score.
 * Measures standard deviation of pixel luminance — low std = uniform skin.
 * Returns 0=very uneven, 100=very uniform (inverted for the scoring system).
 */
function computeUniformityScore(pixels) {
  if (!pixels.length) return null
  const Ls = pixels.map(p => rgbToLab(p.r, p.g, p.b).L)
  const mean = Ls.reduce((a, b) => a + b, 0) / Ls.length
  const variance = Ls.reduce((s, v) => s + (v - mean) ** 2, 0) / Ls.length
  const stdDev = Math.sqrt(variance)
  // stdDev ~2 → very uniform; ~25 → very patchy
  return clamp100(100 - (stdDev * 4))
}

/**
 * Estimate melanin index from the ratio of red-to-green channels.
 * Higher R/G ratio = more melanin (darker skin areas, tanning, spots).
 */
function computeMelaninIndex(pixels) {
  if (!pixels.length) return null
  let ratioSum = 0
  pixels.forEach(p => {
    const denom = p.g === 0 ? 1 : p.g
    ratioSum += p.r / denom
  })
  const avgRatio = ratioSum / pixels.length
  // Typical range: ~0.9–1.8. Score mapped to 0–100.
  return clamp100((avgRatio - 0.85) * 80)
}

/**
 * Count dark circular blobs (potential pores/blackheads) using local minima detection.
 * Works on a downsampled version for performance.
 */
function computePoreScore(pixels, width, height) {
  if (!pixels.length || width < 2) return null
  // Count pixels that are significantly darker than their neighbourhood (potential pore center)
  let darkSpots = 0
  const step = Math.max(1, Math.floor(width / 40)) // sample grid
  for (let y = step; y < height - step; y += step) {
    for (let x = step; x < width - step; x += step) {
      const idx = y * width + x
      if (idx >= pixels.length) continue
      const p = pixels[idx]
      const neighbours = [
        pixels[idx - 1], pixels[idx + 1],
        pixels[idx - width], pixels[idx + width]
      ].filter(Boolean)
      if (!neighbours.length) continue
      const avgNeighL = neighbours.reduce((s, n) => s + rgbToLab(n.r, n.g, n.b).L, 0) / neighbours.length
      const pL = rgbToLab(p.r, p.g, p.b).L
      // A pore/blackhead is significantly darker than its surroundings
      if (avgNeighL - pL > 12) darkSpots++
    }
  }
  const gridCells = Math.ceil(width / step) * Math.ceil(height / step)
  return clamp100((darkSpots / gridCells) * 500)
}

// ─── Region extraction ───────────────────────────────────────────────────────

/**
 * Extract face zone pixels from an image buffer.
 * Zones defined as fractions of image dimensions:
 *   t-zone: forehead + nose (top 45% center)
 *   u-zone: cheeks + chin (lower 55%)
 *   eye-area: top 30% entire width
 */
function extractZone(pixels, width, height, zone) {
  const result = []
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x
      if (idx >= pixels.length) continue
      const fx = x / width   // 0=left, 1=right
      const fy = y / height  // 0=top, 1=bottom

      let inZone = false
      if (zone === 'tzone') {
        // Center third, top 65%
        inZone = fx >= 0.33 && fx <= 0.67 && fy <= 0.65
      } else if (zone === 'uzone') {
        // Left and right quarters (cheeks) + bottom 35%
        inZone = (fx < 0.33 || fx > 0.67) || fy > 0.65
      } else if (zone === 'eyes') {
        inZone = fy <= 0.38
      } else if (zone === 'cheeks') {
        inZone = fy > 0.25 && fy < 0.75 && (fx < 0.35 || fx > 0.65)
      } else {
        inZone = true  // full image
      }

      if (inZone) result.push(pixels[idx])
    }
  }
  return result
}

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Analyse a white-light face image buffer.
 * Returns an object with per-metric visual scores and zone analysis.
 */
export async function analyzeWhiteImage(buffer) {
  try {
    // Resize to max 256px wide for performance (skin texture is local, not global)
    const img = sharp(buffer).resize({ width: 256, withoutEnlargement: true })
    const { data, info } = await img.removeAlpha().toColorspace('srgb').raw().toBuffer({ resolveWithObject: true })

    const { width, height } = info
    const pixels = toPixels(data, width, height)

    const tZone = extractZone(pixels, width, height, 'tzone')
    const uZone = extractZone(pixels, width, height, 'uzone')
    const cheeks = extractZone(pixels, width, height, 'cheeks')

    const [textureScore, poreScore] = await Promise.all([
      computeTextureScore(pixels, width),
      Promise.resolve(computePoreScore(pixels, width, height))
    ])

    return {
      texture:       textureScore,
      pigmento:      computePigmentScore(pixels),
      sensibilidad:  computeSensitivityScore(cheeks),
      seboT:         computeSebumScore(tZone),
      seboU:         computeSebumScore(uZone),
      poros:         poreScore,
      uniformidad:   computeUniformityScore(pixels),
      melaninIndex:  computeMelaninIndex(pixels),
      // Zone brightness averages (0-100)
      zones: {
        tzone: { avgLuminance: computeAvgLuminance(tZone) },
        uzone: { avgLuminance: computeAvgLuminance(uZone) },
        cheeks: { avgLuminance: computeAvgLuminance(cheeks) }
      }
    }
  } catch (e) {
    return null
  }
}

function computeAvgLuminance(pixels) {
  if (!pixels.length) return null
  const sum = pixels.reduce((s, p) => s + rgbToLab(p.r, p.g, p.b).L, 0)
  return Math.round(sum / pixels.length)
}

/**
 * Analyse a metric-specific image (e.g. Textura, Sensibilidad, Manchas UV).
 * The image is already pre-processed by the dermo camera — we extract
 * pixel statistics to understand WHY the machine gave the score it gave.
 *
 * @param {Buffer} buffer  — raw image bytes
 * @param {string} metricName — e.g. 'textura', 'manchasUV', 'acneUV'
 */
export async function analyzeDimensionImage(buffer, metricName) {
  try {
    const img = sharp(buffer).resize({ width: 256, withoutEnlargement: true })
    const { data, info } = await img.removeAlpha().toColorspace('srgb').raw().toBuffer({ resolveWithObject: true })

    const { width, height } = info
    const pixels = toPixels(data, width, height)

    const n = metricName?.toLowerCase() || ''

    // For UV images: count fluorescent (green/yellow-green) pixels → bacteria/sebum
    if (n.includes('uv') || n.includes('porfir') || n.includes('acne')) {
      let fluorescent = 0
      pixels.forEach(p => {
        const { h, s, v } = rgbToHsv(p.r, p.g, p.b)
        // UV fluorescence of porphyrins appears as orange/green glow
        if (((h > 60 && h < 180) || (h > 20 && h < 60)) && s > 0.3 && v > 0.2) fluorescent++
      })
      const fluorescentPct = clamp100((fluorescent / pixels.length) * 200)
      return {
        metricName: n,
        imageType: 'uv',
        fluorescentPixelPct: fluorescentPct,
        dominantChannel: getDominantChannel(pixels),
        brightnessAvg: computeAvgLuminance(pixels),
        uniformity: computeUniformityScore(pixels),
        affectedAreaPct: fluorescentPct
      }
    }

    // For pigmentation / spot images
    if (n.includes('mancha') || n.includes('pigmen')) {
      const spotPixels = pixels.filter(p => {
        const { L, a } = rgbToLab(p.r, p.g, p.b)
        return L < 55 && a > 5  // dark + reddish-brown = pigmentation spots
      })
      return {
        metricName: n,
        imageType: 'pigment',
        spotPixelPct: clamp100((spotPixels.length / pixels.length) * 300),
        melaninIndex: computeMelaninIndex(pixels),
        pigmentScore: computePigmentScore(pixels),
        brightnessAvg: computeAvgLuminance(pixels),
        uniformity: computeUniformityScore(pixels)
      }
    }

    // For pores / blackhead images
    if (n.includes('poro') || n.includes('negro') || n.includes('black')) {
      return {
        metricName: n,
        imageType: 'pores',
        poreScore: computePoreScore(pixels, width, height),
        darkPixelPct: clamp100((pixels.filter(p => rgbToLab(p.r, p.g, p.b).L < 35).length / pixels.length) * 400),
        uniformity: computeUniformityScore(pixels),
        brightnessAvg: computeAvgLuminance(pixels)
      }
    }

    // For texture images
    if (n.includes('textura') || n.includes('arruga')) {
      const textureScore = await computeTextureScore(pixels, width)
      return {
        metricName: n,
        imageType: 'texture',
        textureScore,
        roughnessVariance: computeRoughnessVariance(pixels, width),
        brightnessAvg: computeAvgLuminance(pixels),
        uniformity: computeUniformityScore(pixels)
      }
    }

    // Default: general statistics for any other metric image
    return {
      metricName: n,
      imageType: 'general',
      brightnessAvg: computeAvgLuminance(pixels),
      uniformity: computeUniformityScore(pixels),
      dominantChannel: getDominantChannel(pixels),
      melaninIndex: computeMelaninIndex(pixels)
    }
  } catch (e) {
    return null
  }
}

function computeRoughnessVariance(pixels, width) {
  if (pixels.length < width + 1) return null
  const diffs = []
  for (let i = 0; i < pixels.length - width; i++) {
    const p = pixels[i]
    const r = pixels[i + 1]
    const b = pixels[i + width]
    if (!r || !b) continue
    const dh = Math.abs(p.r - r.r) + Math.abs(p.g - r.g) + Math.abs(p.b - r.b)
    const dv = Math.abs(p.r - b.r) + Math.abs(p.g - b.g) + Math.abs(p.b - b.b)
    diffs.push((dh + dv) / 2)
  }
  if (!diffs.length) return null
  const mean = diffs.reduce((a, b) => a + b, 0) / diffs.length
  const variance = diffs.reduce((s, v) => s + (v - mean) ** 2, 0) / diffs.length
  return Math.round(variance * 10) / 10
}

function getDominantChannel(pixels) {
  if (!pixels.length) return null
  let r = 0, g = 0, b = 0
  pixels.forEach(p => { r += p.r; g += p.g; b += p.b })
  const n = pixels.length
  r /= n; g /= n; b /= n
  if (r > g && r > b) return 'red'
  if (g > r && g > b) return 'green'
  return 'blue'
}

/**
 * Aggregate analysis across ALL images of a patient (white + all dimensions).
 * Returns a unified `visualAnalysis` object ready for ml-data.js.
 */
export async function analyzeAllImages(images) {
  const result = {
    whiteLight: null,
    dimensions: [],
    summary: {}
  }

  // 1. White light photo analysis
  if (images.white?.buffer) {
    result.whiteLight = await analyzeWhiteImage(images.white.buffer)
  }

  // 2. Per-dimension metric images
  for (const dim of (images.dimensions || [])) {
    if (!dim.buffer) continue
    const analysis = await analyzeDimensionImage(dim.buffer, dim.metricName)
    if (analysis) {
      result.dimensions.push({
        metric: dim.metricName,
        score: dim.score,
        analysis
      })
    }
  }

  // 3. Build summary — merge WL + dimension findings
  const wl = result.whiteLight || {}

  // Find specific dimension results
  const uvDim = result.dimensions.find(d => d.analysis?.imageType === 'uv')
  const pigDim = result.dimensions.find(d => d.analysis?.imageType === 'pigment')
  const poreDim = result.dimensions.find(d => d.analysis?.imageType === 'pores')
  const texDim = result.dimensions.find(d => d.analysis?.imageType === 'texture')

  result.summary = {
    // Use dimension-specific analysis where available, fall back to white-light
    textureVisual:      texDim?.analysis?.textureScore  ?? wl.texture,
    pigmentVisual:      pigDim?.analysis?.pigmentScore  ?? wl.pigmento,
    sensitivityVisual:  wl.sensibilidad ?? null,
    seboTVisual:        wl.seboT ?? null,
    seboUVisual:        wl.seboU ?? null,
    poresVisual:        poreDim?.analysis?.poreScore    ?? wl.poros,
    uvFluorescenceVisual: uvDim?.analysis?.fluorescentPixelPct ?? null,
    melaninIndex:       wl.melaninIndex,
    uniformity:         wl.uniformidad,
    zones:              wl.zones,
    affectedAreas: result.dimensions.filter(d => d.analysis?.affectedAreaPct != null).map(d => ({
      metric: d.metric,
      pct: d.analysis.affectedAreaPct
    }))
  }

  return result
}
