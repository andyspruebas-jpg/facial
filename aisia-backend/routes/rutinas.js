/**
 * AISIA - Rutas de Rutinas Personalizadas
 * Endpoints para generar, listar y eliminar PDFs de rutinas
 */

import express from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import {
  getSkinPredictionSnapshot,
  queueSkinPredictionRender,
} from '../services/skinPredictionService.js'

const router = express.Router()
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const ALLOWED_IMAGE_PROXY_HOSTS = [
  'aliyuncs.com',
  'oss-accelerate.aliyuncs.com',
  'skin1004.com',
  'best.com.bo',
  'tocobo.mx',
  'finelook.com',
  'cuddluxe.com',
  'cdn.shopify.com',
  'images.unsplash.com',
  'scene7.com',
  'm.media-amazon.com',
  'beautitu.com',
  'farmacorp.com',
  'youngmi.mx',
  'yesstyle.com',
  'unniebeauty.cl',
]

// Ruta a la carpeta public/rutinas (fuera de aisia-backend)
const rutinasDir = path.join(__dirname, '../../public/rutinas')

/**
 * Convierte un string base64/data-uri a Buffer de PDF válido.
 * Acepta formatos:
 * - data:application/pdf;base64,....
 * - data:application/pdf;filename=generated.pdf;base64,....
 * - base64 puro
 */
function parsePdfBuffer(pdfBase64) {
  if (typeof pdfBase64 !== 'string' || !pdfBase64.trim()) {
    throw new Error('pdfBase64 vacío o inválido')
  }

  const trimmed = pdfBase64.trim()
  let base64Payload = trimmed

  if (trimmed.startsWith('data:')) {
    const commaIndex = trimmed.indexOf(',')
    if (commaIndex === -1) {
      throw new Error('Data URI inválido: falta separador de contenido')
    }

    const meta = trimmed.slice(0, commaIndex).toLowerCase()
    if (!meta.includes('application/pdf') || !meta.includes(';base64')) {
      throw new Error('Data URI inválido: no es un PDF en base64')
    }

    base64Payload = trimmed.slice(commaIndex + 1)
  }

  const normalizedBase64 = base64Payload.replace(/\s/g, '')
  if (!normalizedBase64) {
    throw new Error('Base64 vacío')
  }

  if (!/^[a-z0-9+/=]+$/i.test(normalizedBase64)) {
    throw new Error('Base64 inválido')
  }

  const pdfBuffer = Buffer.from(normalizedBase64, 'base64')
  if (pdfBuffer.length < 5 || pdfBuffer.subarray(0, 4).toString('ascii') !== '%PDF') {
    throw new Error('El contenido decodificado no es un PDF válido')
  }

  return pdfBuffer
}

function isAllowedProxyHost(hostname) {
  const normalizedHostname = String(hostname || '').toLowerCase().trim()
  if (!normalizedHostname) return false

  return ALLOWED_IMAGE_PROXY_HOSTS.some(
    (allowedHost) =>
      normalizedHostname === allowedHost || normalizedHostname.endsWith(`.${allowedHost}`)
  )
}

function normalizeProxyUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new Error('URL vacía o inválida')
  }

  const decodedUrl = decodeURIComponent(rawUrl).trim()
  const normalizedUrl = decodedUrl.startsWith('//') ? `https:${decodedUrl}` : decodedUrl
  const parsedUrl = new URL(normalizedUrl)

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error('Solo se permiten URLs http/https')
  }

  if (!isAllowedProxyHost(parsedUrl.hostname)) {
    throw new Error(`Host no permitido: ${parsedUrl.hostname}`)
  }

  return parsedUrl.toString()
}

function buildRequestHeaders(resourceUrl) {
  const origin = new URL(resourceUrl).origin
  return {
    'User-Agent': 'Mozilla/5.0 (compatible; AISIA-Backend/1.0)',
    Referer: `${origin}/`,
    Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
  }
}

