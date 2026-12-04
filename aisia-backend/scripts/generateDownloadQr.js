import QRCode from 'qrcode'
import { mkdir } from 'fs/promises'
import { dirname } from 'path'
import { fileURLToPath } from 'url'

const url = 'https://dermo.ati.com.bo/descargar-app/'
const outPath = fileURLToPath(new URL('../generated/aisia-download-qr.png', import.meta.url))

await mkdir(dirname(outPath), { recursive: true })

await QRCode.toFile(outPath, url, {
  type: 'png',
  errorCorrectionLevel: 'H',
  width: 1600,
  margin: 4,
  color: { dark: '#000000', light: '#FFFFFF' },
})

console.log('QR generado en:', outPath)
console.log('Apunta a:', url)
