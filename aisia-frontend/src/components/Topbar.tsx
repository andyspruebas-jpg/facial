import { AppBar, Toolbar, IconButton, Typography } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import LogoutIcon from '@mui/icons-material/Logout'
import { useNavigate } from 'react-router-dom'
import { clearSession } from '../utils/auth'
import { getCurrentBranding } from '../utils/branding'

interface TopbarProps {
  onMenuClick: () => void
  sidebarWidth: number
}

export default function Topbar({ onMenuClick, sidebarWidth }: TopbarProps) {
  const navigate = useNavigate()
  const branding = getCurrentBranding()

  const handleLogout = () => {
    clearSession()
    navigate('/login')
  }

  return (
    <AppBar
      position="fixed"
      sx={{
        width: { lg: `calc(100% - ${sidebarWidth}px)` },
        ml: { lg: `${sidebarWidth}px` },
        backgroundColor: branding.topbar,
        borderBottom: `1px solid ${branding.border}`,
        boxShadow: 'none',
      }}
    >
      <Toolbar sx={{ minHeight: 56, px: { xs: 1, sm: 2 }, display: 'flex', alignItems: 'center' }}>
        {/* Hamburger menu - solo mobile */}
        <IconButton
          color="inherit"
          edge="start"
          onClick={onMenuClick}
          sx={{ display: { lg: 'none' }, mr: 0.5 }}
        >
          <MenuIcon />
        </IconButton>

        {/* Título centrado */}
        <Typography
          variant="h6"
          noWrap
          component="div"
          sx={{
            flexGrow: 1,
            textAlign: { xs: 'center', lg: 'left' },
            fontSize: { xs: '0.98rem', sm: '1.05rem', lg: '1.25rem' },
            fontWeight: 700,
            letterSpacing: 0.6,
          }}
        >
          {branding.appName}
        </Typography>

        {/* Logout a la derecha */}
        <IconButton color="inherit" onClick={handleLogout} title="Cerrar sesión" sx={{ ml: 'auto' }}>
          <LogoutIcon />
        </IconButton>
      </Toolbar>
    </AppBar>
  )
}
