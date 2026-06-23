/**
 * exportDermoML.js
 * Export all dermo records with real skin image analysis for ML training data.
 *
 * For each patient:
 *   1. Fetches their scan report (metrics + image URLs)
 *   2. Downloads white-light photo and per-metric dimension images
 *   3. Runs pixel-level analysis on every image (texture, pigment, pores, UV, etc.)
 *   4. Merges dermo-system scores with visual pixel analysis
 *   5. Exports a unified JSON ready for the mobile app ML engine
 *
 * Output: dermo-ati/data/ml-data.js
 * Run: node aisia-backend/scripts/exportDermoML.js
 */

import { fileURLToPath } from 'url'
import path from 'path'
import fs from 'fs/promises'
import { existsSync, mkdirSync } from 'fs'
import { analyzeAllImages } from './imageAnalyzer.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const TOKEN = process.env.DERMO_API_TOKEN
const JGBM = process.env.DERMO_API_JGBM
const BASE = process.env.DERMO_API_BASE_URL || 'http://localhost:9345'

if (!TOKEN || !JGBM) {
  console.error('Missing required env vars. Set DERMO_API_TOKEN and DERMO_API_JGBM before running this script.')
  process.exit(1)
}

// Cache dir for downloaded images (avoids re-downloading on re-runs)
const IMG_CACHE = path.join(__dirname, '../../dermo-ati/data/img-cache')
mkdirSync(IMG_CACHE, { recursive: true })

// ─── Metric name normalizer ─────────────────────────────────────────────────

function mapMetric(jcmc) {
  const n = (jcmc || '').toLowerCase().trim()
  if (n.includes('arruga')) return 'arrugas'
  if (n.includes('textura')) return 'textura'
  if (n.includes('mancha') && n.includes('color')) return 'manchaColor'
  if (n.includes('mancha') && n.includes('uv')) return 'manchasUV'
  if (n.includes('pigmento') || n.includes('pigmen')) return 'pigmento'
  if (n.includes('sensibilidad') || n.includes('sensib')) return 'sensibilidad'
  if (n.includes('sebo') && (n.includes(' t') || n.endsWith('t'))) return 'seboT'
  if (n.includes('sebo') && (n.includes(' u') || n.endsWith('u'))) return 'seboU'
  if (n.includes('poro') && !n.includes('porfirina')) return 'poros'
  if (n.includes('porfirina') || n.includes('porfir')) return 'porfirina'
  if (n.includes('acn') && n.includes('uv')) return 'acneUV'
  if (n.includes('acn')) return 'acne'
  if (n.includes('humedad') || n.includes('hidrat')) return 'humedad'
  if (n.includes('punto') || n.includes('negro') || n.includes('black')) return 'puntosNegros'
  if (n.includes('color') && n.includes('piel')) return 'colorPiel'
  return null
}

// ─── API fetchers ────────────────────────────────────────────────────────────

async function fetchAllPatients() {
  let all = []
  let page = 1
  while (true) {
    const payload = { lrjgbm: JGBM, lrrybm: JGBM, PageSize: 50, CurrentPage: page }
    const json = encodeURIComponent(JSON.stringify(payload))
    const res = await fetch(`${BASE}/remote-api/api/Mojing/GetCfyHyxxkList?json=${json}`, {
      headers: { Authorization: `Bearer ${TOKEN}` }
    })
    const data = await res.json()
    const list = data?.api_data?.Hyxxks || data?.api_data || []
    if (!Array.isArray(list) || list.length === 0) break
    all = all.concat(list)
    console.log(`  Página ${page}: ${list.length} registros (total: ${all.length})`)
    if (list.length < 50) break
    page++
  }
  return all
}

async function fetchReport(cfxh) {
  try {
    const res = await fetch(`${BASE}/skin-api/api/MoJing/GetReportResultItemNew?cfxh=${cfxh}&xtyy=Spanish`, {
      headers: { Authorization: `Bearer ${TOKEN}` }
    })
    const data = await res.json()
    return data?.api_data || null
  } catch { return null }
}

// ─── Image downloader with local cache ─────────────────────────────────────

