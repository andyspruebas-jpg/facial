import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Box, CircularProgress } from '@mui/material'
import AppLayout from './layout/AppLayout'
import { ErrorBoundary } from './components/ErrorBoundary'
import { isAuthenticated } from './utils/auth'
import {
  canManageCatalog,
  canViewAccountsCenter,
  canViewComments,
  canViewMeasurements,
  canViewSkinAnalysis,
  canViewSettings,
} from './utils/access'
import './App.css'

// ── Lazy load de todas las páginas ────────────────────────────────────────────
const Login                  = lazy(() => import('./pages/Login'))
const HomePage               = lazy(() => import('./pages/HomePage'))
const ProductsPage           = lazy(() => import('./pages/ProductsPage'))
const ProductCreatePage      = lazy(() => import('./pages/ProductCreatePage'))
const SkinMeasurementPage    = lazy(() => import('./pages/SkinMeasurementPage'))
const SkinAnalysisPage       = lazy(() => import('./pages/SkinAnalysisPage'))
const SkinTypePage           = lazy(() => import('./pages/SkinTypePage'))
const RecommendedEfficacyPage = lazy(() => import('./pages/RecommendedEfficacyPage'))
const ProductTextPage        = lazy(() => import('./pages/ProductTextPage'))
const TotalConfigPage        = lazy(() => import('./pages/TotalConfigPage'))
const DetectionIndicatorPage = lazy(() => import('./pages/DetectionIndicatorPage'))
const AccountsPage           = lazy(() => import('./pages/AccountsPage'))
const CommentsPage           = lazy(() => import('./pages/CommentsPage'))

// ── Loading spinner global ────────────────────────────────────────────────────
function PageLoader() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#100A10',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <CircularProgress sx={{ color: '#A8326E' }} size={48} />
    </Box>
  )
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }
  return <AppLayout>{children}</AppLayout>
}

function FeatureRoute({
  children,
  allowed,
  fallback = '/',
}: {
  children: React.ReactNode
  allowed: boolean
  fallback?: string
}) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }

  if (!allowed) {
    return <Navigate to={fallback} replace />
  }

  return <AppLayout>{children}</AppLayout>
}

function App() {
  const homeFallback = '/'

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <ProtectedRoute><HomePage /></ProtectedRoute>
            }
          />

          <Route path="/products" element={<ProtectedRoute><ProductsPage /></ProtectedRoute>} />
          <Route
            path="/products/create"
            element={
              <FeatureRoute allowed={canManageCatalog()} fallback={homeFallback}>
                <ProductCreatePage />
              </FeatureRoute>
            }
          />
          <Route
            path="/products/edit/:id"
            element={
              <FeatureRoute allowed={canManageCatalog()} fallback={homeFallback}>
                <ProductCreatePage />
              </FeatureRoute>
            }
          />
          <Route path="/products/new" element={<Navigate to="/products/create" replace />} />

          <Route
            path="/skin-measurement"
            element={
              <FeatureRoute allowed={canViewMeasurements()} fallback={homeFallback}>
                <SkinMeasurementPage />
              </FeatureRoute>
            }
          />

          <Route
            path="/skin-analysis/:recordId"
            element={
              <FeatureRoute allowed={canViewSkinAnalysis()} fallback={homeFallback}>
                <ErrorBoundary>
                  <SkinAnalysisPage />
                </ErrorBoundary>
              </FeatureRoute>
            }
          />

          <Route
            path="/skin-type/:hyid"
            element={
              <FeatureRoute allowed={canViewMeasurements()} fallback={homeFallback}>
                <SkinTypePage />
              </FeatureRoute>
            }
          />

          <Route
            path="/settings/recommended-efficacy"
            element={
              <FeatureRoute allowed={canViewSettings()} fallback={homeFallback}>
                <RecommendedEfficacyPage />
              </FeatureRoute>
            }
          />
          <Route
            path="/settings/product-text"
            element={
              <FeatureRoute allowed={canViewSettings()} fallback={homeFallback}>
                <ProductTextPage />
              </FeatureRoute>
            }
          />
          <Route
            path="/settings/total-config"
            element={
              <FeatureRoute allowed={canViewSettings()} fallback={homeFallback}>
                <TotalConfigPage />
              </FeatureRoute>
            }
          />
          <Route
            path="/settings/detection-indicator"
            element={
              <FeatureRoute allowed={canViewSettings()} fallback={homeFallback}>
                <DetectionIndicatorPage />
              </FeatureRoute>
            }
          />

          <Route
            path="/accounts"
            element={
              <FeatureRoute allowed={canViewAccountsCenter()} fallback={homeFallback}>
                <AccountsPage />
              </FeatureRoute>
            }
          />
          <Route
            path="/comments"
            element={
              <FeatureRoute allowed={canViewComments()} fallback={homeFallback}>
                <CommentsPage />
              </FeatureRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}

export default App
