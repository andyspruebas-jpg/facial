import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  Skeleton,
  Alert,
  Chip,
  Tabs,
  Tab,
  Fade,
} from '@mui/material'
import {
  ArrowBack as ArrowBackIcon,
  CheckCircle as CheckCircleIcon,
  Image as ImageIcon,
  Assessment as AssessmentIcon,
  Face as FaceIcon,
  Description as DescriptionIcon,
} from '@mui/icons-material'
import '../styles/SkinTypeCompact.css'

// ============================================
// TYPES & INTERFACES
// ============================================

interface SkinTypeData {
  jffxValue: string
  jffxRemark: string
  jffxs: Array<{
    name: string
    value: string
    level?: string
  }>
  ODjffxs: any[]
  SRjffxs: any[]
  PNjffxs: any[]
  WTjffxs: any[]
}

interface ApiResponse {
  api_code: string
  api_message: string
  success: boolean
  HasError: boolean
  api_data: SkinTypeData
}

interface LocationState {
  hyid?: string
  cfxh?: string
}

// ============================================
// SKIN TYPE CONFIGURATION
// ============================================

const SKIN_TYPES = {
  D: {
    code: 'D',
    name: 'Seca',
    emoji: '🌍',
    color: '#FF6B35',
    description: 'Piel con tendencia a la sequedad'
  },
  O: {
    code: 'O',
    name: 'Oleosa',
    emoji: '💧',
    color: '#60A5FA',
    description: 'Piel con tendencia a la grasa'
  },
  S: {
    code: 'S',
    name: 'Sensible',
    emoji: '⚠️',
    color: '#FBBF24',
    description: 'Piel reactiva y sensible'
  },
  P: {
    code: 'P',
    name: 'Pigmentada',
    emoji: '🧬',
    color: '#F87171',
    description: 'Tendencia a manchas'
  },
  W: {
    code: 'W',
    name: 'Arrugas',
    emoji: '😊',
    color: '#FCD34D',
    description: 'Líneas de expresión visibles'
  },
  N: {
    code: 'N',
    name: 'Normal',
    emoji: '✨',
    color: '#E0E7FF',
    description: 'Piel equilibrada'
  },
  R: {
    code: 'R',
    name: 'Resistente',
    emoji: '💪',
    color: '#34D399',
    description: 'Piel fuerte y resistente'
  },
  T: {
    code: 'T',
    name: 'Firme',
    emoji: '🔒',
    color: '#A78BFA',
    description: 'Piel tensa y firme'
  }
}

const SKIN_TYPE_ORDER = ['D', 'O', 'S', 'P', 'W', 'N', 'R', 'T']

// ============================================
// MAIN COMPONENT
// ============================================

