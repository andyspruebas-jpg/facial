import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Box,
  Toolbar,
  Typography,
} from '@mui/material'
import HomeIcon from '@mui/icons-material/Home'
import InventoryIcon from '@mui/icons-material/Inventory'
import AddBoxIcon from '@mui/icons-material/AddBox'
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart'
import SettingsIcon from '@mui/icons-material/Settings'
import RecommendIcon from '@mui/icons-material/Recommend'
import TextFieldsIcon from '@mui/icons-material/TextFields'
import TuneIcon from '@mui/icons-material/Tune'
import RadarIcon from '@mui/icons-material/Radar'
import AccountCircleIcon from '@mui/icons-material/AccountCircle'
import CommentIcon from '@mui/icons-material/Comment'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import {
  canManageCatalog,
  canViewAccountsCenter,
  canViewComments,
  canViewMeasurements,
  canViewSettings,
} from '../utils/access'
import { getCurrentBranding } from '../utils/branding'

const SIDEBAR_WIDTH = 280

interface MenuItem {
  title: string
  icon: React.ReactNode
  path?: string
  children?: MenuItem[]
}

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [expandedMenus, setExpandedMenus] = useState<string[]>([])
  const branding = getCurrentBranding()

  const menuItems: MenuItem[] = [
    ...(canViewMeasurements()
      ? [{
          title: 'Inicio',
          icon: <HomeIcon />,
          path: '/',
        }]
      : []),
    {
      title: 'Productos',
      icon: <InventoryIcon />,
      children: [
        {
          title: 'Lista de productos',
          icon: <InventoryIcon />,
          path: '/products',
        },
        ...(canManageCatalog()
          ? [{
              title: 'Agregar producto',
              icon: <AddBoxIcon />,
              path: '/products/create',
            }]
          : []),
      ],
    },
    ...(canViewMeasurements()
      ? [{
          title: 'Registro de Medición de Piel',
          icon: <MonitorHeartIcon />,
          path: '/skin-measurement',
        }]
      : []),
    ...(canViewSettings()
      ? [{
          title: 'Otras configuraciones',
          icon: <SettingsIcon />,
          children: [
            {
              title: 'Eficacia recomendada del producto',
              icon: <RecommendIcon />,
              path: '/settings/recommended-efficacy',
            },
            {
              title: 'Configuración de texto del producto',
              icon: <TextFieldsIcon />,
              path: '/settings/product-text',
            },
            {
              title: 'Configuración total',
              icon: <TuneIcon />,
              path: '/settings/total-config',
            },
            {
              title: 'Control del indicador de detección',
              icon: <RadarIcon />,
              path: '/settings/detection-indicator',
            },
          ],
        }]
      : []),
    ...(canViewAccountsCenter()
      ? [{
          title: 'Centro de cuentas',
          icon: <AccountCircleIcon />,
          path: '/accounts',
        }]
      : []),
    ...(canViewComments()
      ? [{
          title: 'Comentarios',
          icon: <CommentIcon />,
          path: '/comments',
        }]
      : []),
  ]

  const toggleMenu = (title: string) => {
    setExpandedMenus((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
    )
  }

  const handleNavigation = (path: string) => {
    navigate(path)
    onClose()
  }

  const isActive = (path?: string, children?: MenuItem[]) => {
    if (path) {
      return location.pathname === path
    }
    if (children) {
      return children.some((child) => child.path === location.pathname)
    }
    return false
  }

  const renderMenuItem = (item: MenuItem, depth = 0) => {
    const hasChildren = item.children && item.children.length > 0
    const isExpanded = expandedMenus.includes(item.title)
    const active = isActive(item.path, item.children)

    return (
      <Box key={item.title}>
        <ListItemButton
          onClick={() => {
            if (hasChildren) {
              toggleMenu(item.title)
            } else if (item.path) {
              handleNavigation(item.path)
            }
          }}
          sx={{
            pl: 2 + depth * 2,
            py: 1.5,
            borderRadius: 2,
            mx: 1,
            mb: 0.5,
            backgroundColor: active ? branding.accentSoft : 'transparent',
            color: active ? 'primary.main' : 'text.primary',
            transition: 'all 0.2s ease',
            '&:hover': {
              backgroundColor: active
                ? branding.accentHover
                : 'rgba(255, 255, 255, 0.05)',
            },
          }}
        >
          <ListItemIcon
            sx={{
              color: active ? 'primary.main' : 'text.secondary',
              minWidth: 40,
            }}
          >
            {item.icon}
          </ListItemIcon>
          <ListItemText
            primary={item.title}
            primaryTypographyProps={{
              fontSize: depth > 0 ? '0.875rem' : '0.95rem',
              fontWeight: active ? 600 : 400,
            }}
          />
          {hasChildren && (isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />)}
        </ListItemButton>
        {hasChildren && (
          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {item.children!.map((child) => renderMenuItem(child, depth + 1))}
            </List>
          </Collapse>
        )}
      </Box>
    )
  }

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        backgroundColor: branding.sidebar,
        borderRight: `1px solid ${branding.border}`,
      }}
    >
      <Toolbar
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          py: 2,
          borderBottom: `1px solid ${branding.border}`,
        }}
      >
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            background: branding.gradient,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textAlign: 'center',
          }}
        >
          {branding.appName}
        </Typography>
      </Toolbar>
      <Box sx={{ overflow: 'auto', py: 2 }}>
        <List>{menuItems.map((item) => renderMenuItem(item))}</List>
      </Box>
    </Box>
  )

  return (
    <>
      {/* Desktop Drawer - Permanent (solo >= 1200px) */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', lg: 'block' },
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: SIDEBAR_WIDTH,
            boxSizing: 'border-box',
            border: 'none',
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>

      {/* Mobile/Tablet Drawer - Temporary (< 1200px) */}
      <Drawer
        variant="temporary"
        open={open}
        onClose={onClose}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': {
            width: SIDEBAR_WIDTH,
            boxSizing: 'border-box',
            border: 'none',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  )
}

export { SIDEBAR_WIDTH }
