/**
 * SkinPrediction – Proyección de envejecimiento real.
 *
 * Usa TODAS las imágenes del multispectro para extraer datos reales:
 *  • HOR_PL vs WHITE  → diferencia = pliegues/arrugas reales
 *  • UV              → zonas oscuras = manchas de pigmento solar
 *  • CROSS_PL        → textura profunda adicional
 *  • BROWN           → manchas de melanina marrón
 *  • ERYTHROID       → rojez / eritema
 *
 * Los mapas se aplican a la foto natural escalados por año.
 * Sin líneas artificiales. Sin IA generativa.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Box, Chip, CircularProgress, Slider, Stack, Typography } from '@mui/material'
import type { SkinScoreItem } from '../../types/skinAnalysis'
import { API_ENDPOINTS } from '../../config/api'
import { getCurrentBranding } from '../../utils/branding'
const ANALYSIS_SIZE  = 300   // resolución de análisis (rápida)
const RENDER_SIZE    = 700   // resolución de canvas de salida

const PHOTO_TYPE_LABELS: Record<string, string> = {
  WHITE:'Luz natural', HOR_PL:'Polarizada horizontal',
  CROSS_PL:'Polarizada cruzada', UV:'Ultravioleta',
  WOOD:'Luz de Wood', BLUE:'Luz azul', HEAT:'Termografía',
  ERYTHROID:'Eritema', BLACK:'Luz negra', BROWN:'Pigmento marrón',
}

interface SkinPredictionProps {
  recordId?: string | null
  photoUrl: string | undefined | null
  photoUrls?: Record<string, string>
  predictAge: string | number | undefined | null
  realAge: string | number | undefined | null
  patientName: string | undefined | null
  scores?: SkinScoreItem[]
  availablePhotoTypes?: string[]
}

type ConcernProfile = {
  id:string; label:string; keywords:string[]; color:string
  sources:string[]; currentCopy:string; agingCopy:string; nursingCopy:string
}
type ResolvedConcern = ConcernProfile & { matchedMetrics:string[]; severity:number }

const CONCERN_PROFILES: ConcernProfile[] = [
  { id:'wrinkles', label:'Arrugas y líneas', keywords:['arruga','wrinkle','textura','linea','surco'],
    color:'#FACC15', sources:['HOR_PL','WHITE'],
    currentCopy:'Se observan líneas finas y textura marcada en zonas de expresión. El relieve indica una pérdida gradual de elasticidad estructural.',
    agingCopy:'Sin intervención, la proyección muestra una profundización de surcos nasogenianos y consolidación de líneas dinámicas en arrugas estáticas.',
    nursingCopy:'Con estimulación de colágeno y cuidado profesional, la textura tiende a verse más densa, lisa y con surcos suavizados.' },
  { id:'pores', label:'Poros y sebo', keywords:['poro','puntos negros','sebo','grasa','oil','porfirina'],
    color:'#F97316', sources:['HOR_PL','BLUE','CROSS_PL'],
    currentCopy:'La condición actual concentra poros visibles y acumulación de sebo en zona T, lo que sugiere una actividad glandular elevada.',
    agingCopy:'La falta de control sebáceo proyecta una dilatación mayor de los poros y una textura más irregular por queratinización deficiente.',
    nursingCopy:'Con limpieza profunda y activos reguladores, el diámetro del poro se minimiza y la superficie recupera su uniformidad natural.' },
  { id:'acne', label:'Acné e inflamación', keywords:['acne','acné','bacteria','porfirina','inflam','term'],
    color:'#EF4444', sources:['CROSS_PL','BLUE','HEAT'],
    currentCopy:'Se detectan focos bacterianos y áreas propensas a inflamación activa. La microcirculación está aumentada en las zonas reactivas.',
    agingCopy:'Sin tratamiento bactericida, las lesiones pueden dejar marcas persistentes y una sensibilidad vascular crónica en la proyección.',
    nursingCopy:'Con manejo dermoestético específico, la carga bacteriana disminuye y las zonas de rojez tienden a estabilizarse significativamente.' },
  { id:'pigment', label:'Pigmentación y manchas', keywords:['mancha','pigment','melan','uv','color'],
    color:'#C084FC', sources:['UV','WOOD','BLACK','BROWN'],
    currentCopy:'La estimación muestra depósitos de melanina heterogéneos y daño solar acumulado que comienza a aflorar a la superficie.',
    agingCopy:'La proyección acentúa la coalescencia de manchas, resultando en un tono desigual y mayor evidencia de fotoenvejecimiento crónico.',
    nursingCopy:'Con fotoprotección estricta y agentes inhibidores de melanina, las manchas proyectadas se difuminan y el tono se unifica.' },
  { id:'sensitivity', label:'Sensibilidad y eritema', keywords:['sensibilidad','sensible','eritem','roj','vaso'],
    color:'#FB7185', sources:['ERYTHROID','CROSS_PL','HEAT'],
    currentCopy:'Se concentran signos de reactividad capilar en el área central. La barrera cutánea muestra indicadores de fragilidad.',
    agingCopy:'La exposición a factores estresantes sin protección proyecta una dilatación vascular más permanente y episodios de rojez frecuentes.',
    nursingCopy:'Con el fortalecimiento de la barrera cutánea y activos calmantes, la reactividad proyectada baja y la piel recupera su confort.' },
]

// ─── Analysis maps ────────────────────────────────────────────────────────────
interface AnalysisMap { data: Float32Array; W: number; H: number }

/** Sample a map with bilinear-ish interpolation at canvas (x,y) */
function sample(m: AnalysisMap, cx: number, cy: number, cW: number, cH: number): number {
  const mx = Math.min(m.W - 1, Math.max(0, Math.round((cx / cW) * m.W)))
  const my = Math.min(m.H - 1, Math.max(0, Math.round((cy / cH) * m.H)))
  return m.data[my * m.W + mx]
}

