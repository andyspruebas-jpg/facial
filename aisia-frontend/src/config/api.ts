/**
 * API Configuration
 * Handles API endpoints for both development and production environments
 */

// Determine if we're in production based on the hostname
const isProduction = window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1'

// Get the backend URL from environment variables or use defaults
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL ||
  (isProduction
    ? ``
    : 'http://localhost:9345')

// API endpoints configuration
export const API_ENDPOINTS = {
  // Rutinas endpoints
  GENERAR_RUTINA: isProduction
    ? '/api/rutinas/generar'
    : '/api/rutinas/generar',

  PROXY_IMAGE: isProduction
    ? '/api/rutinas/proxy-image'
    : '/api/rutinas/proxy-image',

  LISTAR_RUTINAS: isProduction
    ? '/api/rutinas/listar'
    : '/api/rutinas/listar',

  ELIMINAR_RUTINA: (filename: string) => isProduction
    ? `/api/rutinas/${filename}`
    : `/api/rutinas/${filename}`,

  // Public PDFs
  RUTINAS_PUBLIC: isProduction
    ? '/rutinas/'
    : '/rutinas/',

  // Health check
  HEALTH: isProduction
    ? '/api/rutinas/health'
    : '/api/health',

  // Legacy endpoints
  EXTRACT_PRODUCTS: isProduction
    ? '/api/rutinas/extract-recommended-products'
    : '/aisia-backend/extract-recommended-products',

  EXTRACT_LEGACY: isProduction
    ? '/api/rutinas/extract-from-legacy-page'
    : '/aisia-backend/extract-from-legacy-page',

  SKIN_PREDICTION_RENDER: '/api/rutinas/skin-prediction/render',
  SKIN_PREDICTION_AGE_RENDER: '/api/rutinas/skin-prediction/age-render'
}

// Helper function to get full URL for PDFs
export const getPdfUrl = (filename: string): string => {
  return `${API_ENDPOINTS.RUTINAS_PUBLIC}${filename}`
}

// Export backend URL for other uses
export const BACKEND_BASE_URL = BACKEND_URL
export const IS_PRODUCTION = isProduction
export const toBackendUrl = (path: string): string => {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  return path
}

// Debug logging
if (!isProduction) {
  console.log('[API Config] Running in DEVELOPMENT mode')
  console.log('[API Config] Backend URL:', BACKEND_URL)
} else {
  console.log('[API Config] Running in PRODUCTION mode')
  console.log('[API Config] Backend URL:', BACKEND_URL)
}
