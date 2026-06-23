import React, { useState, useRef, useEffect } from 'react'
import { Box, IconButton, Backdrop } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import ZoomInIcon from '@mui/icons-material/ZoomIn'
import ZoomOutIcon from '@mui/icons-material/ZoomOut'
import FitScreenIcon from '@mui/icons-material/FitScreen'

interface ImageZoomModalProps {
  open: boolean
  onClose: () => void
  imageSrc: string
  alt: string
}

export default function ImageZoomModal({ open, onClose, imageSrc, alt }: ImageZoomModalProps) {
  const [scale, setScale] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  // Reset on open/close
  useEffect(() => {
    if (open) {
      setScale(1)
      setPosition({ x: 0, y: 0 })
    }
  }, [open])

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 0.5, 5))
  }

  const handleZoomOut = () => {
    setScale((prev) => Math.max(prev - 0.5, 0.5))
  }

  const handleFitScreen = () => {
    setScale(1)
    setPosition({ x: 0, y: 0 })
  }

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? -0.2 : 0.2
    setScale((prev) => Math.min(Math.max(prev + delta, 0.5), 5))
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale > 1) {
      setIsDragging(true)
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y })
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && scale > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      })
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  if (!open) return null

  return (
    <Backdrop
      open={open}
      onClick={onClose}
      sx={{
        zIndex: 9999,
        bgcolor: 'rgba(0, 0, 0, 0.95)',
        cursor: 'zoom-out',
      }}
    >
      {/* Control Bar (Top) */}
      <Box
        sx={{
          position: 'fixed',
          top: { xs: 10, sm: 20 },
          left: 0,
          right: 0,
          px: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none', // Allow clicks through container
          zIndex: 10000,
        }}
      >
        {/* Zoom Level Indicator */}
        <Box
          sx={{
            bgcolor: 'rgba(255,255,255,0.15)',
            color: '#FFFFFF',
            px: 2,
            py: 1,
            borderRadius: 2,
            fontWeight: 'bold',
            fontSize: '0.9rem',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.1)',
            pointerEvents: 'auto',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {(scale * 100).toFixed(0)}%
        </Box>

        {/* Action Buttons */}
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            pointerEvents: 'auto',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 1 }}>
            <IconButton
              onClick={handleZoomIn}
              sx={{
                bgcolor: 'rgba(255,255,255,0.1)',
                color: '#FFFFFF',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
              }}
            >
              <ZoomInIcon />
            </IconButton>
            <IconButton
              onClick={handleZoomOut}
              sx={{
                bgcolor: 'rgba(255,255,255,0.1)',
                color: '#FFFFFF',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
              }}
            >
              <ZoomOutIcon />
            </IconButton>
            <IconButton
              onClick={handleFitScreen}
              sx={{
                bgcolor: 'rgba(255,255,255,0.1)',
                color: '#FFFFFF',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
              }}
            >
              <FitScreenIcon />
            </IconButton>
          </Box>

          <IconButton
            onClick={onClose}
            sx={{
              bgcolor: '#FF6B35',
              color: '#FFFFFF',
              boxShadow: '0 4px 12px rgba(255,107,53,0.4)',
              width: { xs: 45, sm: 40 },
              height: { xs: 45, sm: 40 },
              '&:hover': { bgcolor: '#FF8A5F' },
            }}
          >
            <CloseIcon fontSize={window.innerWidth < 600 ? 'medium' : 'small'} />
          </IconButton>
        </Box>
      </Box>

      {/* Image Container */}
      <Box
        ref={containerRef}
        onClick={(e) => e.stopPropagation()}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          cursor: isDragging ? 'grabbing' : scale > 1 ? 'grab' : 'default',
          overflow: 'hidden',
        }}
      >
        <Box
          component="img"
          src={imageSrc}
          alt={alt}
          sx={{
            maxWidth: scale === 1 ? '90%' : 'none',
            maxHeight: scale === 1 ? '90vh' : 'none',
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transition: isDragging ? 'none' : 'transform 0.2s ease',
            userSelect: 'none',
            pointerEvents: 'none',
          }}
          draggable={false}
        />
      </Box>

      {/* Instructions */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          bgcolor: 'rgba(255,255,255,0.1)',
          color: '#B0B8C1',
          px: 3,
          py: 1.5,
          borderRadius: 2,
          fontSize: '0.85rem',
          zIndex: 10000,
          textAlign: 'center',
          maxWidth: '90%',
          backdropFilter: 'blur(10px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
          🖱️ Rueda del ratón para zoom • Arrastra para mover • ESC o click fuera para cerrar
        </Box>
        <Box sx={{ display: { xs: 'block', md: 'none' } }}>
          👆 Pellizca para zoom • Arrastra para mover • Toca fuera para cerrar
        </Box>
      </Box>
    </Backdrop>
  )
}
