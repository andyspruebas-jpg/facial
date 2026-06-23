import { useEffect, useRef, useState, useMemo } from 'react'
import * as THREE from 'three'
import { Box, Typography, ToggleButton, ToggleButtonGroup, CircularProgress, Stack, useMediaQuery } from '@mui/material'

const BRAND_FUCHSIA = '#c03673'
const PANEL_BORDER = 'rgba(255,255,255,0.12)'
const PANEL_TINT = 'rgba(192, 54, 115, 0.15)'

type SkinMode = 'SUPERFICIE' | 'PROFUNDO'

interface PhotoEntry {
  gplx?: string
  yx_dz?: string
}

interface SkinTexture3DProps {
  photos: PhotoEntry[] | null | undefined
  whitePhotoUrl: string
  textureScore?: number
  wrinkleScore?: number
  poreScore?: number
  pigmentScore?: number
}

const DESKTOP_SAMPLE_SIZE_RATIO = 0.10
const MESH_GRID = 128

async function fetchImageViaProxy(url: string): Promise<string | null> {
  if (!url) return null
  if (url.startsWith('data:') || url.startsWith('blob:')) return url
  try {
    const proxyUrl = `/api/rutinas/proxy-image?url=${encodeURIComponent(url)}`
    const response = await fetch(proxyUrl)
    if (!response.ok) return null
    const json = await response.json()
    return typeof json?.dataUrl === 'string' ? json.dataUrl : null
  } catch {
    return null
  }
}

function loadImage(dataUrl: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = dataUrl
  })
}

function buildHeightmapFromCanvas(
  canvas: HTMLCanvasElement,
  mode: SkinMode,
  amplification: number
): Float32Array {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  const { width, height } = canvas
  const imgData = ctx.getImageData(0, 0, width, height).data

  const total = MESH_GRID * MESH_GRID
  const grid = new Float32Array(total)
  const stepX = width / MESH_GRID
  const stepY = height / MESH_GRID

  for (let y = 0; y < MESH_GRID; y++) {
    for (let x = 0; x < MESH_GRID; x++) {
      const px = Math.min(width - 1, Math.floor(x * stepX))
      const py = Math.min(height - 1, Math.floor(y * stepY))
      const idx = (py * width + px) * 4
      const r = imgData[idx]
      const g = imgData[idx + 1]
      const b = imgData[idx + 2]
      grid[y * MESH_GRID + x] = (0.299 * r + 0.587 * g + 0.114 * b) / 255
    }
  }

  const edges = new Float32Array(total)
  for (let y = 1; y < MESH_GRID - 1; y++) {
    for (let x = 1; x < MESH_GRID - 1; x++) {
      const tl = grid[(y - 1) * MESH_GRID + (x - 1)]
      const tc = grid[(y - 1) * MESH_GRID + x]
      const tr = grid[(y - 1) * MESH_GRID + (x + 1)]
      const ml = grid[y * MESH_GRID + (x - 1)]
      const mr = grid[y * MESH_GRID + (x + 1)]
      const bl = grid[(y + 1) * MESH_GRID + (x - 1)]
      const bc = grid[(y + 1) * MESH_GRID + x]
      const br = grid[(y + 1) * MESH_GRID + (x + 1)]
      const gx = -tl - 2 * ml - bl + tr + 2 * mr + br
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br
      edges[y * MESH_GRID + x] = Math.sqrt(gx * gx + gy * gy)
    }
  }

  const heights = new Float32Array(total)
  if (mode === 'SUPERFICIE') {
    for (let i = 0; i < total; i++) {
      const lumComp = (1 - grid[i]) * 0.3
      const edgeComp = Math.min(1, edges[i] * 2.2) * 0.7
      heights[i] = (lumComp + edgeComp) * amplification
    }
  } else {
    for (let i = 0; i < total; i++) {
      const lumComp = Math.pow(1 - grid[i], 1.4) * 0.7
      const edgeComp = Math.min(1, edges[i] * 1.0) * 0.3
      heights[i] = (lumComp + edgeComp) * amplification * 1.2
    }
  }

  // Smooth
  const smoothed = new Float32Array(total)
  for (let y = 0; y < MESH_GRID; y++) {
    for (let x = 0; x < MESH_GRID; x++) {
      let sum = 0
      let count = 0
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const ny = y + dy
          const nx = x + dx
          if (nx >= 0 && nx < MESH_GRID && ny >= 0 && ny < MESH_GRID) {
            sum += heights[ny * MESH_GRID + nx]
            count++
          }
        }
      }
      smoothed[y * MESH_GRID + x] = sum / count
    }
  }
  return smoothed
}

