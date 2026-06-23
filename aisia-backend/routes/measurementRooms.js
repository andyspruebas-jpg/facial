import express from 'express'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const router = express.Router()
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const storageDir = path.join(__dirname, '../generated')
const storageFile = path.join(storageDir, 'measurement-room-assignments.json')

async function ensureStorageFile() {
  await fs.mkdir(storageDir, { recursive: true })

  try {
    await fs.access(storageFile)
  } catch {
    await fs.writeFile(storageFile, '{}', 'utf8')
  }
}

async function readAssignments() {
  await ensureStorageFile()

  try {
    const raw = await fs.readFile(storageFile, 'utf8')
    const parsed = JSON.parse(raw || '{}')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch (error) {
    console.error('[MeasurementRooms] Error reading assignments:', error)
    return {}
  }
}

async function writeAssignments(assignments) {
  await ensureStorageFile()
  const tmpFile = `${storageFile}.tmp`
  await fs.writeFile(tmpFile, JSON.stringify(assignments, null, 2), 'utf8')
  await fs.rename(tmpFile, storageFile)
}

router.get('/', async (_req, res) => {
  try {
    const assignments = await readAssignments()
    res.json({ success: true, assignments })
  } catch (error) {
    console.error('[MeasurementRooms] GET error:', error)
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'No se pudieron cargar las salas',
    })
  }
})

router.put('/', async (req, res) => {
  try {
    const { key, sala, hyid, name, date } = req.body || {}

    if (typeof key !== 'string' || !key.trim()) {
      return res.status(400).json({
        success: false,
        error: 'key es obligatorio',
      })
    }

    const normalizedKey = key.trim()
    const normalizedSala = typeof sala === 'string' ? sala.trim() : ''
    const assignments = await readAssignments()

    if (!normalizedSala) {
      delete assignments[normalizedKey]
    } else {
      assignments[normalizedKey] = {
        sala: normalizedSala,
        hyid: typeof hyid === 'string' ? hyid : '',
        name: typeof name === 'string' ? name : '',
        date: typeof date === 'string' ? date : '',
        updatedAt: new Date().toISOString(),
      }
    }

    await writeAssignments(assignments)

    res.json({
      success: true,
      assignment: assignments[normalizedKey] || null,
    })
  } catch (error) {
    console.error('[MeasurementRooms] PUT error:', error)
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'No se pudo guardar la sala',
    })
  }
})

export default router
