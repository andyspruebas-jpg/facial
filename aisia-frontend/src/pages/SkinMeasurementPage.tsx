import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Checkbox,
  ListItemText,
  OutlinedInput,
  ListSubheader,
} from '@mui/material'
import {
  Clear as ClearIcon,
  MonitorHeart as MonitorHeartIcon,
  FileDownload as DownloadIcon,
  Visibility as VisibilityIcon,
  EditOutlined as EditOutlinedIcon,
  StarBorder as StarBorderIcon,
} from '@mui/icons-material'
import dayjs from 'dayjs'
import { getSkinMeasurements, getMemberByHyid } from '../api/aisia'
import { isFarmaciasChavezAccount, isAdminAccount, isNubaAccount } from '../utils/access'
import { getCurrentBranding } from '../utils/branding'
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
  view?: string
  store: string
  settings?: any
  raw?: any // Store raw item for debugging
  allViews?: SkinMeasurementRecord[]
}

// Interfaz para grupos agrupados por paciente+fecha
interface GroupedSkinMeasurement {
  personKey: string
  date: string
  name: string
  age: number
  gender: string
  phone: string
  avatar?: string
  hyid: string
  frente: SkinMeasurementRecord | null
  lado: SkinMeasurementRecord | null
  hasFrente: boolean
  hasLado: boolean
  selectedView: 'frente' | 'lado'
  allViews: SkinMeasurementRecord[]
  roomKey: string
  room: string
  primaryTestDate: string
}

interface MeasurementRoomAssignment {
  sala: string
  hyid?: string
  name?: string
  date?: string
  updatedAt?: string
}

const ROOM_OPTIONS = [
  'Cinebol',
  'Comercio',
  'Los Pinos',
  'Megacenter',
  'Multicine',
  'Prado',
  'San Miguel',
  'Shopping Norte',
  'Sopocachi',
  'Beni',
  'Equipetrol',
  'Velarde',
  'Ventura',
  'America',
  'San Martin',
  '25 Mayo',
]

const CHAVEZ_ROOM_OPTIONS = [
  'F Chavez Montenegro',
  'F Chavez Camacho',
  'F Chavez Achumani',
]

type RoomSection = 'nuba' | 'farmacias_chavez'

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

// API server is China (UTC+8), stores local China time without TZ info.
// Bolivia = UTC-4. Offset difference = -12h.
// Parse as +08:00 so dayjs converts to browser local (Bolivia UTC-4 = China - 12h).
function parseApiDate(value: string): dayjs.Dayjs {
  if (!value) return dayjs('')
  // Already has timezone info — parse as-is
  if (value.includes('Z') || value.includes('+') || /T.*-\d{2}:\d{2}$/.test(value)) {
    return dayjs(value)
  }
  // Naive datetime string → treat as China local time (UTC+8)
  return dayjs(value.replace(' ', 'T') + '+08:00')
}