/**
 * Download an image URL and return its Buffer.
 * Uses a local file cache keyed by a hash of the URL to avoid repeat downloads.
 */
async function downloadImage(url, cacheKey) {
  if (!url) return null

  const safeKey = cacheKey.replace(/[^a-z0-9_-]/gi, '_').substring(0, 80)
  const cachePath = path.join(IMG_CACHE, `${safeKey}.jpg`)

  // Return from cache if already downloaded
  if (existsSync(cachePath)) {
    try {
      return await fs.readFile(cachePath)
    } catch { /* fall through to re-download */ }
  }

  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'DermoML/1.0 (image analysis)' },
      signal: AbortSignal.timeout(20000)
    })
    if (!res.ok) return null

    const arrayBuf = await res.arrayBuffer()
    const buf = Buffer.from(arrayBuf)

    if (buf.length < 500) return null  // reject tiny/invalid images

    // Cache it
    await fs.writeFile(cachePath, buf)
    return buf
  } catch {
    return null
  }
}

// ─── Load existing records from ml-data.js ──────────────────────────────────

async function loadExistingRecords(outPath) {
  try {
    const content = await fs.readFile(outPath, 'utf8')
    const match = content.match(/window\.DERMO_ML_DATA\s*=\s*(\[.*\]);?\s*$/s)
    if (!match) return []
    return JSON.parse(match[1])
  } catch {
    return []
  }
}

// ─── Main export loop ────────────────────────────────────────────────────────