function extractImageUrlFromHtml(html, pageUrl) {
  const patterns = [
    /<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["'][^>]*>/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["'][^>]*>/i,
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["'][^>]*>/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["'][^>]*>/i,
    /<img[^>]+src=["']([^"']+)["'][^>]*>/i,
  ]

  for (const pattern of patterns) {
    const match = html.match(pattern)
    const candidate = match?.[1]?.trim()
    if (!candidate) continue

    try {
      const resolvedUrl = new URL(candidate, pageUrl).toString()
      const parsedResolvedUrl = new URL(resolvedUrl)
      if (isAllowedProxyHost(parsedResolvedUrl.hostname)) {
        return resolvedUrl
      }
    } catch {
      continue
    }
  }

  return null
}

async function fetchImageAsDataUrl(resourceUrl, depth = 0) {
  if (depth > 2) {
    throw new Error('No se pudo resolver una imagen válida desde el recurso')
  }

  const response = await fetch(resourceUrl, {
    headers: buildRequestHeaders(resourceUrl),
    redirect: 'follow',
  })

  if (!response.ok) {
    throw new Error(`Error ${response.status} al cargar recurso remoto`)
  }

  const contentType = response.headers.get('content-type') || ''
  const finalUrl = response.url || resourceUrl

  if (contentType.startsWith('image/')) {
    const arrayBuffer = await response.arrayBuffer()
    const base64 = Buffer.from(arrayBuffer).toString('base64')
    return `data:${contentType};base64,${base64}`
  }

  if (contentType.includes('text/html') || contentType.includes('application/xhtml+xml')) {
    const html = await response.text()
    const extractedImageUrl = extractImageUrlFromHtml(html, finalUrl)

    if (!extractedImageUrl) {
      throw new Error('La página no expone una imagen utilizable')
    }

    return fetchImageAsDataUrl(extractedImageUrl, depth + 1)
  }

  throw new Error(`Tipo de contenido no soportado: ${contentType || 'desconocido'}`)
}

/**
 * GET /api/rutinas/health
 */
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'rutinas-api' })
})

/**
 * GET /api/rutinas/proxy-image?url=...
 * Proxy server-side para imágenes externas bloqueadas por CORS
 * El backend fetchea la imagen y la devuelve al frontend como base64
 */
