import crypto from 'crypto'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const GENERATED_DIR = path.join(__dirname, '../generated/skin-predictions')
const PROMPT_VERSION = 'algo-v1'
const PREDICTION_MODES = ['treatment', 'aging']

const SOURCE_IMAGE_HOSTS = [
  'aliyuncs.com',
  'oss-accelerate.aliyuncs.com',
  '208.87.133.212',
  '127.0.0.1',
  'localhost',
]

const CONCERN_GROUPS = [
  {
    id: 'wrinkles',
    label: 'arrugas y lineas de expresion',
    keywords: ['arruga', 'wrinkle', 'textura', 'linea', 'surco'],
  },
  {
    id: 'pores',
    label: 'poros visibles y exceso de sebo',
    keywords: ['poro', 'sebo', 'grasa', 'oil', 'porfirina'],
  },
  {
    id: 'acne',
    label: 'acne e inflamacion',
    keywords: ['acne', 'acne', 'inflam', 'bacteria', 'porfirina', 'brote'],
  },
  {
    id: 'pigment',
    label: 'pigmentacion desigual y manchas',
    keywords: ['mancha', 'pigment', 'melan', 'uv', 'color'],
  },
  {
    id: 'sensitivity',
    label: 'sensibilidad y rojez',
    keywords: ['sensibilidad', 'eritem', 'roj', 'vaso', 'sensible'],
  },
]

const normalizeText = (value) =>
  String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

const parseNumericValue = (value) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  const parsed = parseFloat(String(value || '').trim())
  return Number.isFinite(parsed) ? parsed : 0
}

const sanitizeText = (value, fallback = '') =>
  String(value || fallback)
    .replace(/\s+/g, ' ')
    .trim()

function isAllowedSourceHost(hostname) {
  const normalizedHostname = String(hostname || '').toLowerCase().trim()
  if (!normalizedHostname) return false
  return SOURCE_IMAGE_HOSTS.some(
    (allowedHost) =>
      normalizedHostname === allowedHost || normalizedHostname.endsWith(`.${allowedHost}`)
  )
}

function normalizeSourceImageUrl(rawUrl) {
  const decodedUrl = decodeURIComponent(String(rawUrl || '').trim())

  if (!decodedUrl) {
    throw new Error('La foto base es obligatoria para generar la prediccion.')
  }

  const normalizedUrl = decodedUrl.startsWith('//') ? `https:${decodedUrl}` : decodedUrl
  const parsedUrl = new URL(normalizedUrl)

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error('La foto base debe ser una URL http o https.')
  }

  if (!isAllowedSourceHost(parsedUrl.hostname)) {
    throw new Error(`Host no permitido para la foto base: ${parsedUrl.hostname}`)
  }

  return parsedUrl.toString()
}

function summarizeConcerns(scores = []) {
  const groups = CONCERN_GROUPS.map((group) => {
    const matchedScores = scores.filter((score) => {
      const metricName = normalizeText(score?.jcmc)
      return group.keywords.some((keyword) => metricName.includes(keyword))
    })

    const severity = matchedScores.reduce(
      (max, score) => Math.max(max, parseNumericValue(score?.jcz)),
      0
    )

    return { ...group, severity }
  })

  return groups
    .filter((group) => group.severity > 0)
    .sort((a, b) => b.severity - a.severity)
    .slice(0, 4)
}

function buildPredictionRequestId({ sourceImageUrl, recordId, predictAge, realAge, concerns }) {
  const concernKey = concerns
    .map((concern) => `${concern.id}:${Math.round(concern.severity)}`)
    .join('|')

  return crypto
    .createHash('sha256')
    .update(
      JSON.stringify({
        recordId: sanitizeText(recordId),
        sourceImageUrl,
        predictAge: parseNumericValue(predictAge),
        realAge: parseNumericValue(realAge),
        concernKey,
        promptVersion: PROMPT_VERSION,
      })
    )
    .digest('hex')
    .slice(0, 24)
}

function toConcernResponse(concerns) {
  return concerns.map((concern) => ({
    id: concern.id,
    label: concern.label,
    severity: concern.severity,
  }))
}

/**
 * The visual aging/treatment prediction is now computed fully client-side using
 * CSS filters and SVG overlays based on the patient's skin metrics. The backend
 * no longer generates AI images — it returns the concern profile so the frontend
 * can calibrate its algorithmic renderer.
 */
export async function renderSkinPredictionSet({
  recordId,
  sourceImageUrl,
  patientName,
  realAge,
  predictAge,
  scores = [],
}) {
  const normalizedSourceImageUrl = normalizeSourceImageUrl(sourceImageUrl)
  const concerns = summarizeConcerns(Array.isArray(scores) ? scores : [])

  // Both variants resolve immediately — rendering happens in the browser.
  const variants = {}
  for (const mode of PREDICTION_MODES) {
    variants[mode] = {
      status: 'ready',
      imageUrl: null,
      algorithmic: true,
    }
  }

  return {
    success: true,
    promptVersion: PROMPT_VERSION,
    algorithmic: true,
    concerns: toConcernResponse(concerns),
    variants,
  }
}

export async function getSkinPredictionSnapshot(payload) {
  const normalizedSourceImageUrl = normalizeSourceImageUrl(payload.sourceImageUrl)
  const concerns = summarizeConcerns(Array.isArray(payload.scores) ? payload.scores : [])
  const requestId = buildPredictionRequestId({
    recordId: payload.recordId,
    sourceImageUrl: normalizedSourceImageUrl,
    predictAge: payload.predictAge,
    realAge: payload.realAge,
    concerns,
  })

  const variants = {}
  for (const mode of PREDICTION_MODES) {
    variants[mode] = { status: 'ready', imageUrl: null, algorithmic: true }
  }

  const result = {
    success: true,
    promptVersion: PROMPT_VERSION,
    algorithmic: true,
    concerns: toConcernResponse(concerns),
    variants,
  }

  return {
    requestId,
    context: {
      recordId: sanitizeText(payload.recordId),
      sourceImageUrl: normalizedSourceImageUrl,
      patientName: payload.patientName,
      realAge: payload.realAge,
      predictAge: payload.predictAge,
      scores: Array.isArray(payload.scores) ? payload.scores : [],
      concerns,
    },
    result,
    allReady: true,
    hasAnyReady: true,
  }
}

export async function queueSkinPredictionRender(payload) {
  const snapshot = await getSkinPredictionSnapshot(payload)
  return {
    requestId: snapshot.requestId,
    status: 'ready',
    result: snapshot.result,
    error: null,
  }
}
