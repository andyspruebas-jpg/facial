import './polyfills'
import { StrictMode, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material'
import type { } from '@mui/x-data-grid/themeAugmentation'
import './index.css'
import './styles/MobileLayout.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary'
import { getCurrentBranding } from './utils/branding'

const createAppTheme = () => {
  const branding = getCurrentBranding()

  return createTheme({
    palette: {
      mode: 'dark',
      primary: {
        main: branding.primary,
      },
      background: {
        default: branding.background,
        paper: branding.paper,
      },
    },
    typography: {
      fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: branding.background,
            backgroundImage: branding.bodyGradient,
            backgroundAttachment: 'fixed',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiAvatar: {
        styleOverrides: {
          img: {
            textIndent: 0,
            lineHeight: '1',
            display: 'flex',
            verticalAlign: 'middle',
            margin: '0 auto',
            alignSelf: 'center',
            objectFit: 'cover',
          },
        },
      },
      MuiDataGrid: {
        styleOverrides: {
          root: {
            border: 'none',
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: 'rgba(0, 0, 0, 0.2)',
              borderBottom: `1px solid ${branding.border}`,
            },
            '& .MuiDataGrid-cell': {
              borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.04)',
            },
          },
        },
      },
    },
  })
}

function DynamicThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeVersion, setThemeVersion] = useState(0)

  useEffect(() => {
    const syncTheme = () => setThemeVersion((prev) => prev + 1)
    window.addEventListener('aisia-session-change', syncTheme)
    window.addEventListener('storage', syncTheme)

    return () => {
      window.removeEventListener('aisia-session-change', syncTheme)
      window.removeEventListener('storage', syncTheme)
    }
  }, [])

  const theme = useMemo(() => createAppTheme(), [themeVersion])

  return <ThemeProvider theme={theme}>{children}</ThemeProvider>
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DynamicThemeProvider>
      <CssBaseline />
      <ErrorBoundary>
        <BrowserRouter basename={window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? '/aisia' : '/'}>
          <App />
        </BrowserRouter>
      </ErrorBoundary>
    </DynamicThemeProvider>
  </StrictMode>,
)
