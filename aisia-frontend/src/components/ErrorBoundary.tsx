import { Component, type ReactNode } from 'react'
import { Box, Typography, Button } from '@mui/material'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    console.error('[ErrorBoundary] Error capturado:', error, info.componentStack)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback

      return (
        <Box
          sx={{
            minHeight: '100vh',
            bgcolor: '#100A10',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 3,
            p: 4,
          }}
        >
          <Typography variant="h5" sx={{ color: '#A8326E', fontWeight: 700 }}>
            Algo salió mal
          </Typography>
          <Typography variant="body2" sx={{ color: '#D0B8C8', textAlign: 'center', maxWidth: 400 }}>
            Ocurrió un error inesperado. Por favor recarga la página.
          </Typography>
          {this.state.error && (
            <Typography
              variant="caption"
              sx={{
                color: 'rgba(208,184,200,0.5)',
                fontFamily: 'monospace',
                bgcolor: 'rgba(255,255,255,0.04)',
                p: 1.5,
                borderRadius: 1,
                maxWidth: 500,
                wordBreak: 'break-all',
              }}
            >
              {this.state.error.message}
            </Typography>
          )}
          <Button
            variant="contained"
            onClick={this.handleReset}
            sx={{ bgcolor: '#A8326E', '&:hover': { bgcolor: '#8a1f57' } }}
          >
            Recargar página
          </Button>
        </Box>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
