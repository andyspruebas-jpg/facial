import { isFarmaciasChavezAccount } from './access'

export interface AppBranding {
  id: 'nuba' | 'farmacias-chavez'
  appName: string
  shortName: string
  reportBrandName: string
  reportTagline: string
  pdfLogoPath?: string
  primary: string
  secondary: string
  background: string
  paper: string
  topbar: string
  sidebar: string
  border: string
  accentSoft: string
  accentHover: string
  gradient: string
  bodyGradient: string
  chartLine: string
}

const NUBA_BRANDING: AppBranding = {
  id: 'nuba',
  appName: 'NUBA',
  shortName: 'N',
  reportBrandName: 'NUBA',
  reportTagline: 'Analisis de Piel Inteligente',
  primary: '#A8326E',
  secondary: '#D4548A',
  background: '#100A10',
  paper: '#1C1120',
  topbar: '#1C1120',
  sidebar: '#0E080F',
  border: 'rgba(255, 255, 255, 0.1)',
  accentSoft: 'rgba(168, 50, 110, 0.15)',
  accentHover: 'rgba(168, 50, 110, 0.25)',
  gradient: 'linear-gradient(135deg, #A8326E 0%, #D4548A 100%)',
  bodyGradient: 'radial-gradient(circle at 50% 0%, rgba(168, 50, 110, 0.15), transparent 50%)',
  chartLine: '#D4548A',
}

const CHAVEZ_BRANDING: AppBranding = {
  id: 'farmacias-chavez',
  appName: 'Farmacias Chavez',
  shortName: 'FC',
  reportBrandName: 'Farmacias Chávez',
  reportTagline: 'Farmacias Chavez - SKIN1004',
  pdfLogoPath: '/assets/FARMACIA.png',
  primary: '#10A4E8',
  secondary: '#4FC7FF',
  background: '#0C1220',
  paper: '#151C2C',
  topbar: '#151C2C',
  sidebar: '#111828',
  border: 'rgba(126, 206, 255, 0.18)',
  accentSoft: 'rgba(16, 164, 232, 0.16)',
  accentHover: 'rgba(16, 164, 232, 0.28)',
  gradient: 'linear-gradient(135deg, #0EA5E9 0%, #38BDF8 100%)',
  bodyGradient: 'radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.18), transparent 52%)',
  chartLine: '#38BDF8',
}

export const getCurrentBranding = (): AppBranding =>
  isFarmaciasChavezAccount() ? CHAVEZ_BRANDING : NUBA_BRANDING
