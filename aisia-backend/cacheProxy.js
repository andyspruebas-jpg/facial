/**
 * Cache Proxy Router
 *
 * Routes:
 *   /remote-api/*  → http://47.89.254.85:9344  (main API)
 *   /skin-api/*    → https://aisiausa.umersoft.com:9351  (skin analysis API)
 *
 * GET requests: read-through cache via SQLite
 * POST requests: write-through (forward to remote, then invalidate related cache keys)
 * Login (/api/webmanage/Login): always live, never cached
 */

import { Router } from 'express'
import { getCached, setCached, invalidatePattern, clearAll, getStats, pruneExpired, enforceMaxSize } from './db.js'
import { CANONICAL_JCLX_CODES } from './skinMetricCodes.js'
import { recordShadowSession, lookupShadowSession, extractIdentity } from './shadowSessions.js'
import { verifyLegacyLogin } from './legacyAuth.js'
import { createOwnSession, lookupOwnSession } from './ownSessions.js'

const router = Router()

const REMOTE_API   = 'http://47.89.254.85:9344'
const SKIN_API     = 'https://aisiausa.umersoft.com:9351'

// TTL rules (seconds) — matched against the API path
const TTL_RULES = [
  { match: 'GetProductList',                  ttl: 30 * 60  },
  { match: 'GetCfyHyxxkList',                 ttl:  5 * 60  },
  { match: 'GetHyxxkList',                    ttl:  5 * 60  },
  { match: 'GetHyxxkByHyid',                  ttl: 60 * 60  },
  { match: 'GetYg2jss',                       ttl: 60 * 60  },
  { match: 'GetGkmsItems',                    ttl: 10 * 60  },
  { match: 'GetSkinMeasurement',              ttl: 24 * 3600 },
  { match: 'GetFacePhotosNew',                ttl: 24 * 3600 },
  { match: 'GetReportResultItemNew',          ttl: 24 * 3600 },
  { match: 'GetPfjcResultItem',               ttl: 24 * 3600 },
  { match: 'GetCfxxkByCffz',                  ttl: 24 * 3600 },
  { match: 'GetCfzbResultItem',               ttl: 24 * 3600 },
  { match: 'GetSysBlpzk',                     ttl: 60 * 60  },
  { match: 'GetCfzbJcxskZ',                   ttl: 60 * 60  },
  { match: 'GetDetectionKnowledgeListEx',     ttl: 60 * 60  },
  { match: 'GetCorrespondingProductsListEx',  ttl: 60 * 60  },
  { match: 'GetCpgxlxItems',                  ttl: 60 * 60  },
]
const DEFAULT_TTL = 10 * 60

function getTtl(apiPath) {
  for (const rule of TTL_RULES) {
    if (apiPath.includes(rule.match)) return rule.ttl
  }
  return DEFAULT_TTL
}

// Volatile params that change per-request and must be stripped from cache keys
const VOLATILE_PARAMS = ['_t', '_', 'timestamp', 'nonce', 'rand', 'cb']

function stableCacheKey(targetBase, apiPath, query) {
  const q = { ...query }
  VOLATILE_PARAMS.forEach(k => delete q[k])
  // Also strip _t from JSON-encoded params (e.g. ?json={"_t":1234,...})
  if (q.json) {
    try {
      const parsed = JSON.parse(q.json)
      VOLATILE_PARAMS.forEach(k => delete parsed[k])
      q.json = JSON.stringify(parsed)
    } catch {}
  }
  const qs = new URLSearchParams(
    Object.keys(q).sort().map(k => [k, q[k]])
  ).toString()
  return `GET:${targetBase}${apiPath}${qs ? '?' + qs : ''}`
}

// Invalidation map: if a POST path contains these strings, clear related GET caches
const INVALIDATION_MAP = [
  { trigger: 'Cpxxk',      pattern: 'GetProductList'     },
  { trigger: 'CpxxkList',  pattern: 'GetProductList'     },
  { trigger: 'Hyxxk',      pattern: 'GetHyxxk'           },
  { trigger: 'Member',     pattern: 'GetHyxx'            },
  { trigger: 'Ygxxk',      pattern: 'GetYg2jss'          },
  { trigger: 'Jcxskz',     pattern: 'GetCfzbJcxskZ'      },
  { trigger: 'Blpzk',      pattern: 'GetSysBlpzk'        },
  { trigger: 'Jczsk',      pattern: 'GetDetectionKnowledge' },
  { trigger: 'Jcdycpgx',   pattern: 'GetCorresponding'   },
  { trigger: 'PfjcDxsz',   pattern: 'GetCfzbResultItem'  },
]

