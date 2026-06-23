import { useState, useEffect } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Container,
  Typography,
  Alert,
  CircularProgress,
  Paper,
  InputAdornment,
  IconButton,
} from '@mui/material'
import PersonOutlineIcon from '@mui/icons-material/PersonOutline'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import LanguageIcon from '@mui/icons-material/Language'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined'
import { loginAisia } from '../api/aisia'

import { clearSession } from '../utils/auth'

export default function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [jgbm] = useState('0784565c-7337-43c8-9fdc-355d2ac51e72')
  const [language, setLanguage] = useState('Spanish')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    // Clear session on login mount to prevent tenant bleeding
    clearSession();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await loginAisia({
        username,
        password,
        jgbm,
        language,
      })

      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #100A10 0%, #150D14 50%, #0E080F 100%)',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168,50,110,0.12) 0%, transparent 70%)',
          top: '-200px',
          left: '50%',
          transform: 'translateX(-50%)',
          pointerEvents: 'none',
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(212,84,138,0.08) 0%, transparent 70%)',
          bottom: '-100px',
          right: '10%',
          pointerEvents: 'none',
        }
      }}
    >
      <Container maxWidth="xs" sx={{ zIndex: 1 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3.5, md: 5 },
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            borderRadius: 4,
            backdropFilter: 'blur(24px)',
            backgroundColor: 'rgba(255, 255, 255, 0.035)',
            border: '1px solid rgba(255, 255, 255, 0.07)',
            boxShadow: '0 40px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '2px',
              background: 'linear-gradient(90deg, transparent, rgba(168,50,110,0.6), rgba(212,84,138,0.6), transparent)',
            }
          }}
        >
          {/* Logo / Icono */}
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: '18px',
              background: 'linear-gradient(135deg, #A8326E 0%, #D4548A 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2.5,
              boxShadow: '0 8px 32px rgba(168,50,110,0.4)',
              fontSize: '1.6rem',
              fontWeight: 900,
              color: '#fff',
              letterSpacing: 1,
              fontFamily: '"Inter", sans-serif',
            }}
          >
            N
          </Box>

          <Typography
            component="h1"
            variant="h5"
            sx={{
              mb: 0.5,
              fontWeight: 800,
              color: '#fff',
              letterSpacing: 3,
              fontFamily: '"Inter", sans-serif',
            }}
          >
            NUBA
          </Typography>

          <Typography
            variant="body2"
            sx={{
              mb: 3.5,
              color: 'rgba(255,255,255,0.35)',
              fontSize: '0.75rem',
              letterSpacing: 1,
              textTransform: 'uppercase',
              fontFamily: '"Inter", sans-serif',
            }}
          >
            Inteligencia Artificial para Piel
          </Typography>

          {error && (
            <Alert
              severity="error"
              sx={{
                width: '100%',
                mb: 2.5,
                borderRadius: 2,
                backgroundColor: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)',
                color: '#fca5a5',
                '& .MuiAlert-icon': { color: '#f87171' },
                fontSize: '0.82rem',
              }}
            >
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
            {/* Campo JGBM oculto — requerido por la API, no visible para el usuario */}
            <input type="hidden" value={jgbm} readOnly />

            <TextField
              margin="normal"
              required
              fullWidth
              variant="outlined"
              label="Usuario"
              autoComplete="username"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlineIcon sx={{ color: 'rgba(255,255,255,0.3)', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              sx={inputSx}
            />

            <TextField
              margin="normal"
              required
              fullWidth
              variant="outlined"
              label="Contraseña"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon sx={{ color: 'rgba(255,255,255,0.3)', fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      tabIndex={-1}
                      sx={{ color: 'rgba(255,255,255,0.3)', '&:hover': { color: 'rgba(255,255,255,0.6)' } }}
                    >
                      {showPassword
                        ? <VisibilityOffOutlinedIcon sx={{ fontSize: 18 }} />
                        : <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />
                      }
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={inputSx}
            />

            <FormControl fullWidth margin="normal" variant="outlined" required sx={inputSx}>
              <InputLabel sx={{ color: 'rgba(255,255,255,0.4)', '&.Mui-focused': { color: '#D4548A' } }}>
                Idioma
              </InputLabel>
              <Select
                value={language}
                label="Idioma"
                onChange={(e) => setLanguage(e.target.value as string)}
                disabled={loading}
                startAdornment={
                  <InputAdornment position="start">
                    <LanguageIcon sx={{ color: 'rgba(255,255,255,0.3)', fontSize: 20 }} />
                  </InputAdornment>
                }
                MenuProps={{
                  PaperProps: {
                    sx: {
                      bgcolor: '#231520',
                      border: '1px solid rgba(255,255,255,0.08)',
                      '& .MuiMenuItem-root': {
                        color: 'rgba(255,255,255,0.8)',
                        '&:hover': { bgcolor: 'rgba(168,50,110,0.15)' },
                        '&.Mui-selected': { bgcolor: 'rgba(168,50,110,0.2)' },
                      }
                    }
                  }
                }}
              >
                <MenuItem value="Spanish">Español</MenuItem>
                <MenuItem value="English">Inglés</MenuItem>
              </Select>
            </FormControl>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{
                mt: 3.5,
                mb: 1,
                py: 1.6,
                borderRadius: 2.5,
                fontSize: '0.95rem',
                fontWeight: 700,
                textTransform: 'none',
                letterSpacing: 0.5,
                fontFamily: '"Inter", sans-serif',
                background: 'linear-gradient(135deg, #A8326E 0%, #D4548A 100%)',
                boxShadow: '0 8px 30px rgba(168,50,110,0.45)',
                transition: 'all 0.25s ease',
                '&:hover': {
                  background: 'linear-gradient(135deg, #8A2858 0%, #C04078 100%)',
                  boxShadow: '0 12px 40px rgba(168,50,110,0.55)',
                  transform: 'translateY(-2px)',
                },
                '&:active': {
                  transform: 'translateY(0px)',
                },
                '&.Mui-disabled': {
                  background: 'rgba(168,50,110,0.3)',
                  color: 'rgba(255,255,255,0.4)',
                }
              }}
              disabled={loading}
            >
              {loading
                ? <CircularProgress size={22} color="inherit" />
                : 'Iniciar sesión'
              }
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  )
}

// Estilos reutilizables para los inputs con tema oscuro
const inputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    color: '#fff',
    backgroundColor: 'rgba(255,255,255,0.04)',
    transition: 'background-color 0.2s ease',
    '& fieldset': {
      borderColor: 'rgba(255,255,255,0.1)',
      transition: 'border-color 0.2s ease',
    },
    '&:hover fieldset': {
      borderColor: 'rgba(255,255,255,0.22)',
    },
    '&.Mui-focused': {
      backgroundColor: 'rgba(168,50,110,0.06)',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#A8326E',
      borderWidth: '1.5px',
    },
  },
  '& .MuiInputLabel-root': {
    color: 'rgba(255,255,255,0.4)',
    '&.Mui-focused': {
      color: '#D4548A',
    },
  },
  '& .MuiSelect-icon': {
    color: 'rgba(255,255,255,0.3)',
  },
}
