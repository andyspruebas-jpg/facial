/**
 * Legacy Auth — Fase B (mínimo)
 *
 * Valida cuentas legacy (hoy solo compatibilidad para Mediciones) server-side,
 * sin llamar nunca al dispositivo AISIA para ellas. Password nunca en texto
 * plano en disco: scrypt + salt, comparación con timingSafeEqual.
 */

import { scryptSync, timingSafeEqual } from 'crypto'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ACCOUNTS_PATH = path.join(__dirname, 'legacy-accounts.json')

function loadAccounts() {
  try {
    return JSON.parse(fs.readFileSync(ACCOUNTS_PATH, 'utf8'))
  } catch {
    // Archivo ausente o inválido: sin cuentas legacy configuradas, no rompe nada.
    return {}
  }
}

/**
 * Devuelve { jgbm, rybm, role } si username+password coinciden con una cuenta
 * legacy autorizada, o null en cualquier otro caso (incluye usuarios AISIA
 * reales, que ni siquiera calculan scrypt porque su username no está en el archivo).
 */
export function verifyLegacyLogin(username, password) {
  if (!username || !password) return null
  const accounts = loadAccounts()
  const account = accounts[username.trim().toLowerCase()]
  if (!account) return null

  const attempt = scryptSync(password, account.salt, 64)
  const stored = Buffer.from(account.hash, 'hex')
  if (attempt.length !== stored.length || !timingSafeEqual(stored, attempt)) return null

  return { jgbm: account.jgbm, rybm: account.rybm, role: account.role }
}