function buildHeaders(req) {
  const headers = { 'Content-Type': 'application/json' }
  if (req.headers.authorization) headers['Authorization'] = req.headers.authorization
  return headers
}

function checkReportCompleteness(data) {
  const issues = []
  const report = data?.api_data ?? data
  const sc = report?.sc?.ScoresSc
  const bc = report?.bc?.ScoresBc
  if (!Array.isArray(sc) || sc.length === 0) issues.push('sc.ScoresSc missing/empty')
  if (!Array.isArray(bc) || bc.length === 0) issues.push('bc.ScoresBc missing/empty')
  const items = [...(sc || []), ...(bc || [])]
  const seenCodes = new Set(items.map(i => i.jclx))
  const missingCodes = CANONICAL_JCLX_CODES.filter(c => !seenCodes.has(c))
  if (missingCodes.length > 0) issues.push(`missing jclx codes: ${missingCodes.join(',')}`)
  const badValues = items.filter(i => i.jcz == null || isNaN(parseFloat(i.jcz)))
  if (badValues.length > 0) issues.push(`${badValues.length} item(s) with unparseable jcz`)
  return issues
}

// Fase A — solo observabilidad. No modifica req/res, no bloquea nada.
// Se llama al principio de proxyGet/proxyPost para que quede contabilizada
// absolutamente toda request (cache hit, cache miss, o error), no solo las
// que llegan a golpear el dispositivo real.
function logObservability(req, apiPath, query) {
  try {
    const auth = req.headers.authorization || ''
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null
    const shadow = lookupShadowSession(token)
    const own = !shadow ? lookupOwnSession(token) : null
    const sessionType = shadow ? 'aisia' : (own ? 'legacy' : 'none')
    const expected = shadow?.jgbm ?? own?.jgbm
    const { jgbm: sentJgbm } = extractIdentity(query)
    const jgbmMatch = expected
      ? (sentJgbm ? String(sentJgbm === expected) : 'n/a')
      : 'n/a'
    console.log(
      `[Observability] ${req.method} ${apiPath} | token=${token ? 'presente' : 'ausente'} | ` +
      `session=${sessionType} | jgbm_match=${jgbmMatch}`
    )
  } catch (err) {
    console.error('[Observability] error al registrar (no afecta la respuesta):', err.message)
  }
}

function buildMultipartHeaders(req) {
  const headers = {}
  if (req.headers.authorization) headers['Authorization'] = req.headers.authorization
  if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type']
  if (req.headers['content-length']) headers['Content-Length'] = req.headers['content-length']
  return headers
}

async function proxyGet(targetBase, apiPath, query, req, res) {
  logObservability(req, apiPath, query)

  const qs = new URLSearchParams(query).toString()
  const url = `${targetBase}${apiPath}${qs ? '?' + qs : ''}`
  const cacheKey = stableCacheKey(targetBase, apiPath, query)

  // Skip cache for login
  const skipCache = apiPath.includes('Login') || apiPath.includes('login')

  if (!skipCache) {
    const cached = getCached(cacheKey)
    if (cached !== null) {
      console.log(`[Cache HIT] ${apiPath}`)
      return res.json(cached)
    }
  }

  console.log(`[Cache MISS] GET ${apiPath}`)
  try {
    const response = await fetch(url, { headers: buildHeaders(req), signal: AbortSignal.timeout(30_000) })
    const data = await response.json()
    if (apiPath.includes('webmanage/Login') && data?.api_data?.access_token) {
      // Solo tras una respuesta real y exitosa de AISIA — nunca para el bypass client-side.
      recordShadowSession(data.api_data.access_token, {
        username: query.username,
        jgbm: data.api_data.jgbm,
        rybm: data.api_data.rybm,
      })
    }
    if (apiPath.includes('GetReportResultItemNew')) {
      const issues = checkReportCompleteness(data)
      if (issues.length > 0) {
        console.warn(`[Completeness] ${apiPath} incomplete: ${issues.join('; ')}`)
      }
    }
    if (!skipCache && response.ok) {
      setCached(cacheKey, data, getTtl(apiPath))
    }
    res.status(response.status).json(data)
  } catch (err) {
    console.error(`[Proxy GET error] GET ${apiPath}:`, err.message)
    res.status(502).json({ success: false, error: 'Remote API unreachable', detail: err.message })
  }
}

