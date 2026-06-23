import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Skeleton,
  Alert,
  Button,
  Divider,
  Chip,
  Stack,
  Tab,
  Tabs,
  CircularProgress,
  LinearProgress,
} from '@mui/material'
import {
  ArrowBack as ArrowBackIcon,
  Face as FaceIcon,
  MonitorHeart as MonitorHeartIcon,
  Phone as PhoneIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
} from '@mui/icons-material'
import dayjs from 'dayjs'
import { getAllSkinAnalysisData } from '../api/skinAnalysis'
import type { FacePhotoItem, SkinScoreItem } from '../types/skinAnalysis'

interface LocationState {
  hyid?: string
  name?: string
  cfxh?: string
}

const PHOTO_LABELS: Record<string, string> = {
  WHITE: 'Luz blanca',
  HOR_PL: 'Luz paralela',
  CROSS_PL: 'Luz cruzada',
  UV: 'Luz UV',
}

function ScoreBar({ item }: { item: SkinScoreItem }) {
  const value = parseFloat(item.jcz) || 0
  const pct = Math.min(100, Math.max(0, value))
  const color = pct < 30 ? '#22c55e' : pct < 60 ? '#f59e0b' : '#ef4444'
  return (
    <Box sx={{ mb: 1.5 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
          {item.jcmc}
        </Typography>
        <Stack direction="row" spacing={0.75} alignItems="center">
          {item.dlcfgjz && (
            <Chip label={item.dlcfgjz} size="small" sx={{ height: 20, fontSize: '0.7rem', bgcolor: 'rgba(20,184,166,0.15)', color: 'var(--app-accent)' }} />
          )}
          <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.9rem', color }}>
            {item.jcz}
          </Typography>
        </Stack>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={pct}
        sx={{
          height: 6,
          borderRadius: 3,
          bgcolor: 'rgba(148,163,184,0.15)',
          '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 3 },
        }}
      />
    </Box>
  )
}

export default function SkinAnalysisPage() {
  const { cfxh } = useParams<{ cfxh: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state || {}) as LocationState

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [analysisData, setAnalysisData] = useState<any>(null)
  const [photoTab, setPhotoTab] = useState(0)
  const [imgLoaded, setImgLoaded] = useState(false)

  useEffect(() => {
    if (!cfxh) {
      setError('ID de medición no encontrado')
      setLoading(false)
      return
    }
    const hyid = state.hyid || ''
    getAllSkinAnalysisData(cfxh, hyid)
      .then(data => {
        setAnalysisData(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err instanceof Error ? err.message : 'Error al cargar el análisis')
        setLoading(false)
      })
  }, [cfxh])

  const clientInfo = analysisData?.clientInfo
  const photos: FacePhotoItem[] = analysisData?.photos?.Yxcjs || []
  const surfaceScores: SkinScoreItem[] = analysisData?.report?.sc?.ScoresSc || []
  const deepScores: SkinScoreItem[] = analysisData?.report?.bc?.ScoresBc || []

  const photoTypes = Array.from(new Set(photos.map(p => p.gplx))).sort()
  const currentPhotos = photos.filter(p => p.gplx === photoTypes[photoTab])

  const name = clientInfo?.xm || state.name || 'Paciente'
  const gender = clientInfo?.xb === '2' ? 'Mujer' : clientInfo?.xb === '1' ? 'Hombre' : ''
  const age = clientInfo?.nl ?? clientInfo?.age ?? ''
  const phone = clientInfo?.sjhm || ''
  const testDate = analysisData?.measurement?.cfrq || ''

  return (
    <Box className="page-root" sx={{ px: { xs: 1.5, sm: 3 }, py: { xs: 2, sm: 4 }, display: 'flex', justifyContent: 'center' }}>
      <Box sx={{ width: '100%', maxWidth: 860, display: 'flex', flexDirection: 'column', gap: { xs: 1.5, sm: 2 } }}>

        {/* Back button */}
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ alignSelf: 'flex-start', minHeight: 40 }}
        >
          Volver
        </Button>

        {/* Header */}
        <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: { xs: 3, sm: 4 }, background: 'var(--app-card)', border: '1px solid var(--app-card-border)' }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={{
              flexShrink: 0, width: { xs: 46, sm: 58 }, height: { xs: 46, sm: 58 },
              borderRadius: { xs: '16px', sm: '20px' },
              background: 'linear-gradient(135deg, var(--app-accent), #2dd4bf)',
              color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 20px rgba(20, 184, 166, 0.25)',
            }}>
              <MonitorHeartIcon sx={{ fontSize: { xs: 24, sm: 30 } }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' }, lineHeight: 1.2 }}>
                Análisis de Piel
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                Resultados de la medición cutánea
              </Typography>
            </Box>
          </Stack>
        </Paper>

        {error && <Alert severity="error" sx={{ borderRadius: 3 }}>{error}</Alert>}

        {/* Client Info */}
        <Paper sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3, background: 'var(--app-card)', border: '1px solid var(--app-card-border)' }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ width: 56, height: 56, bgcolor: 'var(--app-accent)', fontWeight: 700, fontSize: '1.3rem' }}>
              {loading ? '?' : name.charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {loading ? (
                <>
                  <Skeleton width="60%" height={28} />
                  <Skeleton width="40%" height={20} />
                </>
              ) : (
                <>
                  <Typography variant="h6" sx={{ fontWeight: 700, wordBreak: 'break-word' }}>{name}</Typography>
                  <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: '4px 8px', mt: 0.5 }}>
                    {gender && <Chip size="small" label={gender} sx={{ height: 22, fontSize: '0.72rem', bgcolor: 'rgba(20,184,166,0.15)', color: 'var(--app-accent)' }} />}
                    {age !== '' && <Chip size="small" label={`${age} años`} sx={{ height: 22, fontSize: '0.72rem', bgcolor: 'rgba(245,158,11,0.15)', color: '#f59e0b' }} />}
                    {phone && (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <PhoneIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
                        <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>{phone}</Typography>
                      </Stack>
                    )}
                    {testDate && (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <CalendarIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
                        <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                          {dayjs(testDate).isValid() ? dayjs(testDate).format('DD/MM/YYYY HH:mm') : testDate}
                        </Typography>
                      </Stack>
                    )}
                  </Stack>
                </>
              )}
            </Box>
          </Stack>
        </Paper>

        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 6, gap: 2 }}>
            <CircularProgress sx={{ color: 'var(--app-accent)' }} />
            <Typography color="text.secondary">Cargando análisis...</Typography>
          </Box>
        ) : (
          <>
            {/* Face Photos */}
            {photos.length > 0 && (
              <Paper sx={{ borderRadius: 3, background: 'var(--app-card)', border: '1px solid var(--app-card-border)', overflow: 'hidden' }}>
                <Box sx={{ px: { xs: 2, sm: 2.5 }, pt: 2, pb: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                    <FaceIcon sx={{ color: 'var(--app-accent)' }} />
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>Fotografías</Typography>
                  </Stack>
                  {photoTypes.length > 1 && (
                    <Tabs
                      value={photoTab}
                      onChange={(_, v) => { setPhotoTab(v); setImgLoaded(false) }}
                      variant="scrollable"
                      scrollButtons="auto"
                      sx={{
                        minHeight: 40,
                        mb: 1.5,
                        '& .MuiTab-root': { minHeight: 40, fontSize: '0.78rem', textTransform: 'none', fontWeight: 600 },
                        '& .MuiTabs-indicator': { bgcolor: 'var(--app-accent)' },
                        '& .Mui-selected': { color: 'var(--app-accent) !important' },
                      }}
                    >
                      {photoTypes.map(type => (
                        <Tab key={type} label={PHOTO_LABELS[type] || type} />
                      ))}
                    </Tabs>
                  )}
                </Box>
                <Box sx={{
                  display: 'grid',
                  gridTemplateColumns: currentPhotos.length === 1 ? '1fr' : 'repeat(auto-fill, minmax(140px, 1fr))',
                  gap: 1, px: { xs: 2, sm: 2.5 }, pb: 2.5,
                }}>
                  {currentPhotos.map((photo, i) => (
                    <Box key={i} sx={{
                      borderRadius: 2, overflow: 'hidden',
                      border: '1px solid var(--app-card-border)',
                      bgcolor: 'rgba(0,0,0,0.3)',
                      aspectRatio: '1',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <img
                        src={photo.yx_dz}
                        alt={photo.yxsy || PHOTO_LABELS[photo.gplx] || photo.gplx}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        loading="lazy"
                      />
                    </Box>
                  ))}
                </Box>
              </Paper>
            )}

            {/* Scores */}
            {(surfaceScores.length > 0 || deepScores.length > 0) && (
              <Paper sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3, background: 'var(--app-card)', border: '1px solid var(--app-card-border)' }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                  <MonitorHeartIcon sx={{ color: 'var(--app-accent)' }} />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>Puntuaciones</Typography>
                </Stack>

                {surfaceScores.length > 0 && (
                  <>
                    <Typography variant="body2" sx={{ fontWeight: 700, mb: 1, color: 'var(--app-accent)', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.08em' }}>
                      Superficie
                    </Typography>
                    {surfaceScores.map((item, i) => <ScoreBar key={i} item={item} />)}
                  </>
                )}

                {surfaceScores.length > 0 && deepScores.length > 0 && <Divider sx={{ my: 2 }} />}

                {deepScores.length > 0 && (
                  <>
                    <Typography variant="body2" sx={{ fontWeight: 700, mb: 1, color: 'var(--app-accent)', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.08em' }}>
                      Profundidad
                    </Typography>
                    {deepScores.map((item, i) => <ScoreBar key={i} item={item} />)}
                  </>
                )}
              </Paper>
            )}

            {photos.length === 0 && surfaceScores.length === 0 && deepScores.length === 0 && !error && (
              <Paper sx={{ p: 4, borderRadius: 3, background: 'var(--app-card)', border: '1px solid var(--app-card-border)', textAlign: 'center' }}>
                <Typography color="text.secondary">No se encontraron datos de análisis para esta medición.</Typography>
              </Paper>
            )}
          </>
        )}
      </Box>
    </Box>
  )
}