router.get('/proxy-image', async (req, res) => {
  try {
    const { url } = req.query
    if (!url) {
      return res.status(400).json({ error: 'Falta el parámetro url' })
    }

    const normalizedUrl = normalizeProxyUrl(url)

    console.log('[ProxyImage] Fetching:', normalizedUrl.slice(0, 140))
    const dataUrl = await fetchImageAsDataUrl(normalizedUrl)

    res.json({ dataUrl, success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error desconocido al proxyear imagen'
    const statusCode = message.includes('Host no permitido') ? 403 : 500
    console.error('[ProxyImage] Error:', message)
    res.status(statusCode).json({ error: message, success: false })
  }
})

router.post('/skin-prediction/render', async (req, res) => {
  try {
    const payload = req.body || {}
    const {
      sourceImageUrl,
    } = payload

    if (!sourceImageUrl || typeof sourceImageUrl !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'sourceImageUrl es obligatorio.',
      })
    }

    const snapshot = await getSkinPredictionSnapshot(payload)

    if (snapshot.allReady) {
      return res.json(snapshot.result)
    }

    const queuedJob = await queueSkinPredictionRender(payload)

    if (queuedJob.status === 'error') {
      return res.status(502).json({
        ...(queuedJob.result || snapshot.result),
        success: false,
        status: 'error',
        requestId: queuedJob.requestId,
        error: queuedJob.error || 'No se pudieron generar las variantes fotorealistas.',
      })
    }

    return res.status(202).json({
      ...(queuedJob.result || snapshot.result),
      success: false,
      status: 'pending',
      requestId: queuedJob.requestId,
      retryAfterMs: 4000,
      message: 'Generando variantes fotorealistas en segundo plano.',
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo generar la prediccion.'
    const statusCode = message.includes('Host no permitido') ? 403 : 500

    console.error('[Rutinas/SkinPrediction] Error:', message)
    return res.status(statusCode).json({
      success: false,
      error: message,
    })
  }
})

/**
 * POST /api/rutinas/skin-prediction/age-render
 * HD face aging via Python mediapipe service.
 * Body: { sourceImageUrl, age_delta, scores }
 * Returns: { success, result_b64, landmarks_found, cached }
 */
router.post('/skin-prediction/age-render', async (req, res) => {
  try {
    const { sourceImageUrl, age_delta, scores } = req.body || {}

    if (!sourceImageUrl || typeof sourceImageUrl !== 'string') {
      return res.status(400).json({ success: false, error: 'sourceImageUrl requerido' })
    }
    if (typeof age_delta !== 'number') {
      return res.status(400).json({ success: false, error: 'age_delta (number) requerido' })
    }

    // Validate and normalize URL
    const decoded = decodeURIComponent(String(sourceImageUrl).trim())
    const normalized = decoded.startsWith('//') ? `https:${decoded}` : decoded
    const parsedUrl = new URL(normalized)
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return res.status(400).json({ success: false, error: 'URL debe ser http o https' })
    }
    const normalizedUrl = parsedUrl.toString()

    // Extract severities from scores
    const parseSev = (keywords) => {
      if (!Array.isArray(scores)) return 0
      let max = 0
      for (const s of scores) {
        const name = String(s?.jcmc || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
        if (keywords.some((kw) => name.includes(kw))) {
          const v = parseFloat(String(s?.jcz || '0'))
          if (isFinite(v) && v > max) max = v
        }
      }
      return max
    }
    const wrinkle_sev     = parseSev(['arruga', 'wrinkle', 'textura', 'linea', 'surco'])
    const pigment_sev     = parseSev(['mancha', 'pigment', 'melan', 'uv', 'color'])
    const sensitivity_sev = parseSev(['sensible', 'sensibilidad', 'eritem', 'roj', 'vaso'])

    // Cache check
    const cacheDir  = path.join(__dirname, '../generated/skin-predictions')
    const cacheKey  = Buffer.from(JSON.stringify({
      url: normalizedUrl, age_delta,
      w: Math.round(wrinkle_sev), p: Math.round(pigment_sev), s: Math.round(sensitivity_sev),
    })).toString('base64url').slice(0, 32)
    const cachePath = path.join(cacheDir, `${cacheKey}.jpg`)

    try {
      const cached = fs.readFileSync(cachePath)
      return res.json({ success: true, result_b64: cached.toString('base64'), landmarks_found: null, cached: true })
    } catch { /* not cached */ }

    // Fetch source image
    const imgResp = await fetch(normalizedUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AISIA/1.0)', Accept: 'image/*' },
      redirect: 'follow',
    })
    if (!imgResp.ok) {
      return res.status(502).json({ success: false, error: `No se pudo descargar imagen (${imgResp.status})` })
    }
    const imgBuf   = Buffer.from(await imgResp.arrayBuffer())
    const image_b64 = imgBuf.toString('base64')

    // Call Python aging service
    const FACE_AGING_URL = process.env.FACE_AGING_SERVICE_URL || 'http://127.0.0.1:9346'
    const agingResp = await fetch(`${FACE_AGING_URL}/age`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_b64, age_delta, wrinkle_sev, pigment_sev, sensitivity_sev }),
      signal: AbortSignal.timeout(60_000),
    })
    if (!agingResp.ok) {
      const errText = await agingResp.text().catch(() => '')
      return res.status(502).json({ success: false, error: `Aging service: ${agingResp.status} ${errText}` })
    }
    const aging = await agingResp.json()
    if (!aging.result_b64) {
      return res.status(502).json({ success: false, error: 'El servicio de aging no devolvió imagen' })
    }

    // Cache result
    fs.mkdirSync(cacheDir, { recursive: true })
    fs.writeFileSync(cachePath, Buffer.from(aging.result_b64, 'base64'))

    return res.json({ success: true, result_b64: aging.result_b64, landmarks_found: aging.landmarks_found, cached: false })
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Error al generar predicción HD'
    console.error('[age-render]', msg)
    return res.status(500).json({ success: false, error: msg })
  }
})

/**
 * POST /api/rutinas/generar
 * Guarda un PDF en base64 en el servidor
 * Body: { pdfBase64: string, filename: string, patientData: object }
 * Returns: { url: string, success: boolean }
 */
router.post('/generar', async (req, res) => {
  try {
    const { pdfBase64, filename, patientData } = req.body

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('[Rutinas] 📄 POST /generar recibido')
    console.log('[Rutinas] 📁 Filename:', filename)
    console.log('[Rutinas] 👤 Paciente:', patientData?.xm || 'N/A')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

    // Validar parámetros
    if (!pdfBase64 || !filename) {
      console.error('[Rutinas] ❌ Faltan parámetros')
      return res.status(400).json({
        error: 'Faltan parámetros: pdfBase64 y filename son requeridos',
        success: false
      })
    }

    // Crear carpeta rutinas si no existe
    if (!fs.existsSync(rutinasDir)) {
      fs.mkdirSync(rutinasDir, { recursive: true })
      console.log('[Rutinas] ✅ Carpeta /public/rutinas/ creada')
    }

    let pdfBuffer
    try {
      pdfBuffer = parsePdfBuffer(pdfBase64)
    } catch (parseError) {
      const message = parseError instanceof Error ? parseError.message : 'Formato PDF inválido'
      console.error('[Rutinas] ❌ PDF inválido:', message)
      return res.status(400).json({
        error: message,
        success: false,
        message: 'El PDF recibido no tiene un formato válido'
      })
    }

    // Guardar archivo
    const filePath = path.join(rutinasDir, filename)
    fs.writeFileSync(filePath, pdfBuffer)

    console.log('[Rutinas] ✅ PDF guardado exitosamente')
    console.log('[Rutinas] 📁 Ruta completa:', filePath)
    console.log('[Rutinas] 📦 Tamaño:', pdfBuffer.length, 'bytes')

    // Generar URL pública
    const protocol = req.protocol
    const host = req.get('host')
    const publicUrl = `${protocol}://${host}/rutinas/${filename}`

    console.log('[Rutinas] 🌐 URL pública:', publicUrl)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

    res.json({
      url: publicUrl,
      success: true,
      message: 'PDF guardado exitosamente',
      filename,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.error('[Rutinas] ❌ Error al guardar PDF:', error)
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    res.status(500).json({
      error: error.message,
      success: false,
      message: 'Error al guardar el PDF en el servidor'
    })
  }
})

/**
 * POST /api/rutinas/guardar-html
 * Guarda una rutina como archivo HTML (para Dermo ATI)
 * Body: { htmlContent: string, filename: string, patientData: object }
 */
router.post('/guardar-html', (req, res) => {
  try {
    const { htmlContent, filename, patientData } = req.body
    if (!htmlContent || !filename) {
      return res.status(400).json({ error: 'htmlContent y filename requeridos', success: false })
    }
    if (!fs.existsSync(rutinasDir)) fs.mkdirSync(rutinasDir, { recursive: true })
    const safeName = filename.replace(/[^a-zA-Z0-9_\-\.]/g, '_')
    const filePath = path.join(rutinasDir, safeName)
    fs.writeFileSync(filePath, htmlContent, 'utf8')
    const publicUrl = `${req.protocol}://${req.get('host')}/rutinas/${safeName}`
    console.log('[Rutinas] ✅ HTML guardado:', safeName, '→', publicUrl)
    res.json({ url: publicUrl, success: true, filename: safeName })
  } catch (error) {
    res.status(500).json({ error: error.message, success: false })
  }
})

/**
 * GET /api/rutinas/listar
 * Lista todos los PDFs guardados
 */
router.get('/listar', (req, res) => {
  try {
    console.log('[Rutinas] 📋 GET /listar')

    if (!fs.existsSync(rutinasDir)) {
      return res.json({ files: [], success: true, total: 0 })
    }

    const files = fs.readdirSync(rutinasDir)
      .filter(file => file.endsWith('.pdf') || file.endsWith('.html'))
      .map(file => {
        const filePath = path.join(rutinasDir, file)
        const stats = fs.statSync(filePath)
        return {
          filename: file,
          url: `${req.protocol}://${req.get('host')}/rutinas/${file}`,
          created: stats.birthtime,
          size: stats.size
        }
      })
      .sort((a, b) => b.created - a.created)

    console.log('[Rutinas] ✅ Listados', files.length, 'archivos')

    res.json({
      files,
      success: true,
      total: files.length
    })

  } catch (error) {
    console.error('[Rutinas] ❌ Error al listar PDFs:', error)
    res.status(500).json({ error: error.message, success: false })
  }
})

/**
 * DELETE /api/rutinas/:filename
 * Elimina un PDF específico
 */
router.delete('/:filename', (req, res) => {
  try {
    const { filename } = req.params

    console.log('[Rutinas] 🗑️ DELETE /:filename ->', filename)

    const filePath = path.join(rutinasDir, filename)

    if (!fs.existsSync(filePath)) {
      console.error('[Rutinas] ❌ Archivo no encontrado:', filename)
      return res.status(404).json({
        error: 'Archivo no encontrado',
        success: false
      })
    }

    fs.unlinkSync(filePath)
    console.log('[Rutinas] ✅ PDF eliminado:', filename)

    res.json({
      success: true,
      message: 'PDF eliminado exitosamente',
      filename
    })

  } catch (error) {
    console.error('[Rutinas] ❌ Error al eliminar PDF:', error)
    res.status(500).json({ error: error.message, success: false })
  }
})

export default router
