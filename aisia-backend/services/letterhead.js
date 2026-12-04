/**
 * AISIA - Aplica la hoja membretada de NUBA a los PDFs de rutina
 * Detecta el área realmente impresa de cada página del PDF generado por el
 * frontend y la superpone, escalada y centrada, sobre la plantilla de hoja
 * membretada (hoja-nuba.pdf).
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { PDFDocument, PDFName } from 'pdf-lib'
import { loadImage, createCanvas } from '@napi-rs/canvas'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const LETTERHEAD_PATH = path.join(__dirname, '../public/hoja-nuba.pdf')

let letterheadBytesCache = null
function getLetterheadBytes() {
  if (!letterheadBytesCache) {
    letterheadBytesCache = fs.readFileSync(LETTERHEAD_PATH)
  }
  return letterheadBytesCache
}

// Medido sobre hoja-nuba.pdf (595.5 x 842.25pt): las franjas rosadas de
// encabezado/pie dejan libre la franja entre y=59.75pt y y=685.25pt
// (origen en la esquina inferior). El contenido se escala y centra dentro
// de esa franja, con un margen adicional para no tocar el diseño.
// (Medido de nuevo el 2026-09-08 al cambiar la plantilla — el encabezado
// quedó igual, pero el pie se corrió más abajo, dejando más espacio libre.)
const SAFE_ZONE = { top: 685.25, bottom: 59.75, padding: 6, sideMargin: 8 }

// La página 1 del PDF del frontend suele dibujar su propio badge "NUBA"
// como primeros ~106pt — redundante junto al membrete, que ya trae el
// logo. Antes de recortarlo confirmamos que esa franja está realmente en
// blanco en ESTE documento: versiones antiguas del PDF tienen un layout de
// página 1 distinto, sin ese badge, y recortar a ciegas ahí cortaría
// contenido real (pasó en pruebas contra una rutina de abril/2026).
const PAGE1_HEADER_CROP_PT = 106
const BADGE_GAP_CHECK_TOP_PT = 104
const BADGE_GAP_CHECK_BOTTOM_PT = 114

const NON_WHITE_TOL = 248
const CONTENT_PADDING_PT = 12

function rowIsBlank(data, w, y, tol = NON_WHITE_TOL) {
  const rowOffset = y * w * 4
  for (let x = 0; x < w; x++) {
    const idx = rowOffset + x * 4
    if (data[idx] < tol || data[idx + 1] < tol || data[idx + 2] < tol) return false
  }
  return true
}

// El frontend actual arma cada página como una sola captura (html2canvas)
// incrustada como JPEG a página completa — confirmado inspeccionando la
// lista de operadores del PDF (7 operadores por página, uno de ellos un
// paintImageXObject al tamaño exacto de la página). Decodificar ese JPEG
// directamente es ~15-20x más rápido que pedirle a un motor de PDF que
// vuelva a renderizar la página completa (ese camino cuesta 1.4-4.8s por
// página sin importar la resolución pedida, porque el costo está en
// decodificar la imagen fuente, no en el tamaño del canvas destino).
// Si la página no tiene exactamente esa forma (p. ej. PDFs antiguos con
// contenido vectorial real), devuelve null y el llamador cae de vuelta a
// usar la página completa sin recorte dinámico.
function getPageFullBleedImageBytes(page) {
  const contentsRef = page.node.get(PDFName.of('Contents'))
  const contentsObj = page.doc.context.lookup(contentsRef)
  const streamBytes = contentsObj.contents ?? contentsObj.getContents()
  const text = Buffer.from(streamBytes).toString('latin1')
  const doNames = [...text.matchAll(/\/(\S+)\s+Do\b/g)].map(m => m[1])
  if (doNames.length !== 1) return null

  const xobjects = page.node.Resources().lookup(PDFName.of('XObject'))
  const xobj = xobjects?.lookup(PDFName.of(doNames[0]))
  if (!xobj) return null
  if (xobj.dict.lookup(PDFName.of('Filter'))?.toString() !== '/DCTDecode') return null
  return xobj.contents ?? xobj.getContents()
}

async function detectContentBoxes(contentDoc) {
  const pages = contentDoc.getPages()
  const boxes = []
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i]
    const { width: pw, height: ph } = page.getSize()
    const imgBytes = getPageFullBleedImageBytes(page)
    if (!imgBytes) {
      boxes.push({ left: 0, bottom: 0, right: pw, top: ph, badgeGapConfirmed: false })
      continue
    }

    const img = await loadImage(Buffer.from(imgBytes))
    const canvas = createCanvas(img.width, img.height)
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)
    const { data, width: w, height: h } = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const ptPerPxX = pw / w
    const ptPerPxY = ph / h

    let minX = w, maxX = -1, minY = h, maxY = -1
    for (let y = 0; y < h; y++) {
      const rowOffset = y * w * 4
      for (let x = 0; x < w; x++) {
        const idx = rowOffset + x * 4
        if (data[idx] < NON_WHITE_TOL || data[idx + 1] < NON_WHITE_TOL || data[idx + 2] < NON_WHITE_TOL) {
          if (x < minX) minX = x
          if (x > maxX) maxX = x
          if (y < minY) minY = y
          if (y > maxY) maxY = y
        }
      }
    }

    if (maxX < 0) {
      boxes.push({ left: 0, bottom: 0, right: pw, top: ph, badgeGapConfirmed: false })
      continue
    }

    const left = Math.max(0, minX * ptPerPxX - CONTENT_PADDING_PT)
    const right = Math.min(pw, maxX * ptPerPxX + CONTENT_PADDING_PT)
    const top = Math.min(ph, (ph - minY * ptPerPxY) + CONTENT_PADDING_PT)
    const bottom = Math.max(0, (ph - maxY * ptPerPxY) - CONTENT_PADDING_PT)

    let badgeGapConfirmed = false
    if (i === 0) {
      const checkStart = Math.round(BADGE_GAP_CHECK_TOP_PT / ptPerPxY)
      const checkEnd = Math.min(h - 1, Math.round(BADGE_GAP_CHECK_BOTTOM_PT / ptPerPxY))
      badgeGapConfirmed = true
      for (let y = checkStart; y <= checkEnd; y++) {
        if (!rowIsBlank(data, w, y)) { badgeGapConfirmed = false; break }
      }
    }

    boxes.push({ left, right, top, bottom, badgeGapConfirmed })
  }
  return boxes
}

/**
 * Superpone el PDF de contenido sobre la hoja membretada de NUBA.
 * @param {Buffer|Uint8Array} contentPdfBytes PDF generado por el frontend
 * @returns {Promise<Buffer>} PDF final con membrete, listo para guardar
 */
