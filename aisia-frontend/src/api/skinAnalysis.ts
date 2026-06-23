import { authHeaders } from './aisia'
import type {
  ApiResponse,
  SkinMeasurementData,
  FacePhotosData,
  ClientInfoData,
  SkinReportData,
} from '../types/skinAnalysis'

// Base URL for skin analysis endpoints (proxied through local backend for caching)
const _isProduction = typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1'
const SKIN_API_BASE = (import.meta as any).env?.VITE_SKIN_API_BASE_URL ||
  (_isProduction ? '/skin-api' : 'http://localhost:9345/skin-api')

/**
 * Get skin measurement data
 * @param recordId - Measurement record ID (cfxh)
 * @returns Promise with skin measurement data
 */
export async function getSkinMeasurement(
  recordId: string
): Promise<ApiResponse<SkinMeasurementData>> {
  const url = `${SKIN_API_BASE}/api/MoJing/GetSkinMeasurement?cfxh=${encodeURIComponent(
    recordId
  )}`

  console.log('[SkinAnalysis] GetSkinMeasurement URL:', url)

  const response = await fetch(url, {
    headers: authHeaders(),
  })

  if (!response.ok) {
    const text = await response.text()
    console.error('[SkinAnalysis] GetSkinMeasurement Error:', text)
    throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`)
  }

  const data = await response.json()
  console.log('[SkinAnalysis] GetSkinMeasurement Response:', data)

  return data
}

/**
 * Get face photos for a measurement
 * @param recordId - Measurement record ID (cfxh)
 * @param language - Language code (default: 'Spanish')
 * @returns Promise with face photos data
 */
export async function getFacePhotos(
  recordId: string,
  language: string = 'Spanish'
): Promise<ApiResponse<FacePhotosData>> {
  const url = `${SKIN_API_BASE}/api/MoJing/GetFacePhotosNew?cfxh=${encodeURIComponent(
    recordId
  )}&xtyy=${encodeURIComponent(language)}`

  console.log('[SkinAnalysis] GetFacePhotos URL:', url)

  const response = await fetch(url, {
    headers: authHeaders(),
  })

  if (!response.ok) {
    const text = await response.text()
    console.error('[SkinAnalysis] GetFacePhotos Error:', text)
    throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`)
  }

  const data = await response.json()
  console.log('[SkinAnalysis] GetFacePhotos Response:', data)

  return data
}

/**
 * Get client information
 * @param clientId - Client ID (cffz/hyid)
 * @returns Promise with client info data
 */
export async function getClientInfo(
  clientId: string
): Promise<ApiResponse<ClientInfoData>> {
  const url = `${SKIN_API_BASE}/api/MoJing/GetCfxxkByCffz?cffz=${encodeURIComponent(
    clientId
  )}`

  console.log('[SkinAnalysis] GetClientInfo URL:', url)

  const response = await fetch(url, {
    headers: authHeaders(),
  })

  if (!response.ok) {
    const text = await response.text()
    console.error('[SkinAnalysis] GetClientInfo Error:', text)
    throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`)
  }

  const data = await response.json()
  console.log('[SkinAnalysis] GetClientInfo Response:', data)

  return data
}

/**
 * Get skin analysis report
 * @param recordId - Measurement record ID (cfxh)
 * @param language - Language code (default: 'Spanish')
 * @returns Promise with skin report data
 */
export async function getSkinReport(
  recordId: string,
  language: string = 'Spanish'
): Promise<ApiResponse<SkinReportData>> {
  const url = `${SKIN_API_BASE}/api/MoJing/GetReportResultItemNew?cfxh=${encodeURIComponent(
    recordId
  )}&xtyy=${encodeURIComponent(language)}`

  console.log('[SkinAnalysis] GetSkinReport URL:', url)

  const response = await fetch(url, {
    headers: authHeaders(),
  })

  if (!response.ok) {
    const text = await response.text()
    console.error('[SkinAnalysis] GetSkinReport Error:', text)
    throw new Error(`Error ${response.status}: ${text.slice(0, 200)}`)
  }

  const data = await response.json()
  console.log('[SkinAnalysis] GetSkinReport Response:', data)

  return data
}

/**
 * Fetch all skin analysis data in parallel
 * @param recordId - Measurement record ID (cfxh)
 * @param clientId - Client ID (cffz/hyid)
 * @param language - Language code (default: 'Spanish')
 * @returns Promise with all data combined
 */
export async function getAllSkinAnalysisData(
  recordId: string,
  clientId: string,
  language: string = 'Spanish'
) {
  try {
    const [measurementResp, photosResp, _clientInfoResp, reportResp] =
      await Promise.all([
        getSkinMeasurement(recordId),
        getFacePhotos(recordId, language),
        getClientInfo(clientId),
        getSkinReport(recordId, language),
      ])

    // Extract data with api_data as priority
    let measurement = measurementResp.api_data || measurementResp.data || null
    let photos = photosResp.api_data || photosResp.data || null
    let report = reportResp.api_data || reportResp.data || null

    // Client info is IGNORED - we get it from report.Hyxx instead
    let clientInfo = null

    // Handle report if it's an array (wrap in items property)
    if (Array.isArray(report)) {
      report = { items: report } as any
      console.log('[SkinAnalysis] Report was array, wrapped in items:', report)
    }

    // Extract client info from report.Hyxx (REAL structure)
    if (report && report.Hyxx) {
      clientInfo = report.Hyxx
      console.log('[SkinAnalysis] Client info extracted from report.Hyxx:', clientInfo)
    } else {
      console.warn('[SkinAnalysis] No Hyxx found in report, clientInfo will be null')
    }

    console.log('[SkinAnalysis] Processed data:', {
      measurement,
      photos,
      clientInfo,
      report
    })

    return {
      measurement,
      photos,
      clientInfo, // Now from report.Hyxx
      report,
      error: null,
    }
  } catch (error) {
    console.error('[SkinAnalysis] Error fetching all data:', error)
    throw error
  }
}
