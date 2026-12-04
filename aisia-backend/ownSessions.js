/**
 * Own Sessions — Fase B (mínimo)
 *
 * Sesiones propias para cuentas legacy: token aleatorio nuevo por login,
 * nunca el token fijo público que usa el bypass de Dermo. Solo se persiste
 * el hash del token, nunca el valor real — ese se devuelve una única vez
 * al llamador (que lo entrega al navegador).
 */

import Database from 'better-sqlite3'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data') // mismo volumen persistente que shadow_sessions.db
fs.mkdirSync(DATA_DIR, { recursive: true })

const db = new Database(path.join(DATA_DIR, 'own_sessions.db'))
// Sin WAL, mismo criterio que shadow_sessions.db: un solo archivo en reposo.

db.exec(`CREATE TABLE IF NOT EXISTS own_sessions (
  token_hash    TEXT PRIMARY KEY,
  username_hash TEXT NOT NULL,
  jgbm          TEXT,
  rybm          TEXT,
  role          TEXT,
  created_at    INTEGER NOT NULL,
  expires_at    INTEGER NOT NULL
)`)

const SESSION_TTL_MS = 12 * 3600 * 1000

const sha256 = (s) => crypto.createHash('sha256').update(String(s ?? '')).digest('hex')

export function createOwnSession({ username, jgbm, rybm, role }) {
  const token = crypto.randomBytes(32).toString('base64url')
  db.prepare(`INSERT INTO own_sessions
    (token_hash, username_hash, jgbm, rybm, role, created_at, expires_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(
      sha256(token),
      sha256((username || '').trim().toLowerCase()),
      jgbm ?? null,
      rybm ?? null,
      role ?? null,
      Date.now(),
      Date.now() + SESSION_TTL_MS,
    )
  return { token, jgbm, rybm, role }
}

/**
 * Solo para observabilidad (Fase A) — permite reconocer que un Authorization
 * corresponde a una sesión legacy en vez de marcarla como "sin sesión".
 * No es un gate de autorización: no bloquea nada.
 */
export function lookupOwnSession(token) {
  if (!token) return null
  try {
    const row = db.prepare('SELECT * FROM own_sessions WHERE token_hash = ?').get(sha256(token))
    if (!row || row.expires_at < Date.now()) return null
    return row
  } catch {
    return null
  }
}