export default function SkinTypePage() {
  const { hyid } = useParams<{ hyid: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState

  const [skinData, setSkinData] = useState<SkinTypeData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState(2) // Tab 2 = Tipo de Piel

  const cfxh = state?.cfxh || hyid

  // ============================================
  // FETCH SKIN TYPE DATA
  // ============================================

  useEffect(() => {
    async function fetchSkinTypeData() {
      if (!cfxh) {
        setError('ID de análisis no encontrado')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)

        const url = `https://aisiausa.umersoft.com:9351/api/MoJing/GetJffxResultItems?cfxh=${cfxh}&xtyy=Spanish`
        const response = await fetch(url)

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const data: ApiResponse = await response.json()

        if (data.success && data.api_data) {
          setSkinData(data.api_data)
        } else {
          throw new Error(data.api_message || 'Error al obtener datos')
        }
      } catch (err: any) {
        console.error('Error fetching skin type data:', err)
        setError(err.message || 'Error al cargar los datos del tipo de piel')
      } finally {
        setLoading(false)
      }
    }

    fetchSkinTypeData()
  }, [cfxh])

  // ============================================
  // HANDLERS
  // ============================================

  const handleBack = () => navigate('/skin-measurement')

  const handleTabChange = (_e: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue)
    // Navigate to other tabs
    if (newValue === 0) navigate(`/skin-analysis/${hyid}`, { state: { cfxh, tab: 0 } })
    if (newValue === 1) navigate(`/skin-analysis/${hyid}`, { state: { cfxh, tab: 1 } })
    // Tab 2 is current
    if (newValue === 3) navigate(`/skin-analysis/${hyid}`, { state: { cfxh, tab: 3 } })
  }

  const getPredominantType = () => {
    if (!skinData?.jffxValue) return null
    return skinData.jffxValue.charAt(0) // First character is predominant
  }

  const getActiveTypes = () => {
    if (!skinData?.jffxValue) return []
    return skinData.jffxValue.split('')
  }

  // ============================================
  // RENDER LOADING
  // ============================================

  if (loading) {
    return (
      <Box sx={{ p: 3, bgcolor: '#0f1419', minHeight: '100vh' }}>
        <Skeleton variant="rectangular" height={600} sx={{ bgcolor: '#1a2332', borderRadius: 3 }} />
      </Box>
    )
  }

  // ============================================
  // RENDER ERROR
  // ============================================

  if (error) {
    return (
      <Box sx={{ p: 3, bgcolor: '#0f1419', minHeight: '100vh' }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <ArrowBackIcon onClick={handleBack} sx={{ cursor: 'pointer', color: '#A8326E' }} />
          <Typography>Volver</Typography>
        </Box>
      </Box>
    )
  }

  const predominantType = getPredominantType()
  const activeTypes = getActiveTypes()

  // ============================================
  // RENDER MAIN
  // ============================================

  return (
    <Box className="skin-type-page" sx={{ minHeight: '100vh', bgcolor: '#0f1419' }}>
      {/* Header with Back Button */}
      <Paper
        sx={{
          p: 2,
          mb: 3,
          bgcolor: '#1a2332',
          borderRadius: 0,
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <ArrowBackIcon
            onClick={handleBack}
            sx={{ cursor: 'pointer', color: '#A8326E', '&:hover': { color: '#D4548A' } }}
          />
          <Typography variant="h5" sx={{ color: '#FFFFFF', fontWeight: 'bold' }}>
            Análisis de Piel - Tipo de Piel
          </Typography>
        </Box>
      </Paper>

      {/* Tabs Navigation */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 4 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            '& .MuiTab-root': {
              color: '#B0B8C1',
              textTransform: 'none',
              fontSize: '1rem',
              fontWeight: 500,
              minHeight: 64,
            },
            '& .Mui-selected': {
              color: '#FF6B35 !important',
              fontWeight: 'bold',
            },
            '& .MuiTabs-indicator': {
              backgroundColor: '#FF6B35',
              height: 3,
            },
          }}
        >
          <Tab icon={<ImageIcon />} label="Visualización de Imagen" iconPosition="start" />
          <Tab icon={<AssessmentIcon />} label="Análisis de la Piel" iconPosition="start" />
          <Tab icon={<FaceIcon sx={{ color: '#FF6B35' }} />} label="Tipo de Piel" iconPosition="start" />
          <Tab icon={<DescriptionIcon />} label="Informe Integrado" iconPosition="start" />
        </Tabs>
      </Box>

      {/* Main Content */}
      <Box sx={{ px: 4, pb: 6 }}>
        {/* Title Section */}
        <Fade in>
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography
              variant="h3"
              sx={{
                color: '#FFFFFF',
                fontWeight: 'bold',
                mb: 2,
                background: 'linear-gradient(135deg, #FF6B35, #FFA566)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Clasificación del Tipo de Piel
            </Typography>
            <Typography variant="h6" sx={{ color: '#D1D5DB' }}>
              Sistema DOSPWNRT | 8 Tipos de Piel
            </Typography>
          </Box>
        </Fade>

        {/* Main Skin Type Card */}
        <Fade in>
          <Paper
            sx={{
              maxWidth: 800,
              mx: 'auto',
              mb: 8,
              p: 5,
              bgcolor: 'rgba(15, 23, 42, 0.5)',
              backdropFilter: 'blur(8px)',
              borderRadius: 4,
              border: '2px solid #FF6B35',
              boxShadow: '0 8px 32px rgba(255, 107, 53, 0.3)',
              textAlign: 'center',
            }}
          >
            <Typography variant="h6" sx={{ color: '#D1D5DB', mb: 3 }}>
              TU TIPO DE PIEL:
            </Typography>

            {/* Skin Type Code */}
            <Typography
              variant="h1"
              sx={{
                color: '#FF6B35',
                fontWeight: 'bold',
                fontSize: { xs: '4rem', md: '6rem' },
                mb: 3,
                letterSpacing: '0.1em',
              }}
            >
              {skinData?.jffxValue || 'N/A'}
            </Typography>

            {/* Description */}
            <Typography
              variant="h6"
              sx={{
                color: '#D1D5DB',
                mb: 4,
                fontSize: '1.1rem',
                lineHeight: 1.8,
              }}
            >
              {skinData?.jffxRemark || 'No disponible'}
            </Typography>

            {/* Predominant Type Badge */}
            {predominantType && (
              <Chip
                icon={<CheckCircleIcon />}
                label={`Tipo predominante: ${predominantType} (${SKIN_TYPES[predominantType as keyof typeof SKIN_TYPES]?.name || predominantType})`}
                sx={{
                  bgcolor: 'rgba(255, 107, 53, 0.2)',
                  color: '#FF6B35',
                  border: '2px solid #FF6B35',
                  fontSize: '1rem',
                  py: 3,
                  px: 2,
                  fontWeight: 'bold',
                  '& .MuiChip-icon': {
                    color: '#FF6B35',
                  },
                }}
              />
            )}
          </Paper>
        </Fade>

        {/* Grid of 8 Skin Type Buttons */}
        <Fade in>
          <Box className="skin-type-grid-container" sx={{ maxWidth: 1200, mx: 'auto' }}>
            <Typography
              className="skin-type-grid-title"
              variant="h5"
              sx={{
                color: '#FFFFFF',
                textAlign: 'center',
                mb: 4,
                fontWeight: 'bold',
              }}
            >
              Los 8 Tipos de Piel
            </Typography>

            <Grid container spacing={3}>
              {SKIN_TYPE_ORDER.map((typeCode) => {
                const type = SKIN_TYPES[typeCode as keyof typeof SKIN_TYPES]
                const isActive = activeTypes.includes(typeCode)

                return (
                  <Grid size={{ xs: 6, sm: 6, md: 3 }} key={typeCode}>
                    <Card
                      sx={{
                        height: '100%',
                        minHeight: 200,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 2,
                        p: 3,
                        bgcolor: isActive ? '#FF6B35' : 'rgba(30, 41, 59, 0.8)',
                        border: isActive ? '2px solid #FFA566' : '1px solid #374151',
                        borderRadius: 3,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: isActive ? '0 0 20px rgba(255, 107, 53, 0.4)' : 'none',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: isActive
                            ? '0 8px 32px rgba(255, 107, 53, 0.6)'
                            : '0 4px 20px rgba(0, 0, 0, 0.3)',
                          bgcolor: isActive ? '#DC4C1D' : 'rgba(51, 65, 85, 0.9)',
                          borderColor: isActive ? '#FFA566' : '#6B7280',
                        },
                      }}
                    >
                      {/* Icon/Emoji */}
                      <Typography variant="h2" sx={{ fontSize: '3rem' }}>
                        {type.emoji}
                      </Typography>

                      {/* Code */}
                      <Typography
                        variant="h4"
                        sx={{
                          color: isActive ? '#FFFFFF' : '#D1D5DB',
                          fontWeight: 'bold',
                        }}
                      >
                        {type.code}
                      </Typography>

                      {/* Name */}
                      <Typography
                        variant="body1"
                        sx={{
                          color: isActive ? '#FFFFFF' : '#9CA3AF',
                          fontWeight: isActive ? 'bold' : 'normal',
                          textAlign: 'center',
                        }}
                      >
                        {type.name}
                      </Typography>

                      {/* Active Badge */}
                      {isActive && (
                        <Chip
                          label="ACTIVO"
                          size="small"
                          sx={{
                            bgcolor: 'rgba(255, 255, 255, 0.2)',
                            color: '#FFFFFF',
                            fontWeight: 'bold',
                            fontSize: '0.7rem',
                          }}
                        />
                      )}
                    </Card>
                  </Grid>
                )
              })}
            </Grid>
          </Box>
        </Fade>

        {/* Additional Info Section */}
        {skinData?.jffxs && skinData.jffxs.length > 0 && (
          <Fade in>
            <Box className="skin-type-details-section" sx={{ maxWidth: 1200, mx: 'auto', mt: 8 }}>
              <Typography
                variant="h5"
                sx={{
                  color: '#FFFFFF',
                  textAlign: 'center',
                  mb: 4,
                  fontWeight: 'bold',
                }}
              >
                Detalles del Análisis
              </Typography>

              <Grid container spacing={3}>
                {skinData.jffxs.map((item, index) => (
                  <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
                    <Paper
                      sx={{
                        p: 3,
                        bgcolor: 'rgba(30, 41, 59, 0.8)',
                        borderRadius: 2,
                        border: '1px solid #374151',
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{
                          color: '#FF6B35',
                          fontWeight: 'bold',
                          mb: 1,
                        }}
                      >
                        {item.name}
                      </Typography>
                      <Typography variant="body1" sx={{ color: '#D1D5DB', mb: 1 }}>
                        {item.value}
                      </Typography>
                      {item.level && (
                        <Chip
                          label={item.level}
                          size="small"
                          sx={{
                            bgcolor: 'rgba(255, 107, 53, 0.2)',
                            color: '#FF6B35',
                            fontWeight: 'bold',
                          }}
                        />
                      )}
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Fade>
        )}
      </Box>
    </Box>
  )
}
