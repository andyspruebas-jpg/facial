import express from 'express'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { renderSkinPredictionSet } from '../services/skinPredictionService.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname  = path.dirname(__filename)
const CACHE_DIR  = path.join(__dirname, '../generated/skin-predictions')

const FACE_AGING_URL = process.env.FACE_AGING_SERVICE_URL || 'http://127.0.0.1:9346'

const ALLOWED_HOSTS = [
  'aliyuncs.com',
  'oss-accelerate.aliyuncs.com',
  '208.87.133.212',
  '127.0.0.1',
  'localhost',
]

function isAllowedHost(hostname) {
  const h = String(hostname || '').toLowerCase()
  return ALLOWED_HOSTS.some((a) => h === a || h.endsWith(`.${a}`))
}

function normalizeSourceUrl(raw) {
  const decoded = decodeURIComponent(String(raw || '').trim())
  if (!decoded) throw new Error('sourceImageUrl requerido')
  const url = decoded.startsWith('//') ? `https:${decoded}` : decoded
  const parsed = new URL(url)
  if (!['http:', 'https:'].includes(parsed.protocol))
    throw new Error('URL debe ser http o https')
  if (!isAllowedHost(parsed.hostname))
    throw new Error(`Host no permitido: ${parsed.hostname}`)
  return parsed.toString()
}

function parseSeverity(scores, keywords) {
  if (!Array.isArray(scores)) return 0
  let max = 0
  for (const s of scores) {
    const name = String(s?.jcmc || '').normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').toLowerCase()
    if (keywords.some((kw) => name.includes(kw))) {
      const v = parseFloat(String(s?.jcz || '0'))
      if (isFinite(v) && v > max) max = v
    }
  }
  return max
}

const router = express.Router()

// ── Legacy render endpoint (kept for backward compat) ─────────────────────────
router.post('/render', async (req, res) => {
  try {
    const { sourceImageUrl, patientName, realAge, predictAge, scores } = req.body || {}
    if (!sourceImageUrl || typeof sourceImageUrl !== 'string') {
      return res.status(400).json({ success: false, error: 'sourceImageUrl es obligatorio.' })
    }
    const result = await renderSkinPredictionSet({ sourceImageUrl, patientName, realAge, predictAge, scores })
    return res.json(result)
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Error desconocido'
    return res.status(500).json({ success: false, error: msg })
  }
})

// ── HD face aging endpoint ────────────────────────────────────────────────────
// POST /api/skin-prediction/age-render
// Body: { sourceImageUrl, age_delta, scores }
// Returns: { success, result_b64, landmarks_found, cached }
router.post('/age-render', async (req, res) => {
  try {
    const { sourceImageUrl, age_delta, scores } = req.body || {}

    if (!sourceImageUrl || typeof sourceImageUrl !== 'string') {
      return res.status(400).json({ success: false, error: 'sourceImageUrl requerido' })
    }
    if (typeof age_delta !== 'number') {
      return res.status(400).json({ success: false, error: 'age_delta (number) requerido' })
    }

    const normalizedUrl = normalizeSourceUrl(sourceImageUrl)

    const wrinkle_sev     = parseSeverity(scores, ['arruga', 'wrinkle', 'textura', 'linea', 'surco'])
    const pigment_sev     = parseSeverity(scores, ['mancha', 'pigment', 'melan', 'uv', 'color'])
    const sensitivity_sev = parseSeverity(scores, ['sensible', 'sensibilidad', 'eritem', 'roj', 'vaso'])

    // ── Cache check ───────────────────────────────────────────────────────────
    const cacheKey = Buffer.from(
      JSON.stringify({ url: normalizedUrl, age_delta, wrinkle_sev: Math.round(wrinkle_sev),
                       pigment_sev: Math.round(pigment_sev), sensitivity_sev: Math.round(sensitivity_sev) })
    ).toString('base64url').slice(0, 32)
    const cachePath = path.join(CACHE_DIR, `${cacheKey}.jpg`)

    try {
      const cached = await fs.readFile(cachePath)
      return res.json({
        success: true,
        result_b64: cached.toString('base64'),
        landmarks_found: null,
        cached: true,
      })
    } catch {
      // Not cached — generate
    }

    // ── Fetch source image ────────────────────────────────────────────────────
    const imgResp = await fetch(normalizedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AISIA-Backend/1.0)',
        Accept: 'image/*,*/*;q=0.8',
      },
      redirect: 'follow',
    })
    if (!imgResp.ok) {
      return res.status(502).json({ success: false, error: `No se pudo descargar la imagen (${imgResp.status})` })
    }
    const imgBuf = Buffer.from(await imgResp.arrayBuffer())
    const image_b64 = imgBuf.toString('base64')

    // ── Call Python aging service ─────────────────────────────────────────────
    const agingResp = await fetch(`${FACE_AGING_URL}/age`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_b64, age_delta, wrinkle_sev, pigment_sev, sensitivity_sev }),
      signal: AbortSignal.timeout(45_000),
    })

    if (!agingResp.ok) {
      const errText = await agingResp.text().catch(() => '')
      return res.status(502).json({ success: false, error: `Servicio de aging: ${agingResp.status} ${errText}` })
    }

    const aging = await agingResp.json()
    if (!aging.result_b64) {
      return res.status(502).json({ success: false, error: 'El servicio de aging no devolvió imagen' })
    }

    // ── Cache result ──────────────────────────────────────────────────────────
    await fs.mkdir(CACHE_DIR, { recursive: true })
    await fs.writeFile(cachePath, Buffer.from(aging.result_b64, 'base64'))

    return res.json({
      success: true,
      result_b64: aging.result_b64,
      landmarks_found: aging.landmarks_found,
      cached: false,
    })
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Error al generar predicción'
    console.error('[age-render]', msg)
    return res.status(500).json({ success: false, error: msg })
  }
})

export default router
