/**
 * Shadow Sessions — Fase A (solo observabilidad)
 *
 * NO modifica ninguna respuesta HTTP. Solo registra, en paralelo, si una
 * llamada posterior al login trae un Authorization que corresponde a un
 * login exitoso reciente contra AISIA, y si el jgbm/rybm que mandó coincide
 * con el que el dispositivo entregó en ese login.
 *
 * Minimización de datos: nunca se guarda el token AISIA en texto plano
 * (solo su hash SHA-256), ni el username en texto plano (solo su hash).
 * jgbm/rybm reales se guardan en SQLite para poder comparar, pero nunca
 * se imprimen completos en stdout — solo un booleano de coincidencia.
 */

import Database from 'better-sqlite3'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data')
fs.mkdirSync(DATA_DIR, { recursive: true })

const db = new Database(path.join(DATA_DIR, 'shadow_sessions.db'))
// Sin WAL a propósito: journal_mode por defecto no deja archivos compañeros
// en reposo, así el volumen persistente solo tiene que cuidar un archivo.

db.exec(`CREATE TABLE IF NOT EXISTS shadow_sessions (
  token_hash    TEXT PRIMARY KEY,
  username_hash TEXT NOT NULL,
  jgbm          TEXT,
  rybm          TEXT,
  created_at    INTEGER NOT NULL,
  expires_at    INTEGER NOT NULL
)`)

const SESSION_TTL_MS = 12 * 3600 * 1000

const sha256 = (s) => crypto.createHash('sha256').update(String(s ?? '')).digest('hex')

/**
 * Registra una shadow session después de un login exitoso REAL contra AISIA.
 * No debe llamarse nunca para logins fallidos ni para el bypass client-side
 * (que de todos modos nunca llega hasta aquí).
 */
export function recordShadowSession(aisiaToken, { username, jgbm, rybm }) {
  try {
    db.prepare(`INSERT OR REPLACE INTO shadow_sessions
      (token_hash, username_hash, jgbm, rybm, created_at, expires_at)
      VALUES (?, ?, ?, ?, ?, ?)`)
      .run(
        sha256(aisiaToken),
        sha256((username || '').trim().toLowerCase()),
        jgbm ?? null,
        rybm ?? null,
        Date.now(),
        Date.now() + SESSION_TTL_MS,
      )
    console.log('[ShadowSession] creada (login AISIA exitoso registrado)')
  } catch (err) {
    console.error('[ShadowSession] error al registrar (no afecta la respuesta):', err.message)
  }
}

/**
 * Busca una shadow session por el token AISIA recibido en Authorization.
 * Devuelve null si no existe, expiró, o no hay token.
 */
export function lookupShadowSession(aisiaToken) {
  if (!aisiaToken) return null
  try {
    const row = db.prepare('SELECT * FROM shadow_sessions WHERE token_hash = ?').get(sha256(aisiaToken))
    if (!row || row.expires_at < Date.now()) return null
    return row
  } catch {
    return null
  }
}

/**
 * Extrae jgbm/rybm de un objeto de query (incluyendo el JSON embebido en
 * `json=`) únicamente para comparar — el llamador nunca debe imprimir el
 * resultado de esta función junto con el resto del query/body.
 */
export function extractIdentity(query) {
  let jgbm = query?.jgbm || query?.Jgbm
  let rybm = query?.rybm || query?.Rybm
  if (query?.json) {
    try {
      const parsed = JSON.parse(query.json)
      jgbm = jgbm || parsed.jgbm || parsed.Jgbm || parsed.lrjgbm
      rybm = rybm || parsed.rybm || parsed.Rybm || parsed.lrrybm
    } catch {
      // json inválido: no hay identidad que extraer, se ignora silenciosamente
    }
  }
  return { jgbm, rybm }
}
