// API Response structure
export interface ApiResponse<T> {
  api_code: string
  api_msg: string
  api_message?: string
  api_data: T
  data?: T
  total?: number
}

// Skin Measurement Data - Basic info
export interface SkinMeasurementData {
  cffz: string // Client ID
  cfxh: string // Measurement ID
  hyid: string // Client ID
  cfrq: string // Test date
  // Additional fields
  [key: string]: any
}

// Face Photo Item - Single photo from Yxcjs array
export interface FacePhotoItem {
  gplx: string // Type: WHITE|HOR_PL|CROSS_PL|UV
  yx_dz: string // Image URL
  jlsx: number // Order
  yxsy?: string // Description
}

// Face Photos Data - Contains Yxcjs array
export interface FacePhotosData {
  Yxcjs: FacePhotoItem[]
  [key: string]: any
}

// Client Info from Report.Hyxx
export interface ClientInfoData {
  xm: string // Name
  xb: string // Gender: "1" = Male, "2" = Female
  csrq: string // Birth date
  sjhm: string // Phone
  age: number // Age
  [key: string]: any
}

// Product structure from API
export interface ProductItem {
  id: string
  name: string
  description?: string
  rating?: number
  image?: string
  [key: string]: any
}

// Skin Score Item - Used in both ScoresSc and ScoresBc
export interface SkinScoreItem {
  jcz: string // Detection value (as string number)
  jcmc: string // Detection name (Arrugas, Textura, etc.)
  jclx: string // Detection type ID (1003=Arrugas, 1010=Poro, etc.)
  dlcfgjz?: string // Category value (Roman numeral level 1-5)
  // Products from API - actual field names
  ProductOne?: ProductItem
  ProductTwo?: ProductItem
  ProductThree?: ProductItem
  ProductAll?: any
  [key: string]: any
}

// Surface Scores (sc)
export interface SurfaceScores {
  ScoresSc: SkinScoreItem[]
  [key: string]: any
}

// Deep Scores (bc)
export interface DeepScores {
  ScoresBc: SkinScoreItem[]
  [key: string]: any
}

// Complete Report Data
export interface SkinReportData {
  Hyxx: ClientInfoData // Client info
  WhiteImage: string // Main white light image URL
  sc: SurfaceScores // Surface measurements
  bc: DeepScores // Deep measurements
  [key: string]: any
}

// Combined data for the analysis page
export interface SkinAnalysisData {
  measurement: SkinMeasurementData | null
  photos: FacePhotosData | null
  clientInfo: ClientInfoData | null // Now from report.Hyxx
  report: SkinReportData | null
  loading: boolean
  error: string | null
}

// Analysis metrics for display
export interface SkinMetric {
  label: string
  value: number | string
  unit?: string
  color?: string
  icon?: string
  description?: string
}

// Photo type mapping
export type PhotoType = 'WHITE' | 'HOR_PL' | 'CROSS_PL' | 'UV'

export interface PhotoTypeInfo {
  type: PhotoType
  label: string
  icon: string
}
