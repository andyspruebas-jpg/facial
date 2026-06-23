import { Box, Typography, Paper, Grid, useMediaQuery, useTheme } from '@mui/material'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { DataGrid, type GridColDef } from '@mui/x-data-grid'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getFullProductList, getGkmsItems, getSkinMeasurements } from '../api/aisia'
import { isFarmaciasChavezAccount, isAdminAccount } from '../utils/access'
import { getCurrentBranding } from '../utils/branding'
import { resolveProductBrand } from '../utils/productBrand'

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

const DASHBOARD_TIME_ZONE = 'America/La_Paz'
const DAY_MS = 24 * 60 * 60 * 1000

const subaccountColumns: GridColDef[] = [
  { field: 'nombre', headerName: 'Nombre', flex: 1, minWidth: 150 },
  { field: 'telefono', headerName: 'Número de teléfono móvil', flex: 1.5, minWidth: 200 },
  { field: 'hoy', headerName: 'Hoy', width: 100, align: 'center', headerAlign: 'center' },
  { field: 'ayer', headerName: 'Ayer', width: 100, align: 'center', headerAlign: 'center' },
  { field: 'tiendas', headerName: 'Tiendas afiliadas', flex: 1, minWidth: 150 },
];

const StatCard = ({ title, value, unit, color1, onClick }: any) => (
  <Paper
    elevation={0}
    onClick={onClick}
    sx={{
      cursor: onClick ? 'pointer' : 'default',
      p: { xs: 2.5, sm: 3.5 },
      height: '100%',
      borderRadius: '24px',
      background: 'rgba(28, 17, 32, 0.5)',
      border: '1px solid rgba(255, 255, 255, 0.05)',
      borderTop: `2px solid ${color1}66`,
      backdropFilter: 'blur(24px)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      transition: 'all 0.3s ease',
      position: 'relative',
      overflow: 'hidden',
      '&:hover': {
        transform: 'translateY(-5px)',
        borderColor: `${color1}99`,
        background: 'rgba(35, 21, 38, 0.65)',
        boxShadow: `0 15px 35px -10px ${color1}40`
      }
    }}
  >
    <Box sx={{ position: 'absolute', top: '-10%', right: '-10%', width: '150px', height: '150px', background: `radial-gradient(circle, ${color1}15 0%, transparent 60%)`, borderRadius: '50%', filter: 'blur(20px)', pointerEvents: 'none' }} />
    <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.6)', mb: 1.5, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
      {title}
    </Typography>
    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1, zIndex: 1, position: 'relative' }}>
      <Typography variant="h3" sx={{ color: '#fff', fontWeight: 800, lineHeight: 1 }}>
        {value}
      </Typography>
      <Typography variant="subtitle1" sx={{ color: color1, fontWeight: 600, mb: 0.3 }}>
        {unit}
      </Typography>
    </Box>
  </Paper>
);

