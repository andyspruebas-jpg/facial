import { authHeaders } from './aisia'
import type { ApiResponse, SkinMeasurementData, FacePhotosData, SkinReportData } from '../types/skinAnalysis'

const SKIN_API_BASE = 'https://aisiausa.umersoft.com:9351'

export async function getSkinMeasurement(recordId: string): Promise<ApiResponse<SkinMeasurementData>> {
  const res = await fetch(`${SKIN_API_BASE}/api/MoJing/GetSkinMeasurement?cfxh=${encodeURIComponent(recordId)}`, {
    headers: authHeaders(),
  })
  if (!res.ok) throw new Error(`Error ${res.status}`)
  return res.json()
}

export async function getFacePhotos(recordId: string, language = 'Spanish'): Promise<ApiResponse<FacePhotosData>> {
  const res = await fetch(`${SKIN_API_BASE}/api/MoJing/GetFacePhotosNew?cfxh=${encodeURIComponent(recordId)}&xtyy=${encodeURIComponent(language)}`, {
    headers: authHeaders(),
  })
  if (!res.ok) throw new Error(`Error ${res.status}`)
  return res.json()
}

export async function getSkinReport(recordId: string, language = 'Spanish'): Promise<ApiResponse<SkinReportData>> {
  const res = await fetch(`${SKIN_API_BASE}/api/MoJing/GetReportResultItemNew?cfxh=${encodeURIComponent(recordId)}&xtyy=${encodeURIComponent(language)}`, {
    headers: authHeaders(),
  })
  if (!res.ok) throw new Error(`Error ${res.status}`)
  return res.json()
}

export async function getAllSkinAnalysisData(recordId: string, clientId: string, language = 'Spanish') {
  const [measurementResp, photosResp, reportResp] = await Promise.all([
    getSkinMeasurement(recordId),
    getFacePhotos(recordId, language),
    getSkinReport(recordId, language),
  ])

  const measurement = measurementResp.api_data || measurementResp.data || null
  const photos = photosResp.api_data || photosResp.data || null
  let report: any = reportResp.api_data || reportResp.data || null

  if (Array.isArray(report)) {
    report = { items: report }
  }

  const clientInfo = report?.Hyxx || null

  return { measurement, photos, clientInfo, report, error: null }
}