export default function SkinTexture3D({
  photos,
  whitePhotoUrl,
  textureScore,
  wrinkleScore,
  poreScore,
  pigmentScore,
}: SkinTexture3DProps) {
  // 3D
  const containerRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const meshRef = useRef<THREE.Mesh | null>(null)
  const animationFrameRef = useRef<number | null>(null)
  const rotationRef = useRef({ x: -0.5, y: 0 })
  const targetRotationRef = useRef({ x: -0.5, y: 0 })

  // Photo + sample selection
  const photoBoxRef = useRef<HTMLDivElement>(null)
  const photoDisplayRef = useRef<HTMLImageElement | null>(null)
  const photoImgRef = useRef<HTMLImageElement | null>(null)
  const [photoDataUrl, setPhotoDataUrl] = useState<string>('')
  const [photoDisplaySize, setPhotoDisplaySize] = useState({ width: 0, height: 0 })
  // sampleCenter is normalized (0..1) relative to the displayed photo
  const [sampleCenter, setSampleCenter] = useState({ x: 0.5, y: 0.55 })

  const [mode, setMode] = useState<SkinMode>('SUPERFICIE')
  const [photoLoaded, setPhotoLoaded] = useState(false)
  const [meshLoading, setMeshLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const isMobile = useMediaQuery('(max-width:600px)')
  const isTablet = useMediaQuery('(max-width:900px)')
  const targetSelectionPx = isMobile ? 8 : isTablet ? 10 : 18
  const displayedMinDim =
    photoDisplaySize.width > 0 && photoDisplaySize.height > 0
      ? Math.min(photoDisplaySize.width, photoDisplaySize.height)
      : 0
  const sampleSizeRatio = displayedMinDim > 0
    ? Math.min(DESKTOP_SAMPLE_SIZE_RATIO, targetSelectionPx / displayedMinDim)
    : (isMobile ? 0.025 : isTablet ? 0.03 : DESKTOP_SAMPLE_SIZE_RATIO)

  const deepPhotoUrl = useMemo(() => {
    if (!photos) return ''
    const cross = photos.find((p) => p.gplx === 'CROSS_PL')
    if (cross?.yx_dz) return cross.yx_dz
    const uv = photos.find((p) => p.gplx === 'UV')
    return uv?.yx_dz || ''
  }, [photos])

  const amplification = useMemo(() => {
    if (mode === 'SUPERFICIE') {
      const tex = (textureScore ?? 0) / 100
      const wrinkle = (wrinkleScore ?? 0) / 100
      const pore = (poreScore ?? 0) / 100
      return 0.25 + tex * 0.18 + wrinkle * 0.25 + pore * 0.15
    }
    const pig = (pigmentScore ?? 0) / 100
    return 0.3 + pig * 0.3
  }, [mode, textureScore, wrinkleScore, poreScore, pigmentScore])

  // Load source image when mode changes
  const sourceUrl = mode === 'SUPERFICIE' ? whitePhotoUrl : (deepPhotoUrl || whitePhotoUrl)
  useEffect(() => {
    let cancelled = false
    setPhotoLoaded(false)
    setError(null)
    photoImgRef.current = null
    setPhotoDataUrl('')
    if (!sourceUrl) {
      setError('Foto no disponible')
      return
    }
    fetchImageViaProxy(sourceUrl).then((dataUrl) => {
      if (cancelled) return
      if (!dataUrl) {
        setError('No se pudo cargar la imagen')
        return
      }
      loadImage(dataUrl).then((img) => {
        if (cancelled || !img) {
          if (!cancelled) setError('No se pudo cargar la imagen')
          return
        }
        photoImgRef.current = img
        setPhotoDataUrl(dataUrl)
        setPhotoLoaded(true)
      })
    })
    return () => {
      cancelled = true
    }
  }, [sourceUrl])

  useEffect(() => {
    const imgEl = photoDisplayRef.current
    if (!imgEl || !photoLoaded) return

    const updateSize = () => {
      const rect = imgEl.getBoundingClientRect()
      setPhotoDisplaySize({
        width: rect.width,
        height: rect.height,
      })
    }

    updateSize()

    const resizeObserver = new ResizeObserver(() => {
      updateSize()
    })
    resizeObserver.observe(imgEl)
    window.addEventListener('resize', updateSize)

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', updateSize)
    }
  }, [photoLoaded, photoDataUrl])

  // Click/touch on photo to move sample area
  useEffect(() => {
    const box = photoBoxRef.current
    if (!box || !photoLoaded) return
    const halfRatio = sampleSizeRatio / 2

    const setFromEvent = (clientX: number, clientY: number) => {
      const rect = photoDisplayRef.current?.getBoundingClientRect() || box.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const x = (clientX - rect.left) / rect.width
      const y = (clientY - rect.top) / rect.height
      setSampleCenter({
        x: Math.max(halfRatio, Math.min(1 - halfRatio, x)),
        y: Math.max(halfRatio, Math.min(1 - halfRatio, y)),
      })
    }

    let dragging = false
    const onMouseDown = (e: MouseEvent) => {
      dragging = true
      setFromEvent(e.clientX, e.clientY)
    }
    const onMouseMove = (e: MouseEvent) => {
      if (!dragging) return
      setFromEvent(e.clientX, e.clientY)
    }
    const onMouseUp = () => {
      dragging = false
    }
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        e.preventDefault()
        setFromEvent(e.touches[0].clientX, e.touches[0].clientY)
      }
    }

    box.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    box.addEventListener('touchstart', onTouch, { passive: false })
    box.addEventListener('touchmove', onTouch, { passive: false })
    return () => {
      box.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      box.removeEventListener('touchstart', onTouch)
      box.removeEventListener('touchmove', onTouch)
    }
  }, [photoLoaded, sampleSizeRatio])

  useEffect(() => {
    const halfRatio = sampleSizeRatio / 2
    setSampleCenter((prev) => ({
      x: Math.max(halfRatio, Math.min(1 - halfRatio, prev.x)),
      y: Math.max(halfRatio, Math.min(1 - halfRatio, prev.y)),
    }))
  }, [sampleSizeRatio])

  // Init 3D scene once
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const width = container.clientWidth
    const height = container.clientHeight

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x0d0612)
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100)
    camera.position.set(0, 0, 3.4)
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height)
    container.appendChild(renderer.domElement)
    rendererRef.current = renderer

    const ambient = new THREE.AmbientLight(0xffffff, 0.45)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xffd9e8, 1.1)
    keyLight.position.set(2.5, 3, 2)
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0xa3b8ff, 0.5)
    fillLight.position.set(-3, 1, 1.5)
    scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight(0xff66b3, 0.4)
    rimLight.position.set(0, -2, -1)
    scene.add(rimLight)

    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate)
      rotationRef.current.x += (targetRotationRef.current.x - rotationRef.current.x) * 0.12
      rotationRef.current.y += (targetRotationRef.current.y - rotationRef.current.y) * 0.12
      if (meshRef.current) {
        meshRef.current.rotation.x = rotationRef.current.x
        meshRef.current.rotation.y = rotationRef.current.y
      }
      renderer.render(scene, camera)
    }
    animate()

    const handleResize = () => {
      if (!container || !cameraRef.current || !rendererRef.current) return
      const w = container.clientWidth
      const h = container.clientHeight
      cameraRef.current.aspect = w / h
      cameraRef.current.updateProjectionMatrix()
      rendererRef.current.setSize(w, h)
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current)
      if (meshRef.current) {
        meshRef.current.geometry.dispose()
        if (meshRef.current.material instanceof THREE.Material) {
          meshRef.current.material.dispose()
        }
      }
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  // Rebuild mesh from sampled crop whenever sample / mode / amplification changes
  useEffect(() => {
    const scene = sceneRef.current
    const img = photoImgRef.current
    if (!scene || !img || !photoLoaded) return

    setMeshLoading(true)

    // Compute crop region from the original image
    const minDim = Math.min(img.width, img.height)
    const cropPx = Math.round(minDim * sampleSizeRatio)
    const cx = sampleCenter.x * img.width
    const cy = sampleCenter.y * img.height
    const sx = Math.max(0, Math.min(img.width - cropPx, cx - cropPx / 2))
    const sy = Math.max(0, Math.min(img.height - cropPx, cy - cropPx / 2))

    const cropCanvas = document.createElement('canvas')
    const cropOut = 320
    cropCanvas.width = cropOut
    cropCanvas.height = cropOut
    const cropCtx = cropCanvas.getContext('2d', { willReadFrequently: true })
    if (!cropCtx) {
      setMeshLoading(false)
      return
    }
    cropCtx.drawImage(img, sx, sy, cropPx, cropPx, 0, 0, cropOut, cropOut)

    const heights = buildHeightmapFromCanvas(cropCanvas, mode, amplification)

    const planeSize = 2.4
    const geometry = new THREE.PlaneGeometry(
      planeSize,
      planeSize,
      MESH_GRID - 1,
      MESH_GRID - 1
    )
    const positions = geometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < positions.count; i++) {
      positions.setZ(i, heights[i])
    }
    geometry.computeVertexNormals()

    const texture = new THREE.CanvasTexture(cropCanvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.flipY = true

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.6,
      metalness: 0.05,
      side: THREE.DoubleSide,
    })

    if (meshRef.current) {
      scene.remove(meshRef.current)
      meshRef.current.geometry.dispose()
      if (meshRef.current.material instanceof THREE.Material) {
        meshRef.current.material.dispose()
      }
    }

    const mesh = new THREE.Mesh(geometry, material)
    mesh.rotation.x = rotationRef.current.x
    mesh.rotation.y = rotationRef.current.y
    scene.add(mesh)
    meshRef.current = mesh
    setMeshLoading(false)
  }, [sampleCenter, mode, amplification, photoLoaded, sampleSizeRatio])

  // Touch/mouse rotation on 3D canvas
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let pointerActive = false
    let lastX = 0
    let lastY = 0

    const onStart = (clientX: number, clientY: number) => {
      pointerActive = true
      lastX = clientX
      lastY = clientY
    }
    const onMove = (clientX: number, clientY: number) => {
      if (!pointerActive) return
      const dx = clientX - lastX
      const dy = clientY - lastY
      lastX = clientX
      lastY = clientY
      targetRotationRef.current.y += dx * 0.008
      targetRotationRef.current.x += dy * 0.008
      if (targetRotationRef.current.x > 1.2) targetRotationRef.current.x = 1.2
      if (targetRotationRef.current.x < -1.2) targetRotationRef.current.x = -1.2
    }
    const onEnd = () => {
      pointerActive = false
    }

    const onMouseDown = (e: MouseEvent) => onStart(e.clientX, e.clientY)
    const onMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY)
    const onMouseUp = () => onEnd()
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        e.preventDefault()
        onStart(e.touches[0].clientX, e.touches[0].clientY)
      }
    }
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        e.preventDefault()
        onMove(e.touches[0].clientX, e.touches[0].clientY)
      }
    }
    const onTouchEnd = () => onEnd()

    container.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    container.addEventListener('touchstart', onTouchStart, { passive: false })
    container.addEventListener('touchmove', onTouchMove, { passive: false })
    container.addEventListener('touchend', onTouchEnd)
    container.addEventListener('touchcancel', onTouchEnd)

    return () => {
      container.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      container.removeEventListener('touchstart', onTouchStart)
      container.removeEventListener('touchmove', onTouchMove)
      container.removeEventListener('touchend', onTouchEnd)
      container.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [])

  const handleModeChange = (_: any, value: SkinMode | null) => {
    if (value) setMode(value)
  }

  const handleReset = () => {
    targetRotationRef.current = { x: -0.5, y: 0 }
  }



  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
      >
        <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700 }}>
          Simulación 3D de la Piel
        </Typography>
        <ToggleButtonGroup
          value={mode}
          exclusive
          onChange={handleModeChange}
          size="small"
          sx={{
            alignSelf: { xs: 'flex-start', sm: 'center' },
            '& .MuiToggleButton-root': {
              color: '#fff',
              borderColor: PANEL_BORDER,
              textTransform: 'none',
              fontWeight: 600,
              px: { xs: 0.5, sm: 0.75, md: 2 },
              py: { xs: 0.1, sm: 0.2, md: 0.5 },
              minHeight: { xs: 20, sm: 24, md: 40 },
              fontSize: { xs: '0.5rem', sm: '0.6rem', md: '0.875rem' },
              lineHeight: 1.2,
              borderRadius: { xs: '3px', sm: '4px' },
              '&.Mui-selected': {
                bgcolor: PANEL_TINT,
                color: BRAND_FUCHSIA,
                borderColor: BRAND_FUCHSIA,
                '&:hover': { bgcolor: PANEL_TINT },
              },
            },
          }}
        >
          <ToggleButton value="SUPERFICIE">Superficie</ToggleButton>
          <ToggleButton value="PROFUNDO">Profundo</ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
        Toca la foto para mover el área de muestra. Arrastra el modelo 3D para rotarlo.
      </Typography>

      {/* Top: full face photo with selection box */}
      <Box
        sx={{
          width: '100%',
          borderRadius: 3,
          overflow: 'hidden',
          border: `1px solid ${PANEL_BORDER}`,
          bgcolor: '#0d0612',
          minHeight: { xs: 180, sm: 240 },
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          p: { xs: 1, sm: 1.5 },
        }}
      >
        {!photoLoaded && !error && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'inherit' }}>
            <CircularProgress sx={{ color: BRAND_FUCHSIA }} />
          </Box>
        )}
        {error && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'inherit' }}>
            <Typography sx={{ color: '#ff6b9c' }}>{error}</Typography>
          </Box>
        )}
        {photoLoaded && photoDataUrl && (
          <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div
              ref={photoBoxRef as React.RefObject<HTMLDivElement>}
              style={{
                position: 'relative',
                display: 'inline-block',
              }}
            >
              <img
                ref={photoDisplayRef as React.RefObject<HTMLImageElement>}
                src={photoDataUrl}
                alt="Rostro"
                draggable={false}
                style={{
                  display: 'block',
                  height: 'auto',
                  maxWidth: '100%',
                  width: isMobile ? '160px' : isTablet ? '200px' : '360px',
                  maxHeight: isMobile ? '220px' : isTablet ? '280px' : 'none',
                  objectFit: 'contain',
                }}
              />

              {/* Selection square – pure div, no MUI */}
              <div
                style={{
                  position: 'absolute',
                  left: `${sampleCenter.x * 100}%`,
                  top: `${sampleCenter.y * 100}%`,
                  transform: 'translate(-50%, -50%)',
                  width: isMobile ? '10px' : isTablet ? '14px' : '20px',
                  height: isMobile ? '10px' : isTablet ? '14px' : '20px',
                  boxSizing: 'border-box',
                  border: '1.5px solid #ff2d7a',
                  borderRadius: '2px',
                  pointerEvents: 'none',
                }}
              />
            </div>
          </Box>
        )}
      </Box>

      {/* Bottom: 3D simulation of the cropped patch */}
      <Box
        ref={containerRef}
        sx={{
          position: 'relative',
          width: '100%',
          height: { xs: 320, sm: 400, md: 460 },
          borderRadius: 3,
          overflow: 'hidden',
          border: `1px solid ${PANEL_BORDER}`,
          bgcolor: '#0d0612',
          touchAction: 'none',
          cursor: 'grab',
          '&:active': { cursor: 'grabbing' },
        }}
      >
        {meshLoading && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'rgba(13,6,18,0.6)',
              zIndex: 2,
            }}
          >
            <CircularProgress sx={{ color: BRAND_FUCHSIA }} size={28} />
          </Box>
        )}
        <Box
          onClick={handleReset}
          sx={{
            position: 'absolute',
            bottom: 12,
            right: 12,
            zIndex: 3,
            px: 1.5,
            py: 0.6,
            borderRadius: 2,
            bgcolor: 'rgba(0,0,0,0.55)',
            border: `1px solid ${PANEL_BORDER}`,
            color: '#fff',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer',
            userSelect: 'none',
            '&:hover': { bgcolor: 'rgba(0,0,0,0.75)' },
          }}
        >
          Reiniciar vista
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <Box sx={{ flex: 1, minWidth: 180, p: 1.5, borderRadius: 2, border: `1px solid ${PANEL_BORDER}`, bgcolor: 'rgba(255,255,255,0.03)' }}>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block' }}>
            {mode === 'SUPERFICIE' ? 'Modo Superficie' : 'Modo Profundo'}
          </Typography>
          <Typography variant="body2" sx={{ color: '#fff', mt: 0.5, lineHeight: 1.4 }}>
            {mode === 'SUPERFICIE'
              ? 'Mapeo 3D de la topografía externa: detecta relieve irregular, profundidad de poros y líneas de expresión visibles en la capa córnea.'
              : 'Simulación de daño estructural interno: visualiza la distribución de melanina profunda y alteraciones dérmicas bajo la superficie epitelial.'}
          </Typography>
        </Box>
        <Box sx={{ flex: 1, minWidth: 180, p: 1.5, borderRadius: 2, border: `1px solid ${PANEL_BORDER}`, bgcolor: 'rgba(255,255,255,0.03)' }}>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block' }}>
            Amplificación calculada
          </Typography>
          <Typography variant="body2" sx={{ color: BRAND_FUCHSIA, fontWeight: 700, mt: 0.5 }}>
            {(amplification * 100).toFixed(0)}% según scores
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}
