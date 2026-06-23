/**
 * SQLite cache database
 * Stores API responses locally to avoid hitting the remote API on every request
 */

import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = path.join(__dirname, 'cache.db')

const db = new Database(DB_PATH)

// Initialize table
db.exec(`
  CREATE TABLE IF NOT EXISTS api_cache (
    cache_key   TEXT PRIMARY KEY,
    data        TEXT NOT NULL,
    fetched_at  INTEGER NOT NULL,
    ttl_seconds INTEGER NOT NULL
  )
`)

/**
 * Get a cached entry. Returns parsed data or null if missing/expired.
 */
export function getCached(key) {
  const row = db.prepare('SELECT data, fetched_at, ttl_seconds FROM api_cache WHERE cache_key = ?').get(key)
  if (!row) return null
  const now = Math.floor(Date.now() / 1000)
  if (now > row.fetched_at + row.ttl_seconds) return null
  return JSON.parse(row.data)
}

/**
 * Store a value in the cache.
 */
export function setCached(key, data, ttlSeconds) {
  const now = Math.floor(Date.now() / 1000)
  db.prepare(`
    INSERT INTO api_cache (cache_key, data, fetched_at, ttl_seconds)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(cache_key) DO UPDATE SET data=excluded.data, fetched_at=excluded.fetched_at, ttl_seconds=excluded.ttl_seconds
  `).run(key, JSON.stringify(data), now, ttlSeconds)
}

/**
 * Invalidate all cache entries whose key contains the given pattern string.
 */
export function invalidatePattern(pattern) {
  const result = db.prepare("DELETE FROM api_cache WHERE cache_key LIKE ?").run(`%${pattern}%`)
  return result.changes
}

/**
 * Clear all cache entries.
 */
export function clearAll() {
  const result = db.prepare('DELETE FROM api_cache').run()
  return result.changes
}

/**
 * Return cache statistics.
 */
export function getStats() {
  const total = db.prepare('SELECT COUNT(*) as n FROM api_cache').get().n
  const now = Math.floor(Date.now() / 1000)
  const fresh = db.prepare('SELECT COUNT(*) as n FROM api_cache WHERE fetched_at + ttl_seconds > ?').get(now).n
  const stale = total - fresh
  return { total, fresh, stale }
}
