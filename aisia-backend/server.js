/**
 * AISIA Backend Server
 * Handles recommended products extraction from HTML
 */

import express from 'express'
import cors from 'cors'
import compression from 'compression'
import path from 'path'
import { fileURLToPath } from 'url'
import { extractRecommendedProducts } from './extractProducts.js'
import rutinasRouter from './routes/rutinas.js'
import skinPredictionRouter from './routes/skinPrediction.js'
import measurementRoomsRouter from './routes/measurementRooms.js'
import dermoPatientsRouter from './routes/dermoPatients.js'
import cacheProxy from './cacheProxy.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Load private runtime secrets from .env when available.
process.loadEnvFile?.(path.join(__dirname, '.env'))

const app = express()
const PORT = process.env.PORT || 9345

// Trust Nginx proxy — permite req.protocol = 'https' y req.ip real
app.set('trust proxy', 1)

// Middleware
app.use(compression())
app.use(cors())
// Skip json/urlencoded parsing for multipart requests (file uploads) so raw stream stays intact for proxying
app.use((req, res, next) => {
  const ct = req.headers['content-type'] || ''
  if (ct.includes('multipart/form-data')) return next()
  express.json({ limit: '50mb' })(req, res, next)
})
app.use((req, res, next) => {
  const ct = req.headers['content-type'] || ''
  if (ct.includes('multipart/form-data')) return next()
  express.urlencoded({ limit: '50mb', extended: true })(req, res, next)
})

// Enable CORS for all origins
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    res.sendStatus(200)
  } else {
    next()
  }
})

// Servir AISIA frontend (Vite build) — assets hashed con cache largo, HTML sin cache
const aisiaDistDir = path.join(__dirname, '../aisia-frontend/dist')
app.use('/aisia', express.static(aisiaDistDir, {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
    } else {
      // Vite genera filenames con hash → safe para cache largo
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    }
  }
}))
// SPA fallback: any /aisia/* path not matched → serve index.html
app.get('/aisia/*', (_req, res) => {
  res.sendFile(path.join(aisiaDistDir, 'index.html'))
})
app.get('/aisia', (_req, res) => {
  res.sendFile(path.join(aisiaDistDir, 'index.html'))
})

// Servir facedetect (face-api.js models y scripts)
const facedetectDir = path.join(__dirname, '../facedetect')
app.use('/facedetect', express.static(facedetectDir, {
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'public, max-age=86400')
  }
}))

// Servir Dermo ATI app
const dermoAtiDir = path.join(__dirname, '../dermo-ati')
app.use('/dermo-ati', express.static(dermoAtiDir, {
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
  }
}))

// Servir archivos estáticos de rutinas
const rutinasPublicDir = path.join(__dirname, '../public/rutinas')
const skinPredictionPublicDir = path.join(__dirname, 'generated/skin-predictions')
app.use('/api/generated/skin-predictions', express.static(skinPredictionPublicDir))
app.use('/rutinas/skin-predictions', express.static(skinPredictionPublicDir))
app.use('/rutinas', express.static(rutinasPublicDir, {
  setHeaders: (res, filePath) => {
    const lowerFilePath = filePath.toLowerCase()

    if (lowerFilePath.endsWith('.apk')) {
      const safeFilename = path.basename(filePath).replace(/"/g, '')
      res.setHeader('Content-Type', 'application/vnd.android.package-archive')
      res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`)
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('Cache-Control', 'public, max-age=300')
      return
    }

    if (lowerFilePath.endsWith('.html')) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.setHeader('Cache-Control', 'public, max-age=300')
      return
    }

    if (!lowerFilePath.endsWith('.pdf')) return

    const safeFilename = path.basename(filePath).replace(/"/g, '')
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `inline; filename="${safeFilename}"`)
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Cache-Control', 'public, max-age=300')
  },
}))

// Servir página de descarga de la app AISIA (para el QR de la tienda)
const descargarAppDir = path.join(__dirname, 'public/descargar-app')
app.use('/descargar-app', express.static(descargarAppDir, {
  setHeaders: (res, filePath) => {
    const lowerFilePath = filePath.toLowerCase()

    if (lowerFilePath.endsWith('.apk')) {
      const safeFilename = path.basename(filePath).replace(/"/g, '')
      res.setHeader('Content-Type', 'application/vnd.android.package-archive')
      res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`)
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('Cache-Control', 'public, max-age=300')
      return
    }

    if (lowerFilePath.endsWith('.html')) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.setHeader('Cache-Control', 'public, max-age=300')
    }
  },
}))

