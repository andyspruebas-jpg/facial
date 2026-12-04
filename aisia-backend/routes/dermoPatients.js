import express from 'express'
import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'
import { spawn } from 'child_process'

const router = express.Router()
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = path.join(__dirname, '../cache.db')

const db = new Database(DB_PATH)

db.exec(`
  CREATE TABLE IF NOT EXISTS dermo_patients (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    sala          TEXT NOT NULL DEFAULT 'nuba',
    name          TEXT NOT NULL,
    age           INTEGER,
    phone         TEXT,
    skin_color    TEXT,
    date          TEXT,
    type          TEXT,
    rating        TEXT,
    sucursal      TEXT,
    from_dermo    INTEGER DEFAULT 0,
    analysis      TEXT,
    photo         TEXT,
    created_at    TEXT DEFAULT (datetime('now'))
  )
`)
db.exec(`CREATE INDEX IF NOT EXISTS idx_dp_sala ON dermo_patients(sala)`)
db.exec(`CREATE INDEX IF NOT EXISTS idx_dp_created ON dermo_patients(created_at DESC)`)

function triggerMLExport() {
  const scriptPath = path.join(__dirname, '../scripts/exportDermoML.js')
  const proc = spawn('node', [scriptPath], { detached: true, stdio: 'ignore' })
  proc.unref()
}

// GET /api/dermo-patients?sala=nuba|chavez|all
router.get('/', (req, res) => {
  try {
    const { sala } = req.query
    let rows
    if (!sala || sala === 'all') {
      rows = db.prepare('SELECT * FROM dermo_patients ORDER BY created_at DESC').all()
    } else {
      rows = db.prepare('SELECT * FROM dermo_patients WHERE sala = ? ORDER BY created_at DESC').all(sala)
    }
    const patients = rows.map(rowToPatient)
    res.json({ success: true, patients })
  } catch (e) {
    console.error('[DermoPatients] GET error:', e)
    res.status(500).json({ success: false, error: e.message })
  }
})

// POST /api/dermo-patients  — body: patient object
router.post('/', (req, res) => {
  try {
    const p = req.body
    if (!p?.name) return res.status(400).json({ success: false, error: 'name requerido' })

    const stmt = db.prepare(`
      INSERT INTO dermo_patients (sala, name, age, phone, skin_color, date, type, rating, sucursal, from_dermo, analysis, photo)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    const result = stmt.run(
      p.sala || 'nuba',
      p.name,
      p.age ?? null,
      p.phone ?? null,
      p.skinColor ?? null,
      p.date ?? new Date().toISOString().split('T')[0],
      p.type ?? null,
      p.rating ?? null,
      p.sucursal ?? null,
      p.fromDermo ? 1 : 0,
      p.analysisSnapshot ? JSON.stringify(p.analysisSnapshot) : null,
      p.photo ?? null
    )
    const row = db.prepare('SELECT * FROM dermo_patients WHERE id = ?').get(result.lastInsertRowid)
    triggerMLExport()
    res.json({ success: true, patient: rowToPatient(row) })
  } catch (e) {
    console.error('[DermoPatients] POST error:', e)
    res.status(500).json({ success: false, error: e.message })
  }
})

// PUT /api/dermo-patients/:id  — body: partial updates (name, age, phone)
router.put('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id)
    const p = req.body
    if (!id) return res.status(400).json({ success: false, error: 'id inválido' })

    const fields = []
    const values = []
    if (p.name !== undefined)    { fields.push('name = ?');       values.push(p.name) }
    if (p.age !== undefined)     { fields.push('age = ?');        values.push(p.age) }
    if (p.phone !== undefined)   { fields.push('phone = ?');      values.push(p.phone) }
    if (p.sucursal !== undefined){ fields.push('sucursal = ?');   values.push(p.sucursal) }
    if (p.rating !== undefined)  { fields.push('rating = ?');     values.push(p.rating) }

    if (fields.length === 0) return res.status(400).json({ success: false, error: 'nada que actualizar' })

    values.push(id)
    db.prepare(`UPDATE dermo_patients SET ${fields.join(', ')} WHERE id = ?`).run(...values)
    const row = db.prepare('SELECT * FROM dermo_patients WHERE id = ?').get(id)
    if (!row) return res.status(404).json({ success: false, error: 'no encontrado' })
    res.json({ success: true, patient: rowToPatient(row) })
  } catch (e) {
    console.error('[DermoPatients] PUT error:', e)
    res.status(500).json({ success: false, error: e.message })
  }
})

// DELETE /api/dermo-patients/:id
router.delete('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (!id) return res.status(400).json({ success: false, error: 'id inválido' })
    db.prepare('DELETE FROM dermo_patients WHERE id = ?').run(id)
    res.json({ success: true })
  } catch (e) {
    console.error('[DermoPatients] DELETE error:', e)
    res.status(500).json({ success: false, error: e.message })
  }
})

function rowToPatient(row) {
  return {
    id: row.id,
    sala: row.sala,
    name: row.name,
    age: row.age,
    phone: row.phone,
    skinColor: row.skin_color,
    date: row.date,
    type: row.type,
    rating: row.rating,
    sucursal: row.sucursal,
    fromDermo: row.from_dermo === 1,
    photo: row.photo,
    analysisSnapshot: row.analysis ? JSON.parse(row.analysis) : null,
  }
}

export default router