async function main() {
  console.log('=== DermoML — Export con análisis de imagen real ===')

  const outPath = path.join(__dirname, '../../dermo-ati/data/ml-data.js')

  // Load already-processed records to skip them
  const existingRecords = await loadExistingRecords(outPath)
  const existingCfxh = new Set(existingRecords.map(r => r.cfxh))
  if (existingRecords.length > 0)
    console.log(`↻ ${existingRecords.length} registros existentes — solo nuevos serán procesados\n`)

  console.log('Fetching pacientes...')
  const patients = await fetchAllPatients()
  console.log(`Total pacientes: ${patients.length}\n`)

  const records = []
  let processed = 0
  let skipped = 0

  for (const p of patients) {
    if (!p.cfxh) continue

    // Skip already-processed records
    if (existingCfxh.has(p.cfxh)) {
      skipped++
      continue
    }

    const age = parseInt(p.nl || p.age || 0)
    if (!age || age < 5 || age > 99) continue

    process.stdout.write(`  [${++processed}] cfxh=${p.cfxh} age=${age}...`)

    // ── 1. Fetch report from API ──────────────────────────────────────────
    const report = await fetchReport(p.cfxh)
    if (!report) { console.log(' sin reporte'); skipped++; continue }

    // ── 2. Extract numeric metrics from SC (surface) and BC (deep) ────────
    const surface = {}
    const deep = {}
    const scScores = report?.sc?.ScoresSc || []
    scScores.forEach(item => {
      const key = mapMetric(item.jcmc)
      if (key) surface[key] = Math.min(100, Math.max(0, parseInt(item.jcz) || 0))
    })
    const bcScores = report?.bc?.ScoresBc || []
    bcScores.forEach(item => {
      const key = mapMetric(item.jcmc)
      if (key) deep[key] = Math.min(100, Math.max(0, parseInt(item.jcz) || 0))
    })

    const allKeys = [...Object.keys(surface), ...Object.keys(deep)]
    if (allKeys.length < 6) {
      console.log(` solo ${allKeys.length} métricas, skip`)
      skipped++
      continue
    }

    // ── 3. Collect image URLs from the report ─────────────────────────────
    //    WhiteImage = main white-light face photo
    //    Dimension[i].yx_dz = per-metric processed image
    const imageUrls = {
      white: report.WhiteImage || report.WhiteSltImage || p.HeadImage || null,
      dimensions: (report.Dimension || []).map(d => ({
        metricName: mapMetric(d.jcmc) || d.jcmc,
        score: parseInt(d.jcz) || 0,
        url: d.yx_dz || d.yx_dz_slt || null
      })).filter(d => d.url)
    }

    // ── 4. Download images (with cache) ───────────────────────────────────
    process.stdout.write(' ↓img')
    const images = { white: null, dimensions: [] }

    if (imageUrls.white) {
      const buf = await downloadImage(imageUrls.white, `${p.cfxh}_white`)
      if (buf) images.white = { buffer: buf, url: imageUrls.white }
    }

    for (const dim of imageUrls.dimensions) {
      const buf = await downloadImage(dim.url, `${p.cfxh}_${dim.metricName}`)
      if (buf) {
        images.dimensions.push({
          metricName: dim.metricName,
          score: dim.score,
          buffer: buf,
          url: dim.url
        })
      }
    }

    const imgCount = (images.white ? 1 : 0) + images.dimensions.length

    // ── 5. Run pixel-level image analysis ─────────────────────────────────
    process.stdout.write(` 🔬(${imgCount} imgs)`)
    const visualAnalysis = imgCount > 0 ? await analyzeAllImages(images) : null

    // ── 6. Build output record ─────────────────────────────────────────────
    const record = {
      // Patient demographics
      age,
      sex: p.xb === '1' ? 'M' : p.xb === '2' ? 'F' : null,
      predictedAge: parseInt(report.PredictAge) || null,

      // Dermo-system numeric scores
      surface,
      deep,

      // Global scores from the system
      systemScores: {
        health: report.jkpf ? parseInt(report.jkpf.pf) || null : null,
        beauty: report.sspf ? parseInt(report.sspf.pf) || null : null,
        overall: parseInt(report.zhjcz) || null
      },

      // Real pixel-level visual analysis
      visualAnalysis: visualAnalysis ? {
        // White-light face analysis
        whiteLight: visualAnalysis.whiteLight,
        // Per-metric dimension image analysis
        dimensions: visualAnalysis.dimensions,
        // Aggregated visual summary for quick ML feature access
        summary: visualAnalysis.summary
      } : null,

      // Image URLs (so the mobile app can display the actual photos)
      images: {
        white: imageUrls.white,
        dimensions: imageUrls.dimensions.map(d => ({
          metric: d.metricName,
          score: d.score,
          url: d.url
        }))
      },

      // Metadata
      cfxh: p.cfxh,
      captureDate: p.cfrq || null
    }

    records.push(record)
    console.log(` OK`)

    // Small delay to avoid hammering the API
    await new Promise(r => setTimeout(r, 100))
  }

  // ── 7. Save output file ─────────────────────────────────────────────────
  const allRecords = [...existingRecords, ...records]
  console.log(`\n✓ ${records.length} nuevos registros (${skipped} ya existían, total: ${allRecords.length})`)
  console.log(`✓ Análisis de imagen real incluido en ${allRecords.filter(r => r.visualAnalysis).length} registros`)

  const output = `// Auto-generated ML training data from dermo system — WITH REAL IMAGE ANALYSIS
// ${allRecords.length} patient records — DO NOT EDIT MANUALLY
// Generated: ${new Date().toISOString()}
//
// Structure per record:
//   age, sex, predictedAge         — demographics
//   surface, deep                  — dermo-system numeric metric scores (0-100)
//   systemScores                   — health/beauty/overall scores from device
//   visualAnalysis.whiteLight      — pixel analysis of white-light face photo
//   visualAnalysis.dimensions[]    — per-metric image pixel analysis
//   visualAnalysis.summary         — merged visual feature vector for ML
//   images                         — URLs to original photos
window.DERMO_ML_DATA = ${JSON.stringify(allRecords, null, 0)};
`

  await fs.writeFile(outPath, output)
  console.log(`✓ Guardado en: ${outPath}`)

  // ── 8. Print a sample of the visual analysis for verification ───────────
  const sample = records.find(r => r.visualAnalysis?.summary)
  if (sample) {
    console.log('\n=== MUESTRA DE ANÁLISIS VISUAL ===')
    console.log(`  Paciente: age=${sample.age}, sex=${sample.sex}`)
    console.log(`  Métricas dermo: ${JSON.stringify(sample.surface)}`)
    console.log(`  Visual summary: ${JSON.stringify(sample.visualAnalysis.summary, null, 2)}`)
  }
}

main().catch(console.error)
