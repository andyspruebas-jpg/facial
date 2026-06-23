import { Routes, Route, Navigate } from 'react-router-dom'
import { Box } from '@mui/material'
import Login from './pages/Login'
import SkinMeasurementPage from './pages/SkinMeasurementPage'
import SkinAnalysisPage from './pages/SkinAnalysisPage'
import { isAuthenticated } from './utils/auth'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }
  return <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>{children}</Box>
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={
        <ProtectedRoute>
          <SkinMeasurementPage />
        </ProtectedRoute>
      } />
      <Route path="/skin-analysis/:cfxh" element={
        <ProtectedRoute>
          <SkinAnalysisPage />
        </ProtectedRoute>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