function buildMeasurementRoomKey(hyid: string, name: string, date: string): string {
  const normalizedDate = date && dayjs(date).isValid() ? dayjs(date).format('YYYY-MM-DD') : (date || 'unknown')
  const normalizedHyid = String(hyid || '').trim()
  const normalizedName = String(name || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')

  return normalizedHyid
    ? `${normalizedHyid}__${normalizedDate}`
    : `${normalizedName}__${normalizedDate}`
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
      view: item.wzmc || (item.FaceType === '0' ? 'Frente' : (item.FaceType === '1' ? 'Lado Izq.' : (item.FaceType === '2' ? 'Lado Der.' : (item.wz === '0' ? 'Frente' : (item.wz === '1' ? 'Lado Izq.' : (item.wz === '2' ? 'Lado Der.' : '')))))),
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
  const branding = getCurrentBranding()
  const limitedAccount = isFarmaciasChavezAccount()
  const isAdmin = isAdminAccount()
  const isNuba = isNubaAccount()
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

  // Avatar preview modal
  const [avatarPreview, setAvatarPreview] = useState<{ src: string; name: string } | null>(null)

  // Export modal
  const [exportModalOpen, setExportModalOpen] = useState(false)
  const [exportStartDate, setExportStartDate] = useState(dayjs().subtract(30, 'days').format('YYYY-MM-DD'))
  const [exportEndDate, setExportEndDate] = useState(dayjs().format('YYYY-MM-DD'))
  const [exportSalas, setExportSalas] = useState<string[]>([])
  const [roomSection, setRoomSection] = useState<RoomSection>('nuba')
  const [exportRoomSection, setExportRoomSection] = useState<RoomSection>('nuba')

  // Local overrides to handle eventual consistency (stale data from list API)
  const [rowOverrides, setRowOverrides] = useState<Record<string, Partial<SkinMeasurementRecord>>>({})
  const [roomAssignments, setRoomAssignments] = useState<Record<string, MeasurementRoomAssignment>>({})
  const [savingRoomByKey, setSavingRoomByKey] = useState<Record<string, boolean>>({})

  // Trackea qué vista (frente/lado) está seleccionada por grupo (key: personKey_date)
  const [selectedViews] = useState<Record<string, 'frente' | 'lado'>>({})

  const availableRoomOptions = useMemo(() => {
    if (limitedAccount) return CHAVEZ_ROOM_OPTIONS
    return roomSection === 'farmacias_chavez' ? CHAVEZ_ROOM_OPTIONS : ROOM_OPTIONS
  }, [limitedAccount, roomSection])

  const exportRoomOptions = useMemo(() => {
    if (limitedAccount) return CHAVEZ_ROOM_OPTIONS
    return exportRoomSection === 'farmacias_chavez' ? CHAVEZ_ROOM_OPTIONS : ROOM_OPTIONS
  }, [limitedAccount, exportRoomSection])


  const getSelectedRecord = (group: GroupedSkinMeasurement): SkinMeasurementRecord | null => {
    return group.selectedView === 'frente' ? group.frente : group.lado
  }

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
  }, []) // Solo se define una vez

  const fetchRoomAssignments = useCallback(async () => {
    try {
      const response = await fetch('/api/measurement-rooms')
      if (!response.ok) {
        throw new Error(`Error ${response.status}`)
      }

      const json = await response.json()
      setRoomAssignments(json?.assignments && typeof json.assignments === 'object' ? json.assignments : {})
    } catch (err) {
      console.error('Error fetching measurement room assignments:', err)
    }
  }, [])

  const handleOpenExportModal = () => {
    setExportStartDate(dayjs().subtract(30, 'days').format('YYYY-MM-DD'))
    setExportEndDate(dayjs().format('YYYY-MM-DD'))
    setExportSalas([])
    setExportRoomSection(limitedAccount ? 'farmacias_chavez' : 'nuba')
    setExportModalOpen(true)
  }

  const handleExportWithFilters = () => {
    let toExport = groupedData

    // Filter by date range
    if (exportStartDate && exportEndDate) {
      const startDate = dayjs(exportStartDate).valueOf()
      const endDate = dayjs(exportEndDate).valueOf()
      toExport = toExport.filter(item => {
        const itemDate = dayjs(item.date).valueOf()
        return itemDate >= startDate && itemDate <= endDate
      })
    } else if (exportStartDate) {
      const startDate = dayjs(exportStartDate).valueOf()
      toExport = toExport.filter(item => dayjs(item.date).valueOf() >= startDate)
    } else if (exportEndDate) {
      const endDate = dayjs(exportEndDate).valueOf()
      toExport = toExport.filter(item => dayjs(item.date).valueOf() <= endDate)
    }

    if (exportSalas.length > 0) {
      toExport = toExport.filter(item => exportSalas.includes(item.room))
    }

    if (toExport.length === 0) {
      alert('No hay datos para los filtros seleccionados.')
      return
    }

    const exportData = toExport.map(item => ({
      'Nombre': item.name,
      'Género': item.gender,
      'Edad': item.age,
      'Número de teléfono móvil': item.phone,
      'Fecha de prueba cutánea': item.primaryTestDate
        ? parseApiDate(item.primaryTestDate).format('DD/MM/YYYY HH:mm')
        : item.date,
      'Sala': item.room || '',
      'Tienda': item.allViews[0]?.store || ''
    }))

    const ws = XLSX.utils.json_to_sheet(exportData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Mediciones")
    const dateRange = exportStartDate && exportEndDate
      ? `${exportStartDate}_${exportEndDate}`
      : (exportStartDate || exportEndDate || dayjs().format('YYYY-MM-DD'))
    XLSX.writeFile(wb, `Registro_Mediciones_${dateRange}.xlsx`)
    setExportModalOpen(false)
  }

  useEffect(() => {
    fetchData()
    fetchRoomAssignments()
  }, [fetchData, fetchRoomAssignments])

  useEffect(() => {
    if (limitedAccount) {
      setRoomSection('farmacias_chavez')
      setExportRoomSection('farmacias_chavez')
    }
  }, [limitedAccount])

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

  // Group data by person (hyid) and date → una fila por paciente+fecha
  const groupedData = useMemo((): GroupedSkinMeasurement[] => {
    const groups: Record<string, SkinMeasurementRecord[]> = {}

    filteredData.forEach(item => {
      const date = item.testDate ? parseApiDate(item.testDate).format('YYYY-MM-DD') : 'unknown'
      const personKey = item.hyid || item.name.toLowerCase().trim()
      const key = `${personKey}_${date}`
      if (!groups[key]) groups[key] = []
      groups[key].push(item)
    })

    const orderedGroups = Object.entries(groups).map(([key, members]) => {
      const frente = members.find(m => m.view?.toLowerCase().includes('frente')) || null
      const lado = members.find(m => m.view?.toLowerCase().includes('lado')) || null
      const primary = members[0]
      const [personKey, ...dateParts] = key.split('_')
      const date = dateParts.join('_')
      const defaultView: 'frente' | 'lado' = frente ? 'frente' : 'lado'
      const roomKey = buildMeasurementRoomKey(primary.hyid, primary.name, date)

      return {
        personKey,
        date,
        name: primary.name,
        age: primary.age,
        gender: primary.gender,
        phone: primary.phone,
        avatar: primary.avatar,
        hyid: primary.hyid,
        frente,
        lado,
        hasFrente: frente !== null,
        hasLado: lado !== null,
        selectedView: (selectedViews[key] || defaultView),
        allViews: members,
        roomKey,
        room: roomAssignments[roomKey]?.sala || '',
        primaryTestDate: primary.testDate || '',
      }
    }).sort((a, b) => {
      // Ordenar por fecha de manera descendente (los más recientes primero)
      if (a.date === 'unknown') return 1;
      if (b.date === 'unknown') return -1;
      return dayjs(b.date).valueOf() - dayjs(a.date).valueOf();
    })

    // Admin: todo
    if (isAdmin) return orderedGroups

    // Chavez: sin sala o sala de Chavez
    if (limitedAccount) {
      return orderedGroups.filter((group) => {
        const sala = String(group.room || '').trim()
        if (!sala) return true
        return CHAVEZ_ROOM_OPTIONS.includes(sala)
      })
    }

    // Nuba: sin sala o sala de Nuba
    if (isNuba) {
      return orderedGroups.filter((group) => {
        const sala = String(group.room || '').trim()
        if (!sala) return true
        return ROOM_OPTIONS.includes(sala)
      })
    }

    // Fallback por defecto (visto por otros si aplica)
    return orderedGroups.filter((group) => {
      const sala = String(group.room || '').trim()
      if (!sala) return true
      return ROOM_OPTIONS.includes(sala)
    })
  }, [filteredData, limitedAccount, roomAssignments, selectedViews])

  const handleRoomChange = async (row: GroupedSkinMeasurement, sala: string) => {
    const previousAssignment = roomAssignments[row.roomKey] || null

    setRoomAssignments((prev) => {
      const next = { ...prev }
      if (!sala) {
        delete next[row.roomKey]
      } else {
        next[row.roomKey] = {
          sala,
          hyid: row.hyid,
          name: row.name,
          date: row.date,
          updatedAt: new Date().toISOString(),
        }
      }
      return next
    })

    setSavingRoomByKey((prev) => ({ ...prev, [row.roomKey]: true }))

    try {
      const response = await fetch('/api/measurement-rooms', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key: row.roomKey,
          sala,
          hyid: row.hyid,
          name: row.name,
          date: row.date,
        }),
      })

      if (!response.ok) {
        throw new Error(`Error ${response.status}`)
      }
    } catch (err) {
      console.error('Error saving room assignment:', err)
      setRoomAssignments((prev) => {
        const next = { ...prev }
        if (previousAssignment?.sala) {
          next[row.roomKey] = previousAssignment
        } else {
          delete next[row.roomKey]
        }
        return next
      })
      alert(`No se pudo guardar la sala de ${row.name}.`)
    } finally {
      setSavingRoomByKey((prev) => ({ ...prev, [row.roomKey]: false }))
    }
  }

  // handleSearch removed to resolve warning as filtering reactive, 
  // but if server-side filter refresh is needed, it can be added back with a button.
  // For now, I'll remove it to clean up the warning.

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

  const { page, pageSize } = paginationModel
  const pagedData = groupedData.slice(page * pageSize, (page + 1) * pageSize)

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPaginationModel((prev) => ({ ...prev, page: newPage }))
  }

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPaginationModel({ page: 0, pageSize: parseInt(event.target.value, 10) })
  }

  return (
    <Box sx={{ p: { xs: 1, sm: 2, md: 3 } }}>
      <Paper sx={{ p: { xs: 2, sm: 2.5, md: 3 }, mb: 3 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <MonitorHeartIcon sx={{ fontSize: { xs: 32, sm: 40 }, color: 'primary.main', mr: 2, flexShrink: 0 }} />
          <Box>
            <Typography variant="h4" gutterBottom sx={{ fontSize: { xs: '1.4rem', sm: '1.8rem', md: '2.125rem' } }}>
              Registro de Medición de Piel — {branding.appName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Esta página mostrará el historial de mediciones de piel de los usuarios.
            </Typography>
          </Box>
        </Box>

        {/* Filters */}
        <Box sx={{ mt: 3, mb: 3 }}>
          {/* Campos de búsqueda: 1 columna en mobile, 2 en tablet+ */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 2 }}>
            <TextField
              label="Nombre"
              variant="outlined"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
              InputProps={{ sx: { fontSize: '1rem', minHeight: 52 } }}
              InputLabelProps={{ sx: { fontSize: '1rem' } }}
            />
            <TextField
              label="Teléfono"
              variant="outlined"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              fullWidth
              InputProps={{ sx: { fontSize: '1rem', minHeight: 52 } }}
              InputLabelProps={{ sx: { fontSize: '1rem' } }}
            />
          </Box>

          {/* Botones: 2 columnas en mobile, 4 en desktop */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }, gap: 1.5 }}>
            <Button
              variant="outlined"
              startIcon={<ClearIcon />}
              onClick={handleReset}
              sx={{ borderRadius: 20, textTransform: 'none' }}
            >
              Restablecer
            </Button>
            <Button
              variant="contained"
              onClick={() => fetchData()}
              sx={{ borderRadius: 20, textTransform: 'none' }}
            >
              Buscar
            </Button>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              sx={{ borderRadius: 20, textTransform: 'none' }}
            >
              Exp. imágenes
            </Button>
            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              onClick={handleOpenExportModal}
              sx={{ borderRadius: 20, textTransform: 'none' }}
            >
              Exp. datos
            </Button>
          </Box>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Data Table */}
        <TableContainer sx={{
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 1,
          overflowX: 'auto',
          mb: 1,
          WebkitOverflowScrolling: 'touch',
        }}>
          <Table sx={{ width: '100%', tableLayout: 'fixed' }} aria-label="registro de medicion de piel">
            <TableHead sx={{
              backgroundColor: 'rgba(255, 255, 255, 0.07)',
              borderBottom: '2px solid rgba(255, 255, 255, 0.15)',
            }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', width: '60px', py: '12px' }}>Avatar</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', width: '140px', py: '12px' }}>Nombre</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', width: '50px', py: '12px', display: { xs: 'none', sm: 'table-cell' } }}>Edad</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', width: '120px', py: '12px', display: { xs: 'none', sm: 'table-cell' } }}>Teléfono</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', width: '160px', py: '12px', display: { xs: 'none', sm: 'table-cell' } }}>Fecha</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', width: '200px', py: '12px' }}>Sala</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', width: '80px', py: '12px', display: { xs: 'none', sm: 'table-cell' } }}>Ajustes</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.8rem', width: '120px', py: '12px' }}>Operación</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                    <Typography color="text.secondary">Cargando...</Typography>
                  </TableCell>
                </TableRow>
              )}
              {!loading && pagedData.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                    <Typography color="text.secondary">Sin resultados</Typography>
                  </TableCell>
                </TableRow>
              )}
              {!loading && pagedData.map((row) => {
                const groupKey = `${row.personKey}_${row.date}`
                const selectedRecord = getSelectedRecord(row)
                return (
                  <TableRow
                    key={groupKey}
                    sx={{
                      '&:last-child td, &:last-child th': { border: 0 },
                      '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.07)' },
                      transition: 'background-color 0.15s',
                    }}
                  >
                    {/* AVATAR */}
                    <TableCell sx={{ py: '8px' }}>
                      <Avatar
                        src={row.avatar}
                        alt={row.name}
                        sx={{ width: 48, height: 48, flexShrink: 0, cursor: row.avatar ? 'pointer' : 'default' }}
                        onClick={() => row.avatar && setAvatarPreview({ src: row.avatar, name: row.name })}
                      />
                    </TableCell>

                    {/* NOMBRE */}
                    <TableCell sx={{ py: '12px', overflow: 'hidden' }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.name}</Typography>
                    </TableCell>

                    <TableCell sx={{ py: '12px', whiteSpace: 'nowrap', display: { xs: 'none', sm: 'table-cell' } }}>{row.age}</TableCell>
                    <TableCell sx={{ py: '12px', whiteSpace: 'nowrap', display: { xs: 'none', sm: 'table-cell' } }}>{row.phone}</TableCell>
                    <TableCell sx={{ py: '12px', whiteSpace: 'nowrap', display: { xs: 'none', sm: 'table-cell' } }}>
                      {row.primaryTestDate
                        ? (() => { const d = parseApiDate(row.primaryTestDate); return d.isValid() ? d.format('DD/MM/YYYY HH:mm') : row.date })()
                        : row.date}
                    </TableCell>
                    <TableCell sx={{ py: '12px' }}>
                      <TextField
                        select
                        size="small"
                        value={row.room}
                        onChange={(event) => handleRoomChange(row, event.target.value)}
                        disabled={Boolean(savingRoomByKey[row.roomKey])}
                        fullWidth
                        SelectProps={{
                          displayEmpty: true,
                        }}
                        sx={{
                          minWidth: 170,
                          '& .MuiInputBase-root': {
                            fontSize: '0.85rem',
                          },
                        }}
                      >
                        <MenuItem value="">
                          <em>Seleccionar sala</em>
                        </MenuItem>
                        {isAdmin && (
                          <ListSubheader
                            disableSticky
                            sx={{
                              bgcolor: 'background.paper',
                              py: 1,
                              borderBottom: '1px solid rgba(255,255,255,0.08)',
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}
                              >
                                Sección:
                              </Typography>
                              <Button
                                size="small"
                                variant={roomSection === 'nuba' ? 'contained' : 'outlined'}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={(e) => {
                                  e.preventDefault()
                                  e.stopPropagation()
                                  setRoomSection('nuba')
                                }}
                                sx={{ borderRadius: 20, textTransform: 'none', minWidth: 86, py: 0.2 }}
                              >
                                NUBA
                              </Button>
                              <Button
                                size="small"
                                variant={roomSection === 'farmacias_chavez' ? 'contained' : 'outlined'}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={(e) => {
                                  e.preventDefault()
                                  e.stopPropagation()
                                  setRoomSection('farmacias_chavez')
                                }}
                                sx={{ borderRadius: 20, textTransform: 'none', minWidth: 138, py: 0.2 }}
                              >
                                Farmacias Chavez
                              </Button>
                            </Box>
                          </ListSubheader>
                        )}
                        {availableRoomOptions.map((room) => (
                          <MenuItem key={room} value={room}>
                            {room}
                          </MenuItem>
                        ))}
                        {row.room && !availableRoomOptions.includes(row.room) && (
                          <MenuItem value={row.room}>
                            {row.room}
                          </MenuItem>
                        )}
                      </TextField>
                    </TableCell>

                    {/* AJUSTES: actúa sobre el registro seleccionado */}
                    <TableCell sx={{ py: '12px', whiteSpace: 'nowrap', display: { xs: 'none', sm: 'table-cell' } }}>
                      {(() => {
                        const record = selectedRecord || row.allViews[0] || null;
                        return record?.id ? (
                          <Tooltip title="Valor único">
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<StarBorderIcon sx={{ fontSize: '15px !important' }} />}
                              onClick={() => handleOpenUniqueValue(record)}
                              sx={{ borderRadius: 2, textTransform: 'none', fontSize: '0.75rem', py: 0.5, px: 1.2 }}
                            >
                              Único
                            </Button>
                          </Tooltip>
                        ) : (
                          <Button size="small" variant="outlined" disabled startIcon={<StarBorderIcon sx={{ fontSize: '15px !important' }} />}
                            sx={{ borderRadius: 2, textTransform: 'none', fontSize: '0.75rem', py: 0.5, px: 1.2 }}>
                            Único
                          </Button>
                        );
                      })()}
                    </TableCell>

                    {/* OPERACIÓN: actúa sobre el registro seleccionado */}
                    <TableCell sx={{ py: '12px', whiteSpace: 'nowrap' }}>
                      {(() => {
                        const record = selectedRecord || row.allViews[0] || null;
                        return (
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <Tooltip title="Ver análisis">
                              <Button
                                size="small"
                                variant="contained"
                                onClick={() => record && handleOpenAnalysis(record)}
                                sx={{ borderRadius: 2, p: 0.75, minWidth: 0 }}
                              >
                                <VisibilityIcon sx={{ fontSize: 18 }} />
                              </Button>
                            </Tooltip>
                            <Tooltip title="Exportar ZIP">
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => record && handleExportZip(record)}
                                sx={{ borderRadius: 2, p: 0.75, minWidth: 0 }}
                              >
                                <DownloadIcon sx={{ fontSize: 18 }} />
                              </Button>
                            </Tooltip>
                            <Tooltip title="Editar">
                              <Button
                                size="small"
                                variant="outlined"
                                color="secondary"
                                onClick={() => record && handleEdit(record)}
                                sx={{ borderRadius: 2, p: 0.75, minWidth: 0 }}
                              >
                                <EditOutlinedIcon sx={{ fontSize: 18 }} />
                              </Button>
                            </Tooltip>
                          </Stack>
                        );
                      })()}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        <TablePagination
          rowsPerPageOptions={[10, 20, 50, 100]}
          component="div"
          count={groupedData.length}
          rowsPerPage={pageSize}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage="Rows per page:"
          sx={{
            borderTop: 'none',
          }}
        />
      </Paper>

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

      {/* Export Data Modal */}
      <Dialog
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Exportar datos</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: '16px !important' }}>
          {isAdmin && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                Sección:
              </Typography>
              <Button
                size="small"
                variant={exportRoomSection === 'nuba' ? 'contained' : 'outlined'}
                onClick={() => {
                  setExportRoomSection('nuba')
                  setExportSalas([])
                }}
                sx={{ borderRadius: 20, textTransform: 'none', minWidth: 90 }}
              >
                NUBA
              </Button>
              <Button
                size="small"
                variant={exportRoomSection === 'farmacias_chavez' ? 'contained' : 'outlined'}
                onClick={() => {
                  setExportRoomSection('farmacias_chavez')
                  setExportSalas([])
                }}
                sx={{ borderRadius: 20, textTransform: 'none', minWidth: 170 }}
              >
                Farmacias Chavez
              </Button>
            </Box>
          )}

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <TextField
              label="Fecha inicio"
              type="date"
              value={exportStartDate}
              onChange={(e) => setExportStartDate(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Fecha fin"
              type="date"
              value={exportEndDate}
              onChange={(e) => setExportEndDate(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Box>
          <FormControl fullWidth>
            <InputLabel id="export-salas-label">Sucursales</InputLabel>
            <Select
              labelId="export-salas-label"
              multiple
              value={exportSalas}
              onChange={(e) => setExportSalas(typeof e.target.value === 'string' ? [e.target.value] : e.target.value as string[])}
              input={<OutlinedInput label="Sucursales" />}
              renderValue={(selected) =>
                (selected as string[]).length === 0
                  ? 'Todas las sucursales'
                  : (selected as string[]).join(', ')
              }
              displayEmpty
            >
              {exportRoomOptions.map((room) => (
                <MenuItem key={room} value={room}>
                  <Checkbox checked={exportSalas.includes(room)} size="small" />
                  <ListItemText primary={room} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {exportSalas.length === 0 && (
            <Typography variant="caption" color="text.secondary">
              Sin selección = todas las sucursales
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setExportModalOpen(false)} sx={{ borderRadius: 20, textTransform: 'none' }}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={handleExportWithFilters}
            sx={{ borderRadius: 20, textTransform: 'none' }}
          >
            Exportar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Avatar Preview Modal */}
      <Dialog
        open={!!avatarPreview}
        onClose={() => setAvatarPreview(null)}
        maxWidth="sm"
        PaperProps={{ sx: { bgcolor: 'transparent', boxShadow: 'none' } }}
      >
        <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }} onClick={() => setAvatarPreview(null)}>
          <Box
            component="img"
            src={avatarPreview?.src}
            alt={avatarPreview?.name}
            sx={{ width: '100%', maxWidth: 400, maxHeight: '80vh', objectFit: 'contain', borderRadius: 2 }}
          />
          <Typography variant="subtitle1" sx={{ color: '#fff', fontWeight: 600, textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
            {avatarPreview?.name}
          </Typography>
        </DialogContent>
      </Dialog>
    </Box>
  )
}