/** Lightweight box-blur (1 pass horizontal + vertical) */
function blurMap(m: AnalysisMap, r: number): AnalysisMap {
  const { data, W, H } = m
  const tmp = new Float32Array(data.length)
  const out = new Float32Array(data.length)
  // Horizontal
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = 0, c = 0
    for (let dx = -r; dx <= r; dx++) {
      const nx = x + dx
      if (nx >= 0 && nx < W) { s += data[y*W+nx]; c++ }
    }
    tmp[y*W+x] = s / c
  }
  // Vertical
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = 0, c = 0
    for (let dy = -r; dy <= r; dy++) {
      const ny = y + dy
      if (ny >= 0 && ny < H) { s += tmp[ny*W+x]; c++ }
    }
    out[y*W+x] = s / c
  }
  return { data: out, W, H }
}

/** Normalize map so max value = 1 (prevent all-zero after blurring) */
function normalizeMap(m: AnalysisMap): AnalysisMap {
  let mx = 0
  for (let i = 0; i < m.data.length; i++) if (m.data[i] > mx) mx = m.data[i]
  if (mx < 1e-6) return m
  const out = new Float32Array(m.data.length)
  for (let i = 0; i < m.data.length; i++) out[i] = m.data[i] / mx
  return { data: out, W: m.W, H: m.H }
}

function drawImageToCanvas(img: HTMLImageElement, size: number) {
  const scale = Math.min(1, size / Math.max(img.naturalWidth, img.naturalHeight))
  const W = Math.round(img.naturalWidth * scale)
  const H = Math.round(img.naturalHeight * scale)
  const cvs = document.createElement('canvas')
  cvs.width = W; cvs.height = H
  const ctx = cvs.getContext('2d')!
  ctx.drawImage(img, 0, 0, W, H)
  return { ctx, W, H, data: ctx.getImageData(0, 0, W, H).data }
}

function toLuma(r: number, g: number, b: number) {
  return (r * 0.299 + g * 0.587 + b * 0.114) / 255
}

/**
 * Wrinkle map: HOR_PL vs WHITE difference + Sobel on HOR_PL.
 * Where polarized light reveals texture that natural light hides = real skin creases.
 */
function buildWrinkleMap(
  whiteData: Uint8ClampedArray, horplData: Uint8ClampedArray,
  W: number, H: number,
): AnalysisMap {
  const raw = new Float32Array(W * H)
  // Part 1: difference between WHITE and HOR_PL (polarization reveals texture)
  for (let i = 0; i < raw.length; i++) {
    const b = i << 2
    const wl = toLuma(whiteData[b], whiteData[b+1], whiteData[b+2])
    const hl = toLuma(horplData[b], horplData[b+1], horplData[b+2])
    raw[i] = Math.min(1, Math.abs(wl - hl) * 5)  // amplify difference
  }
  // Part 2: Sobel on HOR_PL luma (edges = skin lines)
  const gray = new Float32Array(W * H)
  for (let i = 0; i < raw.length; i++) {
    const b = i << 2
    gray[i] = toLuma(horplData[b], horplData[b+1], horplData[b+2])
  }
  for (let y = 1; y < H-1; y++) for (let x = 1; x < W-1; x++) {
    const i = y*W+x
    const gx = -gray[(y-1)*W+(x-1)] - 2*gray[y*W+(x-1)] - gray[(y+1)*W+(x-1)]
             + gray[(y-1)*W+(x+1)] + 2*gray[y*W+(x+1)] + gray[(y+1)*W+(x+1)]
    const gy = -gray[(y-1)*W+(x-1)] - 2*gray[(y-1)*W+x] - gray[(y-1)*W+(x+1)]
             + gray[(y+1)*W+(x-1)] + 2*gray[(y+1)*W+x] + gray[(y+1)*W+(x+1)]
    raw[i] = Math.min(1, raw[i] + Math.sqrt(gx*gx+gy*gy) * 3)
  }
  return normalizeMap(blurMap({ data: raw, W, H }, 1))
}

