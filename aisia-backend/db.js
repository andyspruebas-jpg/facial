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

// WAL mode + relaxed sync — 3x faster writes
db.pragma('journal_mode=WAL')
db.pragma('synchronous=NORMAL')

// Initialize table
db.exec(`
  CREATE TABLE IF NOT EXISTS api_cache (
    cache_key   TEXT PRIMARY KEY,
    data        TEXT NOT NULL,
    fetched_at  INTEGER NOT NULL,
    ttl_seconds INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_api_cache_fetched ON api_cache(fetched_at);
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
  const pageSize = db.prepare('PRAGMA page_size').get().page_size
  const pageCount = db.prepare('PRAGMA page_count').get().page_count
  const bytes = pageCount * pageSize
  return { total, fresh, stale, bytes }
}

/**
 * Delete all expired entries.
 */
export function pruneExpired() {
  const now = Math.floor(Date.now() / 1000)
  const result = db.prepare('DELETE FROM api_cache WHERE fetched_at + ttl_seconds < ?').run(now)
  return result.changes
}

/**
 * Keep only the newest `limit` entries, deleting oldest by fetched_at.
 */
export function enforceMaxSize(limit = 5000) {
  const total = db.prepare('SELECT COUNT(*) as n FROM api_cache').get().n
  if (total <= limit) return 0
  const excess = total - limit
  const result = db.prepare(
    'DELETE FROM api_cache WHERE cache_key IN (SELECT cache_key FROM api_cache ORDER BY fetched_at ASC LIMIT ?)'
  ).run(excess)
  return result.changes
}

// Prune on startup, then hourly
pruneExpired()
enforceMaxSize()
setInterval(() => {
  const pruned = pruneExpired()
  const capped = enforceMaxSize()
  if (pruned + capped > 0) console.log(`[Cache] Pruned ${pruned} expired + ${capped} excess entries`)
}, 60 * 60 * 1000)