export default function HomePage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const limitedAccount = isFarmaciasChavezAccount();
  const isAdmin = isAdminAccount();
  const branding = getCurrentBranding();
  const [cards, setCards] = useState({
    customerProfiles: 0,
    todayMeasurements: 0,
    subaccounts: 0,
    itemCount: 0,
  });

  const [chartData, setChartData] = useState<any[]>([]);
  const [subitems, setSubitems] = useState<any[]>([]);

  const extractMeasurementList = (resp: any): any[] => {
    if (Array.isArray(resp)) return resp
    if (!resp) return []

    const candidates = [
      resp.api_data?.Hyxxks,
      resp.api_data?.Cfyhxxks,
      resp.api_data?.cfyhxxks,
      resp.api_data?.data,
      resp.api_data?.list,
      resp.api_data?.rows,
      resp.api_data?.items,
      resp.api_data,
      resp.data,
      resp.result,
      resp.rows,
      resp.list,
    ]

    for (const candidate of candidates) {
      if (Array.isArray(candidate)) return candidate
    }

    return []
  }

  const parseMeasurementDate = (value: string) => {
    if (!value) return 0
    const normalized = value.includes('T') ? value : value.replace(' ', 'T')
    const withTimezone =
      normalized.includes('Z') || /[+-]\d{2}:\d{2}$/.test(normalized)
        ? normalized
        : `${normalized}+08:00`
    const timestamp = new Date(withTimezone).getTime()
    return Number.isFinite(timestamp) ? timestamp : 0
  }

  const formatChartDay = (date: Date) =>
    `${getDateParts(date).mm}-${getDateParts(date).dd}`

  const getDateParts = (date: Date) => {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: DASHBOARD_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date)

    const byType = Object.fromEntries(parts.map((part) => [part.type, part.value]))
    return {
      yyyy: byType.year || '0000',
      mm: byType.month || '00',
      dd: byType.day || '00',
    }
  }

  const buildLastSevenDays = (countsByDate: Map<string, number>, todayCount: number) => {
    const todayParts = getDateParts(new Date())
    const todayAtNoonUtc = Date.UTC(
      Number(todayParts.yyyy),
      Number(todayParts.mm) - 1,
      Number(todayParts.dd),
      12
    )

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(todayAtNoonUtc - (6 - index) * DAY_MS)
      const dateKey = formatDateKeyFromDate(date)

      return {
        date: formatChartDay(date),
        value: index === 6 ? todayCount : (countsByDate.get(dateKey) || 0),
      }
    })
  }

  const formatMeasurementDateKey = (value: string) => {
    const timestamp = parseMeasurementDate(value)
    if (!timestamp) return 'unknown'
    const { yyyy, mm, dd } = getDateParts(new Date(timestamp))
    return `${yyyy}-${mm}-${dd}`
  }

  const formatDateKeyFromDate = (date: Date) => {
    const { yyyy, mm, dd } = getDateParts(date)
    return `${yyyy}-${mm}-${dd}`
  }

  const buildMeasurementRoomKey = (hyid: string, name: string, date: string) => {
    const normalizedDate = date || 'unknown'
    const normalizedHyid = String(hyid || '').trim()
    const normalizedName = String(name || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ')

    return normalizedHyid
      ? `${normalizedHyid}__${normalizedDate}`
      : `${normalizedName}__${normalizedDate}`
  }

  useEffect(() => {
    async function loadDashboard() {
      try {
        if (!isAdmin) {
          // Lógica para NUBA o CHAVEZ (filtrado)
          const [productsResp, measurementsResp, roomAssignmentsResp] = await Promise.all([
            getFullProductList(),
            getSkinMeasurements({
              currentPage: 1,
              pageSize: 1000,
            }),
            fetch('/api/measurement-rooms').catch(() => null),
          ])

          const roomAssignmentsJson = roomAssignmentsResp && roomAssignmentsResp.ok
            ? await roomAssignmentsResp.json().catch(() => ({}))
            : {}
          const roomAssignments =
            roomAssignmentsJson?.assignments && typeof roomAssignmentsJson.assignments === 'object'
              ? roomAssignmentsJson.assignments
              : {}

          const allowedRooms = limitedAccount ? CHAVEZ_ROOM_OPTIONS : ROOM_OPTIONS

          const measurementList = extractMeasurementList(measurementsResp)
          const filteredMeasurements = measurementList.filter((item: any) => {
            const hyid = item?.hyid || item?.hyxxid || ''
            const name = item?.xm || item?.cfyhxm || item?.yhxm || ''
            const dateKey = formatMeasurementDateKey(item?.lrsj || item?.cfrq || '')
            const roomKey = buildMeasurementRoomKey(hyid, name, dateKey)
            const assignedRoom = String(roomAssignments?.[roomKey]?.sala || '').trim()

            if (!assignedRoom) return true
            return allowedRooms.includes(assignedRoom)
          })

          const sortedMeasurements = filteredMeasurements.sort(
            (a: any, b: any) =>
              parseMeasurementDate(b?.lrsj || b?.cfrq || '') -
              parseMeasurementDate(a?.lrsj || a?.cfrq || '')
          )

          const countsByDate = new Map<string, number>()
          sortedMeasurements.forEach((item: any) => {
            const key = formatMeasurementDateKey(item?.lrsj || item?.cfrq || '')
            if (key === 'unknown') return
            countsByDate.set(key, (countsByDate.get(key) || 0) + 1)
          })

          const rawList = Array.isArray(productsResp?.api_data?.Cpxxks)
            ? productsResp.api_data.Cpxxks
            : []
          
          // Para Chavez: solo SKIN 1004. Para Nuba: ¿todos o solo NUBA? 
          // El usuario pidió "registros de nuba", así que filtramos por lo que cada uno ve.
          const accessibleProducts = limitedAccount 
            ? rawList.filter((item: any) => resolveProductBrand(item) === 'SKIN 1004')
            : rawList;

          const accessibleMeasurements = sortedMeasurements.length
          const todayDateKey = formatDateKeyFromDate(new Date())
          const todayMeasurementsCount = sortedMeasurements.filter((item: any) => {
            const measurementDateKey = formatMeasurementDateKey(item?.lrsj || item?.cfrq || '')
            return measurementDateKey === todayDateKey
          }).length
          const lastSevenDays = buildLastSevenDays(countsByDate, todayMeasurementsCount)

          setCards({
            customerProfiles: accessibleMeasurements,
            todayMeasurements: todayMeasurementsCount,
            subaccounts: 0,
            itemCount: accessibleProducts.length,
          })

          setChartData(lastSevenDays)
          setSubitems([])
          return
        }

        // Lógica para ADMIN (Totales globales)
        const [res, measurementsResp] = await Promise.all([
          getGkmsItems(),
          getSkinMeasurements({
            currentPage: 1,
            pageSize: 1000,
          }),
        ]);

        const d = res?.api_data || res?.api_Data || res?.data;
        if (!d) return;

        const measurementList = extractMeasurementList(measurementsResp)
        const countsByDate = new Map<string, number>()
        measurementList.forEach((item: any) => {
          const key = formatMeasurementDateKey(item?.lrsj || item?.cfrq || '')
          if (key === 'unknown') return
          countsByDate.set(key, (countsByDate.get(key) || 0) + 1)
        })
        const todayMeasurements = countsByDate.get(formatDateKeyFromDate(new Date())) || 0

        setCards({
          customerProfiles: Number(d.kfda ?? 0),
          todayMeasurements,
          subaccounts: Number(d.zzh ?? 0),
          itemCount: Number(d.spsl ?? 0),
        });

        const data = buildLastSevenDays(countsByDate, todayMeasurements)
        setChartData(data);
        setSubitems(Array.isArray(d.subitems) ? d.subitems : []);
      } catch (err) {
        console.error("Dashboard error:", err);
      }
    }
    loadDashboard();
  }, [isAdmin, limitedAccount]);

  console.log("CARDS STATE:", cards);

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, minHeight: '100vh', width: '100%', boxSizing: 'border-box' }}>
      <Box sx={{ width: '100%', maxWidth: 1600, mx: 'auto' }}>

        {/* TOP CARDS */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard
              title="Perfil del cliente"
              value={cards.customerProfiles}
              unit={!isAdmin ? 'Registro' : 'Unidad'}
              color1={!isAdmin ? branding.primary : '#D4548A'}
              color2={!isAdmin ? branding.secondary : '#E88DB5'}
              onClick={() => {
                navigate('/skin-measurement')
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard
              title="Medición de la piel hoy"
              value={cards.todayMeasurements}
              unit={limitedAccount ? 'Veces' : 'Veces'}
              color1="#34d399"
              color2="#6ee7b7"
              onClick={() => {
                navigate('/skin-measurement')
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard
              title={!isAdmin ? (limitedAccount ? 'Cuenta activa' : 'Cuenta NUBA') : 'Subcuentas'}
              value={cards.subaccounts}
              unit={!isAdmin ? 'Perfil' : 'Unidad'}
              color1="#fbbf24"
              color2="#fcd34d"
              onClick={() => navigate('/accounts')}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard
              title={!isAdmin ? (limitedAccount ? 'Productos SKIN 1004' : 'Productos NUBA') : 'El número de elementos'}
              value={cards.itemCount}
              unit="Unidad"
              color1={!isAdmin ? branding.secondary : '#E88DB5'}
              color2={limitedAccount ? '#B9E8FF' : '#F5C0D5'}
              onClick={() => navigate('/products')}
            />
          </Grid>
        </Grid>

        {/* BOTTOM SECTION */}
        <Grid container spacing={4}>
          {/* CHART */}
          <Grid size={{ xs: 12, lg: 6 }}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, md: 4 },
                borderRadius: 6,
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.06)',
                backdropFilter: 'blur(20px)',
                minHeight: { xs: 320, sm: 380, md: 450 },
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
              }}
            >
              <Typography variant="h6" sx={{ color: 'white', mb: 3, fontWeight: 700 }}>
                Número de pruebas cutáneas (Últimos 7 días)
              </Typography>
              <Box
                sx={{
                  width: '100%',
                  minWidth: 0,
                  overflow: 'hidden',
                  height: { xs: 220, sm: 280, md: 320, lg: 340 }
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{
                      top: 10,
                      right: isMobile ? 8 : 16,
                      left: isMobile ? 0 : 4,
                      bottom: isMobile ? 8 : 4
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                    <XAxis
                      dataKey="date"
                      stroke="rgba(255,255,255,0.3)"
                      tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: isMobile ? 10 : 12 }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={isMobile ? 24 : 16}
                      interval="preserveStartEnd"
                      tickMargin={8}
                    />
                    <YAxis
                      stroke="rgba(255,255,255,0.3)"
                      tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: isMobile ? 10 : 12 }}
                      axisLine={false}
                      tickLine={false}
                      width={isMobile ? 28 : 40}
                      tickCount={isMobile ? 4 : 6}
                      domain={[0, (dataMax: number) => Math.max(5, dataMax + 1)]}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'rgba(28, 17, 32, 0.95)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: 8, color: 'white' }}
                      itemStyle={{ color: branding.chartLine, fontWeight: 'bold' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke={branding.chartLine}
                      strokeWidth={isMobile ? 2.5 : 3}
                      dot={{ fill: branding.chartLine, r: isMobile ? 3 : 4, strokeWidth: 2, stroke: '#fff' }}
                      activeDot={{ r: isMobile ? 5 : 6, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Grid>

          {/* TABLE */}
          <Grid size={{ xs: 12, lg: 6 }}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, md: 4 },
                borderRadius: 6,
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.06)',
                backdropFilter: 'blur(20px)',
                height: 450,
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <Typography variant="h6" sx={{ color: 'white', mb: 3, fontWeight: 700 }}>
                {!isAdmin ? 'Resumen de la cuenta' : 'Resumen de la subcuenta'}
              </Typography>
              <Box sx={{ flexGrow: 1, width: '100%', minHeight: 0 }}>
                <DataGrid
                  rows={subitems}
                  columns={subaccountColumns}
                  disableRowSelectionOnClick
                  hideFooter
                  getRowId={(row) => row.nombre || Math.random()}
                  sx={{
                    border: 'none',
                    color: 'white',
                    '& .MuiDataGrid-columnHeaders': {
                      bgcolor: 'rgba(255, 255, 255, 0.03)',
                      color: 'rgba(255, 255, 255, 0.8)',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                      fontWeight: 700,
                      minHeight: '48px !important'
                    },
                    '& .MuiDataGrid-cell': {
                      borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
                    },
                    '& .MuiDataGrid-overlay': {
                      background: 'transparent'
                    },
                    '& .MuiDataGrid-virtualScroller::-webkit-scrollbar': { width: 6, height: 6 },
                    '& .MuiDataGrid-virtualScroller::-webkit-scrollbar-thumb': {
                      bgcolor: 'rgba(255, 255, 255, 0.15)',
                      borderRadius: 3
                    }
                  }}
                  localeText={{
                    noRowsLabel: 'No Data',
                  }}
                />
              </Box>
            </Paper>
          </Grid>

        </Grid>
      </Box>
    </Box>
  )
}
