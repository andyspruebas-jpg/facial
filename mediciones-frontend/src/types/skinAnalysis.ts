export interface ApiResponse<T> {
  api_code: string
  api_msg: string
  api_message?: string
  api_data: T
  data?: T
  total?: number
}

export interface SkinMeasurementData {
  cffz: string
  cfxh: string
  hyid: string
  cfrq: string
  [key: string]: any
}

export interface FacePhotoItem {
  gplx: string
  yx_dz: string
  jlsx: number
  yxsy?: string
}

export interface FacePhotosData {
  Yxcjs: FacePhotoItem[]
  [key: string]: any
}

export interface ClientInfoData {
  xm: string
  xb: string
  csrq: string
  sjhm: string
  age: number
  [key: string]: any
}

export interface SkinScoreItem {
  jcz: string
  jcmc: string
  jclx: string
  dlcfgjz?: string
  [key: string]: any
}

export interface SkinReportData {
  Hyxx: ClientInfoData
  WhiteImage: string
  sc: { ScoresSc: SkinScoreItem[] }
  bc: { ScoresBc: SkinScoreItem[] }
  [key: string]: any
}
