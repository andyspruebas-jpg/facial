import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { DataGrid } from '@mui/x-data-grid'
import type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid'
import {
  Box,
  TextField,
  Typography,
  Paper,
  Button,
  Avatar,
  Stack,
  Alert,
  Tooltip,
  Chip,
  Divider,
  TablePagination,
  useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import {
  Clear as ClearIcon,
  MonitorHeart as MonitorHeartIcon,
  FileDownload as DownloadIcon,
  Search as SearchIcon,
  PhoneIphone as PhoneIcon,
  EventAvailable as EventIcon,
  Storefront as StoreIcon,
  EditOutlined as EditIcon,
} from '@mui/icons-material'
import dayjs from 'dayjs'
import { getSkinMeasurements, getMemberByHyid } from '../api/aisia'
import * as XLSX from 'xlsx'
import UniqueValueModal from '../components/UniqueValueModal'
import EditCustomerModal from '../components/EditCustomerModal'

interface SkinMeasurementRecord {
  id: string
  cfxh: string
  hyid: string
  hybh: string
  hybm: string
  jgbm: string
  avatar?: string
  name: string
  gender: string
  age: number
  phone: string
  testDate: string
  store: string
  settings?: any
  raw?: any // Store raw item for debugging
}

// Helper function to extract data from API response
function extractList(resp: any): any[] {
  if (Array.isArray(resp)) return resp;
  if (!resp) return [];

  const candidates = [
    resp.api_data?.Hyxxks,
    resp.api_data?.Cfyhxxks,
    resp.api_data?.cfyhxxks,
    resp.api_data,
    resp.data,
    resp.result,
    resp.rows,
    resp.list,
    resp.api_data?.data,
    resp.api_data?.list,
    resp.api_data?.rows,
    resp.api_data?.items,
  ];

  for (const c of candidates) {
    if (Array.isArray(c)) return c;
  }

  const obj = resp.api_data && typeof resp.api_data === 'object' ? resp.api_data : (typeof resp === 'object' ? resp : null);
  if (obj) {
    for (const k of Object.keys(obj)) {
      if (Array.isArray(obj[k])) return obj[k];
    }
  }

  return [];
}

// Helper to calculate age from birth date (csrq)
function calculateAge(csrq: string): number {
  if (!csrq) return 0;
  const birthDate = dayjs(csrq);
  if (!birthDate.isValid()) return 0;
  return dayjs().diff(birthDate, 'year');
}

function formatTestDate(value: string): string {
  if (!value) return 'Sin fecha registrada';
  const parsed = dayjs(value);
  if (!parsed.isValid()) return value;
  return parsed.format('DD/MM/YYYY HH:mm');
}

// Transform API data to table format
function transformData(
  rawData: any[],
  overrides: Record<string, Partial<SkinMeasurementRecord>> = {}
): SkinMeasurementRecord[] {
  return rawData.map((item: any, index: number) => {
    const baseId = item.cfxh || item.hyid || item.id || item.ID || `${index}`;
    const hyid = item.hyid || item.hyxxid || '';

    const mapped: SkinMeasurementRecord = {
      id: baseId,
      cfxh: item.cfxh || item.ID || item.id || '',
      hyid: hyid,
      hybh: item.hybh || '',
      hybm: item.hybm || '',
      jgbm: item.jgbm || item.lrjgbm || item.szmd || item.md || '',
      avatar: item.HeadImageSlt || item.HeadImage || item.tx || '',
      name: item.xm || item.cfyhxm || item.yhxm || 'Sin nombre',
      gender: item.xb === '2' ? 'Mujer' : (item.xb === '1' ? 'Hombre' : 'No especificado'),
      // Priority: nl (real field) -> age -> calculated from birth date
      age: item.nl ?? item.age ?? calculateAge(item.csrq) ?? 0,
      phone: item.sjhm || item.dh || '',
      testDate: item.lrsj || item.cfrq || '',
      store: item.szmd || item.md || '',
      settings: item.settings || {},
      raw: item,
    };

    // Apply local overrides if they exist for this hyid
    const override = hyid ? overrides[hyid] : null;
    if (override) {
      return { ...mapped, ...override };
    }

    return mapped;
  });
}

export default function SkinMeasurementPage() {
  const navigate = useNavigate()
  const theme = useTheme()
  const isTableLayout = useMediaQuery(theme.breakpoints.up('md'))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<SkinMeasurementRecord[]>([])

  // Filter states
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')


  // Pagination states
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  })

  // Unique Value Modal states
  const [uniqueValueModalOpen, setUniqueValueModalOpen] = useState(false)
  const [selectedCfxh, setSelectedCfxh] = useState<string>('')
  const [selectedUserName, setSelectedUserName] = useState<string>('')

  // Edit Customer Modal states
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [selectedMemberData, setSelectedMemberData] = useState<any>(null)
  const [loadingMember, setLoadingMember] = useState(false)

  // Local overrides to handle eventual consistency (stale data from list API)
  const [rowOverrides, setRowOverrides] = useState<Record<string, Partial<SkinMeasurementRecord>>>({})

  const fetchData = useCallback(async (preserveOverrides = true) => {
    setLoading(true)
    setError(null)

    try {
      const params: any = {
        currentPage: 1,
        pageSize: 1000,
      }

      // API request with filters
      if (name.trim()) params.name = name.trim()
      if (phone.trim()) params.phone = phone.trim()

      const response = await getSkinMeasurements(params)

      const rawData = extractList(response)

      // Debug logging to identify correct field names
      if (rawData.length > 0) {
        const sample = rawData[0];
        console.log("API item sample:", sample);
        console.log("nl:", sample.nl, "age:", sample.age, "csrq:", sample.csrq);
      }

      // Use overrides only if preserveOverrides is true
      let transformed = transformData(rawData, preserveOverrides ? rowOverrides : {})

      // Forced client-side filtering to guarantee results
      if (name.trim()) {
        const search = name.trim().toLowerCase()
        transformed = transformed.filter(item =>
          item.name.toLowerCase().includes(search)
        )
      }
      if (phone.trim()) {
        const search = phone.trim()
        transformed = transformed.filter(item =>
          item.phone.includes(search)
        )
      }

      setData(transformed)
    } catch (err) {
      console.error('Error fetching skin measurements:', err)
      setError(err instanceof Error ? err.message : 'Error al cargar los datos')
      setData([])
    } finally {
      setLoading(false)
    }
  }, [name, phone, rowOverrides])

  const handleExportExcel = () => {
    if (data.length === 0) return

    const exportData = data.map(item => ({
      'Nombre': item.name,
      'Género': item.gender,
      'Edad': item.age,
      'Número de teléfono móvil': item.phone,
      'Fecha de prueba cutánea': item.testDate,
      'Tienda': item.store
    }))

    const ws = XLSX.utils.json_to_sheet(exportData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Mediciones")
    XLSX.writeFile(wb, `Registro_Mediciones_${dayjs().format('YYYYMMDD_HHmm')}.xlsx`)
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Filtrado reactivo local
  const filteredData = useMemo(() => {
    let result = [...data]

    if (name.trim()) {
      const search = name.trim().toLowerCase()
      result = result.filter(item => item.name.toLowerCase().includes(search))
    }

    if (phone.trim()) {
      const search = phone.trim()
      result = result.filter(item => item.phone.includes(search))
    }

    // Filtro de fechas desactivado: se muestran todos los registros

    return result
  }, [data, name, phone])

  const paginatedData = useMemo(() => {
    const start = paginationModel.page * paginationModel.pageSize
    const end = start + paginationModel.pageSize
    return filteredData.slice(start, end)
  }, [filteredData, paginationModel])

  const handleReset = () => {
    setName('')
    setPhone('')

    setPaginationModel({ page: 0, pageSize: 10 })
  }

  const handleOpenUniqueValue = (row: SkinMeasurementRecord) => {
    if (!row.id) {
      console.warn('No cfxh available for this row')
      return
    }
    setSelectedCfxh(row.id)
    setSelectedUserName(row.name)
    setUniqueValueModalOpen(true)
  }

  const handleCloseUniqueValue = () => {
    setUniqueValueModalOpen(false)
    setSelectedCfxh('')
    setSelectedUserName('')
  }

  const handleOpenAnalysis = (row: SkinMeasurementRecord) => {
    console.log('[SkinMeasurement] Opening analysis for row:', row);

    // Get record ID
    const cfxh = row.cfxh || row.id;

    if (!cfxh) {
      console.error('[SkinMeasurement] Missing record ID:', { cfxh });
      alert(`Error: Falta el identificador de la medición.\ncfxh: ${cfxh || 'no encontrado'}`);
      return;
    }

    // Navigate to new skin analysis page with state
    navigate(`/skin-analysis/${cfxh}`, {
      state: {
        hyid: row.hyid,
        name: row.name,
        cfxh: cfxh,
      },
    });
  }

  const handleEdit = async (row: SkinMeasurementRecord) => {
    console.log("ROW EDITAR:", row, Object.keys(row));

    // Fallback logic for client ID
    const targetId = row.hyid || row.hybm || row.hybh || (row as any).hyId;

    if (!targetId) {
      console.error('[SkinMeasurement] No se encontró hyid/hybm/hybh en row', row);
      alert('Error: Este listado no incluye hyid; hay que incluirlo en el API de lista.');
      return;
    }

    try {
      setLoadingMember(true);
      setEditModalOpen(true);
      setSelectedMemberData(null); // Clear previous data

      const response = await getMemberByHyid(targetId);
      console.log('[SkinMeasurement] Datos cliente (Edit) respuesta:', response);

      if (response?.api_code === "1" && response?.api_data) {
        setSelectedMemberData(response.api_data);
      } else {
        throw new Error(response?.api_message || 'Error al obtener datos del cliente');
      }
    } catch (err) {
      console.error('[SkinMeasurement] Error in handleEdit:', err);
      alert(`Error al cargar datos: ${err instanceof Error ? err.message : 'Desconocido'}`);
      setEditModalOpen(false);
    } finally {
      setLoadingMember(false);
    }
  }

  const handleCloseEdit = () => {
    setEditModalOpen(false);
    setSelectedMemberData(null);
  }

  const handleUpdateRow = async (updatedClient: any) => {
    console.log('[SkinMeasurement] Applying local override for:', updatedClient);

    const targetHyid = updatedClient.hyid || updatedClient.hyxxid || updatedClient.ID;

    if (!targetHyid) return;

    // Update overrides map for future fetches
    setRowOverrides(prev => ({
      ...prev,
      [targetHyid]: {
        name: updatedClient.xm,
        gender: updatedClient.xb === '2' ? 'Mujer' : (updatedClient.xb === '1' ? 'Hombre' : undefined),
        age: updatedClient.nl ?? updatedClient.age,
        phone: updatedClient.sjhm,
        // We can also store the raw data if needed
      }
    }));

    // For immediate visual feedback in current 'data' state
    setData(prev => {
      console.log('[SkinMeasurement] Current data before update:', prev);
      console.log('[SkinMeasurement] Looking for hyid:', targetHyid);

      const newData = prev.map(row => {
        const rowHyid = row.hyid || row.hybm || row.hybh || (row as any).hyId;

        // Debug log to see what we're comparing
        if (row.hyid) {
          console.log(`[SkinMeasurement] Comparing row hyid: ${row.hyid} with target: ${targetHyid}`);
        }

        // Match by hyid
        if (rowHyid && rowHyid === targetHyid) {
          // Create a new row object with updated values while preserving the id
          const updatedRow = {
            ...row,
            name: updatedClient.xm || row.name,
            gender: updatedClient.xb === '2' ? 'Mujer' : (updatedClient.xb === '1' ? 'Hombre' : row.gender),
            age: updatedClient.nl ?? updatedClient.age ?? row.age,
            phone: updatedClient.sjhm || row.phone,
            raw: {
              ...row.raw,
              ...updatedClient
            }
          };

          console.log('[SkinMeasurement] Found matching row! Original:', row);
          console.log('[SkinMeasurement] Row updated to:', updatedRow);
          return updatedRow;
        }
        return row;
      });

      // Check if any row was actually updated
      const wasUpdated = newData.some((row, index) => row !== prev[index]);
      console.log('[SkinMeasurement] Was data actually updated?', wasUpdated);
      console.log('[SkinMeasurement] Data after update:', newData);

      return newData;
    });

    // Refresh data from API after a short delay to ensure backend has processed the update
    setTimeout(() => {
      console.log('[SkinMeasurement] Refreshing data from API after update...');
      fetchData();
    }, 1000);
  }

  const handleExportZip = async (row: SkinMeasurementRecord) => {
    console.log('[SkinMeasurement] Exporting ZIP for row:', row);

    const hyxm = row.name;
    const hyid = row.hyid || row.hybm || row.hybh || (row as any).hyId;
    const cfxh = row.cfxh || row.id;

    if (!hyxm || !hyid || !cfxh) {
      console.error('[SkinMeasurement] Missing data for ZIP export:', { hyxm, hyid, cfxh });
      alert(`Error: Faltan datos para exportar el ZIP.\nNombre: ${hyxm || 'no encontrado'}\nID Cliente: ${hyid || 'no encontrado'}\nID Medición: ${cfxh || 'no encontrado'}`);
      return;
    }

    // ZIP API uses port 9340 as per requirement
    const url = `http://47.89.254.85:9340/api/mojing/ExportImagesZip?hyxm=${encodeURIComponent(hyxm)}&hyid=${encodeURIComponent(hyid)}&cfxh=${encodeURIComponent(cfxh)}&xtyy=Spanish`;

    try {
      setLoading(true);
      const dateStr = row.testDate ? dayjs(row.testDate).format('YYYYMMDD') : dayjs().format('YYYYMMDD');
      const filename = `${hyxm}_${dateStr}.zip`;

      console.log('[SkinMeasurement] Downloading ZIP from:', url);

      const res = await fetch(url, { method: "GET" });
      if (!res.ok) throw new Error(`Export failed: ${res.status}`);

      const blob = await res.blob();
      const a = document.createElement("a");
      const blobUrl = URL.createObjectURL(blob);
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('[SkinMeasurement] ZIP Export error:', err);
      alert(`Error en la exportación: ${err instanceof Error ? err.message : 'Desconocido'}. Verifique si hay problemas de CORS.`);
    } finally {
      setLoading(false);
    }
  }

  const columns: GridColDef[] = [
    {
      field: 'avatar',
      headerName: 'Avatar',
      width: 90,
      renderCell: (params: GridRenderCellParams) => (
        <Avatar
          src={params.value as string}
          alt={params.row.name}
          sx={{ width: 40, height: 40, bgcolor: 'var(--app-accent)' }}
        />
      ),
      sortable: false,
      filterable: false,
    },
    {
      field: 'name',
      headerName: 'Nombre',
      width: 180,
      flex: 1,
    },
    {
      field: 'gender',
      headerName: 'Género',
      width: 100,
    },
    {
      field: 'age',
      headerName: 'Edad',
      width: 80,
      type: 'number',
    },
    {
      field: 'phone',
      headerName: 'Teléfono',
      width: 170,
      flex: 1,
    },
    {
      field: 'testDate',
      headerName: 'Fecha',
      width: 170,
      flex: 1,
      valueFormatter: ({ value }) => formatTestDate(String(value ?? '')),
    },
    {
      field: 'store',
      headerName: 'Tienda',
      width: 150,
      flex: 1,
    },
    {
      field: 'settings',
      headerName: 'Valor único',
      width: 140,
      renderCell: (params: GridRenderCellParams) => (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ height: '100%' }}>
          {params.row.id ? (
            <Button
              size="small"
              variant="text"
              sx={{ minWidth: 0, px: 1.5 }}
              onClick={() => handleOpenUniqueValue(params.row as SkinMeasurementRecord)}
            >
              Ver
            </Button>
          ) : (
            <Tooltip title="No hay cfxh disponible para esta fila">
              <Typography variant="body2" color="text.disabled">
                Sin datos
              </Typography>
            </Tooltip>
          )}
        </Stack>
      ),
      sortable: false,
      filterable: false,
    },
    {
      field: 'operation',
      headerName: 'Acciones',
      width: 220,
      renderCell: (params: GridRenderCellParams) => (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ height: '100%' }}>
          <Button
            size="small"
            variant="text"
            onClick={() => handleOpenAnalysis(params.row as SkinMeasurementRecord)}
          >
            Cheque
          </Button>
          <Button
            size="small"
            variant="text"
            onClick={() => handleExportZip(params.row as SkinMeasurementRecord)}
          >
            Exportar
          </Button>
          <Button
            size="small"
            variant="text"
            onClick={() => handleEdit(params.row as SkinMeasurementRecord)}
          >
            Editar
          </Button>
        </Stack>
      ),
      sortable: false,
      filterable: false,
    },
  ]

  const hasFilters = Boolean(name.trim() || phone.trim())

  return (
    <Box className="page-root" sx={{ px: { xs: 1.5, sm: 3 }, py: { xs: 2, sm: 4 }, display: 'flex', justifyContent: 'center' }}>
      <Box sx={{ width: '100%', maxWidth: 1020, display: 'flex', flexDirection: 'column', gap: { xs: 1.5, sm: 2.5 } }}>

        {/* ── Header ── */}
        <Paper
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: { xs: 3, sm: 4 },
            background: 'var(--app-card)',
            border: '1px solid var(--app-card-border)',
            boxShadow: 'var(--app-shadow)',
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="space-between">
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
              <Box
                sx={{
                  flexShrink: 0,
                  width: { xs: 46, sm: 58 },
                  height: { xs: 46, sm: 58 },
                  borderRadius: { xs: '16px', sm: '20px' },
                  background: 'linear-gradient(135deg, var(--app-accent), #14b8a6)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 20px rgba(15, 118, 110, 0.22)',
                }}
              >
                <MonitorHeartIcon sx={{ fontSize: { xs: 24, sm: 30 } }} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="h4"
                  sx={{
                    mb: 0.25,
                    fontSize: { xs: '1.05rem', sm: '1.5rem' },
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  Medición de Piel
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                  Historial de mediciones con acciones rápidas por paciente.
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
              <Chip
                label={`${filteredData.length}`}
                sx={{ bgcolor: 'rgba(15, 118, 110, 0.12)', color: 'var(--app-accent)', fontWeight: 700 }}
              />
              <Button
                variant="contained"
                startIcon={<DownloadIcon />}
                onClick={handleExportExcel}
                size="small"
                sx={{ minHeight: 40, px: { xs: 1.5, sm: 2.5 }, display: { xs: 'none', sm: 'flex' } }}
              >
                Exportar
              </Button>
            </Stack>
          </Stack>
        </Paper>

        {/* ── Filters ── */}
        <Paper
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: { xs: 3, sm: 4 },
            background: 'var(--app-card)',
            border: '1px solid var(--app-card-border)',
          }}
        >
          <Stack spacing={1.5}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                label="Buscar por nombre"
                variant="outlined"
                value={name}
                onChange={(e) => setName(e.target.value)}
                fullWidth
                size="small"
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5, backgroundColor: '#fff' } }}
              />
              <TextField
                label="Teléfono"
                variant="outlined"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                fullWidth
                size="small"
                inputProps={{ inputMode: 'tel' }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5, backgroundColor: '#fff' } }}
              />
            </Stack>
            <Stack direction="row" spacing={1.5}>
              <Button
                variant="contained"
                startIcon={<SearchIcon />}
                onClick={() => fetchData()}
                sx={{ flex: 1, minHeight: 44 }}
              >
                Buscar
              </Button>
              <Button
                variant="outlined"
                startIcon={<ClearIcon />}
                onClick={handleReset}
                sx={{ flex: 1, minHeight: 44 }}
              >
                Limpiar
              </Button>
            </Stack>
          </Stack>
        </Paper>

        {error && (
          <Alert
            severity="error"
            sx={{
              borderRadius: 3,
              border: '1px solid rgba(239, 68, 68, 0.2)',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
            }}
          >
            {error}
          </Alert>
        )}

        <Paper
          sx={{
            p: { xs: 2.5, sm: 3 },
            borderRadius: 4,
            background: 'var(--app-card)',
            border: '1px solid var(--app-card-border)',
          }}
        >
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            justifyContent="space-between"
          >
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Resultados
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {hasFilters ? 'Resultados filtrados por los criterios actuales.' : 'Todos los registros disponibles.'}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap' }}>
              <Chip label={`Total: ${data.length}`} size="small" />
              {hasFilters && <Chip label={`Filtrados: ${filteredData.length}`} size="small" />}
              {loading && (
                <Chip
                  label="Actualizando..."
                  size="small"
                  sx={{ bgcolor: 'rgba(15, 118, 110, 0.12)', color: 'var(--app-accent)' }}
                />
              )}
            </Stack>
          </Stack>

          <Divider sx={{ my: 2 }} />

          {isTableLayout ? (
            <Box sx={{ width: '100%' }}>
              <DataGrid
                rows={filteredData}
                columns={columns}
                pageSizeOptions={[5, 10, 25, 50, 100]}
                paginationModel={paginationModel}
                onPaginationModelChange={setPaginationModel}
                paginationMode="client"
                rowCount={data.length}
                loading={loading}
                disableRowSelectionOnClick
                getRowId={(row) => row.id}
                autoHeight
                sx={{
                  border: 'none',
                  '& .MuiDataGrid-columnHeaders': {
                    backgroundColor: 'rgba(15, 118, 110, 0.08)',
                    borderBottom: '1px solid var(--app-card-border)',
                  },
                  '& .MuiDataGrid-cell': {
                    borderBottom: '1px solid var(--app-card-border)',
                  },
                  '& .MuiDataGrid-row:hover': {
                    backgroundColor: 'rgba(15, 118, 110, 0.06) !important',
                  },
                }}
              />
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {paginatedData.length === 0 ? (
                <Box sx={{ py: 6, textAlign: 'center' }}>
                  <Typography variant="h6" sx={{ mb: 1 }}>Sin resultados</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Prueba ajustar los filtros o pulsa "Buscar".
                  </Typography>
                </Box>
              ) : (
                paginatedData.map((row) => (
                  <Paper
                    key={row.id}
                    className="patient-card"
                    sx={{
                      p: { xs: 1.75, sm: 2.5 },
                      borderRadius: 3,
                      background: 'var(--app-card)',
                      border: '1px solid var(--app-card-border)',
                      boxShadow: 'var(--app-shadow)',
                    }}
                  >
                    <Stack spacing={1.5}>
                      {/* Avatar + nombre + chips */}
                      <Stack direction="row" spacing={1.5} alignItems="flex-start">
                        <Avatar
                          src={row.avatar}
                          alt={row.name}
                          className="patient-avatar"
                          sx={{ width: 50, height: 50, bgcolor: 'var(--app-accent)', fontWeight: 700, flexShrink: 0, mt: 0.25 }}
                        />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography
                            variant="h6"
                            sx={{ fontWeight: 700, fontSize: { xs: '0.97rem', sm: '1.1rem' }, lineHeight: 1.3, mb: 0.25, wordBreak: 'break-word' }}
                          >
                            {row.name}
                          </Typography>
                          <Typography variant="body2" sx={{ fontSize: '0.78rem', color: 'var(--app-accent)', mb: 0.5, fontWeight: 600 }}>
                            {formatTestDate(row.testDate)}
                          </Typography>
                          <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', gap: '4px 6px' }}>
                            <Chip size="small" label={row.gender}
                              sx={{ bgcolor: 'rgba(20, 184, 166, 0.15)', color: 'var(--app-accent)', height: 22, fontSize: '0.72rem' }}
                            />
                            <Chip size="small" label={row.age ? `${row.age} años` : 'Edad N/D'}
                              sx={{ bgcolor: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', height: 22, fontSize: '0.72rem' }}
                            />
                          </Stack>
                        </Box>
                        {row.id && (
                          <Button variant="text" size="small" onClick={() => handleOpenUniqueValue(row)}
                            sx={{ flexShrink: 0, fontSize: '0.75rem', minHeight: 36, px: 1 }}
                          >
                            Val. único
                          </Button>
                        )}
                      </Stack>

                      {/* Info */}
                      <Stack spacing={0.75} sx={{ pl: 0.5 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <PhoneIcon sx={{ color: 'text.disabled', fontSize: 15, flexShrink: 0 }} />
                          <Typography variant="body2" sx={{ fontSize: '0.84rem', color: 'text.secondary' }}>
                            {row.phone || '—'}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <EventIcon sx={{ color: 'text.disabled', fontSize: 15, flexShrink: 0 }} />
                          <Typography variant="body2" sx={{ fontSize: '0.84rem', color: 'text.secondary' }}>
                            {formatTestDate(row.testDate)}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <StoreIcon sx={{ color: 'text.disabled', fontSize: 15, flexShrink: 0 }} />
                          <Typography variant="body2" sx={{ fontSize: '0.84rem', color: 'text.secondary' }}>
                            {row.store || '—'}
                          </Typography>
                        </Stack>
                      </Stack>

                      <Divider sx={{ my: 0.25 }} />

                      {/* Actions: 3 columns on mobile */}
                      <Box
                        className="card-actions-stack"
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr 1fr',
                          gap: 1,
                        }}
                      >
                        <Button variant="text" size="small"
                          onClick={() => handleOpenAnalysis(row)}
                        >
                          Cheque
                        </Button>
                        <Button variant="outlined" size="small"
                          startIcon={<DownloadIcon sx={{ fontSize: '16px !important' }} />}
                          onClick={() => handleExportZip(row)}
                          sx={{ minHeight: 44, fontSize: '0.78rem', px: 0.5 }}
                        >
                          Exportar
                        </Button>
                        <Button variant="text" size="small"
                          startIcon={<EditIcon sx={{ fontSize: '16px !important' }} />}
                          onClick={() => handleEdit(row)}
                          sx={{ minHeight: 44, fontSize: '0.78rem', px: 0.5 }}
                        >
                          Editar
                        </Button>
                      </Box>
                    </Stack>
                  </Paper>
                ))
              )}

              <TablePagination
                component="div"
                count={filteredData.length}
                page={paginationModel.page}
                rowsPerPage={paginationModel.pageSize}
                onPageChange={(_, page) => setPaginationModel(prev => ({ ...prev, page }))}
                onRowsPerPageChange={(event) => {
                  const nextSize = parseInt(event.target.value, 10)
                  setPaginationModel({ page: 0, pageSize: nextSize })
                }}
                rowsPerPageOptions={[5, 10, 25, 50]}
                sx={{ '& .MuiTablePagination-toolbar': { px: 0 } }}
              />
            </Stack>
          )}
        </Paper>
      </Box>

      {/* Unique Value Modal */}
      <UniqueValueModal
        open={uniqueValueModalOpen}
        onClose={handleCloseUniqueValue}
        cfxh={selectedCfxh}
        userName={selectedUserName}
      />

      {/* Edit Customer Modal */}
      <EditCustomerModal
        open={editModalOpen}
        onClose={handleCloseEdit}
        onSuccess={handleUpdateRow}
        memberData={selectedMemberData}
        loadingData={loadingMember}
      />
    </Box>
  )
}