async function proxyPost(targetBase, apiPath, query, req, res) {
  logObservability(req, apiPath, query)

  const qs = new URLSearchParams(query).toString()
  const url = `${targetBase}${apiPath}${qs ? '?' + qs : ''}`

  console.log(`[Proxy POST] POST ${apiPath}`)

  const contentType = req.headers['content-type'] || ''
  const isMultipart = contentType.includes('multipart/form-data')

  try {
    let response

    if (isMultipart) {
      // For file uploads: pass the raw stream with original headers
      console.log(`[Proxy POST] Multipart detected, streaming raw body`)
      response = await fetch(url, {
        method: 'POST',
        headers: buildMultipartHeaders(req),
        body: req,  // pipe the raw request stream
        duplex: 'half',
      })
    } else {
      response = await fetch(url, {
        method: 'POST',
        headers: buildHeaders(req),
        body: JSON.stringify(req.body),
      })
    }

    const data = await response.json()

    // Invalidate related caches on success
    if (response.ok) {
      for (const { trigger, pattern } of INVALIDATION_MAP) {
        if (apiPath.includes(trigger)) {
          const deleted = invalidatePattern(pattern)
          if (deleted > 0) console.log(`[Cache invalidated] pattern="${pattern}" (${deleted} entries)`)
        }
      }
    }

    res.status(response.status).json(data)
  } catch (err) {
    console.error(`[Proxy POST error] POST ${apiPath}:`, err.message)
    res.status(502).json({ success: false, error: 'Remote API unreachable', detail: err.message })
  }
}

// ─── /remote-api/* ───────────────────────────────────────────────────────────

// Ruta específica de Login — DEBE ir antes del wildcard de abajo para que
// Express la intercepte a ella primero (match por orden de registro).
router.get('/remote-api/api/webmanage/Login', (req, res) => {
  const legacy = verifyLegacyLogin(req.query.username, req.query.password)
  if (legacy) {
    logObservability(req, '/api/webmanage/Login', req.query)
    const session = createOwnSession({ username: req.query.username, ...legacy })
    console.log(`[LegacyLogin] sesión propia creada (role=${legacy.role})`)
    return res.json({
      api_code: '1',
      api_message: 'Api调用成功',
      api_data: { access_token: session.token, jgbm: legacy.jgbm, rybm: legacy.rybm },
      HasError: false,
      success: true,
    })
  }
  // No es cuenta legacy → comportamiento EXACTAMENTE igual al actual
  // (incluye la shadow session de Fase A, dentro de proxyGet).
  return proxyGet(REMOTE_API, '/api/webmanage/Login', req.query, req, res)
})

router.get('/remote-api/*', (req, res) => {
  const apiPath = '/' + req.params[0]
  proxyGet(REMOTE_API, apiPath, req.query, req, res)
})

router.post('/remote-api/*', (req, res) => {
  const apiPath = '/' + req.params[0]
  proxyPost(REMOTE_API, apiPath, req.query, req, res)
})

// ─── /skin-api/* ─────────────────────────────────────────────────────────────

router.get('/skin-api/*', (req, res) => {
  const apiPath = '/' + req.params[0]
  proxyGet(SKIN_API, apiPath, req.query, req, res)
})

router.post('/skin-api/*', (req, res) => {
  const apiPath = '/' + req.params[0]
  proxyPost(SKIN_API, apiPath, req.query, req, res)
})

// ─── Cache management endpoints ───────────────────────────────────────────────

router.get('/cache/stats', (_req, res) => {
  res.json(getStats())
})

router.post('/cache/prune', (_req, res) => {
  const expired = pruneExpired()
  const capped = enforceMaxSize()
  console.log(`[Cache] Prune: ${expired} expired + ${capped} excess removed`)
  res.json({ success: true, expired, capped, stats: getStats() })
})

router.post('/cache/sync', (_req, res) => {
  const deleted = clearAll()
  console.log(`[Cache] Full clear: ${deleted} entries removed`)
  res.json({ success: true, deleted })
})

export default router