/**
 * Spot map from UV + BROWN (+ optionally WOOD).
 * UV: pigment appears darker than surrounding skin.
 */
function buildSpotMap(
  uvData: Uint8ClampedArray | null,
  brownData: Uint8ClampedArray | null,
  W: number, H: number,
): AnalysisMap {
  const raw = new Float32Array(W * H)
  if (uvData) {
    let sum = 0
    const luma = new Float32Array(W * H)
    for (let i = 0; i < luma.length; i++) {
      const b = i << 2
      luma[i] = toLuma(uvData[b], uvData[b+1], uvData[b+2])
      sum += luma[i]
    }
    const mean = sum / luma.length
    for (let i = 0; i < luma.length; i++) {
      const dev = mean - luma[i]  // darker than average = pigment
      raw[i] += Math.max(0, Math.min(1, dev / Math.max(0.05, mean) * 3))
    }
  }
  if (brownData) {
    // BROWN image: high red channel relative to green = brown pigment
    for (let i = 0; i < raw.length; i++) {
      const b = i << 2
      const r = brownData[b] / 255, g = brownData[b+1] / 255
      const brownness = Math.max(0, (r - g) * 2)
      raw[i] = Math.min(1, raw[i] + brownness * 0.6)
    }
  }
  return normalizeMap(blurMap({ data: raw, W, H }, 3))
}

/**
 * Redness map from ERYTHROID or CROSS_PL.
 * High red channel relative to overall brightness = redness.
 */
