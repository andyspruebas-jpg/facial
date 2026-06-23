import { Box, Card, CardContent, Typography, Chip, Stack } from '@mui/material'
import { getCurrentBranding } from '../../utils/branding'

interface SkinAgeCardProps {
  predictAge: string | number | undefined | null
  realAge: string | number | undefined | null
}

export default function SkinAgeCard({ predictAge, realAge }: SkinAgeCardProps) {
  const branding = getCurrentBranding()
  const brandPrimary = branding.primary
  const cardBackground = branding.id === 'farmacias-chavez' ? '#182133' : '#1C1120'
  const borderColor = branding.id === 'farmacias-chavez' ? 'rgba(79,199,255,0.28)' : 'rgba(160,34,125,0.25)'
  const skinAge = typeof predictAge === 'string' ? parseInt(predictAge, 10) : typeof predictAge === 'number' ? predictAge : NaN
  const actualAge = typeof realAge === 'string' ? parseInt(realAge, 10) : typeof realAge === 'number' ? realAge : NaN

  if (isNaN(skinAge) || isNaN(actualAge)) {
    return null
  }

  const diff = skinAge - actualAge
  const isYounger = diff < 0
  const isOlder = diff > 0
  const absDiff = Math.abs(diff)

  const statusColor = isYounger ? '#10b981' : isOlder ? '#ef4444' : '#eab308'
  const statusBg = isYounger ? 'rgba(16,185,129,0.15)' : isOlder ? 'rgba(239,68,68,0.15)' : 'rgba(234,179,8,0.15)'
  const statusText = isYounger
    ? `${absDiff} año${absDiff !== 1 ? 's' : ''} más joven`
    : isOlder
      ? `${absDiff} año${absDiff !== 1 ? 's' : ''} mayor`
      : 'Igual a tu edad real'
  const statusEmoji = isYounger ? '🎉' : isOlder ? '⚠️' : '✅'

  const maxDeviation = 15
  const normalizedDiff = Math.max(-maxDeviation, Math.min(maxDeviation, diff))
  const gaugePercent = 50 + (normalizedDiff / maxDeviation) * 50

  return (
    <Card
      sx={{
        bgcolor: cardBackground,
        borderRadius: 3,
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
        border: `1px solid ${borderColor}`,
        overflow: 'visible',
      }}
    >
      <CardContent sx={{ p: { xs: 1.5, sm: 3 } }}>
        <Typography variant="h6" sx={{ color: '#FFFFFF', mb: { xs: 1, sm: 2 }, fontWeight: 'bold', fontSize: { xs: '1rem', sm: '1.25rem' } }}>
          🧬 Edad de la Piel
        </Typography>

        {/* Main numbers */}
        <Stack direction="row" spacing={{ xs: 1.5, sm: 3 }} justifyContent="center" alignItems="center" sx={{ mb: { xs: 1.5, sm: 2 } }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography sx={{ color: '#9CA3AF', fontSize: { xs: '0.68rem', sm: '0.8rem' }, mb: 0.5 }}>
              Edad Real
            </Typography>
            <Typography sx={{ color: '#FFFFFF', fontSize: { xs: '1.8rem', sm: '2.5rem' }, fontWeight: 800, lineHeight: 1 }}>
              {actualAge}
            </Typography>
            <Typography sx={{ color: '#9CA3AF', fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>años</Typography>
          </Box>

          <Typography sx={{ color: brandPrimary, fontSize: { xs: '1rem', sm: '1.5rem' }, fontWeight: 700 }}>vs</Typography>

          <Box sx={{ textAlign: 'center' }}>
            <Typography sx={{ color: '#9CA3AF', fontSize: { xs: '0.68rem', sm: '0.8rem' }, mb: 0.5 }}>
              Edad de Piel
            </Typography>
            <Typography sx={{ color: statusColor, fontSize: { xs: '1.8rem', sm: '2.5rem' }, fontWeight: 800, lineHeight: 1 }}>
              {skinAge}
            </Typography>
            <Typography sx={{ color: '#9CA3AF', fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>años</Typography>
          </Box>
        </Stack>

        {/* Gauge bar */}
        <Box sx={{ mb: { xs: 1.5, sm: 2 }, px: { xs: 0.5, sm: 0 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography sx={{ fontSize: { xs: '0.62rem', sm: '0.7rem' }, color: '#10b981' }}>Más joven</Typography>
            <Typography sx={{ fontSize: { xs: '0.62rem', sm: '0.7rem' }, color: '#9CA3AF' }}>Igual</Typography>
            <Typography sx={{ fontSize: { xs: '0.62rem', sm: '0.7rem' }, color: '#ef4444' }}>Mayor</Typography>
          </Box>
          <Box sx={{ position: 'relative', py: '10px' }}>
            <Box
              sx={{
                width: '100%',
                height: { xs: 10, sm: 8 },
                borderRadius: 4,
                background: 'linear-gradient(to right, #10b981, #eab308, #ef4444)',
              }}
            />
            {/* Marker */}
            <Box
              sx={{
                position: 'absolute',
                left: `${gaugePercent}%`,
                top: '50%',
                transform: 'translate(-50%, -50%)',
                width: { xs: 20, sm: 16 },
                height: { xs: 20, sm: 16 },
                borderRadius: '50%',
                bgcolor: '#FFFFFF',
                border: `3px solid ${statusColor}`,
                boxShadow: `0 0 8px ${statusColor}80, 0 2px 8px rgba(0,0,0,0.4)`,
                zIndex: 1,
              }}
            />
          </Box>
        </Box>

        {/* Status chip */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: { xs: 1, sm: 0 } }}>
          <Chip
            label={`${statusEmoji} ${statusText}`}
            sx={{
              bgcolor: statusBg,
              color: statusColor,
              fontWeight: 700,
              fontSize: { xs: '0.75rem', sm: '0.9rem' },
              height: { xs: 28, sm: 36 },
              border: `1px solid ${statusColor}`,
            }}
          />
        </Box>

        {/* Context */}
        <Typography
          sx={{
            color: '#9CA3AF',
            fontSize: { xs: '0.7rem', sm: '0.78rem' },
            textAlign: 'center',
            mt: { xs: 1, sm: 1.5 },
            lineHeight: 1.5,
          }}
        >
          {isYounger
            ? 'Tu piel muestra signos de una edad biológica menor. Mantén tu rutina actual de cuidado.'
            : isOlder
              ? 'Tu piel muestra signos de envejecimiento prematuro. Una rutina personalizada puede ayudar a mejorar.'
              : 'Tu piel refleja tu edad real. Una buena rutina preventiva mantendrá este equilibrio.'}
        </Typography>
      </CardContent>
    </Card>
  )
}