export async function applyLetterhead(contentPdfBytes) {
  const [letterheadDoc, contentDoc] = await Promise.all([
    PDFDocument.load(getLetterheadBytes()),
    PDFDocument.load(contentPdfBytes),
  ])

  const contentPages = contentDoc.getPages()
  if (contentPages.length === 0) {
    return Buffer.from(contentPdfBytes)
  }

  const detectedBoxes = await detectContentBoxes(contentDoc)

  const output = await PDFDocument.create()
  const [letterheadPage] = letterheadDoc.getPages()
  const { width: pageW, height: pageH } = letterheadPage.getSize()
  const letterheadEmbed = await output.embedPage(letterheadPage)

  const zoneTop = SAFE_ZONE.top - SAFE_ZONE.padding
  const zoneBottom = SAFE_ZONE.bottom + SAFE_ZONE.padding
  const zoneWidth = pageW - SAFE_ZONE.sideMargin * 2
  const zoneHeight = zoneTop - zoneBottom

  for (let i = 0; i < contentPages.length; i++) {
    const contentPage = contentPages[i]
    const { height: ch } = contentPage.getSize()
    const detected = detectedBoxes[i]
    const box = { left: detected.left, right: detected.right, top: detected.top, bottom: detected.bottom }
    if (i === 0 && detected.badgeGapConfirmed) {
      box.top = Math.min(box.top, ch - PAGE1_HEADER_CROP_PT)
    }

    const embeddedContent = await output.embedPage(contentPage, box)
    const { width: ew, height: eh } = embeddedContent
    const scale = Math.min(zoneWidth / ew, zoneHeight / eh)
    const drawW = ew * scale
    const drawH = eh * scale
    const x = (pageW - drawW) / 2
    const y = zoneBottom + (zoneHeight - drawH) / 2

    const page = output.addPage([pageW, pageH])
    page.drawPage(letterheadEmbed, { x: 0, y: 0, width: pageW, height: pageH })
    page.drawPage(embeddedContent, { x, y, width: drawW, height: drawH })
  }

  return Buffer.from(await output.save())
}
