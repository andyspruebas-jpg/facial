import { useState, useEffect, useMemo } from 'react'
import { DataGrid } from '@mui/x-data-grid'
import type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid'
import {
  Box,
  TextField,
  Typography,
  Paper,
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material'
import {
  Search as SearchIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  ContentCopy as CopyIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { getFullProductList, deleteProduct } from '../api/aisia'
import { getStoredJgbm } from '../utils/auth'
import { FileDownload as ExcelIcon } from '@mui/icons-material'
import { resolveProductBrand, normalizeCanonicalProductName } from '../utils/productBrand'
import skin1004DermoOverrides from '../data/skin1004DermoOverrides.json'
import { canManageCatalog, isFarmaciasChavezAccount } from '../utils/access'

interface ProductRow {
  id: string
  name: string
  brand: string
  price: number
  func: string
  indicator: string
  treatment: string
  level: string
  status: string
  image: string
  rutina?: string
  usage?: string
  efficacyDesc?: string
  raw?: any
}

function extractList(resp: any): any[] {
  console.log('[DEBUG] extractList response:', resp);
  if (Array.isArray(resp)) return resp;
  if (!resp) return [];

  const candidates = [
    resp.api_data?.Cpxxks,
    resp.api_data,
    resp.data,
    resp.result,
    resp.rows,
    resp.list,
    resp.api_data?.data,
    resp.api_data?.list,
    resp.api_data?.rows,
    resp.api_data?.items,
    resp.api_data?.Data,
    resp.api_data?.List,
    resp.api_data?.cpxxks,
  ];

  for (const c of candidates) {
    if (Array.isArray(c)) {
      console.log('[DEBUG] found candidate:', c.length, 'items');
      if (c.length > 0) {
        console.log('[DEBUG] first 2 items samples:', JSON.stringify(c.slice(0, 2), null, 2));
      }
      return c;
    }
  }

  const obj = resp.api_data && typeof resp.api_data === 'object' ? resp.api_data : (typeof resp === 'object' ? resp : null);
  if (obj) {
    for (const k of Object.keys(obj)) {
      if (Array.isArray(obj[k])) {
        console.log('[DEBUG] found by iterating key:', k, obj[k].length, 'items');
        return obj[k];
      }
    }
  }

  console.warn('[DEBUG] no list found in response');
  return [];
}

const LEVELS = [
  { label: 'Todas', value: '' },
  { label: 'Atención primaria', value: 'Atención primaria' },
  { label: 'Atención intermedia', value: 'Atención intermedia' },
  { label: 'Cuidado avanzado', value: 'Cuidado avanzado' },
]

const EFFICACIES = [
  { label: 'Todas', value: '' },
  { label: 'Limpieza', value: 'Limpieza' },
  { label: 'Control de grasa', value: 'Control de grasa' },
  { label: 'Minimizador de poros', value: 'Minimizador de poros' },
  { label: 'Rehidratación', value: 'Rehidratación' },
  { label: 'Hidratación', value: 'Hidratación' },
  { label: 'Bloqueo de agua', value: 'Bloqueo de agua' },
  { label: 'Iluminación', value: 'Iluminación' },
  { label: 'Protector solar', value: 'Protector solar' },
  { label: 'Rejuvenecimiento de la piel', value: 'Rejuvenecimiento de la piel' },
  { label: 'Inyección de oxígeno', value: 'Inyección de oxígeno' },
  { label: 'Resistencia a las arrugas', value: 'Resistencia a las arrugas' },
  { label: 'Anti edad', value: 'Anti edad' },
  { label: 'Reparación', value: 'Reparación' },
  { label: 'Calmante', value: 'Calmante' },
  { label: 'Disipar el acné', value: 'Disipar el acné' },
  { label: 'Antioxidación', value: 'Antioxidación' },
  { label: 'Equilibrio agua - aceite', value: 'Equilibrio agua - aceite' },
  { label: 'Realzar el color de la piel', value: 'Realzar el color de la piel' },
  { label: 'Control de sebo', value: 'Control de sebo' },
  { label: 'Corrección de tono', value: 'Corrección de tono' },
  { label: 'Tonificador', value: 'Tonificador' },
  { label: 'Prevención', value: 'Prevención' },
  { label: 'Emparejamiento del tono', value: 'Emparejamiento del tono' },
  { label: 'Profunda hidratación', value: 'Profunda hidratación' },
  { label: 'Antinflamatorio', value: 'Antinflamatorio' },
  { label: 'Preparador', value: 'Preparador' },
  { label: 'Tratamiento contra el acné', value: 'Tratamiento contra el acné' },
  { label: 'Corrector de manchas', value: 'Corrector de manchas' },
]

const SHOW_PRODUCT_PRICE = false

const FUNCTION_ID_LABELS = new Map<string, string>([
  ['1001', 'Limpieza'],
  ['1002', 'Control de grasa'],
  ['1003', 'Minimizador de poros'],
  ['1004', 'Rehidratación'],
  ['1005', 'Hidratación'],
  ['1007', 'Iluminación'],
  ['1009', 'Protector solar'],
  ['1010', 'Rejuvenecimiento de la piel'],
  ['1011', 'Inyección de oxígeno'],
  ['1014', 'Anti edad'],
  ['1015', 'Reparación'],
  ['1016', 'Calmante'],
  ['1017', 'Disipar el acné'],
  ['1021', 'Antioxidación'],
  ['1026', 'Control de sebo'],
  ['1027', 'Corrección de tono'],
  ['1028', 'Tonificador'],
  ['1029', 'Prevención'],
  ['1030', 'Emparejamiento del tono'],
  ['1031', 'Profunda hidratación'],
  ['1032', 'Antinflamatorio'],
  ['1033', 'Preparador'],
  ['1034', 'Tratamiento contra el acné'],
  ['1035', 'Corrector de manchas'],
  ['1036', 'Exfoliante'],
])

const INDICATOR_ID_LABELS = new Map<string, string>([
  ['1000', 'Sebo t'],
  ['1001', 'Sebo u'],
  ['1003', 'Arrugas'],
  ['1004', 'Textura'],
  ['1005', 'Contraste'],
  ['1006', 'Mancha de color'],
  ['1007', 'Manchas UV'],
  ['1008', 'Pigmento'],
  ['1010', 'Poros'],
  ['1011', 'Puntos Negros'],
  ['1012', 'Acné'],
  ['1013', 'Acné UV'],
  ['1014', 'Color de la piel'],
  ['1015', 'Sensibilidad'],
  ['1018', 'Porfirina'],
  ['1021', 'Humedad'],
  ['1025', 'Protección solar'],
])

const normalizeDisplayToken = (value: string) =>
  String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const DISPLAY_ALIASES = new Map<string, string>([
  ['anti envejecimiento', 'Anti edad'],
  ['anti edad', 'Anti edad'],
  ['encogimiento de poros', 'Minimizador de poros'],
  ['control del aceite', 'Control de sebo'],
  ['desintoxicacion linfatica', 'Tonificador'],
  ['disparar acne', 'Disipar el acné'],
  ['prevension', 'Prevención'],
  ['subo u', 'Sebo u'],
  ['blanqueamiento', 'Iluminación'],
  ['mancha palida', 'Emparejamiento del tono'],
])

const splitDisplayValues = (value: any): string[] =>
  String(value ?? '')
    .split(/\||•|,/)
    .map((item) => item.trim())
    .filter(Boolean)

const normalizeDisplayLabel = (value: string) => {
  const alias = DISPLAY_ALIASES.get(normalizeDisplayToken(value))
  return alias || value.trim()
}

const formatLabels = (idsValue: any, labelsValue: any, idMap: Map<string, string>) => {
  const ids = splitDisplayValues(idsValue)
  const fromIds = ids
    .map((id) => idMap.get(id))
    .filter(Boolean) as string[]

  if (fromIds.length > 0) {
    return [...new Set(fromIds)].join(' • ')
  }

  const labels = splitDisplayValues(labelsValue)
    .map(normalizeDisplayLabel)
    .filter(Boolean)

  return [...new Set(labels)].join(' • ')
}

const isRenderableImageUrl = (value: any) => {
  const trimmed = String(value || '').trim()
  if (!trimmed) return false
  if (trimmed.startsWith('data:image/')) return true

  return /\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/i.test(trimmed)
    || trimmed.includes('cdn.shopify.com/')
    || trimmed.includes('oss-accelerate.aliyuncs.com/')
    || trimmed.includes('images.unsplash.com/')
}

const pickRenderableImage = (...values: any[]) => {
  for (const value of values) {
    const trimmed = String(value || '').trim()
    if (isRenderableImageUrl(trimmed)) return trimmed
  }
  return ''
}

export default function ProductsPage() {
  const navigate = useNavigate()
  const dermoOverrides = skin1004DermoOverrides as Record<string, {
    imageUrl?: string
    indicators?: string[]
    functions?: string[]
  }>
  const [filterName, setFilterName] = useState('')
  const [filterLevel, setFilterLevel] = useState('')
  const [filterEfficacy, setFilterEfficacy] = useState('')

  const [allData, setAllData] = useState<ProductRow[]>([])
  const [loading, setLoading] = useState(false)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedImage, setSelectedImage] = useState({ src: '', name: '' })
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState<string | null>(null)

  useEffect(() => {
    loadAllProducts();
  }, []);

  const loadAllProducts = async () => {
    const currentJgbm = getStoredJgbm();
    if (!currentJgbm) return;
    setLoading(true);
    try {
      console.log('[DEBUG] loadAllProducts started with jgbm:', currentJgbm);
      const resp = await getFullProductList(currentJgbm);
      console.log('[DEBUG] getFullProductList response:', resp);
      const list = extractList(resp)

      const rows: ProductRow[] = list.map((p: any, idx: number) => {
        const clean = (val: any) => String(val ?? '').replace(/\|/g, ' • ').trim();
        const productName = clean(p.cpmc || p.cpjb || '').replace(/ • /g, ' ')
        const override = dermoOverrides[normalizeCanonicalProductName(productName)]
        const fallbackImage = pickRenderableImage(
          p?.Cptps?.[0]?.cptp_dz_slt,
          p?.Cptps?.[0]?.cptp_dz,
          p?.ProductImageSlt,
          p?.ProductImage,
          p?.productImage,
          p?.cptp_dz_slt,
          p?.cptp_dz,
          p?.cptp
        )
        const displayFunc = override?.functions?.length
          ? override.functions.join(' • ')
          : formatLabels(p.Gxlx || p.gxlx, p.GxlxMc || p.gxlxMc || p.Gxlx || p.gxlx || p.gxlx_mc || '', FUNCTION_ID_LABELS)
        const displayIndicator = override?.indicators?.length
          ? override.indicators.join(' • ')
          : formatLabels(p.Gszb || p.gszb, p.GszbMc || p.gszbMc || p.Gszb || p.gszb || p.gszb_mc || '', INDICATOR_ID_LABELS)

        // ✅ Si sfty no viene definido (undefined/null/''), ASUMIR "1" (Habilitado por defecto)
        const sftyValue = p.sfty || "1";

        return {
          id: p.cpxh || `${idx}`,
          name: productName,
          brand: resolveProductBrand(p),
          price: Number(p.cpjg ?? 0),
          func: displayFunc,
          indicator: displayIndicator,
          treatment: clean(p.cpbslxMc || p.cphllxMc || 'Perawatan sehari-hari'),
          level: String(p.cpjb) === '1' ? 'Atención primaria' : clean(p.cpjbMc || p.cpjb || 'Atención primaria'),
          status: (String(sftyValue) === '1' || String(sftyValue) === 'Habilitar') ? 'Habilitar' : 'Inhabilitar',
          image: pickRenderableImage(override?.imageUrl, fallbackImage),
          rutina: String(p.cpzl ?? p.Cpzl ?? '').trim(),
          usage: p.syff || p.Syff || '',
          efficacyDesc: p.cpgx || p.Cpgx || '',
          syff: p.syff || p.Syff || '',
          cpgx: p.cpgx || p.Cpgx || '',
          raw: p,
        };
      })

      const visibleRows = isFarmaciasChavezAccount()
        ? rows.filter((row) => row.brand === 'SKIN 1004')
        : rows

      setAllData(visibleRows)

    } catch (error) {
      console.error('Failed to load products:', error)
      setAllData([])
    } finally {
      setLoading(false)
    }
  }

  // Client-side filtering
  const filteredData = useMemo(() => {
    return allData.filter(row => {
      const query = filterName.toLowerCase();
      const matchName =
        !filterName ||
        row.name.toLowerCase().includes(query) ||
        row.brand.toLowerCase().includes(query) ||
        row.id.toLowerCase().includes(query);

      // Match Efficacy (exact match within the bullet-separated list of functions)
      const matchEfficacy = !filterEfficacy ||
        row.func.split(' • ').some(f => f.toLowerCase() === filterEfficacy.toLowerCase());

      // Match Level (exact match)
      const matchLevel = !filterLevel || row.level.toLowerCase() === filterLevel.toLowerCase();

      return matchName && matchEfficacy && matchLevel;
    });
  }, [allData, filterName, filterEfficacy, filterLevel]);

  const exportToExcel = () => {
    // Basic CSV approach since xlsx is not installed
    const headers = ['Producto', 'Marca', 'Precio', 'Función', 'Indicador', 'Nivel', 'Estado'];
    const rows = filteredData.map(r => [
      `"${r.name.replace(/"/g, '""')}"`,
      `"${r.brand.replace(/"/g, '""')}"`,
      r.price,
      `"${r.func.replace(/"/g, '""')}"`,
      `"${r.indicator.replace(/"/g, '""')}"`,
      `"${r.level.replace(/"/g, '""')}"`,
      `"${r.status}"`
    ]);

    // Usamos ; como separador (estándar para Excel en español) 
    // y añadimos el BOM (\uFEFF) para que Excel reconozca los acentos (UTF-8)
    const csvContent = "\uFEFF" + [headers, ...rows].map(e => e.join(";")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "productos_filtrados.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async () => {
    if (!productToDelete) return
    try {
      await deleteProduct(productToDelete)
      loadAllProducts()
      setDeleteConfirmOpen(false)
      setProductToDelete(null)
    } catch (err: any) {
      alert(err.message || 'Error al eliminar producto')
    }
  }

  const columns: GridColDef[] = useMemo(() => [
    {
      field: 'image',
      headerName: 'Imagen',
      width: 80,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        const src = params.value as string;
        if (!src) return <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.05)' }} />;
        return (
          <Box
            onClick={() => {
              setSelectedImage({ src, name: params.row.name });
              setDialogOpen(true);
            }}
            sx={{ width: 44, height: 44, borderRadius: 2, overflow: 'hidden', cursor: 'pointer' }}
          >
            <img src={src} width="44" height="44" style={{ objectFit: 'cover' }} referrerPolicy="no-referrer" />
          </Box>
        );
      },
    },
    {
      field: 'name',
      headerName: 'Producto',
      minWidth: 220,
      flex: 1.5,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ whiteSpace: 'normal', wordWrap: 'break-word', lineHeight: 1.4, py: 1, fontWeight: 500 }}>
          {params.value}
        </Typography>
      )
    },
    {
      field: 'brand',
      headerName: 'Marca',
      minWidth: 140,
      flex: 1,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ whiteSpace: 'normal', wordWrap: 'break-word', lineHeight: 1.4, py: 1, opacity: params.value ? 0.9 : 0.45 }}>
          {params.value || 'Sin marca'}
        </Typography>
      )
    },
    ...(SHOW_PRODUCT_PRICE
      ? [{
          field: 'price',
          headerName: 'Precio',
          width: 100,
          renderCell: (params: GridRenderCellParams) => (
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#10b981' }}>
              {Number(params.value || 0).toFixed(2)} Bs
            </Typography>
          )
        } satisfies GridColDef]
      : []),
    {
      field: 'func',
      headerName: 'Función',
      minWidth: 220,
      flex: 2,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ whiteSpace: 'normal', wordWrap: 'break-word', lineHeight: 1.4, py: 1, opacity: 0.8 }}>
          {params.value}
        </Typography>
      )
    },
    {
      field: 'indicator',
      headerName: 'Indicador',
      minWidth: 220,
      flex: 2,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ whiteSpace: 'normal', wordWrap: 'break-word', lineHeight: 1.4, py: 1, opacity: 0.8 }}>
          {params.value}
        </Typography>
      )
    },
    {
      field: 'status',
      headerName: 'Estado',
      width: 120,
      renderCell: (params) => (
        <Box sx={{ color: params.value === 'Habilitar' ? '#4caf50' : '#f44336' }}>
          {params.value}
        </Box>
      ),
    },
    {
      field: 'actions',
      headerName: 'Acciones',
      width: 180,
      sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          {canManageCatalog() && (
            <IconButton
              size="small"
              sx={{ color: '#A8326E' }}
              onClick={() => navigate(`/products/edit/${params.row.id}`, { state: { product: params.row } })}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          )}
          {canManageCatalog() && (
            <IconButton
              size="small"
              sx={{ color: '#f43f5e' }}
              onClick={() => {
                setProductToDelete(params.row.id);
                setDeleteConfirmOpen(true);
              }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          )}
          <IconButton size="small" sx={{ color: 'rgba(255,255,255,0.5)' }}><CopyIcon fontSize="small" /></IconButton>
        </Box>
      ),
    },
  ], [navigate])

  return (
    <Box
      sx={{
        height: '100%',
        width: '100%',
        boxSizing: 'border-box',
        bgcolor: '#100A10',
        color: 'white',
        p: { xs: 2, md: 4 },
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 0%, rgba(99, 102, 241, 0.15) 0%, rgba(11, 15, 26, 1) 70%)'
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 1600, mx: 'auto', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3, md: 4 },
            bgcolor: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            backdropFilter: 'blur(20px)',
            borderRadius: { xs: 4, md: 8 },
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 30px 60px rgba(0,0,0,0.4)',
            overflow: 'hidden'
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'flex-start' }, mb: 4, gap: 2 }}>
            <Box>
              <Typography variant="h3" fontWeight={800} sx={{ letterSpacing: '-0.03em', mb: 1 }}>
                Catálogo
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.4)' }}>
                Gestiona tus productos con precisión quirúrgica
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<ExcelIcon />}
                onClick={exportToExcel}
                sx={{
                  borderRadius: 4,
                  px: 3,
                  py: 1.5,
                  borderColor: 'rgba(255,255,255,0.1)',
                  color: 'rgba(255,255,255,0.7)',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  textTransform: 'none',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.3)' },
                }}
              >
                Exportar Excel
              </Button>
              {canManageCatalog() && (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/products/new')}
                  sx={{
                    borderRadius: 4,
                    px: 4,
                    py: 1.5,
                    bgcolor: '#A8326E',
                    fontSize: '1rem',
                    fontWeight: 600,
                    textTransform: 'none',
                    boxShadow: '0 8px 25px rgba(99, 102, 241, 0.4)',
                    '&:hover': { bgcolor: '#4f46e5', transform: 'translateY(-2px)' },
                    transition: 'all 0.2s ease'
                  }}
                >
                  Agregar producto
                </Button>
              )}
            </Box>
          </Box>

          <Box sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 3,
            mb: 5,
            p: 3,
            bgcolor: 'rgba(255, 255, 255, 0.02)',
            borderRadius: 6,
            border: '1px solid rgba(255, 255, 255, 0.05)',
            alignItems: 'center'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 1, opacity: 0.6 }}>
              <FilterIcon fontSize="small" />
              <Typography variant="subtitle2" fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Filtros
              </Typography>
            </Box>

            {/* Eficacia */}
            <FormControl sx={{ minWidth: 220, flex: 1 }}>
              <InputLabel sx={{ color: 'rgba(255,255,255,0.4)' }}>Eficacia del producto</InputLabel>
              <Select
                value={filterEfficacy}
                label="Eficacia del producto"
                onChange={(e) => setFilterEfficacy(e.target.value)}
                sx={{
                  color: 'white',
                  borderRadius: 3,
                  bgcolor: 'rgba(0,0,0,0.2)',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.1)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#A8326E' }
                }}
              >
                {EFFICACIES.map(ef => (
                  <MenuItem key={ef.value} value={ef.value}>{ef.label}</MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Nivel */}
            <FormControl sx={{ minWidth: 200, flex: 1 }}>
              <InputLabel sx={{ color: 'rgba(255,255,255,0.4)' }}>Nivel de producto</InputLabel>
              <Select
                value={filterLevel}
                label="Nivel de producto"
                onChange={(e) => setFilterLevel(e.target.value)}
                sx={{
                  color: 'white',
                  borderRadius: 3,
                  bgcolor: 'rgba(0,0,0,0.2)',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.1)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#A8326E' }
                }}
              >
                {LEVELS.map(lv => (
                  <MenuItem key={lv.value} value={lv.value}>{lv.label}</MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Nombre */}
            <TextField
              sx={{ flex: 2, minWidth: 250 }}
              label="Producto o marca"
              variant="outlined"
              placeholder="Ej: SKIN1004, Serum, Protector..."
              value={filterName}
              onChange={(e) => setFilterName(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ color: 'rgba(255, 255, 255, 0.3)', mr: 1, fontSize: 20 }} />,
                endAdornment: filterName && (
                  <IconButton size="small" onClick={() => setFilterName('')}>
                    <ClearIcon fontSize="small" sx={{ color: 'rgba(255,255,255,0.3)' }} />
                  </IconButton>
                ),
                sx: {
                  color: 'white',
                  bgcolor: 'rgba(0,0,0,0.2)',
                  borderRadius: 3,
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.1)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#A8326E' }
                }
              }}
              InputLabelProps={{ sx: { color: 'rgba(255,255,255,0.4)' } }}
            />
          </Box>

          <Box sx={{ flex: 1, width: '100%', minHeight: 0 }}>
            <DataGrid
              rows={filteredData}
              columns={columns}
              loading={loading}
              pageSizeOptions={[10, 25, 50]}
              initialState={{
                pagination: {
                  paginationModel: { pageSize: 10, page: 0 },
                },
              }}
              disableRowSelectionOnClick
              rowHeight={65}
              sx={{
                border: 'none',
                color: 'white',
                fontSize: '0.95rem',
                '& .MuiDataGrid-main': {
                  overflow: 'auto'
                },
                '& .MuiDataGrid-columnHeaders': {
                  bgcolor: 'rgba(255, 255, 255, 0.03)',
                  color: 'rgba(255, 255, 255, 0.8)',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                  minHeight: '56px !important',
                  fontWeight: 600
                },
                '& .MuiDataGrid-cell': {
                  borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
                  py: 1,
                  display: 'flex',
                  alignItems: 'center',
                },
                '& .MuiDataGrid-row': {
                  minHeight: '80px !important'
                },
                '& .MuiDataGrid-row:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.04)',
                },
                '& .MuiDataGrid-footerContainer': {
                  borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                },
                '& .MuiTablePagination-root': { color: 'rgba(255, 255, 255, 0.8)' },
                '& .MuiDataGrid-virtualScroller::-webkit-scrollbar': { width: 8, height: 8 },
                '& .MuiDataGrid-virtualScroller::-webkit-scrollbar-thumb': {
                  bgcolor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: 4
                }
              }}
              localeText={{
                noRowsLabel: 'No se encontraron productos',
                footerTotalRows: 'Filas totales:',
              }}
            />
          </Box>
        </Paper>
      </Box>

      {/* Preview Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        PaperProps={{
          sx: {
            background: 'rgba(15, 20, 35, 0.9)',
            backdropFilter: 'blur(30px)',
            borderRadius: 6,
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }
        }}
      >
        <DialogContent sx={{ p: 2 }}>
          <img src={selectedImage.src} style={{ width: '100%', maxHeight: '80vh', objectFit: 'contain', borderRadius: 16 }} referrerPolicy="no-referrer" />
          <Typography sx={{ mt: 2, textAlign: 'center', fontWeight: 600 }}>{selectedImage.name}</Typography>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        PaperProps={{
          sx: {
            background: 'rgba(15, 20, 35, 0.95)',
            backdropFilter: 'blur(30px)',
            borderRadius: 6,
            color: 'white'
          }
        }}
      >
        <Box sx={{ p: 4 }}>
          <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>¿Eliminar producto?</Typography>
          <Typography variant="body1" sx={{ opacity: 0.6, mb: 4 }}>
            Esta acción es irreversible. El producto será borrado permanentemente de la base de datos.
          </Typography>
          <DialogActions sx={{ p: 0, gap: 2 }}>
            <Button onClick={() => setDeleteConfirmOpen(false)} sx={{ color: 'white', textTransform: 'none' }}>Cancelar</Button>
            <Button
              variant="contained"
              color="error"
              onClick={handleDelete}
              sx={{ borderRadius: 3, px: 4, bgcolor: '#f43f5e', textTransform: 'none' }}
            >
              Eliminar Definitivamente
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  )
}