// Registrar rutas de rutinas
app.use('/api/rutinas', rutinasRouter)
app.use('/api/skin-prediction', skinPredictionRouter)
app.use('/api/measurement-rooms', measurementRoomsRouter)
app.use('/api/dermo-patients', dermoPatientsRouter)

// Cache proxy: /remote-api/* and /skin-api/*
app.use('/', cacheProxy)

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    service: 'AISIA Backend API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      extractProducts: 'POST /extract-recommended-products',
      rutinas: '/api/rutinas',
      cacheStats: '/cache/stats',
      remoteApi: '/remote-api/*',
      skinApi: '/skin-api/*'
    }
  })
})

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Extract recommended products endpoint
app.post('/extract-recommended-products', async (req, res) => {
  try {
    const { html } = req.body

    // Validate input
    if (!html || typeof html !== 'string') {
      return res.status(400).json({
        success: false,
        products: [],
        error: 'Invalid input: html string is required',
      })
    }

    // Extract products
    const products = extractRecommendedProducts(html)

    res.json({
      success: true,
      products,
    })
  } catch (error) {
    console.error('[POST /extract-recommended-products] Error:', error)
    res.status(500).json({
      success: false,
      products: [],
      error: error.message || 'Internal server error',
    })
  }
})

// Extract from legacy page endpoint (avoids CORS)
app.post('/extract-from-legacy-page', async (req, res) => {
  try {
    const { legacyUrl } = req.body
    console.log('[Backend] Extrayendo de:', legacyUrl)

    if (!legacyUrl) {
      return res.json({ success: false, error: 'legacyUrl requerida' })
    }

    // Fetch a la página legacy
    const response = await fetch(legacyUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    })

    if (!response.ok) {
      return res.json({ success: false, error: `HTTP ${response.status}` })
    }

    const html = await response.text()

    // Usar la función extractRecommendedProducts que ya existe
    const products = extractRecommendedProducts(html)

    console.log('[Backend] ✅ Extraídos', products.length, 'productos')
    res.json({ success: true, products })
  } catch (error) {
    console.error('[Backend] Error:', error.message)
    res.json({ success: false, error: error.message })
  }
})

// Diagnóstico temporal: el frontend reporta errores JS + User-Agent aquí (se ven en pm2).
app.get('/api/clientlog', (req, res) => {
  console.log('[CLIENTLOG]', String(req.query.m || '').slice(0, 600))
  res.status(204).end()
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
  })
})

// Start server
app.listen(PORT, () => {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('🚀 AISIA Backend Server running on port', PORT)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📍 Health check: http://localhost:' + PORT + '/health')
  console.log('📍 Extract products: POST http://localhost:' + PORT + '/extract-recommended-products')
  console.log('📍 Extract from legacy: POST http://localhost:' + PORT + '/extract-from-legacy-page')
  console.log('')
  console.log('📋 RUTINAS ENDPOINTS:')
  console.log('📍 Generar rutina: POST http://localhost:' + PORT + '/api/rutinas/generar')
  console.log('📍 Listar rutinas: GET http://localhost:' + PORT + '/api/rutinas/listar')
  console.log('📍 Eliminar rutina: DELETE http://localhost:' + PORT + '/api/rutinas/:filename')
  console.log('📍 PDFs públicos: http://localhost:' + PORT + '/rutinas/')
  console.log('')
  console.log('🗄️  CACHE PROXY ENDPOINTS:')
  console.log('📍 API principal: http://localhost:' + PORT + '/remote-api/<path>')
  console.log('📍 Skin analysis: http://localhost:' + PORT + '/skin-api/<path>')
  console.log('📍 Cache stats:   GET  http://localhost:' + PORT + '/cache/stats')
  console.log('📍 Limpiar cache: POST http://localhost:' + PORT + '/cache/sync')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
})
