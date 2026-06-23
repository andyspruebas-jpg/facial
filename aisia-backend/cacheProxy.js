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
import { getCached, setCached, invalidatePattern, clearAll, getStats } from './db.js'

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

function buildMultipartHeaders(req) {
  const headers = {}
  if (req.headers.authorization) headers['Authorization'] = req.headers.authorization
  if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type']
  if (req.headers['content-length']) headers['Content-Length'] = req.headers['content-length']
  return headers
}

async function proxyGet(targetBase, apiPath, query, req, res) {
  const qs = new URLSearchParams(query).toString()
  const url = `${targetBase}${apiPath}${qs ? '?' + qs : ''}`
  const cacheKey = `GET:${targetBase}${apiPath}${qs ? '?' + qs : ''}`

  // Skip cache for login
  const skipCache = apiPath.includes('Login') || apiPath.includes('login')

  if (!skipCache) {
    const cached = getCached(cacheKey)
    if (cached !== null) {
      console.log(`[Cache HIT] ${apiPath}`)
      return res.json(cached)
    }
  }

  console.log(`[Cache MISS] ${apiPath} → ${url}`)
  try {
    const response = await fetch(url, { headers: buildHeaders(req) })
    const data = await response.json()
    if (!skipCache && response.ok) {
      setCached(cacheKey, data, getTtl(apiPath))
    }
    res.status(response.status).json(data)
  } catch (err) {
    console.error(`[Proxy GET error] ${url}:`, err.message)
    res.status(502).json({ success: false, error: 'Remote API unreachable', detail: err.message })
  }
}

async function proxyPost(targetBase, apiPath, query, req, res) {
  const qs = new URLSearchParams(query).toString()
  const url = `${targetBase}${apiPath}${qs ? '?' + qs : ''}`

  console.log(`[Proxy POST] ${apiPath} → ${url}`)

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
    console.error(`[Proxy POST error] ${url}:`, err.message)
    res.status(502).json({ success: false, error: 'Remote API unreachable', detail: err.message })
  }
}

// ─── /remote-api/* ───────────────────────────────────────────────────────────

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

router.post('/cache/sync', (_req, res) => {
  const deleted = clearAll()
  console.log(`[Cache] Full clear: ${deleted} entries removed`)
  res.json({ success: true, deleted })
})

export default router