function buildRednessMap(
  data: Uint8ClampedArray, W: number, H: number,
): AnalysisMap {
  const raw = new Float32Array(W * H)
  for (let i = 0; i < raw.length; i++) {
    const b = i << 2
    const r = data[b]/255, g = data[b+1]/255, bl = data[b+2]/255
    const avg = (r+g+bl) / 3
    raw[i] = Math.max(0, Math.min(1, (r - avg) * 3))
  }
  return normalizeMap(blurMap({ data: raw, W, H }, 5))
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const normalizeMetricName = (v: string | undefined | null) =>
  String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const parseMetricValue = (v: string|number|undefined|null): number => {
  if (typeof v==='number') return Number.isFinite(v)?v:0
  const p=parseFloat(String(v||'')); return Number.isFinite(p)?p:0
}
const clampAge = (v: number) => Math.max(15, Math.min(90, Math.round(v)))

async function proxyLoad(url: string): Promise<HTMLImageElement | null> {
  try {
    const r = await fetch(`${API_ENDPOINTS.PROXY_IMAGE}?url=${encodeURIComponent(url)}`)
    const b = await r.json() as { dataUrl?: string; success?: boolean }
    if (!b?.success || !b.dataUrl) return null
    return new Promise((res) => {
      const img = new Image()
      img.onload  = () => res(img)
      img.onerror = () => res(null)
      img.src = b.dataUrl!
    })
  } catch { return null }
}

interface Maps {
  wrinkle:  AnalysisMap | null
  spot:     AnalysisMap | null
  redness:  AnalysisMap | null
  hasData:  boolean
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function SkinPrediction({
  photoUrl, photoUrls = {},
  predictAge, realAge, patientName,
  scores = [], availablePhotoTypes = [],
}: SkinPredictionProps) {
  const branding = getCurrentBranding()
  const BRAND_FUCHSIA = branding.primary
  const mutedText = branding.id === 'farmacias-chavez' ? '#BFD3E8' : '#D0B8C8'
  const [yearDelta, setYearDelta] = useState(0)
  const [proxiedDataUrl, setProxiedDataUrl] = useState<string | null>(null)
  const [proxyLoading, setProxyLoading]     = useState(false)
  const [maps, setMaps]     = useState<Maps>({ wrinkle:null, spot:null, redness:null, hasData:false })
  const [mapsLoading, setMapsLoading] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const skinAge  = typeof predictAge==='string'?parseInt(predictAge,10):typeof predictAge==='number'?predictAge:null
  const actualAge= typeof realAge==='string'?parseInt(realAge,10):typeof realAge==='number'?realAge:null

  const availableTypes = useMemo(()=>new Set(availablePhotoTypes),[availablePhotoTypes])

  const resolvedConcerns = useMemo<ResolvedConcern[]>(()=>{
    return CONCERN_PROFILES.map((p)=>{
      const matched = scores.filter(s=>p.keywords.some(kw=>normalizeMetricName(s?.jcmc).includes(kw)))
      const severity= matched.reduce((mx,s)=>Math.max(mx,parseMetricValue(s?.jcz)),0)
      const matchedMetrics=Array.from(new Set(matched.map(s=>String(s?.jcmc||'').trim()).filter(Boolean)))
      return {...p,severity,matchedMetrics}
    }).filter(p=>p.severity>0).sort((a,b)=>b.severity-a.severity)
  },[scores])

  const visibleConcerns = resolvedConcerns.slice(0,3)
  const primaryConcern  = visibleConcerns[0]||null

  const sourcePhotoLabels = useMemo(()=>Array.from(new Set(
    visibleConcerns.flatMap(c=>c.sources)
      .filter(pt=>availableTypes.size===0||availableTypes.has(pt))
      .map(pt=>PHOTO_TYPE_LABELS[pt]||pt)
  )),[availableTypes,visibleConcerns])

  const wrinkleSev     = resolvedConcerns.find(c=>c.id==='wrinkles')?.severity??0
  const pigmentSev     = resolvedConcerns.find(c=>c.id==='pigment')?.severity??0
  const sensitivitySev = resolvedConcerns.find(c=>c.id==='sensitivity')?.severity??0

  const agingYears = Math.max(0, yearDelta)
  const treatYears = Math.max(0,-yearDelta)

  // ── Load WHITE photo via proxy ─────────────────────────────────────────────
  useEffect(()=>{
    if (!photoUrl){setProxiedDataUrl(null);return}
    let cancelled=false
    setProxyLoading(true);setProxiedDataUrl(null)
    fetch(`${API_ENDPOINTS.PROXY_IMAGE}?url=${encodeURIComponent(photoUrl)}`)
      .then(r=>r.json())
      .then((b:{dataUrl?:string;success?:boolean})=>{
        if(!cancelled&&b?.success&&b.dataUrl) setProxiedDataUrl(b.dataUrl)
      })
      .catch(()=>{})
      .finally(()=>{if(!cancelled)setProxyLoading(false)})
    return ()=>{cancelled=true}
  },[photoUrl])

  // ── Load & analyze all multispectral images ────────────────────────────────
  useEffect(()=>{
    const urls = photoUrls
    const hasAny = Object.keys(urls).some(k=>['WHITE','HOR_PL','UV','CROSS_PL','BROWN','ERYTHROID'].includes(k))
    if (!hasAny){setMaps({wrinkle:null,spot:null,redness:null,hasData:false});return}

    let cancelled=false
    setMapsLoading(true)
    setMaps({wrinkle:null,spot:null,redness:null,hasData:false})

    ;(async ()=>{
      // Load all relevant images concurrently
      const [whiteImg, horplImg, uvImg, crossImg, brownImg, erythImg] = await Promise.all([
        urls.WHITE    ? proxyLoad(urls.WHITE)    : Promise.resolve(null),
        urls.HOR_PL   ? proxyLoad(urls.HOR_PL)   : Promise.resolve(null),
        urls.UV       ? proxyLoad(urls.UV)       : Promise.resolve(null),
        urls.CROSS_PL ? proxyLoad(urls.CROSS_PL) : Promise.resolve(null),
        urls.BROWN    ? proxyLoad(urls.BROWN)    : Promise.resolve(null),
        urls.ERYTHROID? proxyLoad(urls.ERYTHROID): Promise.resolve(null),
      ])
      if (cancelled) return

      let wrinkle: AnalysisMap|null = null
      let spot:    AnalysisMap|null = null
      let redness: AnalysisMap|null = null

      // Pick reference size from first available image
      const refImg = whiteImg || horplImg || uvImg
      if (!refImg){setMaps({wrinkle,spot,redness,hasData:false});setMapsLoading(false);return}

      const scale = Math.min(1, ANALYSIS_SIZE / Math.max(refImg.naturalWidth, refImg.naturalHeight))
      const AW    = Math.round(refImg.naturalWidth  * scale)
      const AH    = Math.round(refImg.naturalHeight * scale)

      const toData = (img: HTMLImageElement|null): Uint8ClampedArray|null => {
        if (!img) return null
        const { data } = drawImageToCanvas(img, ANALYSIS_SIZE)
        return data
      }

      const whiteData = toData(whiteImg)
      const horplData = toData(horplImg)
      const uvData    = toData(uvImg)
      const brownData = toData(brownImg)
      const crossData = toData(crossImg)
      const erythData = toData(erythImg)

      // ── Wrinkle map ────────────────────────────────────────────────────────
      if (horplData) {
        const ref = whiteData || horplData
        wrinkle = buildWrinkleMap(ref, horplData, AW, AH)
        // Augment with CROSS_PL if available (reveals deeper texture)
        if (crossData) {
          const crossMap = buildWrinkleMap(ref, crossData, AW, AH)
          const combined = new Float32Array(wrinkle.data.length)
          for (let i=0;i<combined.length;i++)
            combined[i] = Math.min(1, wrinkle.data[i]*0.7 + crossMap.data[i]*0.3)
          wrinkle = { data: combined, W: AW, H: AH }
        }
      }

      // ── Spot map ───────────────────────────────────────────────────────────
      if (uvData || brownData) {
        spot = buildSpotMap(uvData, brownData, AW, AH)
      }

      // ── Redness map ────────────────────────────────────────────────────────
      if (erythData) {
        redness = buildRednessMap(erythData, AW, AH)
      } else if (crossData) {
        redness = buildRednessMap(crossData, AW, AH)
      }

      if (!cancelled) {
        setMaps({ wrinkle, spot, redness, hasData: !!(wrinkle||spot||redness) })
        setMapsLoading(false)
      }
    })()

    return ()=>{cancelled=true}
  // Only re-run if URLs actually change (by stringifying the relevant ones)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[photoUrls?.WHITE,photoUrls?.HOR_PL,photoUrls?.UV,photoUrls?.CROSS_PL,photoUrls?.BROWN,photoUrls?.ERYTHROID])

  // ── Draw canvas ─────────────────────────────────────────────────────────────
  const drawCanvas = useCallback(()=>{
    const canvas = canvasRef.current
    if (!canvas||!proxiedDataUrl) return

    const img = new Image()
    img.onload = ()=>{
      const scale = Math.min(1, RENDER_SIZE/Math.max(img.naturalWidth,img.naturalHeight))
      const W = Math.round(img.naturalWidth*scale)
      const H = Math.round(img.naturalHeight*scale)
      canvas.width=W; canvas.height=H
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.drawImage(img,0,0,W,H)

      // ── Effective intensities ──────────────────────────────────────────────
      // Scale: at +10 years → full effect visible; at 0 → baseline from scores only
      const yearFactor = agingYears / 10   // 0..1
      const treatFactor= treatYears / 10   // 0..1

      // Wrinkle: based on score + year progression
      const wrinkleStr = Math.max(0, Math.min(1,
        (wrinkleSev/100)*0.40 + yearFactor*0.60 - treatFactor*0.50))

      // Spot: based on pigment score + year
      const spotStr = Math.max(0, Math.min(1,
        (pigmentSev/100)*0.40 + yearFactor*0.60 - treatFactor*0.50))

      // Redness
      const redStr = Math.max(0, Math.min(1,
        (sensitivitySev/100)*0.35 + yearFactor*0.20 - treatFactor*0.25))

      // ── Apply wrinkle/texture map ──────────────────────────────────────────
      if (maps.wrinkle && wrinkleStr > 0.02) {
        const id = ctx.getImageData(0,0,W,H)
        const d  = id.data
        for (let y=0;y<H;y++) for (let x=0;x<W;x++) {
          const i = (y*W+x)<<2
          const t = sample(maps.wrinkle,x,y,W,H) * wrinkleStr
          if (t<0.02) continue
          // Darken = shadow/depth of skin fold. Warm shadow (brown-ish).
          d[i]  =Math.max(0,d[i]  -Math.round(t*70))
          d[i+1]=Math.max(0,d[i+1]-Math.round(t*58))
          d[i+2]=Math.max(0,d[i+2]-Math.round(t*42))
        }
        ctx.putImageData(id,0,0)
      }

      // ── Apply spot map ─────────────────────────────────────────────────────
      if (maps.spot && spotStr > 0.02) {
        const id = ctx.getImageData(0,0,W,H)
        const d  = id.data
        for (let y=0;y<H;y++) for (let x=0;x<W;x++) {
          const i = (y*W+x)<<2
          const s = sample(maps.spot,x,y,W,H) * spotStr
          if (s<0.02) continue
          // Warm brown tint: +R, -G, -B
          d[i]  =Math.min(255,d[i]  +Math.round(s*45))
          d[i+1]=Math.max(0,  d[i+1]-Math.round(s*22))
          d[i+2]=Math.max(0,  d[i+2]-Math.round(s*35))
        }
        ctx.putImageData(id,0,0)
      }

      // ── Apply redness map ──────────────────────────────────────────────────
      if (maps.redness && redStr > 0.02) {
        const id = ctx.getImageData(0,0,W,H)
        const d  = id.data
        for (let y=0;y<H;y++) for (let x=0;x<W;x++) {
          const i = (y*W+x)<<2
          const r = sample(maps.redness,x,y,W,H) * redStr
          if (r<0.02) continue
          d[i]  =Math.min(255,d[i]  +Math.round(r*40))
          d[i+1]=Math.max(0,  d[i+1]-Math.round(r*10))
          d[i+2]=Math.max(0,  d[i+2]-Math.round(r*10))
        }
        ctx.putImageData(id,0,0)
      }

      // ── Skin grain (aging texture) ─────────────────────────────────────────
      if (agingYears >= 2) {
        const grain = Math.min(20, agingYears * 1.8)
        const id = ctx.getImageData(0,0,W,H)
        const d  = id.data
        let seed = 271828182
        const rng = ()=>{ seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/0x100000000 }
        for (let i=0;i<d.length;i+=4) {
          const n=(rng()-0.5)*grain
          d[i]  =Math.max(0,Math.min(255,d[i]  +n))
          d[i+1]=Math.max(0,Math.min(255,d[i+1]+n*0.82))
          d[i+2]=Math.max(0,Math.min(255,d[i+2]+n*0.60))
        }
        ctx.putImageData(id,0,0)
      }
    }
    img.src = proxiedDataUrl
  },[proxiedDataUrl,yearDelta,maps,wrinkleSev,pigmentSev,sensitivitySev,agingYears,treatYears])

  useEffect(()=>{drawCanvas()},[drawCanvas])

  // ── CSS filter global aging ────────────────────────────────────────────────
  const cssFilter = useMemo(()=>{
    if (agingYears>0){
      const sepia  =Math.min(0.28,agingYears*0.028).toFixed(3)
      const contr  =(1+agingYears*0.016).toFixed(3)
      const bright =Math.max(0.74,1-agingYears*0.015).toFixed(3)
      const sat    =Math.max(0.62,1-agingYears*0.019).toFixed(3)
      return `contrast(${contr}) brightness(${bright}) sepia(${sepia}) saturate(${sat})`
    }
    if (treatYears>0){
      const bright =Math.min(1.10,1+treatYears*0.010).toFixed(3)
      const sat    =Math.min(1.12,1+treatYears*0.012).toFixed(3)
      const contr  =Math.max(0.90,1-treatYears*0.010).toFixed(3)
      return `brightness(${bright}) saturate(${sat}) contrast(${contr})`
    }
    return 'none'
  },[agingYears,treatYears])

  if (!photoUrl) return null

  const isNursing = yearDelta<0
  const isCurrent = yearDelta===0
  const statusLabel = isCurrent?'Condición Actual'
    :isNursing?`Con ${treatYears} año${treatYears!==1?'s':''} de tratamiento`
    :`En ${agingYears} año${agingYears!==1?'s':''} sin tratamiento`
  const statusColor = isCurrent?'#eab308':isNursing?'#10b981':'#ef4444'
  const statusBg    = isCurrent?'rgba(234,179,8,0.15)':isNursing?'rgba(16,185,129,0.15)':'rgba(239,68,68,0.15)'
  const projectedAge= clampAge((skinAge||actualAge||30)+yearDelta)

  const conditionSummary = (()=>{
    if (!primaryConcern){
      if(isCurrent)return'No hay suficientes métricas para estimar una condición dominante.'
      if(isNursing) return'Proyección de mejora con cuidado profesional continuo.'
      return'Proyección de envejecimiento natural año a año.'
    }
    if(isCurrent)return primaryConcern.currentCopy
    if(isNursing) return primaryConcern.nursingCopy
    return primaryConcern.agingCopy
  })()

  const dominantLabel = primaryConcern
    ?`${primaryConcern.label}${visibleConcerns[1]?` + ${visibleConcerns[1].label}`:''}`
    :'Condición balanceada'

  const marks=[
    {value:-10,label:'-10a'},{value:-5,label:'-5a'},
    {value:0,label:'Hoy'},{value:5,label:'+5a'},{value:10,label:'+10a'},
  ]

  return (
    <Box sx={{width:'100%'}}>
      <Box sx={{display:'flex',justifyContent:'center',mb:{xs:1,sm:2}}}>
        <Chip label={statusLabel} sx={{bgcolor:statusBg,color:statusColor,
          fontWeight:700,fontSize:{xs:'0.75rem',sm:'0.95rem'},height:{xs:28,sm:36},border:`1px solid ${statusColor}`}}/>
      </Box>

      <Box sx={{display:'flex',justifyContent:'center',mb:{xs:1,sm:2}}}>
      <Box sx={{
        position:'relative',
        width:{xs:'62%',sm:360,md:500},
        borderRadius:3,overflow:'hidden',
        border:`2px solid ${statusColor}`,boxShadow:`0 0 20px ${statusColor}40`,
        transition:'border-color 0.3s,box-shadow 0.3s',bgcolor:'#09050B',
        flexShrink:0,
      }}>
        {/* Fallback */}
        <Box component="img" src={photoUrl} alt={patientName||'Predicción'} sx={{
          width:'100%',height:'auto',display:'block',
          visibility:proxiedDataUrl?'hidden':'visible',
          position:proxiedDataUrl?'absolute':'relative',inset:0,
        }}/>

        {/* Canvas */}
        {proxiedDataUrl&&(
          <Box ref={canvasRef} component="canvas" sx={{
            width:'100%',height:'auto',display:'block',
            filter:cssFilter,transition:'filter 0.25s ease',
          }}/>
        )}

        {/* Loaders */}
        {proxyLoading&&!proxiedDataUrl&&(
          <Box sx={{position:'absolute',inset:0,display:'flex',
            alignItems:'center',justifyContent:'center',bgcolor:'rgba(0,0,0,0.35)'}}>
            <CircularProgress size={28} sx={{color:'#fff'}}/>
          </Box>
        )}
        {mapsLoading&&proxiedDataUrl&&(
          <Box sx={{
            position:'absolute',bottom:46,left:'50%',transform:'translateX(-50%)',
            bgcolor:'rgba(0,0,0,0.65)',backdropFilter:'blur(6px)',
            borderRadius:2,px:1.5,py:0.4,display:'flex',alignItems:'center',gap:0.8,
          }}>
            <CircularProgress size={10} sx={{color:'#A0227D'}}/>
            <Typography sx={{color:'#fff',fontSize:'0.65rem'}}>
              Analizando imágenes multiespectrales…
            </Typography>
          </Box>
        )}

        {/* Top-left label */}
        <Box sx={{
          position:'absolute',top:{xs:8,sm:12},left:{xs:8,sm:12},maxWidth:'76%',
          bgcolor:'rgba(0,0,0,0.70)',backdropFilter:'blur(8px)',
          borderRadius:2,px:{xs:1,sm:1.5},py:{xs:0.5,sm:0.9},border:`1px solid ${statusColor}`,
        }}>
          <Typography sx={{color:'#F9A8D4',fontSize:{xs:'0.58rem',sm:'0.68rem'},fontWeight:800,
            textTransform:'uppercase',letterSpacing:0.6}}>
            Condición dominante
          </Typography>
          <Typography sx={{color:'#FFFFFF',fontSize:{xs:'0.70rem',sm:'0.82rem'},fontWeight:700,lineHeight:1.25}}>
            {dominantLabel}
          </Typography>
        </Box>

        {/* Bottom-right age */}
        <Box sx={{
          position:'absolute',bottom:{xs:8,sm:12},right:{xs:8,sm:12},
          bgcolor:'rgba(0,0,0,0.72)',backdropFilter:'blur(8px)',
          borderRadius:2,px:{xs:1,sm:2},py:{xs:0.4,sm:0.75},border:`1px solid ${statusColor}`,
        }}>
          <Typography sx={{color:'#fff',fontSize:{xs:'0.65rem',sm:'0.8rem'},fontWeight:600}}>
            Edad proyectada:{' '}
            <span style={{color:statusColor,fontWeight:800}}>{projectedAge} años</span>
          </Typography>
        </Box>
      </Box>
      </Box>

      {visibleConcerns.length>0&&(
        <Stack direction="row" spacing={0.5} justifyContent="center"
          flexWrap="wrap" useFlexGap sx={{mt:{xs:1,sm:2},px:{xs:1,sm:2},maxWidth:{xs:'68%',sm:500,md:720},mx:'auto'}}>
          {visibleConcerns.map(c=>(
            <Chip key={c.id} label={`${c.label} ${Math.round(c.severity)}/100`}
              size="small"
              sx={{bgcolor:`${c.color}22`,color:c.color,border:`1px solid ${c.color}`,fontWeight:700,
                fontSize:{xs:'0.65rem',sm:'0.8rem'}}}/>
          ))}
        </Stack>
      )}

      <Box sx={{px:{xs:1,sm:4},mt:{xs:1.5,sm:3},maxWidth:{xs:'68%',sm:380,md:500},mx:'auto'}}>
        <Slider
          value={yearDelta}
          onChange={(_,v)=>setYearDelta(v as number)}
          min={-10} max={10} step={1} marks={marks}
          valueLabelDisplay="auto"
          valueLabelFormat={v=>
            v<0?`Mejora ${Math.abs(v)} año${Math.abs(v)!==1?'s':''}`:
            v>0?`Envejece ${v} año${v!==1?'s':''}` :'Estado actual'}
          sx={{
            color:BRAND_FUCHSIA,
            '& .MuiSlider-track':{
              background:yearDelta<0?'linear-gradient(to right,#10b981,#eab308)':
                yearDelta>0?'linear-gradient(to right,#eab308,#ef4444)':BRAND_FUCHSIA},
            '& .MuiSlider-rail':{
              background:'linear-gradient(to right,#10b981,#eab308 50%,#ef4444)',opacity:0.4},
            '& .MuiSlider-thumb':{
              width:24,height:24,bgcolor:'#fff',border:`3px solid ${statusColor}`,
              boxShadow:`0 0 10px ${statusColor}60`,
              '&:hover':{boxShadow:`0 0 16px ${statusColor}80`}},
            '& .MuiSlider-markLabel':{color:'#9CA3AF',fontSize:'0.72rem'},
            '& .MuiSlider-mark':{bgcolor:'rgba(255,255,255,0.3)'},
          }}
        />
      </Box>

      <Stack direction="row" spacing={{xs:0.5,sm:2}} justifyContent="center" sx={{mt:{xs:1,sm:2}}}>
        <Box sx={{textAlign:'center',flex:1}}>
          <Typography sx={{color:'#10b981',fontSize:{xs:'0.62rem',sm:'0.75rem'},fontWeight:700}}>← TRAT.</Typography>
          <Typography sx={{color:'#9CA3AF',fontSize:{xs:'0.58rem',sm:'0.7rem'},display:{xs:'none',sm:'block'}}}>Cuidado profesional</Typography>
        </Box>
        <Box sx={{textAlign:'center',flex:1}}>
          <Typography sx={{color:'#eab308',fontSize:{xs:'0.62rem',sm:'0.75rem'},fontWeight:700}}>ACTUAL</Typography>
          <Typography sx={{color:'#9CA3AF',fontSize:{xs:'0.58rem',sm:'0.7rem'},display:{xs:'none',sm:'block'}}}>Estado presente</Typography>
        </Box>
        <Box sx={{textAlign:'center',flex:1}}>
          <Typography sx={{color:'#ef4444',fontSize:{xs:'0.62rem',sm:'0.75rem'},fontWeight:700}}>ENVEJ. →</Typography>
          <Typography sx={{color:'#9CA3AF',fontSize:{xs:'0.58rem',sm:'0.7rem'},display:{xs:'none',sm:'block'}}}>Sin tratamiento</Typography>
        </Box>
      </Stack>

      <Typography sx={{color:'#9CA3AF',fontSize:{xs:'0.70rem',sm:'0.78rem'},textAlign:'center',mt:{xs:1,sm:2},px:{xs:1,sm:3},lineHeight:1.5}}>
        {conditionSummary}
      </Typography>
      <Typography sx={{color: mutedText,fontSize:{xs:'0.65rem',sm:'0.74rem'},textAlign:'center',mt:1,px:{xs:1,sm:3},lineHeight:1.5}}>
        Predicción generada analizando las {Object.keys(photoUrls).length||'imágenes'} fotos reales del multispectro
        de la paciente (UV → manchas · HOR_PL/CROSS_PL → arrugas/textura · ERYTHROID → rojez).
      </Typography>
      {sourcePhotoLabels.length>0&&(
        <Typography sx={{color: mutedText,fontSize:{xs:'0.65rem',sm:'0.74rem'},textAlign:'center',mt:1,px:{xs:1,sm:3},lineHeight:1.5}}>
          Fuentes activas: {sourcePhotoLabels.join(', ')}.
        </Typography>
      )}
    </Box>
  )
}
