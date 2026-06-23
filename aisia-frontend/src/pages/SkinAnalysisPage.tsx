import { useState, useEffect, useMemo, useRef, useTransition, useCallback, lazy, Suspense } from 'react'

const SkinTexture3D = lazy(() => import('../components/SkinTexture3D'))
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { API_ENDPOINTS, getPdfUrl } from '../config/api'
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Grid,
  Card,
  CardContent,
  Skeleton,
  Alert,
  Button,
  Divider,
  Chip,
  Stack,
  Tabs,
  Tab,
  ButtonGroup,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Fade,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Checkbox,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Rating,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  ArrowBack as ArrowBackIcon,
  AddCircleOutline as AddCircleOutlineIcon,
  Image as ImageIcon,
  Assessment as AssessmentIcon,
  Face as FaceIcon,
  Description as DescriptionIcon,
  CheckCircle as CheckCircleIcon,
  Phone as PhoneIcon,
  CalendarToday as CalendarIcon,
  Lightbulb as LightbulbIcon,
  PlaylistAdd as RoutineIcon,
  ShoppingCart as ProductsIcon,
  ExpandMore as ExpandMoreIcon,
  Fullscreen as FullscreenIcon,
  FullscreenExit as FullscreenExitIcon,
  RemoveCircleOutline as RemoveCircleOutlineIcon,
} from '@mui/icons-material'
import { getAllSkinAnalysisData } from '../api/skinAnalysis'
import { getAnalysisImage, getFullProductList } from '../api/aisia'
import { getCorrespondingProductsListEx } from '../api/recommendedEfficacy'
import { getStoredJgbm } from '../utils/auth'
import { getRecommendationsByDospType, extractDospTypeFromReport } from '../utils/recommendationSystemDosp'
import { resolveProductBrand, normalizeCanonicalProductName } from '../utils/productBrand'
import { CANONICAL_BRANDS, type CanonicalBrand } from '../utils/canonicalProductBrands'
import { isFarmaciasChavezAccount } from '../utils/access'
import { getCurrentBranding } from '../utils/branding'
import skin1004DermoOverrides from '../data/skin1004DermoOverrides.json'
import routineProductFallbackCsv from '../../../productos_actuales.csv?raw'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import QRCode from 'qrcode'
import type {
  SkinMeasurementData,
  FacePhotosData,
  ClientInfoData,
  SkinReportData,
} from '../types/skinAnalysis'
import ImageZoomModal from '../components/ImageZoomModal'
import SkinAgeCard from '../components/skinAnalysis/SkinAgeCard'
import SkinPrediction from '../components/skinAnalysis/SkinPrediction'



interface LocationState {
  hyid?: string
  name?: string
  cfxh?: string
}

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  )
}

// Roman numerals
const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V']

const ENABLE_APP_DEBUG_LOGS = false
const appLog = (...args: unknown[]) => {
  if (ENABLE_APP_DEBUG_LOGS) {
    console.log(...args)
  }
}

// Metric ID to Overlay Type Mapping (jclx -> overlayType)
const METRIC_ID_TO_OVERLAY: Record<string, { overlayType: string; overlayColor: string; category: string }> = {
  '1000': { overlayType: 'HEATMAP', overlayColor: 'gradient', category: 'profundas' }, // Sebo t
  '1001': { overlayType: 'HEATMAP', overlayColor: 'gradient', category: 'profundas' }, // Sebo u
  '1003': { overlayType: 'LINES', overlayColor: '#FFD700', category: 'superficie' }, // Arrugas
  '1004': { overlayType: 'LINES', overlayColor: '#4169E1', category: 'superficie' }, // Textura
  '1006': { overlayType: 'NONE', overlayColor: 'transparent', category: 'superficie' }, // Mancha de color
  '1007': { overlayType: 'SPOTS', overlayColor: '#9333EA', category: 'superficie' }, // Manchas UV
  '1008': { overlayType: 'SPOTS', overlayColor: '#8B4513', category: 'superficie' }, // Pigmento
  '1010': { overlayType: 'DOTS', overlayColor: '#FF0000', category: 'superficie' }, // Poro
  '1012': { overlayType: 'HEATMAP', overlayColor: 'gradient', category: 'superficie' }, // Acné
  '1014': { overlayType: 'NONE', overlayColor: 'transparent', category: 'superficie' }, // Sensibilidad
  '1015': { overlayType: 'NONE', overlayColor: 'transparent', category: 'superficie' }, // Sensibilidad
}

// Analyzed Photos Descriptions
const ANALYZED_PHOTOS_INFO: Record<string, { label: string; description: string; fullExplanation: string }> = {
  WHITE: {
    label: 'Luz Natural',
    description: 'Muestra color, arrugas y textura natural',
    fullExplanation: 'Representa la visión directa del ojo humano bajo iluminación diurna controlada. Es fundamental para evaluar el tono base, la profundidad de surcos nasogenianos y la textura macroscópica. Sirve como referencia comparativa para todas las demás luces técnicas.',
  },
  HOR_PL: {
    label: 'Polarizada Horizontal',
    description: 'Observa poros, sebo y planitud de la piel',
    fullExplanation: 'Filtra los reflejos especulares de la superficie cutánea para resaltar la topografía de la piel. Permite identificar poros dilatados, micro-relieve irregular y la distribución del brillo sebáceo que a menudo queda oculto por el brillo directo de la luz natural.',
  },
  CROSS_PL: {
    label: 'Polarizada Cruzada',
    description: 'Detecta problemas profundos y acné',
    fullExplanation: 'Al cancelar los reflejos superficiales, esta luz penetra en la dermis papilar. Es la herramienta principal para visualizar la red vascular, inflamación sub-epidérmica, lesiones de acné activas y telangiectasias (arañas vasculares) no visibles en superficie.',
  },
  UV: {
    label: 'Ultravioleta',
    description: 'Revela manchas de pigmento profundas',
    fullExplanation: 'Estimula la fluorescencia de la melanina y las porfirinas. Revela el daño solar acumulado durante años (fotoenvejecimiento) y manchas que aún no han migrado a la superficie, permitiendo un tratamiento preventivo antes de que sean visibles.',
  },
  WOOD: {
    label: 'Luz de Wood',
    description: 'Detecta hongos y pigmentación profunda',
    fullExplanation: 'Utiliza una longitud de onda de 365nm para diagnosticar variaciones en la pigmentación epidérmica vs. dérmica. Es crucial para identificar hiperpigmentaciones específicas, melasma y desórdenes metabólicos que afectan la fluorescencia cutánea.',
  },
  BLUE: {
    label: 'Luz Azul',
    description: 'Resalta bacterias y porfirina',
    fullExplanation: 'Específicamente calibrada para detectar porfirinas producidas por la bacteria Propionibacterium acnes. Permite mapear con precisión las zonas con mayor riesgo de brotes infecciosos y evaluar la efectividad de tratamientos antibacterianos.',
  },
  HEAT: {
    label: 'Termografía',
    description: 'Mapa de temperatura facial',
    fullExplanation: 'Mapea la radiación infrarroja emitida por el rostro. Los gradientes térmicos indican variaciones en la microcirculación sanguínea; las zonas "calientes" (rojas/blancas) sugieren procesos inflamatorios activos o hiperemia vascular.',
  },
  ERYTHROID: {
    label: 'Eritema',
    description: 'Detecta enrojecimiento e inflamación',
    fullExplanation: 'Aísla cromóforos específicos de la hemoglobina para mostrar un mapa puro de la vascularización. Es esencial para el seguimiento de la rosácea, la sensibilidad cutánea crónica y la recuperación post-procedimientos estéticos.',
  },
  BLACK: {
    label: 'Luz Negra',
    description: 'Revela pigmentación oculta',
    fullExplanation: 'Similar a la UV pero optimizada para el contraste de depósitos de melanina densos. Ayuda a diferenciar entre pecas naturales y léntigos solares patológicos, guiando la intensidad de los tratamientos despigmentantes.',
  },
  BROWN: {
    label: 'Pigmento Marrón',
    description: 'Distribución de melanina',
    fullExplanation: 'Procesamiento digital que aísla las tonalidades marrones. Permite visualizar la mancha de melanina sin la interferencia del color rojo de la sangre, facilitando la medición precisa del área y la densidad del pigmento.',
  },
}

// Analyzed Photos Configuration for TAB 2 Grid
const ANALYZED_PHOTOS_CONFIG = [
  {
    id: 'WHITE',
    label: 'Luz Natural',
    gplx: 'WHITE',
    tags: ['Poro', 'Puntos Negros', 'Textura'],
    description: 'Muestra color, arrugas y textura bajo luz natural',
  },
  {
    id: 'HOR_PL',
    label: 'Polarizada Horizontal',
    gplx: 'HOR_PL',
    tags: ['Arrugas', 'Textura', 'Contraste'],
    description: 'Observa poros, sebo y planitud de la piel',
  },
  {
    id: 'CROSS_PL',
    label: 'Polarizada Cruzada',
    gplx: 'CROSS_PL',
    tags: ['Acné', 'Enrojecimiento', 'Vasos'],
    description: 'Detecta problemas profundos bajo la epidermis',
  },
  {
    id: 'UV',
    label: 'Ultravioleta',
    gplx: 'UV',
    tags: ['Manchas', 'Pigmento UV', 'Daño Solar'],
    description: 'Revela manchas de pigmento profundas',
  },
]

// Metric Analysis Configurations with Overlays and Products
interface MetricConfig {
  name: string
  overlayType: 'NONE' | 'LINES' | 'DOTS' | 'HEATMAP' | 'SPOTS'
  overlayColor: string
  overlayDesc: string
  tags: string[]
  products: Array<{
    id: string | number
    name: string
    description: string
    rating: number
    image?: string
  }>
}

const DETAILED_METRIC_INFO: Record<string, string> = {
  'arrugas': 'Las arrugas y líneas de expresión son el resultado de la degradación progresiva de las fibras de colágeno y elastina en la dermis, sumada a la pérdida de ácido hialurónico natural. Este proceso, conocido como cronoenvejecimiento, se ve acelerado por factores externos como la radiación UV y la polución. Las líneas dinámicas (causadas por el movimiento muscular) con el tiempo se convierten en estáticas. Para tratarlas, es fundamental el uso de retinoides que estimulen la síntesis de nuevas fibras y el uso estricto de fotoprotección para evitar la elastosis solar. La hidratación profunda es clave para mejorar la apariencia inmediata del relieve cutáneo.',
  'poro': 'La visibilidad de los poros está directamente relacionada con la producción sebácea y la elasticidad de la pared del folículo pilosebáceo. Cuando el sebo se acumula y se oxida, el poro tiende a dilatarse permanentemente. Con el paso de los años, la pérdida de firmeza hace que los poros pierdan su forma circular y se vuelvan ovalados, lo que se conoce como "poros de envejecimiento". Se recomienda una higiene profunda con ácido salicílico para mantener el interior del poro libre de detritos y el uso de niacinamida para regular la excreción de grasa y mejorar la elasticidad del tejido circundante.',
  'manchas': 'La hiperpigmentación es una respuesta de defensa de los melanocitos ante estímulos inflamatorios o radiación actínica. Las manchas pueden ser superficiales (epidérmicas) o profundas (dérmicas), siendo estas últimas las más resistentes al tratamiento. El uso de inhibidores de la tirosinasa como el ácido kójico, la arbutina o el ácido tranexámico es esencial para regular la producción de melanina. Sin embargo, cualquier tratamiento despigmentante será ineficaz si no se acompaña de una protección solar de amplio espectro, ya que incluso la luz visible puede reactivar la síntesis de pigmento en pieles predispuestas.',
  'acne': 'El acné es una afección multifactorial que involucra la hiperqueratinización folicular, el exceso de sebo y la proliferación de la bacteria C. acnes. Las zonas con mayor intensidad en este análisis indican inflamación activa o presencia de porfirinas bacterianas. Es vital tratar estas zonas con agentes bactericidas y comedolíticos suaves para evitar la progresión a lesiones quísticas que puedan dejar cicatrices atróficas o manchas post-inflamatorias. Se debe evitar la manipulación mecánica de las lesiones y priorizar texturas "oil-free" y no comedogénicas que no obstruyan más el canal folicular.',
  'sensibilidad': 'La sensibilidad cutánea suele manifestarse por una barrera hidrolipídica debilitada que permite la entrada de irritantes y la pérdida de agua transepidérmica. El enrojecimiento detectado sugiere una red vascular reactiva o inflamación neurogénica. El objetivo primordial es el "recubrimiento" de la barrera mediante el uso de ceramidas, escualano y activos calmantes como la centella asiática o el pantenol. Es necesario simplificar la rutina, evitando el uso de ácidos potentes o exfoliantes físicos que puedan exacerbar la reactividad y comprometer aún más la integridad del estrato córneo.',
  'textura': 'La textura de la piel refleja la salud del proceso de renovación celular. Una textura irregular suele indicar una acumulación de células muertas en la superficie (hiperqueratosis) o una deshidratación severa. Para lograr una superficie lisa y luminosa, se recomienda la exfoliación química suave con AHAs (como el ácido láctico o mandélico) que disuelven las uniones entre células muertas sin agredir la piel. Una piel con textura uniforme no solo se ve más saludable, sino que permite una mejor penetración de todos los activos aplicados posteriormente en la rutina diaria.',
  'sebo': 'El sebo es esencial para la lubricación y protección de la piel, pero su exceso genera un ambiente propicio para el brillo indeseado y problemas inflamatorios. La distribución detectada en este mapeo permite identificar las glándulas sebáceas hiperactivas. El control no debe enfocarse en la eliminación total de la grasa, lo cual causaría un efecto rebote, sino en la regulación mediante el uso de zinc, arcillas absorbentes o tónicos equilibrantes. Mantener un nivel óptimo de hidratación es irónicamente la mejor forma de reducir la producción de sebo, ya que la piel deja de sobre-compensar la falta de agua.',
}

const METRIC_CONFIGS: Record<string, MetricConfig> = {
  // Arrugas
  'Arrugas': {
    name: 'Arrugas',
    overlayType: 'LINES',
    overlayColor: '#FFD700',
    overlayDesc: 'El mapeo mediante líneas amarillas resalta la profundidad y longitud de surcos y líneas de expresión detectadas por contraste.',
    tags: ['Envejecimiento', 'Elasticidad', 'Colágeno'],
    products: [
      {
        id: 1,
        name: 'Sérum Retinol Rejuvenecedor',
        description: 'Estimula la renovación celular y la síntesis de colágeno para suavizar la profundidad de las arrugas.',
        rating: 4.8,
      },
      {
        id: 2,
        name: 'Crema Anti-Arrugas Intensiva',
        description: 'Aporta hidratación estructural y péptidos que rellenan las líneas desde el interior.',
        rating: 4.9,
      },
    ],
  },

  // Mancha de color
  'Mancha de color': {
    name: 'Mancha de color',
    overlayType: 'NONE',
    overlayColor: 'transparent',
    overlayDesc: 'Imagen natural sin overlay',
    tags: ['Manchas', 'Pigmento superficial'],
    products: [
      {
        id: 5,
        name: 'Sérum Despigmentante',
        description: 'Reduce manchas superficiales con vitamina C y niacinamida',
        rating: 4.5,
      },
      {
        id: 6,
        name: 'Crema Iluminadora',
        description: 'Unifica el tono de la piel con extractos naturales',
        rating: 4.4,
      },
      {
        id: 7,
        name: 'Tratamiento Aclarante Nocturno',
        description: 'Fórmula intensiva con ácido kójico para manchas',
        rating: 4.6,
      },
      {
        id: 8,
        name: 'Protector Solar Despigmentante SPF 50',
        description: 'Previene nuevas manchas mientras protege',
        rating: 4.8,
      },
    ],
  },

  // Poro
  'Poro': {
    name: 'Poro',
    overlayType: 'DOTS',
    overlayColor: '#FF0000',
    overlayDesc: 'Puntos rojos indican poros dilatados detectados',
    tags: ['Poro', 'Puntos Negros', 'Textura'],
    products: [
      {
        id: 9,
        name: 'Tónico Regulador de Poros',
        description: 'Minimiza poros dilatados con extracto de hamamelis',
        rating: 4.7,
      },
      {
        id: 10,
        name: 'Mascarilla Purificante de Arcilla',
        description: 'Limpia poros profundamente y reduce su apariencia',
        rating: 4.6,
      },
      {
        id: 11,
        name: 'Sérum Matificante',
        description: 'Controla sebo y refina textura con niacinamida',
        rating: 4.8,
      },
      {
        id: 12,
        name: 'Crema Gel Oil-Free',
        description: 'Hidratación ligera que no obstruye poros',
        rating: 4.5,
      },
    ],
  },

  // Acné
  'Acné': {
    name: 'Acné',
    overlayType: 'HEATMAP',
    overlayColor: 'gradient',
    overlayDesc: 'Mapa de calor muestra intensidad de acné (verde bajo, rojo alto)',
    tags: ['Acné', 'Acné UV', 'Diagrama termodinámico'],
    products: [
      {
        id: 13,
        name: 'Limpiador Anti-Acné',
        description: 'Elimina bacterias y exceso de grasa con ácido salicílico',
        rating: 4.6,
      },
      {
        id: 14,
        name: 'Tónico Salicílico 2%',
        description: 'Desobstruye poros y previene brotes',
        rating: 4.7,
      },
      {
        id: 15,
        name: 'Sérum Anti-Acné con Niacinamida',
        description: 'Reduce inflamación y marcas post-acné',
        rating: 4.8,
      },
      {
        id: 16,
        name: 'Crema Reparadora Post-Acné',
        description: 'Acelera cicatrización y previene marcas',
        rating: 4.5,
      },
    ],
  },

  // Manchas UV
  'Manchas': {
    name: 'Manchas UV',
    overlayType: 'SPOTS',
    overlayColor: '#9333EA',
    overlayDesc: 'Manchas moradas indican daño UV profundo',
    tags: ['Manchas', 'Pigmento UV', 'Daño Solar'],
    products: [
      {
        id: 17,
        name: 'Protector Solar SPF 50+ UVA/UVB',
        description: 'Máxima protección contra rayos UV',
        rating: 4.9,
      },
      {
        id: 18,
        name: 'Sérum Despigmentante UV',
        description: 'Reduce manchas profundas con tranexámico',
        rating: 4.7,
      },
      {
        id: 19,
        name: 'Crema Reparadora Nocturna',
        description: 'Repara daño solar con retinol y vitamina C',
        rating: 4.6,
      },
      {
        id: 20,
        name: 'Tratamiento Intensivo Despigmentante',
        description: 'Fórmula profesional para manchas resistentes',
        rating: 4.8,
      },
    ],
  },

  // Pigmento
  'Pigmento': {
    name: 'Pigmento',
    overlayType: 'SPOTS',
    overlayColor: '#8B4513',
    overlayDesc: 'Manchas marrones indican acumulación de melanina',
    tags: ['Pigmento', 'Melanina', 'Hiperpigmentación'],
    products: [
      {
        id: 21,
        name: 'Sérum Despigmentante Avanzado',
        description: 'Reduce pigmentación con ácido kójico y arbutina',
        rating: 4.6,
      },
      {
        id: 22,
        name: 'Crema Reguladora de Melanina',
        description: 'Controla producción excesiva de melanina',
        rating: 4.5,
      },
      {
        id: 23,
        name: 'Exfoliante Químico Suave',
        description: 'Renueva piel y elimina células pigmentadas',
        rating: 4.7,
      },
      {
        id: 24,
        name: 'Protector Solar Anti-Manchas SPF 50',
        description: 'Previene nueva pigmentación',
        rating: 4.8,
      },
    ],
  },

  // Sensibilidad
  'Sensibilidad': {
    name: 'Sensibilidad',
    overlayType: 'NONE',
    overlayColor: 'transparent',
    overlayDesc: 'Imagen natural - sensibilidad no visible con overlay',
    tags: ['Sensibilidad', 'Enrojecimiento', 'Barrera cutánea'],
    products: [
      {
        id: 25,
        name: 'Crema Calmante Intensiva',
        description: 'Alivia rojeces e irritación con centella asiática',
        rating: 4.8,
      },
      {
        id: 26,
        name: 'Sérum Reparador de Barrera',
        description: 'Fortalece barrera cutánea con ceramidas',
        rating: 4.7,
      },
      {
        id: 27,
        name: 'Limpiador Ultra Suave',
        description: 'Sin sulfatos ni fragancias, para piel sensible',
        rating: 4.6,
      },
      {
        id: 28,
        name: 'Agua Termal Calmante',
        description: 'Calma instantáneamente la piel reactiva',
        rating: 4.5,
      },
    ],
  },

  // Sebo (default para otros casos)
  'Sebo t': {
    name: 'Sebo',
    overlayType: 'HEATMAP',
    overlayColor: 'gradient',
    overlayDesc: 'Mapa de calor muestra zonas con mayor producción de sebo',
    tags: ['Sebo', 'Grasa', 'Zona T'],
    products: [
      {
        id: 29,
        name: 'Limpiador Regulador de Sebo',
        description: 'Controla exceso de grasa sin resecar',
        rating: 4.7,
      },
      {
        id: 30,
        name: 'Tónico Matificante',
        description: 'Reduce brillo y regula producción de sebo',
        rating: 4.6,
      },
      {
        id: 31,
        name: 'Sérum Oil-Control',
        description: 'Efecto mate duradero con niacinamida',
        rating: 4.8,
      },
      {
        id: 32,
        name: 'Hidratante Gel Matificante',
        description: 'Hidratación ligera sin grasa',
        rating: 4.7,
      },
    ],
  },
}

// Skin types data - Definiciones completas
const SKIN_TYPES: Record<string, any> = {
  D: {
    code: 'D',
    name: 'Seca',
    fullName: 'Seca (Dry)',
    icon: '🏜️',
    color: '#8B4513',
    description: 'Piel con baja producción de sebo, puede sentirse tirante y áspera.',
    characteristics: [
      'Textura áspera',
      'Sensación de tirantez',
      'Descamación visible',
      'Poca producción de sebo',
      'Propensa a irritación',
    ],
    carePoints: [
      'Hidratación profunda diaria',
      'Evitar limpiadores fuertes',
      'Usar serums hidratantes',
      'Mascarillas humectantes 2x semana',
      'Evitar exfoliación frecuente',
    ],
    morningRoutine: [
      'Limpiador suave sin sulfatos',
      'Agua termal o tónico hidratante',
      'Sérum hialurónico',
      'Crema hidratante enriquecida',
      'Protector solar SPF 30+',
    ],
    nightRoutine: [
      'Limpiador suave',
      'Agua termal',
      'Sérum hidratante',
      'Crema nutritiva',
      'Aceite facial (opcional)',
    ],
  },
  O: {
    code: 'O',
    name: 'Oleosa',
    fullName: 'Oleosa (Oily)',
    icon: '💧',
    color: '#FFD700',
    description: 'Piel con exceso de producción de sebo, tendencia a brillo y poros dilatados.',
    characteristics: [
      'Brillo excesivo',
      'Poros dilatados',
      'Propensa a acné',
      'Textura irregular',
      'Sebo abundante',
    ],
    carePoints: [
      'Limpieza 2x día',
      'Productos oil-free',
      'Exfoliación 2x semana',
      'Máscaras purificantes',
      'Protección solar mattificante',
    ],
    morningRoutine: [
      'Limpiador espumante',
      'Tónico regulador sebo',
      'Sérum matificante',
      'Crema gel oil-free',
      'Protector solar SPF 30+',
    ],
    nightRoutine: [
      'Limpiador purificante',
      'Tónico regulador',
      'Sérum detoxificante',
      'Crema ligera',
      'Mascarilla arcilla (2-3x sem)',
    ],
  },
  S: {
    code: 'S',
    name: 'Sensible',
    fullName: 'Sensible (Sensitive)',
    icon: '⚠️',
    color: '#FF69B4',
    description: 'Piel reactiva, propensa a enrojecimiento e irritación.',
    characteristics: [
      'Enrojecimiento fácil',
      'Reacción a productos',
      'Picazón o ardor',
      'Inflamación',
      'Barrera débil',
    ],
    carePoints: [
      'Evitar irritantes',
      'Productos hipoalergénicos',
      'Cambios graduales',
      'Patch test siempre',
      'Estrés y dieta afectan',
    ],
    morningRoutine: [
      'Limpiador muy suave',
      'Agua tibia (no caliente)',
      'Tónico calmante',
      'Sérum calmante',
      'Crema hidratante',
      'Protector solar mineral',
    ],
    nightRoutine: [
      'Limpiador muy suave',
      'Agua termal calmante',
      'Sérum calmante',
      'Crema reconfortante',
      'Evitar exfoliantes',
    ],
  },
  P: {
    code: 'P',
    name: 'Pigmentada',
    fullName: 'Pigmentada (Pigmented)',
    icon: '🎨',
    color: '#8B4513',
    description: 'Piel con tendencia a hiperpigmentación y manchas oscuras.',
    characteristics: [
      'Manchas oscuras',
      'Hiperpigmentación',
      'Tono desigual',
      'Propensa a manchas',
      'Daño solar visible',
    ],
    carePoints: [
      'Protección solar SPF 50+',
      'Ingredientes despigmentantes',
      'Evitar exposición UV',
      'Tratamientos profesionales',
      'Consistencia en rutina',
    ],
    morningRoutine: [
      'Limpiador suave',
      'Tónico equilibrador',
      'Sérum despigmentante',
      'Crema hidratante',
      'Protector solar SPF 50+',
    ],
    nightRoutine: [
      'Limpiador',
      'Tónico',
      'Sérum vitamina C',
      'Crema reparadora',
      'Tratamiento despigmentante',
    ],
  },
  W: {
    code: 'W',
    name: 'Arrugas',
    fullName: 'Con Arrugas (Wrinkled)',
    icon: '👵',
    color: '#A9A9A9',
    description: 'Piel con signos visibles de envejecimiento y líneas de expresión.',
    characteristics: [
      'Pérdida de elasticidad',
      'Líneas de expresión',
      'Flacidez',
      'Sequedad aumentada',
      'Falta de luminosidad',
    ],
    carePoints: [
      'Retinol o retinoide',
      'Péptidos y colágeno',
      'Hidratación intensiva',
      'Protección solar diaria',
      'Contorno de ojos',
    ],
    morningRoutine: [
      'Limpiador suave',
      'Tónico reafirmante',
      'Sérum antienvejecimiento',
      'Crema con péptidos',
      'Contorno de ojos',
      'Protector solar SPF 30+',
    ],
    nightRoutine: [
      'Limpiador',
      'Tónico',
      'Sérum reafirmante',
      'Crema anti-arrugas',
      'Contorno de ojos',
      'Tratamiento con retinol',
    ],
  },
  N: {
    code: 'N',
    name: 'Normal',
    fullName: 'Normal',
    icon: '✨',
    color: '#90EE90',
    description: 'Piel equilibrada sin problemas significativos.',
    characteristics: [
      'Equilibrio perfecto',
      'Poros normales',
      'Textura uniforme',
      'Sin problemas visibles',
      'Luminosidad natural',
    ],
    carePoints: [
      'Mantener el equilibrio',
      'Rutina simple pero completa',
      'Protección solar diaria',
      'Ajustar según estaciones',
      'Prevención es clave',
    ],
    morningRoutine: [
      'Limpiador suave',
      'Tónico equilibrador',
      'Sérum hidratante',
      'Crema diaria',
      'Protector solar SPF 30+',
    ],
    nightRoutine: [
      'Limpiador',
      'Tónico',
      'Sérum nutritivo',
      'Crema nocturna',
      'Mascarilla 1x semana',
    ],
  },
  R: {
    code: 'R',
    name: 'Resistente',
    fullName: 'Resistente (Resistant)',
    icon: '💪',
    color: '#4169E1',
    description: 'Piel resistente a irritaciones y con barrera saludable.',
    characteristics: [
      'Tolerancia alta',
      'Recuperación rápida',
      'Pocos problemas',
      'Adaptabilidad',
      'Barrera fuerte',
    ],
    carePoints: [
      'Rutina simple pero efectiva',
      'Puede tolerar activos potentes',
      'Protección solar importante',
      'Mantener equilibrio',
      'Prevención de daño',
    ],
    morningRoutine: [
      'Limpiador efectivo',
      'Tónico',
      'Sérum activo',
      'Crema ligera',
      'Protector solar SPF 30+',
    ],
    nightRoutine: [
      'Limpiador',
      'Tónico',
      'Sérum activo',
      'Crema nutritiva',
      'Tratamientos específicos',
    ],
  },
  T: {
    code: 'T',
    name: 'Firme',
    fullName: 'Firme (Tight)',
    icon: '🔒',
    color: '#32CD32',
    description: 'Piel con buena elasticidad y textura uniforme.',
    characteristics: [
      'Elasticidad excelente',
      'Sin arrugas profundas',
      'Tono uniforme',
      'Textura suave',
      'Aspecto juvenil',
    ],
    carePoints: [
      'Prevención es prioridad',
      'Protección solar estricta',
      'Mantener hidratación',
      'Antioxidantes regularmente',
      'Cuidado preventivo',
    ],
    morningRoutine: [
      'Limpiador suave',
      'Tónico',
      'Sérum antioxidante',
      'Crema ligera',
      'Protector solar SPF 50+',
    ],
    nightRoutine: [
      'Limpiador',
      'Tónico',
      'Sérum preventivo',
      'Crema nutritiva',
      'Mascarilla preventiva',
    ],
  },
}

// Logging de diagnostico: se mantiene apagado para rendimiento en WebView.

const normalizeSearchText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const toNumberOrNull = (value: unknown): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = parseFloat(value.replace('%', '').trim())
    if (!isNaN(parsed)) return parsed
  }
  return null
}

const isLikelyUrl = (value: string): boolean => /^https?:\/\//i.test(value.trim())

const collectObjectEntries = (
  source: unknown
): Array<{
  path: string
  value: unknown
}> => {
  if (!source || typeof source !== 'object') return []

  const entries: Array<{ path: string; value: unknown }> = []
  const stack: Array<{ value: unknown; path: string }> = [{ value: source, path: '' }]
  const visited = new Set<object>()

  while (stack.length > 0) {
    const current = stack.pop()
    if (!current || !current.value || typeof current.value !== 'object') continue

    const objectValue = current.value as object
    if (visited.has(objectValue)) continue
    visited.add(objectValue)

    if (Array.isArray(current.value)) {
      current.value.forEach((item, index) => {
        const nextPath = current.path ? `${current.path}.${index}` : `${index}`
        entries.push({ path: nextPath, value: item })
        if (item && typeof item === 'object') {
          stack.push({ value: item, path: nextPath })
        }
      })
      continue
    }

    Object.entries(current.value).forEach(([key, value]) => {
      const nextPath = current.path ? `${current.path}.${key}` : key
      entries.push({ path: nextPath, value })
      if (value && typeof value === 'object') {
        stack.push({ value, path: nextPath })
      }
    })
  }

  return entries
}

interface NormalizedRecommendedProduct {
  id: string
  name: string
  description: string
  usage: string
  rating: number
  score?: number
  image: string
  brand: string
  efficacy: string
  efficacyCodes: string
  indicators: string
  indicatorCodes: string
  level: string
  raw: any
}

interface RecommendationEfficacyRule {
  jcmc: string
  cjcpgx?: string
  zjcpgx?: string
  gjcpgx?: string
  [key: string]: any
}

interface PatientRecommendationContext {
  sensitivity: number | null
  sebum: number | null
  pigment: number | null
  acne: number | null
  topMetricNames: string[]
}

type RoutineViewMode = 'BASICA' | 'RECOMENDADA' | 'PERSONALIZADA'
type RoutineAutoViewMode = Exclude<RoutineViewMode, 'PERSONALIZADA'>
const ROUTINE_EXTRA_GROUP_KEY = 'AGREGADOS'

const isAutoRoutineMode = (mode: RoutineViewMode): mode is RoutineAutoViewMode => mode !== 'PERSONALIZADA'

const createRoutineAutoModeRecord = <T,>(factory: () => T): Record<RoutineAutoViewMode, T> => ({
  BASICA: factory(),
  RECOMENDADA: factory(),
})

const createRoutineViewModeRecord = <T,>(factory: () => T): Record<RoutineViewMode, T> => ({
  BASICA: factory(),
  RECOMENDADA: factory(),
  PERSONALIZADA: factory(),
})

type RoutineDermoOverride = {
  productName?: string
  imageUrl?: string
  indicators?: string[]
  functions?: string[]
  usage?: string
  level?: string
}

type RoutineProductFallback = {
  imageUrl?: string
  usage?: string
}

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

const DISPLAY_ALIASES = new Map<string, string>([
  ['anti envejecimiento', 'Anti edad'],
  ['anti edad', 'Anti edad'],
  ['encogimiento de poros', 'Minimizador de poros'],
  ['control del aceite', 'Control de sebo'],
  ['desintoxicacion linfatica', 'Tonificador'],
  ['disparar acne', 'Disipar el acné'],
  ['prevension', 'Prevención'],
  ['prevensión', 'Prevención'],
  ['subo u', 'Sebo u'],
  ['sebo t', 'Sebo t'],
  ['sebo u', 'Sebo u'],
  ['blanqueamiento', 'Iluminación'],
  ['mancha palida', 'Emparejamiento del tono'],
  ['antiinflamatorio', 'Antinflamatorio'],
  ['anti inflamatorio', 'Antinflamatorio'],
  ['anti edad ', 'Anti edad'],
])

const normalizeDisplayToken = (value: string) =>
  String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const splitDisplayValues = (value: any): string[] =>
  String(value ?? '')
    .split(/\||•|,/)
    .map((item) => item.trim())
    .filter(Boolean)

const normalizeDisplayLabel = (value: string) => {
  const alias = DISPLAY_ALIASES.get(normalizeDisplayToken(value))
  return alias || value.trim()
}

const joinCanonicalDisplayLabels = (values: string[]) =>
  [...new Set(values.map(normalizeDisplayLabel).filter(Boolean))].join(' • ')

const formatLabels = (idsValue: any, labelsValue: any, idMap: Map<string, string>) => {
  const ids = splitDisplayValues(idsValue)
  const fromIds = ids
    .map((id) => idMap.get(id))
    .filter(Boolean) as string[]

  if (fromIds.length > 0) {
    return joinCanonicalDisplayLabels(fromIds)
  }

  return joinCanonicalDisplayLabels(splitDisplayValues(labelsValue))
}

const IMAGE_HOST_HINTS = [
  'cdn.shopify.com/',
  '/cdn/shop/files/',
  'oss-accelerate.aliyuncs.com/',
  'aliyuncs.com/',
  'images.unsplash.com/',
  'scene7.com/',
  'm.media-amazon.com/',
  'beautitu.com/',
  'wp-content/uploads/',
  'finelook.com/cdn/shop/files/',
  'cuddluxe.com/cdn/shop/files/',
]

const BRAND_LOOKUP_TOKENS = ['SKIN 1004', 'SKIN1004', 'MEDICUBE', 'TOCOBO', 'BOJ', 'HATHERINE']

const getImageCandidateScore = (value: any): number => {
  const trimmed = String(value || '').trim()
  if (!trimmed) return -1
  if (trimmed.startsWith('data:image/')) return 100
  if (/^https?:\/\/.+\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/i.test(trimmed)) return 95
  if (/^\/\/.+\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/i.test(trimmed)) return 95
  if (IMAGE_HOST_HINTS.some((hint) => trimmed.includes(hint))) return 85
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('//')) return 10
  return -1
}

const isRenderableImageUrl = (value: any) => getImageCandidateScore(value) >= 40

const pickRenderableImage = (...values: any[]) => {
  let bestValue = ''
  let bestScore = -1

  for (const value of values) {
    const trimmed = String(value || '').trim()
    const candidateScore = getImageCandidateScore(trimmed)
    if (candidateScore > bestScore) {
      bestValue = trimmed
      bestScore = candidateScore
    }
  }

  return bestScore > 0 ? bestValue : ''
}

const buildProductLookupKeys = (values: unknown[], brand?: string): string[] => {
  const normalizedBrand = normalizeCanonicalProductName(brand)
  const tokens = new Set(BRAND_LOOKUP_TOKENS)

  if (normalizedBrand) {
    tokens.add(normalizedBrand)
    if (normalizedBrand.includes(' ')) {
      tokens.add(normalizedBrand.replace(/\s+/g, ''))
    }
  }

  const keys = new Set<string>()

  values.forEach((value) => {
    const normalizedValue = normalizeCanonicalProductName(value)
    if (!normalizedValue) return

    keys.add(normalizedValue)

    let strippedValue = normalizedValue
    tokens.forEach((token) => {
      if (!token) return
      strippedValue = strippedValue.replace(new RegExp(`\\b${token}\\b`, 'g'), ' ').replace(/\s+/g, ' ').trim()
    })

    if (strippedValue) {
      keys.add(strippedValue)
    }
  })

  return Array.from(keys).sort((a, b) => b.length - a.length)
}

const parseDelimitedRow = (line: string): string[] => {
  const cells: string[] = []
  let currentCell = ''
  let inQuotes = false

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]

    if (char === '"') {
      const nextChar = line[index + 1]
      if (inQuotes && nextChar === '"') {
        currentCell += '"'
        index += 1
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === ';' && !inQuotes) {
      cells.push(currentCell.trim())
      currentCell = ''
      continue
    }

    currentCell += char
  }

  cells.push(currentCell.trim())
  return cells.map((cell) => cell.replace(/^\uFEFF/, '').trim())
}

const buildRoutineProductFallbackMap = (csvText: string) => {
  const fallbackMap = new Map<string, RoutineProductFallback>()
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  lines.slice(1).forEach((line) => {
    const columns = parseDelimitedRow(line)
    const productName = columns[1]
    const brand = columns[2]
    const imageUrl = columns[4]
    const usage = columns[8]

    if (!productName) return

    buildProductLookupKeys([productName], brand).forEach((key) => {
      if (!key || fallbackMap.has(key)) return
      fallbackMap.set(key, {
        imageUrl: imageUrl || '',
        usage: usage || '',
      })
    })
  })

  return fallbackMap
}

const SKIN1004_DERMO_OVERRIDE_MAP = new Map<string, RoutineDermoOverride>(
  Object.entries(skin1004DermoOverrides as Record<string, RoutineDermoOverride>).map(([key, value]) => [
    normalizeCanonicalProductName(key),
    value,
  ])
)

const ROUTINE_PRODUCT_FALLBACK_MAP = buildRoutineProductFallbackMap(routineProductFallbackCsv)

const normalizeLookupKey = (value: unknown): string => {
  if (value === null || value === undefined) return ''
  return normalizeSearchText(String(value).trim())
}

const parsePotentialJson = (value: unknown): unknown => {
  if (typeof value !== 'string') return value
  const trimmedValue = value.trim()
  if (!trimmedValue) return value

  const startsAsJson = trimmedValue.startsWith('{') || trimmedValue.startsWith('[')
  const endsAsJson = trimmedValue.endsWith('}') || trimmedValue.endsWith(']')
  if (!startsAsJson || !endsAsJson) return value

  try {
    return JSON.parse(trimmedValue)
  } catch {
    return value
  }
}

const toArrayValue = (value: unknown): unknown[] => {
  const parsed = parsePotentialJson(value)
  if (Array.isArray(parsed)) return parsed
  if (parsed === null || parsed === undefined || parsed === '') return []
  return [parsed]
}

const firstNonEmptyString = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === 'string') {
      const trimmed = value.trim()
      if (trimmed) return trimmed
      continue
    }

    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value)
    }
  }
  return ''
}

const splitPipeValues = (value: unknown): string[] => {
  const text = firstNonEmptyString(value)
  if (!text) return []
  return text
    .split('|')
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
}

const normalizeCodeSet = (values: string[]): Set<string> => {
  const normalized = values.map((value) => normalizeLookupKey(value)).filter((value) => Boolean(value))
  return new Set(normalized)
}

const getMetricSeverityLevel = (metric: any): number => {
  const rawLevel = parseInt(String(metric?.dlcfgjz || ''), 10)
  if (!isNaN(rawLevel)) return Math.max(1, Math.min(5, rawLevel))

  const metricValue = toNumberOrNull(metric?.jcz) || 0
  if (metricValue >= 80) return 5
  if (metricValue >= 60) return 4
  if (metricValue >= 40) return 3
  if (metricValue >= 20) return 2
  return 1
}

const getAverageScoreByKeywords = (allScores: any[], keywords: string[]): number | null => {
  const normalizedKeywords = keywords.map((keyword) => normalizeSearchText(keyword))
  const values = allScores
    .filter((score) => {
      const metricName = normalizeSearchText(score?.jcmc || '')
      return normalizedKeywords.some((keyword) => metricName.includes(keyword))
    })
    .map((score) => toNumberOrNull(score?.jcz))
    .filter((value): value is number => value !== null)

  if (values.length === 0) return null
  return values.reduce((total, value) => total + value, 0) / values.length
}

const buildPatientRecommendationContext = (allScores: any[]): PatientRecommendationContext => {
  const topMetricNames = [...allScores]
    .map((score) => ({
      name: String(score?.jcmc || '').trim(),
      value: toNumberOrNull(score?.jcz) || 0,
    }))
    .filter((score) => score.name.length > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 3)
    .map((score) => score.name)

  return {
    sensitivity: getAverageScoreByKeywords(allScores, ['sensibilidad', 'sensible']),
    sebum: getAverageScoreByKeywords(allScores, ['sebo', 'grasa', 'oil']),
    pigment: getAverageScoreByKeywords(allScores, ['pigment', 'mancha', 'uv']),
    acne: getAverageScoreByKeywords(allScores, ['acne', 'porfirina', 'puntos negros']),
    topMetricNames,
  }
}

const getRoutineMetricPriorityScore = (metric: any): number => {
  const level = getMetricSeverityLevel(metric)
  const value = toNumberOrNull(metric?.jcz) || 0
  return level * 100 + value
}

const extractRecommendationRulesFromResponse = (response: any): RecommendationEfficacyRule[] => {
  if (!response) return []
  const candidates = [
    response.api_data?.Jdycpgxs,
    response.api_data?.jdycpgxs,
    response.api_data?.items,
    response.api_data,
    response.data?.Jdycpgxs,
    response.data,
  ]

  for (const candidate of candidates) {
    if (!Array.isArray(candidate)) continue
    return candidate
      .filter((item) => item && typeof item === 'object')
      .map((item) => ({
        jcmc: firstNonEmptyString(item.jcmc, item.Jcmc, item.mc),
        cjcpgx: firstNonEmptyString(item.cjcpgx, item.Cjcpgx),
        zjcpgx: firstNonEmptyString(item.zjcpgx, item.Zjcpgx),
        gjcpgx: firstNonEmptyString(item.gjcpgx, item.Gjcpgx),
        ...item,
      }))
      .filter((item) => item.jcmc.length > 0)
  }

  return []
}

const findBestRuleForMetric = (
  metricName: string,
  recommendationRules: RecommendationEfficacyRule[]
): RecommendationEfficacyRule | null => {
  const normalizedMetricName = normalizeSearchText(metricName)
  if (!normalizedMetricName) return null

  let bestRule: RecommendationEfficacyRule | null = null
  let bestScore = -1

  recommendationRules.forEach((rule) => {
    const normalizedRuleMetric = normalizeSearchText(rule.jcmc || '')
    if (!normalizedRuleMetric) return

    let score = 0
    if (normalizedRuleMetric === normalizedMetricName) score += 100
    if (normalizedRuleMetric.includes(normalizedMetricName) || normalizedMetricName.includes(normalizedRuleMetric)) score += 30

    if (score > bestScore) {
      bestRule = rule
      bestScore = score
    }
  })

  return bestScore > 0 ? bestRule : null
}

const getRuleCodesForSeverity = (
  rule: RecommendationEfficacyRule | null,
  severityLevel: number
): {
  targetCodes: Set<string>
  secondaryCodes: Set<string>
} => {
  if (!rule) {
    return { targetCodes: new Set<string>(), secondaryCodes: new Set<string>() }
  }

  const primaryCodes = splitPipeValues(rule.cjcpgx)
  const middleCodes = splitPipeValues(rule.zjcpgx)
  const advancedCodes = splitPipeValues(rule.gjcpgx)

  let targetCodes: string[] = []
  let secondaryCodes: string[] = []

  if (severityLevel <= 2) {
    targetCodes = primaryCodes
    secondaryCodes = [...middleCodes]
  } else if (severityLevel === 3) {
    targetCodes = middleCodes.length > 0 ? middleCodes : primaryCodes
    secondaryCodes = [...primaryCodes, ...advancedCodes]
  } else {
    targetCodes = advancedCodes.length > 0 ? advancedCodes : middleCodes
    secondaryCodes = [...middleCodes, ...primaryCodes]
  }

  return {
    targetCodes: normalizeCodeSet(targetCodes),
    secondaryCodes: normalizeCodeSet(secondaryCodes),
  }
}

const normalizeProductRecord = (value: unknown, index: number): NormalizedRecommendedProduct | null => {
  const parsedValue = parsePotentialJson(value)

  if (parsedValue === null || parsedValue === undefined || parsedValue === '') return null

  if (typeof parsedValue === 'string' || typeof parsedValue === 'number') {
    const id = String(parsedValue).trim()
    if (!id) return null
    return {
      id,
      name: '',
      description: '',
      usage: '',
      rating: 4.5,
      image: '',
      brand: '',
      efficacy: '',
      efficacyCodes: '',
      indicators: '',
      indicatorCodes: '',
      level: '',
      raw: parsedValue,
    }
  }

  if (typeof parsedValue !== 'object') return null

  const product = parsedValue as Record<string, any>
  const id =
    firstNonEmptyString(
      product.id,
      product.cpxh,
      product.cpxxkxh,
      product.productId,
      product.ProductId,
      product.cpId,
      product.cpid,
      product.xh,
      product.bh
    ) || String(index + 1)

  return {
    id,
    name: firstNonEmptyString(product.name, product.cpmc, product.ProductName, product.productName, product.title, product.mc),
    description: firstNonEmptyString(product.description, product.cpgx, product.cpms, product.syff, product.summary),
    usage: firstNonEmptyString(product.usage, product.syff, product.Syff),
    rating: toNumberOrNull(product.rating) || 4.5,
    image: firstNonEmptyString(
      product.image,
      product.ProductImageSlt,
      product.ProductImage,
      product.productImage,
      product.cptp,
      product.img,
      product.pic,
      product.cover
    ),
    brand: resolveProductBrand(product),
    efficacy: firstNonEmptyString(
      product.efficacy,
      product.gxlxMc,
      product.GxlxMc,
      product.cjcpgxMc,
      product.zjcpgxMc,
      product.gjcpgxMc
    ),
    efficacyCodes: firstNonEmptyString(product.gxlx, product.Gxlx, product.cjcpgx, product.zjcpgx, product.gjcpgx),
    indicators: firstNonEmptyString(
      product.indicator,
      product.gszbMc,
      product.GszbMc
    ),
    indicatorCodes: firstNonEmptyString(product.gszb, product.Gszb),
    level: firstNonEmptyString(product.level, product.cpjbMc, product.cpjb),
    raw: product,
  }
}

const mergeProductInfo = (
  preferred: NormalizedRecommendedProduct,
  fallback: NormalizedRecommendedProduct | null
): NormalizedRecommendedProduct => {
  if (!fallback) return preferred
  return {
    ...fallback,
    ...preferred,
    id: preferred.id || fallback.id,
    name: preferred.name || fallback.name,
    description: preferred.description || fallback.description,
    usage: preferred.usage || fallback.usage,
    rating: preferred.rating || fallback.rating || 4.5,
    image: preferred.image || fallback.image,
    efficacy: preferred.efficacy || fallback.efficacy,
    efficacyCodes: preferred.efficacyCodes || fallback.efficacyCodes,
    indicators: preferred.indicators || fallback.indicators,
    indicatorCodes: preferred.indicatorCodes || fallback.indicatorCodes,
    level: preferred.level || fallback.level,
    raw: {
      ...(fallback.raw || {}),
      ...(preferred.raw || {}),
    },
  }
}

const dedupeProducts = (products: NormalizedRecommendedProduct[]): NormalizedRecommendedProduct[] => {
  const productMap = new Map<string, NormalizedRecommendedProduct>()

  products.forEach((product) => {
    const idKey = normalizeLookupKey(product.id)
    const nameKey = normalizeLookupKey(product.name)
    const key = idKey || nameKey
    if (!key || productMap.has(key)) return
    productMap.set(key, product)
  })

  return Array.from(productMap.values())
}

const getRoutineProductOverride = (
  product: Record<string, any> | null | undefined,
  normalizedName?: string,
  normalizedBrand?: string
): RoutineDermoOverride | null => {
  if (!product) return null

  const brand = normalizedBrand || resolveProductBrand(product)
  if (brand !== 'SKIN 1004') return null

  const productName =
    normalizedName ||
    firstNonEmptyString(product.name, product.cpmc, product.ProductName, product.productName, product.title)

  if (!productName) return null

  const lookupKeys = buildProductLookupKeys(
    [
      productName,
      product?.raw?.name,
      product?.raw?.cpmc,
      product?.raw?.ProductName,
      product?.raw?.productName,
      product?.raw?.title,
    ],
    brand
  )

  for (const key of lookupKeys) {
    const override = SKIN1004_DERMO_OVERRIDE_MAP.get(key)
    if (override) return override
  }

  return null
}

const getRoutineProductFallback = (
  product: Record<string, any> | null | undefined,
  normalizedName?: string,
  normalizedBrand?: string
): RoutineProductFallback | null => {
  if (!product && !normalizedName) return null

  const brand =
    normalizedBrand ||
    resolveProductBrand(product || null) ||
    firstNonEmptyString(product?.brand, product?.bz, product?.Bz, product?.raw?.brand, product?.raw?.bz, product?.raw?.Bz)

  const lookupKeys = buildProductLookupKeys(
    [
      normalizedName,
      product?.name,
      product?.cpmc,
      product?.ProductName,
      product?.productName,
      product?.title,
      product?.raw?.name,
      product?.raw?.cpmc,
      product?.raw?.ProductName,
      product?.raw?.productName,
      product?.raw?.title,
    ],
    brand
  )

  for (const key of lookupKeys) {
    const fallback = ROUTINE_PRODUCT_FALLBACK_MAP.get(key)
    if (fallback) return fallback
  }

  return null
}

const extractProductListFromResponse = (response: any): any[] => {
  if (Array.isArray(response)) {
    appLog('[API] extractProductListFromResponse: Response is already an array, count:', response.length);
    return response;
  }
  if (!response) return [];

  const candidates = [
    response.api_data?.Cpxxks,
    response.api_data?.cpxxks,
    response.api_data?.items,
    response.api_data?.list,
    response.api_data?.rows,
    response.api_data?.data, // Added extra candidate
    response.api_data,
    response.data?.items, // Added extra candidate
    response.data?.rows,  // Added extra candidate
    response.data,
    response.result,
    response.rows,
    response.list,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      appLog('[API] extractProductListFromResponse: Found array in candidate, count:', candidate.length);
      return candidate;
    }
  }

  // If api_data is an object but none of its fields are arrays, maybe its fields contain the products?
  const objectCandidate =
    response.api_data && typeof response.api_data === 'object'
      ? response.api_data
      : typeof response === 'object'
        ? response
        : null;

  if (!objectCandidate) return [];

  for (const key of Object.keys(objectCandidate)) {
    if (Array.isArray(objectCandidate[key])) {
      appLog(`[API] extractProductListFromResponse: Found array in key "${key}", count:`, objectCandidate[key].length);
      return objectCandidate[key];
    }
  }

  console.warn('[API] extractProductListFromResponse: No array found in response', response);
  return [];
};

// ═══════════════════════════════════════════════════════════════════════════
// NUEVA FUNCIÓN: Buscar productos por INDICADOR (gszb)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Busca productos cuyo campo "indicador" (gszb) contenga la métrica especificada
 * Esta es la función CLAVE que asegura que cada métrica muestre productos DIFERENTES
 *
 * @param catalog - Catálogo normalizado de productos
 * @param metricName - Nombre de la métrica (ej: "Arrugas", "Acné")
 * @param threshold - Umbral de similitud (0-1), default 0.5
 * @returns Array de productos que coinciden con la métrica
 */
const findProductsByIndicator = (
  catalog: NormalizedRecommendedProduct[],
  metricName: string,
  threshold: number = 0.5
): NormalizedRecommendedProduct[] => {
  const normalizedMetricName = normalizeSearchText(metricName)

  appLog('FILTER', '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  appLog('FILTER', `Buscando productos para métrica: "${metricName}"`)
  appLog('FILTER', `Normalizado: "${normalizedMetricName}"`)
  appLog('FILTER', `Total productos en catálogo: ${catalog.length}`)

  const matched: Array<{ product: NormalizedRecommendedProduct; similarity: number }> = []

  catalog.forEach((product, index) => {
    // Textos donde buscar el indicador
    const indicatorText = normalizeSearchText(product.indicators) // gszbMc
    const indicatorCodes = normalizeSearchText(product.indicatorCodes) // gszb
    const productName = normalizeSearchText(product.name)
    const efficacyText = normalizeSearchText(product.efficacy)

    // Verificar coincidencias
    let similarity = 0
    const matchReasons: string[] = []

    // Match EXACTO en indicador (texto): +1.0
    if (indicatorText === normalizedMetricName) {
      similarity += 1.0
      matchReasons.push('indicador exacto')
    }
    // Match PARCIAL en indicador (texto): +0.8
    else if (indicatorText.includes(normalizedMetricName)) {
      similarity += 0.8
      matchReasons.push('indicador contiene métrica')
    }
    // Match en la métrica dentro del indicador: +0.7
    else if (normalizedMetricName && indicatorText.includes(normalizedMetricName.split(' ')[0])) {
      similarity += 0.7
      matchReasons.push('indicador contiene palabra clave')
    }

    // Match en códigos de indicador (gszb): +0.6
    if (indicatorCodes.includes(normalizedMetricName)) {
      similarity += 0.6
      matchReasons.push('código indicador coincide')
    }

    // Match en nombre del producto: +0.5
    if (productName.includes(normalizedMetricName)) {
      similarity += 0.5
      matchReasons.push('nombre contiene métrica')
    }

    // Match en eficacia: +0.3
    if (efficacyText.includes(normalizedMetricName)) {
      similarity += 0.3
      matchReasons.push('eficacia relacionada')
    }

    // Si supera el threshold, incluir
    if (similarity >= threshold) {
      matched.push({ product, similarity })

      appLog('FILTER', `  ✓ [${index}] "${product.name}"`)
      appLog('FILTER', `     Indicador: "${product.indicators}"`)
      appLog('FILTER', `     Similitud: ${similarity.toFixed(2)} - ${matchReasons.join(', ')}`)
    }
  })

  // Ordenar por similitud (mayor primero)
  matched.sort((a, b) => b.similarity - a.similarity)

  appLog('FILTER', `✅ Encontrados ${matched.length} productos relevantes`)
  appLog('FILTER', '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

  return matched.map((m) => m.product)
}

const getMetricRecommendationHints = (metricName: string) => {
  const normalizedMetric = normalizeSearchText(metricName)

  // Indicador hints: nombre + variaciones
  const indicatorHints: string[] = [metricName]
  const efficacyHints: string[] = []

  // ────────────────────────────────────────────────────────────────────────
  // ARRUGAS
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('arruga')) {
    indicatorHints.push('arrugas', 'textura', 'envejecimiento')
    efficacyHints.push(
      'resistencia a las arrugas',
      'anti envejecimiento',
      'anti - envejecimiento',
      'rejuvenecimiento',
      'rejuvenecimiento de la piel',
      'antiedad',
      'anti edad',
      'bioretinol',
      'retinol',
      'peptidos',
      'colageno',
      'firmeza',
      'lifting',
      'tensor',
      'reafirmante'
    )
  }

  // ────────────────────────────────────────────────────────────────────────
  // TEXTURA
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('textura')) {
    indicatorHints.push('textura', 'humedad', 'arrugas')
    efficacyHints.push(
      'rehidratacion',
      'rehidratación',
      'hidratacion',
      'hidratación',
      'reparacion',
      'reparación',
      'suavizante',
      'acido hialuronico',
      'ácido hialurónico',
      'hialuronico',
      'hialurónico',
      'humectante',
      'nutritiva'
    )
  }

  // ────────────────────────────────────────────────────────────────────────
  // SENSIBILIDAD
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('sensibil')) {
    indicatorHints.push('sensibilidad', 'rojez', 'irritacion')
    efficacyHints.push(
      'calmante',
      'reparacion',
      'reparación',
      'anti irritacion',
      'anti - irritación',
      'barrera cutanea',
      'barrera cutánea',
      'centella',
      'ceramidas',
      'niacinamida',
      'aloe',
      'avena',
      'proteccion',
      'protección',
      'suave'
    )
  }

  // ────────────────────────────────────────────────────────────────────────
  // MANCHAS / PIGMENTACIÓN
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('pigment') || normalizedMetric.includes('mancha')) {
    indicatorHints.push('manchas', 'pigmentacion', 'pigmentación', 'color de la piel')
    efficacyHints.push(
      'blanqueamiento',
      'realzar el color de la piel',
      'protector solar',
      'despigmentante',
      'anti manchas',
      'anti - manchas',
      'vitamina c',
      'vitamina C',
      'acido kojico',
      'ácido kójico',
      'niacinamida',
      'arbutina',
      'luminosidad',
      'iluminador',
      'uniformidad',
      'spf',
      'proteccion uv',
      'protección UV'
    )
  }

  // ────────────────────────────────────────────────────────────────────────
  // ACNÉ
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('acne') || normalizedMetric.includes('acné')) {
    indicatorHints.push('acne', 'acné', 'sebo', 'poros', 'granos')
    efficacyHints.push(
      'disipar el acne',
      'disipar el acné',
      'control del aceite',
      'limpieza',
      'acido salicilico',
      'ácido salicílico',
      'salicilico',
      'salicílico',
      'anti acne',
      'anti - acné',
      'purificante',
      'astringente',
      'seboregulador',
      'encogimiento de poros',
      'antibacteriano',
      'niacinamida',
      'tea tree',
      'arbol de te',
      'árbol de té'
    )
  }

  // ────────────────────────────────────────────────────────────────────────
  // POROS / PUNTOS NEGROS
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('poro') || normalizedMetric.includes('puntos negros')) {
    indicatorHints.push('poros', 'textura', 'sebo', 'acne')
    efficacyHints.push(
      'encogimiento de poros',
      'limpieza',
      'control del aceite',
      'refinador',
      'astringente',
      'purificante',
      'exfoliante',
      'limpiador profundo',
      'minimizador de poros',
      'matificante',
      'acido salicilico',
      'ácido salicílico',
      'niacinamida'
    )
  }

  // ────────────────────────────────────────────────────────────────────────
  // SEBO / GRASA
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('sebo') || normalizedMetric.includes('grasa')) {
    indicatorHints.push('sebo', 'grasa', 'aceite', 'poros')
    efficacyHints.push(
      'control del aceite',
      'equilibrio agua - aceite',
      'equilibrio agua aceite',
      'limpieza',
      'matificante',
      'seboregulador',
      'purificante',
      'astringente',
      'control de brillo',
      'anti grasa',
      'encogimiento de poros',
      'niacinamida',
      'acido salicilico',
      'ácido salicílico'
    )
  }

  // ────────────────────────────────────────────────────────────────────────
  // PORFIRINA (Acné bacteriano)
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('porfirina')) {
    indicatorHints.push('porfirina', 'acne', 'acné', 'bacteria')
    efficacyHints.push(
      'limpieza',
      'disipar el acne',
      'disipar el acné',
      'control del aceite',
      'antibacteriano',
      'purificante',
      'acido salicilico',
      'ácido salicílico',
      'tea tree',
      'anti bacterias'
    )
  }

  // ────────────────────────────────────────────────────────────────────────
  // HUMEDAD
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('humedad') || normalizedMetric.includes('hidratacion')) {
    indicatorHints.push('humedad', 'hidratacion', 'hidratación', 'textura')
    efficacyHints.push(
      'rehidratacion',
      'rehidratación',
      'hidratacion',
      'hidratación',
      'bloqueo de agua',
      'reparacion',
      'reparación',
      'acido hialuronico',
      'ácido hialurónico',
      'hialuronico',
      'hialurónico',
      'humectante',
      'nutritiva',
      'algas marinas',
      'ceramidas',
      'glicerina'
    )
  }

  appLog('HINTS', `Métrica: "${metricName}"`)
  appLog('HINTS', `  Indicador hints (${indicatorHints.length}):`, indicatorHints)
  appLog('HINTS', `  Eficacia hints (${efficacyHints.length}):`, efficacyHints.slice(0, 10), '...')

  return { indicatorHints, efficacyHints }
}

const scoreProductForMetric = (
  product: NormalizedRecommendedProduct,
  metric: any,
  indicatorHints: string[],
  efficacyHints: string[],
  referencedIdKeys: Set<string>,
  referencedNameKeys: Set<string>,
  targetEfficacyCodes: Set<string>,
  secondaryEfficacyCodes: Set<string>,
  patientContext: PatientRecommendationContext
): number => {
  let score = 0
  const reasons: string[] = []

  const metricNameKey = normalizeSearchText(metric?.jcmc || '')
  const productIdKey = normalizeLookupKey(product.id)
  const productNameKey = normalizeLookupKey(product.name)
  const metricCode = normalizeLookupKey(metric?.jclx)

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR REFERENCIA EN RecommandProjects (API)
  // ────────────────────────────────────────────────────────────────────────
  if (referencedIdKeys.has(productIdKey)) {
    score += 80 // INCREMENTADO de 40 a 80
    reasons.push('+80 referenciado por ID')
  }
  if (referencedNameKeys.has(productNameKey)) {
    score += 50 // INCREMENTADO de 20 a 50
    reasons.push('+50 referenciado por nombre')
  }

  // ────────────────────────────────────────────────────────────────────────
  // TEXTOS BUSCABLES
  // ────────────────────────────────────────────────────────────────────────
  const searchableIndicatorText = normalizeSearchText(
    `${product.indicators} ${product.indicatorCodes} ${product.name}`
  )
  const searchableEfficacyText = normalizeSearchText(
    `${product.efficacy} ${product.efficacyCodes} ${product.description} ${product.name}`
  )
  const productEfficacyCodes = normalizeCodeSet(splitPipeValues(product.efficacyCodes))
  const productIndicatorCodes = normalizeCodeSet(splitPipeValues(product.indicatorCodes))

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR CÓDIGOS DE EFICACIA (de recommendationRules)
  // ────────────────────────────────────────────────────────────────────────
  const hasTargetEfficacy = Array.from(productEfficacyCodes).some((code) =>
    targetEfficacyCodes.has(code)
  )
  const hasSecondaryEfficacy = Array.from(productEfficacyCodes).some((code) =>
    secondaryEfficacyCodes.has(code)
  )

  if (hasTargetEfficacy) {
    score += 60 // INCREMENTADO de 45 a 60
    reasons.push('+60 eficacia objetivo')
  }
  if (hasSecondaryEfficacy) {
    score += 30 // INCREMENTADO de 20 a 30
    reasons.push('+30 eficacia secundaria')
  }

  // ────────────────────────────────────────────────────────────────────────
  // ⭐ PUNTOS POR INDICADOR (GSZB) - CRÍTICO ⭐
  // ────────────────────────────────────────────────────────────────────────
  if (metricCode && productIndicatorCodes.has(metricCode)) {
    score += 150 // ⬆️ MASIVO INCREMENTO de 28 a 150
    reasons.push('+150 código indicador EXACTO')
  }

  // Match EXACTO en nombre de indicador
  const normalizedProductIndicator = normalizeSearchText(product.indicators)
  if (normalizedProductIndicator === metricNameKey) {
    score += 120 // ⬆️ NUEVO: Match exacto en nombre
    reasons.push('+120 indicador EXACTO')
  }

  // Match PARCIAL en indicador (contiene)
  if (metricNameKey && normalizedProductIndicator.includes(metricNameKey)) {
    score += 80 // ⬆️ NUEVO: Match parcial
    reasons.push('+80 indicador CONTIENE métrica')
  }

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR HINTS DE INDICADOR
  // ────────────────────────────────────────────────────────────────────────
  indicatorHints.forEach((hint) => {
    const hintKey = normalizeSearchText(hint)
    if (!hintKey) return
    if (searchableIndicatorText.includes(hintKey)) {
      score += 25 // INCREMENTADO de 12 a 25
      reasons.push(`+25 hint indicador: "${hint}"`)
    }
  })

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR HINTS DE EFICACIA
  // ────────────────────────────────────────────────────────────────────────
  efficacyHints.forEach((hint) => {
    const hintKey = normalizeSearchText(hint)
    if (!hintKey) return
    if (searchableEfficacyText.includes(hintKey)) {
      score += 15 // INCREMENTADO de 8 a 15
      reasons.push(`+15 hint eficacia: "${hint}"`)
    }
  })

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR NOMBRE DE PRODUCTO
  // ────────────────────────────────────────────────────────────────────────
  if (metricNameKey && normalizeSearchText(product.name).includes(metricNameKey)) {
    score += 20 // INCREMENTADO de 10 a 20
    reasons.push('+20 nombre contiene métrica')
  }

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS BÁSICOS (imagen, nombre)
  // ────────────────────────────────────────────────────────────────────────
  if (product.image) {
    score += 5 // INCREMENTADO de 2 a 5
    reasons.push('+5 tiene imagen')
  }
  if (product.name) {
    score += 5 // INCREMENTADO de 2 a 5
    reasons.push('+5 tiene nombre')
  }

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR NIVEL vs SEVERIDAD
  // ────────────────────────────────────────────────────────────────────────
  const metricValue = toNumberOrNull(metric?.jcz) || 0
  const levelText = normalizeSearchText(product.level)

  if (metricValue >= 75 && (levelText.includes('avanz') || levelText === '3')) {
    score += 10 // INCREMENTADO de 4 a 10
    reasons.push('+10 nivel avanzado para severidad alta')
  }
  if (metricValue >= 45 && metricValue < 75 && (levelText.includes('inter') || levelText === '2')) {
    score += 8 // INCREMENTADO de 3 a 8
    reasons.push('+8 nivel intermedio para severidad media')
  }
  if (metricValue < 45 && (levelText.includes('prim') || levelText === '1')) {
    score += 6 // INCREMENTADO de 2 a 6
    reasons.push('+6 nivel primario para severidad baja')
  }

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR CONTEXTO DEL PACIENTE
  // ────────────────────────────────────────────────────────────────────────
  const sensitiveSkin = patientContext.sensitivity !== null && patientContext.sensitivity >= 55
  const oilySkin = patientContext.sebum !== null && patientContext.sebum >= 55
  const drySkin = patientContext.sebum !== null && patientContext.sebum <= 35
  const highPigment = patientContext.pigment !== null && patientContext.pigment >= 55
  const highAcne = patientContext.acne !== null && patientContext.acne >= 55

  if (sensitiveSkin) {
    if (/(calmante|reparacion|hidratacion|barrera)/.test(searchableEfficacyText)) {
      score += 12
      reasons.push('+12 apto para piel sensible')
    }
    if (/(retinol|acido|aha|bha|lha|exfol)/.test(searchableEfficacyText)) {
      score -= 20 // INCREMENTADO penalización de -10 a -20
      reasons.push('-20 NO apto para piel sensible')
    }
  }

  if (oilySkin && /(control del aceite|limpieza|encogimiento de poros|equilibrio agua - aceite)/.test(searchableEfficacyText)) {
    score += 12
    reasons.push('+12 apto para piel grasa')
  }
  if (oilySkin && /(bloqueo de agua|aceite facial|muy nutritiva)/.test(searchableEfficacyText)) {
    score -= 8
    reasons.push('-8 NO apto para piel grasa')
  }

  if (drySkin && /(rehidratacion|hidratacion|bloqueo de agua|reparacion)/.test(searchableEfficacyText)) {
    score += 12
    reasons.push('+12 apto para piel seca')
  }
  if (drySkin && /(control del aceite|matificante|encogimiento de poros)/.test(searchableEfficacyText)) {
    score -= 8
    reasons.push('-8 NO apto para piel seca')
  }

  if (highPigment && /(blanqueamiento|realzar el color de la piel|protector solar)/.test(searchableEfficacyText)) {
    score += 12
    reasons.push('+12 apto para pigmentación alta')
  }

  if (highAcne && /(disipar el acne|control del aceite|limpieza)/.test(searchableEfficacyText)) {
    score += 12
    reasons.push('+12 apto para acné alto')
  }

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR OTRAS MÉTRICAS CRÍTICAS DEL PACIENTE
  // ────────────────────────────────────────────────────────────────────────
  patientContext.topMetricNames.forEach((metricName) => {
    const metricHint = normalizeSearchText(metricName)
    if (metricHint && searchableIndicatorText.includes(metricHint)) {
      score += 8
      reasons.push(`+8 relevante para "${metricName}"`)
    }
  })

  // ────────────────────────────────────────────────────────────────────────
  // DEBUG LOG
  // ────────────────────────────────────────────────────────────────────────
  if (score > 0) {
    appLog('SCORE', `"${product.name}" → ${score} puntos`)
    appLog('SCORE', `  Indicador: "${product.indicators}"`)
    appLog('SCORE', `  Razones: ${reasons.join(', ')}`)
  }

  return score
}

const selectRecommendedProductsForMetric = (
  metric: any,
  productCatalog: any[],
  recommendationRules: RecommendationEfficacyRule[],
  allScores: any[],
  _fallbackProducts: MetricConfig['products']
): MetricConfig['products'] => {
  const metricName = metric?.jcmc || 'Desconocido'
  const metricValue = metric?.jcz || 0
  const metricSeverity = metric?.dlcfgjz || 1

  appLog('MAIN', '════════════════════════════════════════════════════════')
  appLog('MAIN', `🎯 INICIANDO RECOMENDACIÓN`)
  appLog('MAIN', `   Métrica: "${metricName}"`)
  appLog('MAIN', `   Valor: ${metricValue}`)
  appLog('MAIN', `   Severidad: ${metricSeverity}/5`)
  appLog('MAIN', `   Catálogo: ${productCatalog.length} productos`)
  appLog('MAIN', '════════════════════════════════════════════════════════')

  // ────────────────────────────────────────────────────────────────────────
  // PASO 1: Normalizar catálogo
  // ────────────────────────────────────────────────────────────────────────
  const normalizedCatalog = productCatalog
    .map((item, index) => normalizeProductRecord(item, index))
    .filter((product): product is NormalizedRecommendedProduct => product !== null)

  appLog('MAIN', `📦 Catálogo normalizado: ${normalizedCatalog.length} productos`)

  const catalogById = new Map<string, NormalizedRecommendedProduct>()
  const catalogByName = new Map<string, NormalizedRecommendedProduct>()

  normalizedCatalog.forEach((product) => {
    const idKey = normalizeLookupKey(product.id)
    const nameKey = normalizeLookupKey(product.name)
    if (idKey && !catalogById.has(idKey)) catalogById.set(idKey, product)
    if (nameKey && !catalogByName.has(nameKey)) catalogByName.set(nameKey, product)
  })

  // ────────────────────────────────────────────────────────────────────────
  // PASO 2: Extraer productos referenciados por la API (RecommandProjects)
  // ────────────────────────────────────────────────────────────────────────
  const rawReferences = [
    ...toArrayValue(metric?.RecommandProjects),
    ...toArrayValue(metric?.ProductAll),
    ...toArrayValue(metric?.ProductOne),
    ...toArrayValue(metric?.ProductTwo),
    ...toArrayValue(metric?.ProductThree),
  ]

  const referencedProducts = dedupeProducts(
    rawReferences
      .map((item, index) => {
        const normalized = normalizeProductRecord(item, index)
        if (!normalized) return null

        const fromCatalogById = catalogById.get(normalizeLookupKey(normalized.id)) || null
        const fromCatalogByName = catalogByName.get(normalizeLookupKey(normalized.name)) || null
        return mergeProductInfo(normalized, fromCatalogById || fromCatalogByName)
      })
      .filter((product): product is NormalizedRecommendedProduct => product !== null)
  )

  appLog('MAIN', `📌 Productos API (RecommandProjects): ${referencedProducts.length}`)
  if (referencedProducts.length > 0) {
    referencedProducts.forEach((p, i) => {
      appLog('MAIN', `   ${i + 1}. "${p.name}"`)
    })
  }

  const referencedIdKeys = new Set(
    referencedProducts.map((product) => normalizeLookupKey(product.id)).filter((key) => Boolean(key))
  )
  const referencedNameKeys = new Set(
    referencedProducts.map((product) => normalizeLookupKey(product.name)).filter((key) => Boolean(key))
  )

  // ────────────────────────────────────────────────────────────────────────
  // PASO 3: Obtener reglas y códigos de eficacia
  // ────────────────────────────────────────────────────────────────────────
  const metricSeverityLevel = getMetricSeverityLevel(metric)
  const patientContext = buildPatientRecommendationContext(allScores)
  const matchedRule = findBestRuleForMetric(metric?.jcmc || '', recommendationRules)
  const { targetCodes, secondaryCodes } = getRuleCodesForSeverity(matchedRule, metricSeverityLevel)

  appLog('MAIN', `📋 Regla encontrada: ${matchedRule ? matchedRule.jcmc : 'ninguna'}`)
  appLog('MAIN', `   Target codes: ${Array.from(targetCodes).join(', ') || 'ninguno'}`)
  appLog('MAIN', `   Secondary codes: ${Array.from(secondaryCodes).join(', ') || 'ninguno'}`)

  // ────────────────────────────────────────────────────────────────────────
  // PASO 4: FILTRAR por indicador (NUEVO - CLAVE PARA PRODUCTOS DIFERENTES)
  // ────────────────────────────────────────────────────────────────────────
  const filteredByIndicator = findProductsByIndicator(normalizedCatalog, metricName, 0.5)

  appLog('MAIN', `🔍 Filtrados por indicador: ${filteredByIndicator.length} productos`)

  // ────────────────────────────────────────────────────────────────────────
  // PASO 5: Construir pool de candidatos y RANKEAR productos
  // ────────────────────────────────────────────────────────────────────────
  const hints = getMetricRecommendationHints(metricName)
  const metricCode = normalizeLookupKey(metric?.jclx)
  const seedCandidates = dedupeProducts([
    ...filteredByIndicator,
    ...referencedProducts,
  ])

  const efficacyCandidates = normalizedCatalog.filter((product) => {
    const productIndicatorCodes = normalizeCodeSet(splitPipeValues(product.indicatorCodes))
    const productEfficacyCodes = normalizeCodeSet(splitPipeValues(product.efficacyCodes))

    const matchesMetricCode = Boolean(metricCode) && productIndicatorCodes.has(metricCode)
    const matchesRuleCodes = Array.from(productEfficacyCodes).some(
      (code) => targetCodes.has(code) || secondaryCodes.has(code)
    )

    return matchesMetricCode || matchesRuleCodes
  })

  const candidatePool = dedupeProducts(
    seedCandidates.length >= 3
      ? [...seedCandidates, ...efficacyCandidates]
      : [...seedCandidates, ...efficacyCandidates, ...normalizedCatalog]
  )

  appLog('MAIN', `🧪 Pool de candidatos: ${candidatePool.length} productos`)

  const rankedProducts = candidatePool
    .map((product) => {
      const score = scoreProductForMetric(
        product,
        metric,
        hints.indicatorHints,
        hints.efficacyHints,
        referencedIdKeys,
        referencedNameKeys,
        targetCodes,
        secondaryCodes,
        patientContext
      )

      return {
        product,
        score,
      }
    })
    .filter((item) => item.score >= 20)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score

      const ratingA = toNumberOrNull(a.product.rating) ?? 0
      const ratingB = toNumberOrNull(b.product.rating) ?? 0
      if (ratingB !== ratingA) return ratingB - ratingA

      return (a.product.name || '').localeCompare(b.product.name || '', 'es', { sensitivity: 'base' })
    })

  appLog('MAIN', `📊 Rankeados (score >= 20): ${rankedProducts.length} productos`)
  rankedProducts.slice(0, 10).forEach((item, i) => {
    appLog('MAIN', `   ${i + 1}. [${item.score}pts] "${item.product.name}"`)
  })

  // ────────────────────────────────────────────────────────────────────────
  // PASO 7: Determinar CANTIDAD VARIABLE (NO siempre 4)
  // ────────────────────────────────────────────────────────────────────────
  let targetCount = 4 // Default

  if (rankedProducts.length >= 8) {
    targetCount = 8 // Muchos productos: mostrar 8
  } else if (rankedProducts.length >= 6) {
    targetCount = 6 // Bastantes: mostrar 6
  } else if (rankedProducts.length >= 3) {
    targetCount = rankedProducts.length // 3-5: mostrar todos
  } else if (rankedProducts.length >= 1) {
    targetCount = Math.max(2, rankedProducts.length) // 1-2: intentar al menos 2
  }

  appLog('MAIN', `🎯 Objetivo de productos: ${targetCount}`)

  // ────────────────────────────────────────────────────────────────────────
  // PASO 8: Mapear a formato final
  // ────────────────────────────────────────────────────────────────────────
  const mappedCandidates = rankedProducts
    .slice(0, targetCount)
    .map(({ product, score }, index) => ({
      ...product,
      id: product.id || index + 1,
      name: product.name || `Producto recomendado ${index + 1}`,
      description: product.description || product.efficacy || 'Producto recomendado para este análisis',
      usage: product.usage || '',
      rating: product.rating || 4.5,
      image: product.image,
      brand: product.brand || '',
      efficacy: product.efficacy || '',
      efficacyCodes: product.efficacyCodes || '',
      indicators: product.indicators || '',
      indicatorCodes: product.indicatorCodes || '',
      level: product.level || '',
      score: Math.round(score),
      raw: product.raw || product,
    }))
    .filter((product) => product.name || product.image || product.description)

  // ────────────────────────────────────────────────────────────────────────
  // PASO 9: Si no hay productos del catálogo real, NO inventar nada
  // ────────────────────────────────────────────────────────────────────────
  if (mappedCandidates.length === 0) {
    appLog('MAIN', '⚠️  No se encontraron productos en el catálogo para esta métrica')
    appLog('MAIN', '✅ RESULTADO FINAL: 0 productos (sin inventar)')
    appLog('MAIN', '════════════════════════════════════════════════════════\n')
    return []
  }

  // ────────────────────────────────────────────────────────────────────────
  // RESULTADO FINAL
  // ────────────────────────────────────────────────────────────────────────
  appLog('MAIN', `✅ RESULTADO FINAL: ${mappedCandidates.length} productos`)
  mappedCandidates.forEach((p, i) => {
    appLog('MAIN', `   ${i + 1}. "${p.name}"`)
  })
  appLog('MAIN', '════════════════════════════════════════════════════════\n')

  return mappedCandidates
}

const normalizeRoutineDisplayProduct = (product: any, index: number) => {
  const normalized = normalizeProductRecord(product, index)

  const id =
    firstNonEmptyString(
      product?.id,
      normalized?.id,
      product?.cpxh,
      product?.cpxxkxh,
      product?.productId,
      product?.ProductId
    ) || `product_${index + 1}`

  const name =
    firstNonEmptyString(
      product?.name,
      normalized?.name,
      product?.cpmc,
      product?.ProductName,
      product?.productName,
      product?.title
    ) || `Producto recomendado ${index + 1}`

  const brand = resolveProductBrand({
    ...product,
    brand: firstNonEmptyString(product?.brand, normalized?.brand, product?.bz, product?.Bz, product?.ppmc, product?.Ppmc),
    description: firstNonEmptyString(
      product?.description,
      normalized?.description,
      product?.cpgx,
      product?.cpms,
      product?.syff,
      product?.summary
    ),
    name,
  })

  const dermoOverride = getRoutineProductOverride(product, name, brand)
  const productFallback = getRoutineProductFallback(product, name, brand)

  const description =
    firstNonEmptyString(
      product?.description,
      normalized?.description,
      product?.cpgx,
      product?.cpms,
      product?.syff,
      product?.summary,
      product?.efficacy,
      normalized?.efficacy
    ) || 'Producto recomendado para este análisis'

  const usage = firstNonEmptyString(
    dermoOverride?.usage,
    product?.usage,
    normalized?.usage,
    product?.syff,
    product?.Syff,
    product?.raw?.usage,
    product?.raw?.syff,
    product?.raw?.Syff,
    productFallback?.usage
  )

  const image = pickRenderableImage(
    dermoOverride?.imageUrl,
    product?.image,
    normalized?.image,
    product?.cptp,
    product?.ProductImageSlt,
    product?.ProductImage,
    product?.productImage,
    product?.cptp_dz_slt,
    product?.cptp_dz,
    product?.Cptps?.[0]?.cptp_dz_slt,
    product?.Cptps?.[0]?.cptp_dz,
    product?.raw?.image,
    product?.raw?.ProductImageSlt,
    product?.raw?.ProductImage,
    product?.raw?.productImage,
    product?.raw?.cptp,
    product?.raw?.cptp_dz_slt,
    product?.raw?.cptp_dz,
    product?.raw?.Cptps?.[0]?.cptp_dz_slt,
    product?.raw?.Cptps?.[0]?.cptp_dz,
    productFallback?.imageUrl
  )

  const indicators = dermoOverride?.indicators?.length
    ? joinCanonicalDisplayLabels(dermoOverride.indicators)
    : formatLabels(
        product?.gszb ?? product?.Gszb ?? normalized?.indicatorCodes,
        product?.indicators ?? normalized?.indicators ?? product?.gszbMc ?? product?.GszbMc,
        INDICATOR_ID_LABELS
      )

  const efficacy = dermoOverride?.functions?.length
    ? joinCanonicalDisplayLabels(dermoOverride.functions)
    : formatLabels(
        product?.gxlx ?? product?.Gxlx ?? normalized?.efficacyCodes,
        product?.efficacy ?? normalized?.efficacy ?? product?.gxlxMc ?? product?.GxlxMc,
        FUNCTION_ID_LABELS
      )

  const score = toNumberOrNull(product?.score)
  const rating = toNumberOrNull(product?.rating) || normalized?.rating || 4.5
  const routineStep = getProductRoutineStep(product)

  return {
    ...product,
    id,
    name,
    description,
    usage,
    image: image || '',
    brand,
    indicators: indicators || '',
    efficacy: efficacy || '',
    level: firstNonEmptyString(dermoOverride?.level, product?.level, normalized?.level, product?.cpjbMc, product?.cpjb),
    score: score !== null ? score : undefined,
    rating,
    routineStep,
  }
}

const normalizeRoutineDisplayProducts = (products: any[]) =>
  products
    .map((product, index) => normalizeRoutineDisplayProduct(product, index))
    .filter((product) => Boolean(product.name || product.image || product.description))

type GroupedRoutineProducts = Record<
  string,
  {
    metricName: string
    products: any[]
    priority?: number
    metricLevel?: number
    metricValue?: number
  }
>

const getLimitedGroupedProductsByMode = (
  groupedProducts: GroupedRoutineProducts,
  mode: RoutineViewMode,
  options?: { preserveEmptyGroups?: boolean }
): GroupedRoutineProducts => {
  // Reglas de negocio:
  // - Rutina BASICA: 1 producto por sección (el mejor candidato)
  // - Rutina RECOMENDADA: hasta 2 productos por sección
  // - PERSONALIZADA: no limita aquí (se arma desde catálogo completo)
  const perGroupLimit = mode === 'BASICA' ? 1 : mode === 'RECOMENDADA' ? 1 : Number.MAX_SAFE_INTEGER
  const maxTotal = mode === 'BASICA' ? 20 : mode === 'RECOMENDADA' ? 7 : Number.MAX_SAFE_INTEGER
  const usedProductKeys = new Set<string>()
  const limitedGroups: GroupedRoutineProducts = {}
  const preserveEmptyGroups = options?.preserveEmptyGroups ?? false

  let totalProducts = 0

  const orderedEntries = Object.entries(groupedProducts).sort(([keyA, groupA], [keyB, groupB]) => {
    const aIsSkinType = keyA === 'TIPO_DE_PIEL'
    const bIsSkinType = keyB === 'TIPO_DE_PIEL'
    if (aIsSkinType && !bIsSkinType) return -1
    if (!aIsSkinType && bIsSkinType) return 1

    const priorityA = groupA?.priority ?? 0
    const priorityB = groupB?.priority ?? 0
    if (priorityB !== priorityA) return priorityB - priorityA

    return String(groupA?.metricName || keyA).localeCompare(String(groupB?.metricName || keyB), 'es', {
      sensitivity: 'base',
    })
  })

  for (const [groupKey, group] of orderedEntries) {
    if (!group?.products?.length) {
      if (preserveEmptyGroups) {
        limitedGroups[groupKey] = {
          ...group,
          products: [],
        }
      }
      continue
    }

    const isExtraGroup = groupKey === ROUTINE_EXTRA_GROUP_KEY
    const groupLimit = isExtraGroup ? Number.MAX_SAFE_INTEGER : perGroupLimit

    if (!isExtraGroup && totalProducts >= maxTotal) {
      if (preserveEmptyGroups) {
        limitedGroups[groupKey] = {
          ...group,
          products: [],
        }
      }
      continue
    }

    const prioritizedProducts = [...group.products].sort((a, b) => {
      const scoreA = toNumberOrNull(a?.score) ?? -1
      const scoreB = toNumberOrNull(b?.score) ?? -1
      if (scoreB !== scoreA) return scoreB - scoreA

      const ratingA = toNumberOrNull(a?.rating) ?? 0
      const ratingB = toNumberOrNull(b?.rating) ?? 0
      if (ratingB !== ratingA) return ratingB - ratingA

      const hasImageA = isRenderableImageUrl(a?.image || a?.ProductImageSlt || a?.ProductImage || a?.cptp) ? 1 : 0
      const hasImageB = isRenderableImageUrl(b?.image || b?.ProductImageSlt || b?.ProductImage || b?.cptp) ? 1 : 0
      if (hasImageB !== hasImageA) return hasImageB - hasImageA

      const nameA = firstNonEmptyString(a?.name, a?.cpmc)
      const nameB = firstNonEmptyString(b?.name, b?.cpmc)
      return nameA.localeCompare(nameB, 'es', { sensitivity: 'base' })
    })

    const selectedGroupProducts: any[] = []

    for (const product of prioritizedProducts) {
      if (selectedGroupProducts.length >= groupLimit) break
      if (!isExtraGroup && totalProducts >= maxTotal) break

      const productKey =
        normalizeLookupKey(product?.id) ||
        normalizeLookupKey(product?.name) ||
        normalizeLookupKey(product?.cpmc)

      if (!productKey || usedProductKeys.has(productKey)) continue

      selectedGroupProducts.push(product)
      usedProductKeys.add(productKey)
      totalProducts += 1
    }

    if (selectedGroupProducts.length > 0 || preserveEmptyGroups) {
      limitedGroups[groupKey] = {
        ...group,
        products: selectedGroupProducts,
      }
    }
  }

  return limitedGroups
}

// ─── Rutina Recomendada: 1 producto por etapa, ordenado por análisis ──────────

const ROUTINE_STEP_ORDER_LIST = ['LIMPIEZA', 'TONICO', 'SERUM', 'CONTORNO', 'HIDRATACION', 'PROTECTOR', 'ADICIONAL'] as const
const ROUTINE_STEP_DISPLAY_LABELS: Record<string, string> = {
  LIMPIEZA:   '1. Limpieza',
  TONICO:     '2. Tónico',
  SERUM:      '3. Sérum',
  CONTORNO:   '4. Contorno',
  HIDRATACION:'5. Hidratación',
  PROTECTOR:  '6. Protector Solar',
  ADICIONAL:  '★ Adicional',
}

/** Extrae la etapa de rutina del producto (cpzl), normalizada sin acentos */
const getProductRoutineStep = (product: any): string | null => {
  const raw = product?.raw || product
  const candidates = [raw?.cpzl, raw?.Cpzl, product?.cpzl, product?.rutina]
  for (const c of candidates) {
    const v = String(c ?? '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim()
    if (ROUTINE_STEP_ORDER_LIST.includes(v as typeof ROUTINE_STEP_ORDER_LIST[number])) return v
    // HIDRATACIÓN → HIDRATACION ya se maneja arriba via NFD
  }
  return null
}

/**
 * Convierte score numérico de producto a rating de 5 estrellas (0.5 - 5).
 * Score alto = más relevante para la paciente.
 */
const scoreToRating = (score?: number): number => {
  if (!score || score <= 0) return 2.5
  if (score > 20000) return 5
  if (score > 10000) return 4.5
  if (score > 5000) return 4
  if (score > 2000) return 3
  return 2
}

/**
 * Relevancia de cada métrica del análisis según la etapa de rutina.
 * Devuelve un multiplicador (>1 = más relevante, <1 = menos relevante).
 * Permite que cada etapa priorice los problemas cutáneos que le corresponden.
 */
const STEP_METRIC_RELEVANCE: Record<string, (metricName: string) => number> = {
  LIMPIEZA: (name) => {
    const n = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    if (/sebo|poro|acne|grasa|oleosidad|pore|sebum/.test(n)) return 2.2
    if (/sensibili/.test(n)) return 1.4
    if (/hidrat/.test(n)) return 0.5
    return 0.8
  },
  TONICO: (name) => {
    const n = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    if (/hidrat|textur|humedad/.test(n)) return 2.0
    if (/mancha|pigment|color|sensibili/.test(n)) return 1.6
    if (/sebo|acne/.test(n)) return 1.2
    return 0.9
  },
  SERUM: (_name) => {
    // Sérum es el tratamiento activo principal — todos los problemas son relevantes
    return 1.6
  },
  CONTORNO: (name) => {
    const n = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    if (/arrug|textur|firmez|ojera|parpad|contorno|linea|aging/.test(n)) return 3.0
    if (/hidrat|pigment|mancha/.test(n)) return 1.3
    return 0.4
  },
  HIDRATACION: (name) => {
    const n = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    if (/hidrat|textur|barrera|humedad|firmez|seco/.test(n)) return 2.2
    if (/sebo|acne|poro/.test(n)) return 1.1
    if (/arrug|aging|linea/.test(n)) return 1.4
    return 0.7
  },
  PROTECTOR: (name) => {
    const n = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    if (/uv|ultraviolet|mancha|pigment|color|sol|radiacion/.test(n)) return 2.8
    if (/sensibili|arrug/.test(n)) return 1.4
    return 0.5
  },
  ADICIONAL: (_name) => 1.2,
  EXFOLIANTE: (name) => {
    const n = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    if (/textur|poro|acne|sebo|celula/.test(n)) return 2.0
    if (/mancha|pigment|color/.test(n)) return 1.5
    return 0.8
  },
}

/**
 * Puntúa todos los productos del catálogo contra TODAS las métricas del
 * análisis de la paciente y devuelve GroupedRoutineProducts agrupado por
 * etapa de rutina (cpzl), 1 mejor producto por etapa en orden canónico.
 */
const buildRecommendedRoutineByStep = (
  productCatalog: any[],
  allScores: any[],
  recommendationRules: RecommendationEfficacyRule[],
  prioritizedMetrics: any[]
): GroupedRoutineProducts => {
  const patientContext = buildPatientRecommendationContext(allScores)

  // Contexto de scoring por cada métrica priorizada
  const metricContexts = prioritizedMetrics.map(metric => {
    const matchedRule = findBestRuleForMetric(metric?.jcmc || '', recommendationRules)
    const severityLevel = getMetricSeverityLevel(metric)
    const { targetCodes, secondaryCodes } = getRuleCodesForSeverity(matchedRule, severityLevel)
    const hints = getMetricRecommendationHints(metric?.jcmc || '')

    const rawRefs = [
      ...toArrayValue(metric?.RecommandProjects),
      ...toArrayValue(metric?.ProductAll),
      ...toArrayValue(metric?.ProductOne),
      ...toArrayValue(metric?.ProductTwo),
      ...toArrayValue(metric?.ProductThree),
    ]
    const referencedIdKeys = new Set(
      rawRefs.map((r: any) => normalizeLookupKey(r?.cpxh || r?.id || '')).filter(Boolean)
    )
    const referencedNameKeys = new Set(
      rawRefs.map((r: any) => normalizeLookupKey(r?.cpmc || r?.name || '')).filter(Boolean)
    )
    const weight = Math.max(0.5, (metric.routinePriority ?? getRoutineMetricPriorityScore(metric)) / 100)

    return { metric, targetCodes, secondaryCodes, indicatorHints: hints.indicatorHints || [], efficacyHints: hints.efficacyHints || [], referencedIdKeys, referencedNameKeys, weight }
  })

  type StepEntry = { raw: any; totalScore: number }
  const stepBest = new Map<string, StepEntry>()

  for (let i = 0; i < productCatalog.length; i++) {
    const raw = productCatalog[i]
    const step = getProductRoutineStep(raw)
    if (!step) continue

    const normalized = normalizeProductRecord(raw, i)
    if (!normalized) continue

    let totalScore = 0
    const stepRelevanceFn = STEP_METRIC_RELEVANCE[step]
    for (const ctx of metricContexts) {
      const stepMultiplier = stepRelevanceFn ? stepRelevanceFn(ctx.metric?.jcmc || '') : 1.0
      const s = scoreProductForMetric(
        normalized, ctx.metric,
        ctx.indicatorHints, ctx.efficacyHints,
        ctx.referencedIdKeys, ctx.referencedNameKeys,
        ctx.targetCodes, ctx.secondaryCodes,
        patientContext
      )
      totalScore += s * ctx.weight * stepMultiplier
    }
    // Bonus por rating
    totalScore += (toNumberOrNull(normalized.rating) || 4) * 3

    const existing = stepBest.get(step)
    if (!existing || totalScore > existing.totalScore) {
      stepBest.set(step, { raw, totalScore })
    }
  }

  const result: GroupedRoutineProducts = {}
  ROUTINE_STEP_ORDER_LIST.forEach((step, idx) => {
    const entry = stepBest.get(step)
    if (!entry) return
    const display = normalizeRoutineDisplayProduct(entry.raw, 0)
    display.score = entry.totalScore
    result[step] = {
      metricName: ROUTINE_STEP_DISPLAY_LABELS[step] || step,
      products: [display],
      priority: ROUTINE_STEP_ORDER_LIST.length - idx,
      metricLevel: 1,
      metricValue: entry.totalScore,
    }
  })

  return result
}

export default function SkinAnalysisPage() {
  const { recordId } = useParams<{ recordId: string }>()
  const theme = useTheme()
  const isNarrowScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState(0)
  const [selectedPhotoType, setSelectedPhotoType] = useState<string>('FRONT')
  const [isImageLoading, setIsImageLoading] = useState(false)
  const [analysisTab, setAnalysisTab] = useState(0) // 0=Surface, 1=Deep
  const [selectedMetric, setSelectedMetric] = useState<any>(null)
  const [selectedSkinType, setSelectedSkinType] = useState<string | null>(null)
  const [zoomModalOpen, setZoomModalOpen] = useState(false)
  const [routineModalOpen, setRoutineModalOpen] = useState(false)
  const [, startRoutineTransition] = useTransition()
  const [routineViewMode, setRoutineViewMode] = useState<RoutineViewMode>('BASICA')
  const [expandedRoutineGroupsByMode, setExpandedRoutineGroupsByMode] = useState<Record<RoutineViewMode, string[]>>({
    BASICA: [],
    RECOMENDADA: [],
    PERSONALIZADA: [],
  })
  const [customProductSearch, setCustomProductSearch] = useState('')
  const [customProductSearchDebounced, setCustomProductSearchDebounced] = useState('')
  const customProductSearchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const setCustomProductSearchWithDebounce = useCallback((value: string) => {
    setCustomProductSearch(value)
    if (customProductSearchTimerRef.current) clearTimeout(customProductSearchTimerRef.current)
    customProductSearchTimerRef.current = setTimeout(() => {
      startRoutineTransition(() => setCustomProductSearchDebounced(value))
    }, 300)
  }, [startRoutineTransition])
  const [customCatalogRenderLimit, setCustomCatalogRenderLimit] = useState(60)
  const [selectedRoutineBrands, setSelectedRoutineBrands] = useState<string[]>([])
  const [selectedRoutineProducts, setSelectedRoutineProducts] = useState<string[]>([])
  const selectedRoutineProductsSet = useMemo(() => new Set(selectedRoutineProducts), [selectedRoutineProducts])
  const routineSelectionInitializedByModeRef = useRef<Record<RoutineViewMode, boolean>>(
    createRoutineViewModeRecord(() => false)
  )
  const [extraRoutineProductsByMode, setExtraRoutineProductsByMode] = useState<Record<RoutineAutoViewMode, string[]>>(
    createRoutineAutoModeRecord(() => [])
  )
  const [extraRoutineSearchByMode, setExtraRoutineSearchByMode] = useState<Record<RoutineAutoViewMode, string>>(
    createRoutineAutoModeRecord(() => '')
  )
  const [extraRoutineSearchDebouncedByMode, setExtraRoutineSearchDebouncedByMode] = useState<Record<RoutineAutoViewMode, string>>(
    createRoutineAutoModeRecord(() => '')
  )
  const extraRoutineSearchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const setExtraRoutineSearchWithDebounce = useCallback((mode: RoutineAutoViewMode, value: string) => {
    setExtraRoutineSearchByMode((prev) => ({ ...prev, [mode]: value }))
    if (extraRoutineSearchTimerRef.current) clearTimeout(extraRoutineSearchTimerRef.current)
    extraRoutineSearchTimerRef.current = setTimeout(() => {
      startRoutineTransition(() => setExtraRoutineSearchDebouncedByMode((prev) => ({ ...prev, [mode]: value })))
    }, 300)
  }, [startRoutineTransition])
  const [extraRoutinePickerOpenByMode, setExtraRoutinePickerOpenByMode] = useState<Record<RoutineAutoViewMode, boolean>>(
    createRoutineAutoModeRecord(() => false)
  )
  const [routineCreated, setRoutineCreated] = useState<any[] | null>(null)
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const [routinePdfUrl, setRoutinePdfUrl] = useState<string | null>(null)
  const [routinePdfFile, setRoutinePdfFile] = useState<File | null>(null)
  const [routineQrUrl, setRoutineQrUrl] = useState<string | null>(null)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const [measurement, setMeasurement] = useState<SkinMeasurementData | null>(null)
  const [photos, setPhotos] = useState<FacePhotosData | null>(null)
  const [clientInfo, setClientInfo] = useState<ClientInfoData | null>(null)
  const [report, setReport] = useState<SkinReportData | null>(null)
  const [currentAnalysisImage, setCurrentAnalysisImage] = useState<string>('')
  const [productCatalog, setProductCatalog] = useState<any[]>([])
  const [recommendationRules, setRecommendationRules] = useState<RecommendationEfficacyRule[]>([])
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null)
  const isFarmaciaAccount = isFarmaciasChavezAccount()
  const farmaciaAllowedBrand: CanonicalBrand = 'SKIN 1004'
  const branding = getCurrentBranding()
  const BRAND_FUCHSIA = branding.primary
  const BRAND_FUCHSIA_DARK = branding.id === 'farmacias-chavez' ? '#0D6E9F' : '#7B1A60'
  const BRAND_FUCHSIA_SOFT = branding.id === 'farmacias-chavez' ? 'rgba(79,199,255,0.18)' : '#F8E8F3'
  const PANEL_BG = branding.id === 'farmacias-chavez' ? '#182133' : '#1C1120'
  const PANEL_BG_DARK = branding.id === 'farmacias-chavez' ? '#111828' : '#100A10'
  const PANEL_BG_SOFT = branding.id === 'farmacias-chavez' ? '#1E2940' : '#231520'
  const PANEL_BORDER = branding.id === 'farmacias-chavez' ? 'rgba(79,199,255,0.28)' : 'rgba(212,84,138,0.25)'
  const PANEL_BORDER_STRONG = branding.id === 'farmacias-chavez' ? 'rgba(79,199,255,0.4)' : 'rgba(160,34,125,0.35)'
  const PANEL_TINT = branding.id === 'farmacias-chavez' ? 'rgba(16,164,232,0.1)' : 'rgba(160,34,125,0.1)'
  const PANEL_TINT_SOFT = branding.id === 'farmacias-chavez' ? 'rgba(16,164,232,0.08)' : 'rgba(160,34,125,0.08)'
  const PANEL_TINT_MEDIUM = branding.id === 'farmacias-chavez' ? 'rgba(16,164,232,0.15)' : 'rgba(160,34,125,0.15)'
  const PANEL_SHADOW = branding.id === 'farmacias-chavez' ? 'rgba(16,164,232,0.24)' : 'rgba(160,34,125,0.24)'
  const MUTED_TEXT = branding.id === 'farmacias-chavez' ? '#BFD3E8' : '#D0B8C8'
  const MUTED_TEXT_STRONG = branding.id === 'farmacias-chavez' ? '#D9E6F5' : '#E9B9DA'
  const ANALYSIS_CARD_GRADIENT = branding.id === 'farmacias-chavez'
    ? 'linear-gradient(145deg, #182133 0%, #1A2B45 100%)'
    : 'linear-gradient(145deg, #1C1120 0%, #13203a 100%)'
  const ANALYSIS_CARD_GRADIENT_ALT = branding.id === 'farmacias-chavez'
    ? 'linear-gradient(145deg, #182133 0%, #203756 100%)'
    : 'linear-gradient(145deg, #1C1120 0%, #162742 100%)'


  useEffect(() => {
    async function fetchData() {
      if (!recordId) {
        setError('No se proporcionó ID de medición')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)

        const clientId = state?.hyid || recordId
        const data = await getAllSkinAnalysisData(recordId, clientId, 'Spanish')

        setMeasurement(data.measurement)
        setPhotos(data.photos)
        setClientInfo(data.clientInfo)
        setReport(data.report)

        // DEBUG: Extraer y mostrar tipo DOSP
        const detectedDospType = extractDospTypeFromReport(data.report);
        appLog('\n' + '='.repeat(80))
        appLog('🎯 TIPO DE PIEL DOSP DETECTADO')
        appLog('='.repeat(80))
        appLog('DOSP Type:', detectedDospType || 'NO DETECTADO')
        if (detectedDospType) {
          appLog('Atributos:')
          detectedDospType.split('').forEach(attr => {
            appLog(`  - ${attr}: ${attr === 'P' ? 'Pigmentada' : attr === 'O' ? 'Oleosa' : attr === 'S' ? 'Sensible' : attr === 'N' ? 'Normal' : attr === 'W' ? 'Wrinkles' : attr === 'R' ? 'Resistente' : attr === 'T' ? 'Tight' : attr === 'D' ? 'Dry' : 'Desconocido'}`);
          });
        } else {
          appLog('⚠️  No se pudo detectar el tipo DOSP del reporte')
          appLog('Campos disponibles en report:', Object.keys(data.report || {}))
        }
        appLog('='.repeat(80) + '\n')

        // DEBUG: Ver productos en el report
        appLog('\n' + '='.repeat(80))
        appLog('📦 DEBUG PRODUCTOS DEL API')
        appLog('='.repeat(80))
        if (data.report?.sc?.ScoresSc) {
          appLog('✅ report.sc.ScoresSc existe')
          appLog('Total de métricas:', data.report.sc.ScoresSc.length)

          data.report.sc.ScoresSc.forEach((metric, index) => {
            appLog(`\n--- Métrica ${index + 1}: ${metric.jcmc} ---`)
            appLog('  Valor:', metric.jcz)
            appLog('  RecommandProjects:', metric.RecommandProjects)
            if (metric.RecommandProjects && metric.RecommandProjects.length > 0) {
              appLog(`  ✅ Tiene ${metric.RecommandProjects.length} productos`)
              metric.RecommandProjects.forEach((prod: any, i: number) => {
                appLog(`    ${i + 1}. ${prod.name || prod.cpmc || 'Sin nombre'}`)
                appLog(`       Image: ${prod.image || prod.cptp || 'Sin imagen'}`)
              })
            } else {
              appLog('  ❌ NO tiene productos')
            }
          })
        } else {
          appLog('❌ report.sc.ScoresSc NO EXISTE')
          appLog('Estructura de report:', data.report)
          appLog('Claves de report:', Object.keys(data.report || {}))
          if (data.report?.sc) {
            appLog('Claves de report.sc:', Object.keys(data.report.sc))
          }
        }
        appLog('='.repeat(80) + '\n')

        // Log API data for debugging
        appLog('[SkinAnalysisPage] API Data Received:', {
          measurement: data.measurement,
          photos: data.photos,
          clientInfo: data.clientInfo,
          report: data.report,
          surfaceMetrics: data.report?.sc?.ScoresSc,
          deepMetrics: data.report?.bc?.ScoresBc,
        })

        // Set first metric as selected by default
        if (data.report?.sc?.ScoresSc && data.report.sc.ScoresSc.length > 0) {
          const firstMetric = data.report.sc.ScoresSc[0]
          appLog('[SkinAnalysisPage] First metric selected:', {
            jcmc: firstMetric.jcmc,
            jcz: firstMetric.jcz,
            jclx: firstMetric.jclx,
            dlcfgjz: firstMetric.dlcfgjz,
            RecommandProjects: firstMetric.RecommandProjects,
            overlayMapping: METRIC_ID_TO_OVERLAY[firstMetric.jclx],
          })
          setSelectedMetric(firstMetric)
        }
      } catch (err) {
        console.error('[SkinAnalysisPage] Error:', err)
        setError(err instanceof Error ? err.message : 'Error al cargar los datos')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [recordId, state?.hyid])

  useEffect(() => {
    let isMounted = true

    async function fetchProductCatalog() {
      try {
        const catalogResponse = await getFullProductList()
        if (!isMounted) return
        const catalogProducts = extractProductListFromResponse(catalogResponse)
        setProductCatalog(catalogProducts)
      } catch (catalogError) {
        console.warn('[SkinAnalysisPage] No se pudo cargar el catalogo de productos:', catalogError)
        if (isMounted) {
          setProductCatalog([])
        }
      }
    }

    fetchProductCatalog()

    return () => {
      isMounted = false
    }
  }, [])

  const accountScopedProductCatalog = useMemo(() => {
    if (!isFarmaciaAccount) return productCatalog

    return productCatalog.filter((product) => resolveProductBrand(product) === farmaciaAllowedBrand)
  }, [farmaciaAllowedBrand, isFarmaciaAccount, productCatalog])

  useEffect(() => {
    let isMounted = true

    async function fetchRecommendationRules() {
      const jgbm = getStoredJgbm()
      if (!jgbm) {
        if (isMounted) setRecommendationRules([])
        return
      }

      try {
        const baseParams = {
          jgbm,
          PageSize: 200,
          CurrentPage: 1,
        }

        const [pfjcResponse, jffxResponse] = await Promise.allSettled([
          getCorrespondingProductsListEx({
            ...baseParams,
            SearchInfoPfjc: 'PFJC',
            SearchInfoJffx: '',
          }),
          getCorrespondingProductsListEx({
            ...baseParams,
            SearchInfoPfjc: '',
            SearchInfoJffx: 'JFFX',
          }),
        ])

        const pfjcRules = pfjcResponse.status === 'fulfilled' ? extractRecommendationRulesFromResponse(pfjcResponse.value) : []
        const jffxRules = jffxResponse.status === 'fulfilled' ? extractRecommendationRulesFromResponse(jffxResponse.value) : []
        const mergedRules = [...pfjcRules, ...jffxRules]

        const uniqueRuleMap = new Map<string, RecommendationEfficacyRule>()
        mergedRules.forEach((rule) => {
          const key = normalizeLookupKey(rule.jcmc)
          if (!key || uniqueRuleMap.has(key)) return
          uniqueRuleMap.set(key, rule)
        })

        if (isMounted) {
          setRecommendationRules(Array.from(uniqueRuleMap.values()))
        }
      } catch (rulesError) {
        console.warn('[SkinAnalysisPage] No se pudieron cargar las reglas de recomendacion:', rulesError)
        if (isMounted) {
          setRecommendationRules([])
        }
      }
    }

    fetchRecommendationRules()

    return () => {
      isMounted = false
    }
  }, [])

  // Monitor selected metric changes
  useEffect(() => {
    if (selectedMetric) {
      appLog('[SkinAnalysisPage] Selected Metric Changed:', {
        jcmc: selectedMetric.jcmc,
        jcz: selectedMetric.jcz,
        jclx: selectedMetric.jclx,
        dlcfgjz: selectedMetric.dlcfgjz,
        RecommandProjects: selectedMetric.RecommandProjects,
        overlayMapping: METRIC_ID_TO_OVERLAY[selectedMetric.jclx],
        config: getMetricConfig(selectedMetric),
        // analysisImage: No longer used, always using WHITE photo
      })
    }
  }, [selectedMetric])

  // 🔍 DEBUG: Monitor photos data
  useEffect(() => {
    if (photos?.Yxcjs) {
      appLog('✅ Fotos disponibles:', photos.Yxcjs)
      photos.Yxcjs.forEach((p) => {
        appLog(`${p.gplx}: ${p.yx_dz}`)
      })
    } else {
      console.warn('❌ No hay fotos en el estado photos:', photos)
    }
  }, [photos])

  // Get WHITE photo as fallback
  const getWhitePhotoUrl = (): string => {
    const whitePhoto = photos?.Yxcjs?.find((p) => p.gplx === 'WHITE')
    if (whitePhoto?.yx_dz) {
      return getImageUrlWithQuality(whitePhoto.yx_dz)
    }
    if (report?.WhiteImage) {
      return getImageUrlWithQuality(report.WhiteImage)
    }
    return ''
  }

  // 🎯 Fetch analysis image from API when metric changes
  useEffect(() => {
    async function fetchAnalysisImageFromAPI() {
      if (!selectedMetric?.jclx) {
        // No metric selected, use WHITE photo
        setCurrentAnalysisImage(getWhitePhotoUrl())
        return
      }

      // Get cfxh from measurement data
      const cfxh = measurement?.cfxh || recordId
      if (!cfxh) {
        console.warn('[AnalysisImage] No cfxh available')
        setCurrentAnalysisImage(getWhitePhotoUrl())
        return
      }

      appLog('[AnalysisImage] Fetching analysis image for metric:', {
        jcmc: selectedMetric.jcmc,
        jclx: selectedMetric.jclx,
        cfxh,
      })

      try {
        // Call API to get SltImage (photo with analysis drawn)
        const sltImageUrl = await getAnalysisImage(cfxh, selectedMetric.jclx, 'Spanish')

        if (sltImageUrl) {
          const finalUrl = getImageUrlWithQuality(sltImageUrl)
          appLog('[AnalysisImage] ✅ Got SltImage from API:', finalUrl)
          setCurrentAnalysisImage(finalUrl)
        } else {
          console.warn('[AnalysisImage] ⚠️ API returned no image, using WHITE photo')
          setCurrentAnalysisImage(getWhitePhotoUrl())
        }
      } catch (error) {
        console.error('[AnalysisImage] ❌ Error fetching analysis image:', error)
        setCurrentAnalysisImage(getWhitePhotoUrl())
      }
    }

    fetchAnalysisImageFromAPI()
  }, [selectedMetric?.jclx, measurement?.cfxh, recordId, photos, report])

  const handleBack = () => navigate('/skin-measurement')
  const handleTabChange = (_e: React.SyntheticEvent, newValue: number) => setActiveTab(newValue)

  // Helpers
  const formatGender = (xb: string) => (xb === '1' ? 'Masculino' : xb === '2' ? 'Femenino' : 'No especificado')

  const getCurrentAnalysisImage = (): string => {
    // ✅ Return the analyzed image from API (or WHITE photo as fallback)
    // The image is fetched in useEffect when metric changes

    if (currentAnalysisImage) {
      appLog('[getCurrentAnalysisImage] ✅ Using current analysis image:', currentAnalysisImage)
      return currentAnalysisImage
    }

    // Fallback: usar WhiteImage del report si no hay imagen analizada
    if (report?.WhiteImage) {
      const finalUrl = getImageUrlWithQuality(report.WhiteImage)
      appLog('[getCurrentAnalysisImage] ⚠️ Fallback to report.WhiteImage:', finalUrl)
      return finalUrl
    }

    console.warn('[getCurrentAnalysisImage] ❌ No analysis image available')
    return ''
  }

  const getMetricColor = (value: number): string => {
    if (value < 20) return '#10B981'
    if (value < 50) return '#FBBF24'
    if (value < 75) return '#F97316'
    return '#EF4444'
  }

  const getStatusEmoji = (value: number): string => {
    if (value < 20) return '✅'
    if (value < 50) return '👍'
    if (value < 75) return '⚠️'
    return '🚨'
  }

  const getPhotoTypeLabel = (gplx: string): string => {
    return ANALYZED_PHOTOS_INFO[gplx]?.label || gplx
  }

  const getCurrentPhotoUrl = (): string => {
    if (!photos?.Yxcjs) return getImageUrlWithQuality(report?.WhiteImage || '')
    const photo = photos.Yxcjs.find((p) => p.gplx === selectedPhotoType)
    return getImageUrlWithQuality(photo?.yx_dz || report?.WhiteImage || '')
  }

  // Get photo by gplx type
  const getPhotoByGplx = (gplx: string) => {
    return photos?.Yxcjs?.find((p) => p.gplx === gplx)
  }

  // Add quality parameter to image URL (fixes CORS issues with OSS)
  const getImageUrlWithQuality = (url: string): string => {
    if (!url) return ''
    const trimmedUrl = url.trim()
    if (!trimmedUrl) return ''

    // Solo aplicar transformaciones de OSS a URLs de Aliyun.
    const isAliyunOssUrl =
      trimmedUrl.includes('aliyuncs.com/') || trimmedUrl.includes('oss-accelerate.aliyuncs.com/')

    // Si ya tiene parámetros o no es OSS, devolver la URL original.
    if (trimmedUrl.includes('?') || !isAliyunOssUrl) return trimmedUrl

    return `${trimmedUrl}?x-oss-process=image/quality,q_30`
  }

  const getSurfaceMetrics = () => report?.sc?.ScoresSc || []
  const getDeepMetrics = () => report?.bc?.ScoresBc || []
  const getCurrentMetrics = () => (analysisTab === 0 ? getSurfaceMetrics() : getDeepMetrics())

  const allScoresMemo = useMemo(() => {
    const scores: any[] = []
    if (report?.sc?.ScoresSc) scores.push(...report.sc.ScoresSc.map((s: any) => ({ ...s, type: 'Superficie' })))
    if (report?.bc?.ScoresBc) scores.push(...report.bc.ScoresBc.map((s: any) => ({ ...s, type: 'Profundo' })))
    return scores
  }, [report?.sc?.ScoresSc, report?.bc?.ScoresBc])

  const getAllScores = useCallback(() => allScoresMemo, [allScoresMemo])

  const predictionPrewarmSignatureRef = useRef<string | null>(null)

  const predictionPrewarmPayload = useMemo(() => {
    const sourceImageUrl = getWhitePhotoUrl()
    const currentRecordId = measurement?.cfxh || recordId || null

    if (!sourceImageUrl || !currentRecordId) return null

    return {
      recordId: currentRecordId,
      sourceImageUrl,
      patientName: clientInfo?.xm || null,
      realAge: clientInfo?.age || clientInfo?.nl || null,
      predictAge: report?.PredictAge || null,
      scores: getAllScores().map((score: any) => ({
        jcmc: score?.jcmc,
        jcz: score?.jcz,
        jclx: score?.jclx,
      })),
    }
  }, [clientInfo?.age, clientInfo?.nl, clientInfo?.xm, measurement?.cfxh, photos, recordId, report])

  useEffect(() => {
    if (!predictionPrewarmPayload) return

    const signature = JSON.stringify(predictionPrewarmPayload)
    if (predictionPrewarmSignatureRef.current === signature) return
    predictionPrewarmSignatureRef.current = signature

    const controller = new AbortController()

    fetch(API_ENDPOINTS.SKIN_PREDICTION_RENDER, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: signature,
    }).catch((error) => {
      if (controller.signal.aborted) return
      console.warn('[SkinPrediction] Prewarm falló:', error)
    })

    return () => {
      controller.abort()
    }
  }, [predictionPrewarmPayload])

  const getRoutineMetricsForMode = (mode: RoutineViewMode) => {
    const maxMetrics = mode === 'BASICA' ? 4 : mode === 'RECOMENDADA' ? 6 : 8
    const minPreferredLevel = mode === 'BASICA' ? 3 : 2
    const minMetrics = mode === 'BASICA' ? 2 : 3

    const mergedMetrics = new Map<string, any>()

    getAllScores().forEach((metric, index) => {
      const key =
        normalizeLookupKey(metric?.jclx) ||
        normalizeLookupKey(metric?.jcmc) ||
        `metric_${index}`

      const candidate = {
        ...metric,
        routineLevel: getMetricSeverityLevel(metric),
        routineValue: toNumberOrNull(metric?.jcz) || 0,
        routinePriority: getRoutineMetricPriorityScore(metric),
      }

      const existing = mergedMetrics.get(key)
      if (!existing || candidate.routinePriority > existing.routinePriority) {
        mergedMetrics.set(key, candidate)
      }
    })

    const prioritizedMetrics = Array.from(mergedMetrics.values()).sort((a, b) => {
      if (b.routinePriority !== a.routinePriority) return b.routinePriority - a.routinePriority
      return String(a?.jcmc || '').localeCompare(String(b?.jcmc || ''), 'es', { sensitivity: 'base' })
    })

    const preferred = prioritizedMetrics.filter((metric) => metric.routineLevel >= minPreferredLevel)
    const fallback = prioritizedMetrics.filter((metric) => metric.routineLevel < minPreferredLevel)
    const selected = [...preferred]

    if (selected.length < minMetrics) {
      fallback.forEach((metric) => {
        const metricKey = normalizeLookupKey(metric?.jclx) || normalizeLookupKey(metric?.jcmc)
        const alreadyIncluded = selected.some((item) => {
          const itemKey = normalizeLookupKey(item?.jclx) || normalizeLookupKey(item?.jcmc)
          return itemKey === metricKey
        })

        if (alreadyIncluded || selected.length >= minMetrics) return
        selected.push(metric)
      })
    }

    return selected.slice(0, maxMetrics)
  }

  const getTopCriticalMetrics = () => {
    return getAllScores()
      .map((s) => ({ ...s, value: parseFloat(s.jcz) }))
      .filter((s) => !isNaN(s.value))
      .sort((a, b) => b.value - a.value)
      .slice(0, 3)
  }

  const getMetricLevel = (metric: any): number => {
    const rawLevel = parseInt(metric?.dlcfgjz, 10)
    if (!isNaN(rawLevel)) return Math.max(1, Math.min(5, rawLevel))

    const value = parseFloat(metric?.jcz)
    if (isNaN(value)) return 1
    if (value >= 80) return 5
    if (value >= 60) return 4
    if (value >= 40) return 3
    if (value >= 20) return 2
    return 1
  }

  const getIntegratedMetrics = () => {
    return getAllScores()
      .map((metric) => {
        const value = parseFloat(metric.jcz)
        return {
          ...metric,
          value,
          level: getMetricLevel(metric),
        }
      })
      .filter((metric) => !isNaN(metric.value))
      .sort((a, b) => b.level - a.level || b.value - a.value)
  }

  const getSeverityLabel = (level: number): string => {
    if (level >= 5) return 'Crítico'
    if (level === 4) return 'Alto'
    if (level === 3) return 'Moderado'
    if (level === 2) return 'Leve'
    return 'Óptimo'
  }

  const getDeterminedSkinType = (): string => {
    const scores = getAllScores()
    if (scores.length === 0) return 'N'

    // Sistema de puntuación para cada tipo de piel
    const typeScores: Record<string, number> = {
      D: 0, // Dry (Seca)
      O: 0, // Oily (Oleosa)
      S: 0, // Sensitive (Sensible)
      P: 0, // Pigmented (Pigmentada)
      W: 0, // Wrinkled (Arrugas)
      N: 0, // Normal
      R: 0, // Resistant (Resistente)
      T: 0, // Tight (Firme)
    }

    scores.forEach((metric) => {
      const value = parseFloat(metric.jcz)
      const name = metric.jcmc?.toLowerCase() || ''

      // Oleosa (O) - Sebo alto
      if (name.includes('sebo') && value > 60) typeScores.O += 3
      if (name.includes('sebo') && value > 40 && value <= 60) typeScores.O += 1

      // Seca (D) - Sebo bajo
      if (name.includes('sebo') && value < 30) typeScores.D += 3
      if (name.includes('hidratación') && value > 50) typeScores.D += 2

      // Sensible (S) - Sensibilidad alta
      if (name.includes('sensibilidad') && value > 50) typeScores.S += 3
      if (name.includes('sensibilidad') && value > 30 && value <= 50) typeScores.S += 1

      // Pigmentada (P) - Manchas/Pigmento alto
      if ((name.includes('mancha') || name.includes('pigmento')) && value > 50) typeScores.P += 3
      if ((name.includes('mancha') || name.includes('pigmento')) && value > 30 && value <= 50) typeScores.P += 1

      // Arrugas (W) - Arrugas alto
      if (name.includes('arrugas') && value > 50) typeScores.W += 3
      if (name.includes('arrugas') && value > 30 && value <= 50) typeScores.W += 1

      // Firme (T) - Textura excelente, elasticidad alta
      if (name.includes('textura') && value < 20) typeScores.T += 2
      if (name.includes('elasticidad') && value < 20) typeScores.T += 2

      // Resistente (R) - Valores generalmente bajos
      if (value < 25) typeScores.R += 1

      // Normal (N) - Valores moderados en todo
      if (value >= 25 && value <= 40) typeScores.N += 1
    })

    // Encontrar el tipo con mayor puntuación
    const sortedTypes = Object.entries(typeScores)
      .filter(([_, score]) => score > 0)
      .sort((a, b) => b[1] - a[1])

    // Si hay tipos con puntuación, retornar el primero
    if (sortedTypes.length > 0) {
      return sortedTypes[0][0]
    }

    // Si no hay puntuación, retornar Normal
    return 'N'
  }

  const getGeneralStatus = (): string => {
    const scores = getAllScores()
    if (scores.length === 0) return 'Bueno'
    const avg = scores.reduce((sum, s) => sum + parseFloat(s.jcz), 0) / scores.length
    if (avg < 30) return '✅ Excelente'
    if (avg < 50) return '👍 Bueno'
    if (avg < 70) return '⚠️ Regular'
    return '🚨 Necesita cuidado'
  }

  const getAverageMetricByKeywords = (keywords: string[]): number | null => {
    const normalizedKeywords = keywords.map((keyword) => normalizeSearchText(keyword))
    const values = getAllScores()
      .filter((metric) => {
        const normalizedName = normalizeSearchText(metric?.jcmc || '')
        return normalizedKeywords.some((keyword) => normalizedName.includes(keyword))
      })
      .map((metric) => toNumberOrNull(metric?.jcz))
      .filter((value): value is number => value !== null)

    if (values.length === 0) return null
    return values.reduce((total, value) => total + value, 0) / values.length
  }

  const getAxisSkinTypeResult = (): { code: string; labels: string[] } => {
    const sebum = getAverageMetricByKeywords(['sebo', 'grasa', 'oil'])
    const sensitivity = getAverageMetricByKeywords(['sensibilidad', 'sensible', 'sensitivity'])
    const pigment = getAverageMetricByKeywords(['pigment', 'mancha', 'melan'])
    const wrinkles = getAverageMetricByKeywords(['arruga', 'wrinkle'])

    const code = `${sebum !== null && sebum >= 50 ? 'O' : 'D'}${sensitivity !== null && sensitivity >= 50 ? 'S' : 'R'}${pigment !== null && pigment >= 50 ? 'P' : 'N'
      }${wrinkles !== null && wrinkles >= 50 ? 'W' : 'T'}`

    const axisLabels: Record<string, string> = {
      O: 'Aceitosa',
      D: 'Seca',
      S: 'Sensible',
      R: 'Resistente',
      P: 'Pigmentada',
      N: 'No pigmentada',
      W: 'Piel arrugada',
      T: 'Piel firme',
    }

    const labels = code.split('').map((letter) => axisLabels[letter] || letter)
    return { code, labels }
  }

  const findNumberByKeyHints = (source: unknown, hints: string[]): number | null => {
    const normalizedHints = hints.map((hint) => normalizeSearchText(hint))
    const entries = collectObjectEntries(source)

    for (const entry of entries) {
      const normalizedPath = normalizeSearchText(entry.path)
      if (!normalizedHints.some((hint) => normalizedPath.includes(hint))) continue
      const numeric = toNumberOrNull(entry.value)
      if (numeric !== null) return numeric
    }

    return null
  }

  const getCompleteSkinResults = () => {
    const humidity =
      findNumberByKeyHints(measurement, ['sw', 'humedad', 'humidity', 'moist', 'hidrat']) ??
      findNumberByKeyHints(report, ['sw', 'humedad', 'humidity', 'moist', 'hidrat']) ??
      getAverageMetricByKeywords(['humedad', 'hidrat', 'moist'])

    const reportStringEntries = collectObjectEntries(report)
      .filter((entry) => typeof entry.value === 'string')
      .map((entry) => ({
        path: entry.path,
        text: String(entry.value).trim(),
      }))
      .filter((entry) => entry.text.length > 0 && !isLikelyUrl(entry.text))

    const osntwPattern = /\b[OD][SR][PN][WT]\b/i
    let apiSkinTypeCode: string | null = null
    let apiSkinTypeDescription: string | null = null

    for (const entry of reportStringEntries) {
      if (!apiSkinTypeCode) {
        const codeMatch = entry.text.match(osntwPattern)
        if (codeMatch) {
          apiSkinTypeCode = codeMatch[0].toUpperCase()
        }
      }

      if (!apiSkinTypeDescription) {
        const normalizedPath = normalizeSearchText(entry.path)
        const hasSkinHint =
          normalizedPath.includes('jffx') ||
          normalizedPath.includes('skin') ||
          normalizedPath.includes('tipo') ||
          normalizedPath.includes('type')
        if (hasSkinHint && entry.text.length > 12 && entry.text.length < 240) {
          apiSkinTypeDescription = entry.text
        }
      }

      if (apiSkinTypeCode && apiSkinTypeDescription) break
    }

    const axisType = getAxisSkinTypeResult()
    const skinTypeCode = apiSkinTypeCode || axisType.code
    const skinTypeDescription = apiSkinTypeDescription || axisType.labels.join(' | ')

    const summaryIncludeHints = [
      'resumen',
      'summary',
      'jcjgms',
      'descripcion',
      'description',
      'analisis',
      'analysis',
      'conclusion',
      'zysx',
    ]
    const summaryExcludeHints = ['recommandprojects', 'product', 'cpgx', 'syff', 'whiteimage', 'image']
    const normalizedIncludeHints = summaryIncludeHints.map((hint) => normalizeSearchText(hint))
    const normalizedExcludeHints = summaryExcludeHints.map((hint) => normalizeSearchText(hint))

    const summaryCandidate = reportStringEntries
      .filter((entry) => entry.text.length >= 100)
      .map((entry) => {
        const normalizedPath = normalizeSearchText(entry.path)
        const includeScore = normalizedIncludeHints.some((hint) => normalizedPath.includes(hint)) ? 3 : 0
        const excludeScore = normalizedExcludeHints.some((hint) => normalizedPath.includes(hint)) ? 4 : 0
        const lengthScore = Math.min(2, entry.text.length / 300)
        const score = includeScore + lengthScore - excludeScore
        return { ...entry, score }
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)[0]

    const topMetrics = getTopCriticalMetrics()
      .map((metric) => metric?.jcmc)
      .filter((name) => typeof name === 'string')
      .slice(0, 3)

    const fallbackSummary = [
      `Este análisis indica un perfil ${skinTypeCode} (${skinTypeDescription.toLowerCase()}).`,
      topMetrics.length > 0
        ? `Las áreas con mayor prioridad actualmente son ${topMetrics.join(', ')}.`
        : 'No se detectaron áreas críticas predominantes en esta medición.',
      'Mantén una rutina constante de limpieza, hidratación y protección solar para mejorar la piel en las próximas semanas.',
    ].join(' ')

    return {
      humidity,
      humidityLabel: humidity !== null ? `${Math.round(humidity)}%` : 'N/A',
      skinTypeCode,
      skinTypeDescription,
      summaryText: summaryCandidate?.text || fallbackSummary,
    }
  }

  const getCanonicalSkinTypeInfo = (results: {
    skinTypeCode: string
    skinTypeDescription: string
  }) => {
    const rawCode = String(results?.skinTypeCode || '')
      .toUpperCase()
      .replace(/[^A-Z]/g, '')

    const validCodes = Array.from(
      new Set(rawCode.split('').filter((code) => Boolean(SKIN_TYPES[code])))
    )

    const canonicalSkinTypeCode = validCodes.length > 0 ? validCodes.join('') : 'N'
    const canonicalActiveCodes = canonicalSkinTypeCode
      .split('')
      .filter((code) => Boolean(SKIN_TYPES[code]))

    const fallbackDescription = canonicalActiveCodes
      .map((code) => SKIN_TYPES[code]?.name || code)
      .join(' | ')

    const canonicalSkinTypeDescription =
      String(results?.skinTypeDescription || '').trim() || fallbackDescription

    const canonicalSkinTypeText = `${canonicalSkinTypeCode} ${canonicalSkinTypeDescription}`.trim()
    const canonicalPredominantCode =
      canonicalActiveCodes[0] ||
      getDeterminedSkinType().toUpperCase() ||
      'N'

    return {
      canonicalSkinTypeCode,
      canonicalSkinTypeDescription,
      canonicalSkinTypeText,
      canonicalActiveCodes,
      canonicalPredominantCode,
    }
  }

  const getRecommendationSkinTypeCode = (): string => {
    const completeResults = getCompleteSkinResults()
    const { canonicalSkinTypeCode } = getCanonicalSkinTypeInfo(completeResults)
    return canonicalSkinTypeCode
  }

  const getMetricDescription = (metric: any): string => {
    if (!metric) return ''
    const value = parseFloat(metric.jcz)
    const name = metric.jcmc
    const lowerName = String(name || '').toLowerCase()

    const getDetailedParagraph = (key: string) => {
      const match = Object.keys(DETAILED_METRIC_INFO).find(k => key.includes(k))
      return DETAILED_METRIC_INFO[match || 'default'] || ''
    }

    const detailedInfo = getDetailedParagraph(lowerName)

    let evaluation = ''
    if (value < 20) {
      evaluation = `Tu piel muestra un nivel excelente en ${name} (Salud Óptima). Los tejidos mantienen su integridad estructural y equilibrio funcional de manera excepcional. Continúa con tus cuidados actuales para preservar este estado de vitalidad.`
    } else if (value < 50) {
      evaluation = `Tu piel presenta un nivel bueno en ${name} (Condición Estable). Se observan signos menores de alteración que responden favorablemente a la prevención activa. Es el momento ideal para reforzar la rutina y evitar el avance hacia niveles moderados.`
    } else if (value < 75) {
      evaluation = `Tu piel muestra indicadores moderados en ${name} (Atención Necesaria). Existe una desviación evidente del equilibrio ideal que requiere la introducción de activos específicos y posiblemente ajustes en los hábitos de cuidado diario para revertir la tendencia.`
    } else {
      evaluation = `Tu piel requiere atención intensiva en ${name} (Prioridad Alta). Los niveles indican un compromiso funcional o estructural significativo que debe ser abordado con rigor profesional. La constancia en el tratamiento es crítica para evitar daños a largo plazo.`
    }

    return `${evaluation}\n\n${detailedInfo}`
  }

  const handleAnalysisTabChange = (newTab: number) => {
    setAnalysisTab(newTab)
    const metrics = newTab === 0 ? getSurfaceMetrics() : getDeepMetrics()
    if (metrics.length > 0) {
      const firstMetric = metrics[0]
      appLog('[SkinAnalysisPage] Tab changed, new metric:', {
        tab: newTab === 0 ? 'Superficie' : 'Profundas',
        jcmc: firstMetric.jcmc,
        jcz: firstMetric.jcz,
        jclx: firstMetric.jclx,
        dlcfgjz: firstMetric.dlcfgjz,
        RecommandProjects: firstMetric.RecommandProjects,
        overlayMapping: METRIC_ID_TO_OVERLAY[firstMetric.jclx],
      })
      setSelectedMetric(firstMetric)
    }
  }

  /**
   * Maneja el cambio de tipo de foto con estado de carga
   */
  const handlePhotoTypeSelection = (photoType: string) => {
    if (photoType === selectedPhotoType) return
    setIsImageLoading(true)
    setSelectedPhotoType(photoType)
  }

  /**
   * Obtiene todos los productos recomendados AGRUPADOS por tipo de problema
   */
  const getAllRecommendedProductsGrouped = (mode: RoutineViewMode) => {
    appLog('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    appLog('[Modal] 🔍 INICIO: getAllRecommendedProductsGrouped')
    appLog('[Modal] Modo de rutina:', mode)
    appLog('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

    try {
      const metricMode = mode === 'PERSONALIZADA' ? 'RECOMENDADA' : mode
      const allScores = getAllScores()
      const prioritizedMetrics = getRoutineMetricsForMode(metricMode)

      // ── RECOMENDADA: 1 producto por etapa de rutina, basado en análisis ──
      if (mode === 'RECOMENDADA') {
        if (!accountScopedProductCatalog?.length) return {}

        // Pre-filtrar por marcas seleccionadas antes de puntuar
        const catalogForRec = selectedRoutineBrands.length > 0
          ? accountScopedProductCatalog.filter(p => {
              const brand = resolveProductBrand(p)
              return brand && selectedRoutineBrands.includes(brand)
            })
          : accountScopedProductCatalog
        // Fallback al catálogo completo si el filtro deja todo vacío
        const effectiveCatalog = catalogForRec.length > 0 ? catalogForRec : accountScopedProductCatalog

        // Usar TODAS las métricas del análisis (sin límite de 6) para scoring por etapa
        const allScoredMetrics = allScores.map(m => ({
          ...m,
          routineLevel: getMetricSeverityLevel(m),
          routineValue: toNumberOrNull(m?.jcz) || 0,
          routinePriority: getRoutineMetricPriorityScore(m),
        }))

        const stepGroups = buildRecommendedRoutineByStep(
          effectiveCatalog,
          allScores,
          recommendationRules || [],
          allScoredMetrics
        )
        appLog('[Modal] RECOMENDADA por etapas:', Object.keys(stepGroups).join(', '))
        return stepGroups
      }

      // VERIFICACIÓN INICIAL DE DATOS
      appLog('[Modal] ✓ Verificando datos disponibles...')
      appLog('[Modal]   - report existe:', !!report)
      appLog('[Modal]   - report value:', report ? 'Presente' : 'UNDEFINED/NULL')
      appLog('[Modal]   - productCatalog existe:', !!accountScopedProductCatalog)
      appLog('[Modal]   - productCatalog cantidad:', accountScopedProductCatalog?.length || 0)
      appLog('[Modal]   - recommendationRules existe:', !!recommendationRules)
      appLog('[Modal]   - recommendationRules cantidad:', recommendationRules?.length || 0)
      appLog('[Modal]   - métricas totales integradas:', allScores.length)
      appLog('[Modal]   - métricas priorizadas para rutina:', prioritizedMetrics.length)

      // Validación temprana
      if (!report) {
        console.error('[Modal] ❌ CRÍTICO: report es null/undefined')
        return {}
      }
      if (!accountScopedProductCatalog || accountScopedProductCatalog.length === 0) {
        console.error('[Modal] ❌ CRÍTICO: productCatalog está vacío o undefined')
        return {}
      }
      if (!recommendationRules || recommendationRules.length === 0) {
        console.error('[Modal] ⚠️ WARNING: recommendationRules está vacío')
      }

      if (prioritizedMetrics.length > 0) {
        prioritizedMetrics.forEach((metric: any, index: number) => {
          appLog(
            `[Modal]   Métrica priorizada ${index + 1}: "${metric.jcmc}" · nivel ${metric.routineLevel ?? getMetricSeverityLevel(metric)} · valor ${metric.routineValue ?? metric.jcz}`
          )
        })
      }

      const groupedProducts: GroupedRoutineProducts = {}

      // 1. Recomendaciones por DOSP
      appLog('[Modal] ━━━ PASO 1: DOSP ━━━')
      const dospType = getRecommendationSkinTypeCode()
      appLog('[Modal] DOSP Type extraído:', dospType || 'NO ENCONTRADO')

      if (dospType && allScores.length > 0) {
        appLog('[Modal] Procesando recomendaciones DOSP...')
        try {
            const dospRecs = getRecommendationsByDospType(
              dospType,
              allScores,
              accountScopedProductCatalog,
              undefined // No selected metric
            )
          const normalizedDospRecs = normalizeRoutineDisplayProducts(dospRecs)
          appLog('[Modal] DOSP Recommendations obtenidas:', normalizedDospRecs.length)

          if (normalizedDospRecs.length > 0) {
            groupedProducts['TIPO_DE_PIEL'] = {
              metricName: `Tipo de Piel: ${dospType}`,
              products: normalizedDospRecs,
              priority: Number.MAX_SAFE_INTEGER,
              metricLevel: 5,
              metricValue: 100,
            }
            appLog('[Modal] ✓ Grupo TIPO_DE_PIEL agregado con', normalizedDospRecs.length, 'productos')
          } else {
            appLog('[Modal] ⚠️ DOSP no devolvió productos')
          }
        } catch (error) {
          console.error('[Modal] ❌ ERROR en getRecommendationsByDospType:', error)
        }
      } else {
        appLog('[Modal] ⚠️ DOSP omitido')
        appLog('[Modal]   - dospType existe:', !!dospType)
        appLog('[Modal]   - métricas integradas disponibles:', allScores.length)
      }

      // 2. Recomendaciones por Métricas
      appLog('[Modal] ━━━ PASO 2: MÉTRICAS ━━━')
      if (prioritizedMetrics.length > 0) {
        appLog('[Modal] Procesando', prioritizedMetrics.length, 'métricas priorizadas...')

        prioritizedMetrics.forEach((metric: any, index: number) => {
          appLog(`[Modal] --- Métrica ${index + 1}/${prioritizedMetrics.length} ---`)
          appLog(`[Modal]   Nombre: "${metric.jcmc}"`)
          appLog(`[Modal]   ID (jclx): "${metric.jclx}"`)
          appLog(`[Modal]   Valor (jcz):`, metric.jcz)

          try {
            const metricRecs = selectRecommendedProductsForMetric(
              metric,
              accountScopedProductCatalog,
              recommendationRules,
              allScores,
              [] // Empty fallback products
            )
            const normalizedMetricRecs = normalizeRoutineDisplayProducts(metricRecs)
            const metricPriority = metric.routinePriority ?? getRoutineMetricPriorityScore(metric)
            const metricLevel = metric.routineLevel ?? getMetricSeverityLevel(metric)
            const metricValue = metric.routineValue ?? (toNumberOrNull(metric.jcz) || 0)

            appLog(`[Modal]   Productos obtenidos:`, normalizedMetricRecs.length)

            if (normalizedMetricRecs.length > 0) {
              const metricName = metric.jcmc || 'Problema de piel'
              const metricKey = metric.jclx || metric.jcmc

              appLog(`[Modal]   Agregando al grupo: "${metricKey}"`)

              // Si ya existe un grupo para esta métrica, agregar productos sin duplicar
              if (groupedProducts[metricKey]) {
                appLog(`[Modal]   Grupo "${metricKey}" ya existe, agregando productos únicos...`)
                const existingKeys = new Set(
                  groupedProducts[metricKey].products
                    .map((p) => normalizeLookupKey(p.id) || normalizeLookupKey(p.name))
                    .filter((key) => Boolean(key))
                )
                const beforeCount = groupedProducts[metricKey].products.length
                normalizedMetricRecs.forEach((p) => {
                  const key = normalizeLookupKey(p.id) || normalizeLookupKey(p.name)
                  if (key && !existingKeys.has(key)) {
                    groupedProducts[metricKey].products.push(p)
                    existingKeys.add(key)
                  }
                })
                groupedProducts[metricKey].priority = Math.max(groupedProducts[metricKey].priority ?? 0, metricPriority)
                groupedProducts[metricKey].metricLevel = Math.max(groupedProducts[metricKey].metricLevel ?? 0, metricLevel)
                groupedProducts[metricKey].metricValue = Math.max(groupedProducts[metricKey].metricValue ?? 0, metricValue)
                const afterCount = groupedProducts[metricKey].products.length
                appLog(`[Modal]   Agregados ${afterCount - beforeCount} nuevos productos (antes: ${beforeCount}, después: ${afterCount})`)
              } else {
                groupedProducts[metricKey] = {
                  metricName: metricName,
                  products: normalizedMetricRecs,
                  priority: metricPriority,
                  metricLevel,
                  metricValue,
                }
                appLog(`[Modal]   ✓ Nuevo grupo "${metricKey}" creado con ${normalizedMetricRecs.length} productos`)
              }
            } else {
              appLog(`[Modal]   ⚠️ No se obtuvieron productos para esta métrica`)
            }
          } catch (error) {
            console.error(`[Modal]   ❌ ERROR procesando métrica "${metric.jcmc}":`, error)
          }
        })
      } else {
        console.error('[Modal] ❌ No hay métricas priorizadas disponibles para construir la rutina')
      }

      appLog('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      appLog('[Modal] ✅ RESULTADO FINAL')
      appLog('[Modal] Total de grupos:', Object.keys(groupedProducts).length)
      if (Object.keys(groupedProducts).length > 0) {
        Object.entries(groupedProducts).forEach(([key, group]) => {
          appLog(`[Modal]   - ${key}: "${group.metricName}" (${group.products.length} productos)`)
          group.products.forEach((p, i) => {
            appLog(`[Modal]     ${i + 1}. ${p.name}`)
          })
        })
      } else {
        appLog('[Modal] ⚠️ NO SE CREARON GRUPOS')
      }
      appLog('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

      return groupedProducts

    } catch (error) {
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      console.error('[Modal] ❌❌❌ ERROR CRÍTICO en getAllRecommendedProductsGrouped ❌❌❌')
      console.error('[Modal] Error:', error)
      console.error('[Modal] Stack trace:', (error as Error).stack)
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      return {}
    }
  }

  const groupedProductsCacheRef = useRef<{
    key: string
    results: Partial<Record<RoutineViewMode, ReturnType<typeof getAllRecommendedProductsGrouped>>>
  }>({ key: '', results: {} })

  // Computar productos agrupados con useMemo + cache por modo
  const groupedProductsMemo = useMemo(() => {
    if (!routineModalOpen) return {}
    if (routineViewMode === 'PERSONALIZADA') return {}

    const cacheKey = [
      accountScopedProductCatalog?.length,
      recommendationRules?.length,
      selectedRoutineBrands.join(','),
      allScoresMemo.length,
    ].join('|')

    if (groupedProductsCacheRef.current.key !== cacheKey) {
      groupedProductsCacheRef.current = { key: cacheKey, results: {} }
    }

    if (groupedProductsCacheRef.current.results[routineViewMode]) {
      return groupedProductsCacheRef.current.results[routineViewMode]!
    }

    const result = getAllRecommendedProductsGrouped(routineViewMode)
    groupedProductsCacheRef.current.results[routineViewMode] = result
    return result
  }, [accountScopedProductCatalog, routineModalOpen, routineViewMode, report, recommendationRules, selectedRoutineBrands, allScoresMemo])

  const normalizedCatalogForCustom = useMemo(
    () =>
      accountScopedProductCatalog
        .map((p, i) => normalizeRoutineDisplayProduct(p, i)),
    [accountScopedProductCatalog]
  )

  const groupedProductsWithExtrasMemo = useMemo(() => {
    if (!isAutoRoutineMode(routineViewMode)) return groupedProductsMemo

    const extraNames = extraRoutineProductsByMode[routineViewMode] || []
    if (extraNames.length === 0) return groupedProductsMemo

    const baseProductNames = new Set(
      Object.values(groupedProductsMemo)
        .flatMap((group) => group.products)
        .map((product) => firstNonEmptyString(product?.name, product?.cpmc))
        .filter(Boolean)
    )

    const extraProducts = extraNames
      .map((productName) => normalizedCatalogForCustom.find((product) => product.name === productName))
      .filter((product): product is NonNullable<typeof product> => Boolean(product))
      .filter((product) => !baseProductNames.has(product.name))

    if (extraProducts.length === 0) return groupedProductsMemo

    return {
      ...groupedProductsMemo,
      [ROUTINE_EXTRA_GROUP_KEY]: {
        metricName: 'Agregados',
        products: extraProducts,
        priority: -1,
        metricLevel: 0,
        metricValue: 0,
      },
    }
  }, [extraRoutineProductsByMode, groupedProductsMemo, normalizedCatalogForCustom, routineViewMode])

  const currentExtraRoutineProductNames = useMemo(
    () => (isAutoRoutineMode(routineViewMode) ? extraRoutineProductsByMode[routineViewMode] || [] : []),
    [extraRoutineProductsByMode, routineViewMode]
  )

  const currentExtraRoutineSearchRaw = useMemo(
    () => (isAutoRoutineMode(routineViewMode) ? extraRoutineSearchByMode[routineViewMode] || '' : ''),
    [extraRoutineSearchByMode, routineViewMode]
  )

  const currentExtraRoutineSearch = useMemo(
    () => (isAutoRoutineMode(routineViewMode) ? extraRoutineSearchDebouncedByMode[routineViewMode] || '' : ''),
    [extraRoutineSearchDebouncedByMode, routineViewMode]
  )

  const currentExtraRoutinePickerOpen = useMemo(
    () => (isAutoRoutineMode(routineViewMode) ? extraRoutinePickerOpenByMode[routineViewMode] || false : false),
    [extraRoutinePickerOpenByMode, routineViewMode]
  )

  const brandFilteredExtraRoutineCatalogMemo = useMemo(() => {
    if (!isAutoRoutineMode(routineViewMode)) return []

    return normalizedCatalogForCustom
      .filter((product) => {
        const productName = product.name
        if (!productName) return false

        if (selectedRoutineBrands.length > 0) {
          const brand = resolveProductBrand(product)
          if (!brand || !selectedRoutineBrands.includes(brand)) {
            return false
          }
        }

        return true
      })
  }, [normalizedCatalogForCustom, routineViewMode, selectedRoutineBrands])

  const addableExtraRoutineProductsBaseMemo = useMemo(() => {
    if (!isAutoRoutineMode(routineViewMode)) return []

    const excludedProductNames = new Set([
      ...Object.values(groupedProductsMemo)
        .flatMap((group) => group.products)
        .map((product) => firstNonEmptyString(product?.name, product?.cpmc))
        .filter(Boolean),
      ...currentExtraRoutineProductNames,
    ])

    return brandFilteredExtraRoutineCatalogMemo
      .filter((product) => {
        const productName = product.name
        return Boolean(productName) && !excludedProductNames.has(productName)
      })
      .sort((a, b) => {
        const brandA = firstNonEmptyString(a.brand, resolveProductBrand(a))
        const brandB = firstNonEmptyString(b.brand, resolveProductBrand(b))
        const brandComparison = brandA.localeCompare(brandB, 'es', { sensitivity: 'base' })
        if (brandComparison !== 0) return brandComparison
        return a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
      })
  }, [
    brandFilteredExtraRoutineCatalogMemo,
    currentExtraRoutineProductNames,
    groupedProductsMemo,
    routineViewMode,
  ])

  const addableExtraRoutineProductsMemo = useMemo(() => {
    const normalizedSearch = currentExtraRoutineSearch.trim().toLowerCase()
    if (!normalizedSearch) return addableExtraRoutineProductsBaseMemo

    return addableExtraRoutineProductsBaseMemo.filter((product) =>
      [
        product.name,
        product.brand,
        product.efficacy,
        product.indicators,
      ].some((value) => String(value || '').toLowerCase().includes(normalizedSearch))
    )
  }, [
    addableExtraRoutineProductsBaseMemo,
    currentExtraRoutineSearch,
  ])

  const extraRoutineCatalogSummaryMemo = useMemo(() => {
    const catalogCount = brandFilteredExtraRoutineCatalogMemo.length
    const addedCount = currentExtraRoutineProductNames.length
    const availableCount = addableExtraRoutineProductsBaseMemo.length
    const visibleAvailableCount = addableExtraRoutineProductsMemo.length
    const autoIncludedCount = Math.max(0, catalogCount - availableCount - addedCount)

    return {
      catalogCount,
      addedCount,
      availableCount,
      visibleAvailableCount,
      autoIncludedCount,
      isSearchActive: Boolean(currentExtraRoutineSearch.trim()),
    }
  }, [
    addableExtraRoutineProductsBaseMemo,
    addableExtraRoutineProductsMemo,
    brandFilteredExtraRoutineCatalogMemo,
    currentExtraRoutineProductNames,
    currentExtraRoutineSearch,
  ])

  const brandAwareGroupedProductsMemo = useMemo(() => {
    if (selectedRoutineBrands.length === 0 || routineViewMode === 'PERSONALIZADA') return groupedProductsWithExtrasMemo

    const allowedBrands = new Set(selectedRoutineBrands)
    const entries = Object.entries(groupedProductsWithExtrasMemo).map(([key, group]) => {
      const brandedProducts = group.products.filter((product) => {
        const brand = resolveProductBrand(product)
        return brand && allowedBrands.has(brand)
      })

      return [
        key,
        {
          ...group,
          products: brandedProducts,
        },
      ] as const
    })

    return Object.fromEntries(entries)
  }, [groupedProductsWithExtrasMemo, routineViewMode, selectedRoutineBrands])

  const groupedRoutineProductsMemo = useMemo(
    () =>
      getLimitedGroupedProductsByMode(brandAwareGroupedProductsMemo, routineViewMode, {
        preserveEmptyGroups: selectedRoutineBrands.length > 0 && routineViewMode !== 'PERSONALIZADA',
      }),
    [brandAwareGroupedProductsMemo, routineViewMode, selectedRoutineBrands]
  )

  const routineProductsInViewMemo = useMemo(() => {
    const seen = new Set<string>()
    const products: any[] = []

    Object.values(groupedRoutineProductsMemo).forEach((group) => {
      group.products.forEach((product) => {
        const key =
          normalizeLookupKey(product?.id) ||
          normalizeLookupKey(product?.name) ||
          normalizeLookupKey(product?.cpmc)

        if (!key || seen.has(key)) return
        seen.add(key)
        products.push(product)
      })
    })

    return products
  }, [groupedRoutineProductsMemo])

  const enabledRoutineBrands = useMemo(() => {
    if (isFarmaciaAccount) return [farmaciaAllowedBrand]

    // Collect all brands from the current view's products
    const sourceProducts =
      routineViewMode === 'PERSONALIZADA'
        ? normalizedCatalogForCustom
        : Object.values(groupedProductsWithExtrasMemo).flatMap((group) => group.products);

    const brandsInView = new Set(
      sourceProducts
        .map((product) => resolveProductBrand(product))
        .filter((b): b is CanonicalBrand => Boolean(b))
    );
    
    // We ALWAYS enable canonical brands so the user can filter by them anytime
    // We also enable any other brands found in the products of the current view
    const allEnabled = new Set([...CANONICAL_BRANDS, ...brandsInView]);
    
    return Array.from(allEnabled).sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));
  }, [farmaciaAllowedBrand, groupedProductsWithExtrasMemo, isFarmaciaAccount, normalizedCatalogForCustom, routineViewMode])

  const availableRoutineBrands = isFarmaciaAccount ? [farmaciaAllowedBrand] : CANONICAL_BRANDS

  const filteredCatalogForCustom = useMemo(() => {
    const brandFilteredCatalog =
      selectedRoutineBrands.length === 0
        ? normalizedCatalogForCustom
        : normalizedCatalogForCustom.filter((product) => {
            const brand = resolveProductBrand(product)
            return brand && selectedRoutineBrands.includes(brand)
          })

    if (!customProductSearchDebounced) return brandFilteredCatalog
    const lower = customProductSearchDebounced.toLowerCase()
    return brandFilteredCatalog.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(lower) ||
        (p.brand || '').toLowerCase().includes(lower) ||
        (p.efficacy || '').toLowerCase().includes(lower) ||
        (p.indicators || '').toLowerCase().includes(lower)
    )
  }, [normalizedCatalogForCustom, customProductSearchDebounced, selectedRoutineBrands])

  const visibleCustomCatalog = useMemo(
    () => filteredCatalogForCustom.slice(0, customCatalogRenderLimit),
    [filteredCatalogForCustom, customCatalogRenderLimit]
  )

  const handleAddExtraRoutineProduct = useCallback((product: any) => {
    if (!isAutoRoutineMode(routineViewMode)) return

    const productName = firstNonEmptyString(product?.name, product?.cpmc)
    if (!productName) return

    setExtraRoutineProductsByMode((prev) => {
      if (prev[routineViewMode].includes(productName)) return prev
      return {
        ...prev,
        [routineViewMode]: [...prev[routineViewMode], productName],
      }
    })

    setSelectedRoutineProducts((prev) => (prev.includes(productName) ? prev : [...prev, productName]))
  }, [routineViewMode])

  const handleRemoveExtraRoutineProduct = useCallback((productName: string, targetMode?: RoutineAutoViewMode) => {
    const modeToUpdate = targetMode || (isAutoRoutineMode(routineViewMode) ? routineViewMode : null)
    if (!modeToUpdate || !productName) return

    setExtraRoutineProductsByMode((prev) => ({
      ...prev,
      [modeToUpdate]: prev[modeToUpdate].filter((item) => item !== productName),
    }))

    setSelectedRoutineProducts((prev) => prev.filter((item) => item !== productName))
  }, [routineViewMode])

  useEffect(() => {
    if (!routineModalOpen) return

    const availableGroupKeys = Object.keys(groupedRoutineProductsMemo)

    setExpandedRoutineGroupsByMode((prev) => {
      const currentModeExpanded = prev[routineViewMode] || []

      if (currentModeExpanded.length === 0) {
        return {
          ...prev,
          [routineViewMode]: availableGroupKeys,
        }
      }

      const stillVisible = currentModeExpanded.filter((key) => availableGroupKeys.includes(key))
      const newKeys = availableGroupKeys.filter((key) => !stillVisible.includes(key))
      const nextExpanded = [...stillVisible, ...newKeys]

      const hasChanged =
        nextExpanded.length !== currentModeExpanded.length ||
        nextExpanded.some((value, index) => value !== currentModeExpanded[index])

      if (!hasChanged) return prev

      return {
        ...prev,
        [routineViewMode]: nextExpanded,
      }
    })
  }, [routineModalOpen, routineViewMode, groupedRoutineProductsMemo])

  useEffect(() => {
    if (routineModalOpen) return

    routineSelectionInitializedByModeRef.current = createRoutineViewModeRecord(() => false)
  }, [routineModalOpen])

  useEffect(() => {
    if (!routineModalOpen) return
    if (routineViewMode === 'PERSONALIZADA') {
      return
    }

    if (routineSelectionInitializedByModeRef.current[routineViewMode]) {
      return
    }

    // Auto-select all products once per mode when the modal session starts.
    const allNames = routineProductsInViewMemo.map((p) => p?.name).filter(Boolean) as string[]
    if (allNames.length === 0) return

    setSelectedRoutineProducts(allNames)
    routineSelectionInitializedByModeRef.current[routineViewMode] = true
  }, [routineModalOpen, routineViewMode, routineProductsInViewMemo])

  useEffect(() => {
    if (!routineModalOpen) return
    if (routineViewMode !== 'PERSONALIZADA') return

    if (routineSelectionInitializedByModeRef.current.PERSONALIZADA) {
      return
    }

    // En la vista personalizada, el usuario siempre empieza desde 0 seleccionados.
    setSelectedRoutineProducts([])
    routineSelectionInitializedByModeRef.current.PERSONALIZADA = true
  }, [routineModalOpen, routineViewMode])

  useEffect(() => {
    if (!routineModalOpen) return

    setSelectedRoutineBrands((prev) => prev.filter((brand) => enabledRoutineBrands.some((item) => item === brand)))
  }, [enabledRoutineBrands, routineModalOpen])

  useEffect(() => {
    if (!isFarmaciaAccount) return

    setSelectedRoutineBrands([farmaciaAllowedBrand])
  }, [farmaciaAllowedBrand, isFarmaciaAccount])

  useEffect(() => {
    if (!routineModalOpen || routineViewMode !== 'PERSONALIZADA' || selectedRoutineBrands.length === 0) return

    const visibleNames = new Set(filteredCatalogForCustom.map((product) => product.name).filter(Boolean))
    setSelectedRoutineProducts((prev) => prev.filter((productName) => visibleNames.has(productName)))
  }, [filteredCatalogForCustom, routineModalOpen, routineViewMode, selectedRoutineBrands])

  useEffect(() => {
    if (!routineModalOpen || routineViewMode !== 'PERSONALIZADA') return
    setCustomCatalogRenderLimit(60)
  }, [routineModalOpen, routineViewMode, customProductSearch, selectedRoutineBrands])

  const expandedRoutineGroupsForCurrentView = expandedRoutineGroupsByMode[routineViewMode] || []

  const setRoutineProductSelection = useCallback((productName: string, shouldSelect: boolean) => {
    if (!productName) return

    setSelectedRoutineProducts((prev) => {
      const alreadySelected = prev.includes(productName)

      if (shouldSelect) {
        return alreadySelected ? prev : [...prev, productName]
      }

      return alreadySelected ? prev.filter((name) => name !== productName) : prev
    })
  }, [])

  const toggleRoutineProductSelection = useCallback((productName: string) => {
    if (!productName) return

    setSelectedRoutineProducts((prev) =>
      prev.includes(productName)
        ? prev.filter((name) => name !== productName)
        : [...prev, productName]
    )
  }, [])

  /**
   * Carga una imagen y la convierte a base64
   * Estrategia 1: Proxy del backend (bypasa CORS del servidor Aliyun OSS)
   * Estrategia 2 (fallback): <img> + Canvas directo
   */
  const loadImageAsBase64 = async (imageUrl: string): Promise<string | null> => {
    if (!imageUrl) return null
    appLog('[PDF] 🖼️ Cargando imagen:', imageUrl.slice(0, 80))

    // ─── Estrategia 1: Proxy del backend ──────────────────────────────────────
    try {
      const proxyUrl = `${API_ENDPOINTS.PROXY_IMAGE}?url=${encodeURIComponent(imageUrl)}`
      const _ctrl1 = new AbortController(); setTimeout(() => _ctrl1.abort(), 8000)
      const res = await fetch(proxyUrl, { signal: _ctrl1.signal })
      if (res.ok) {
        const json = await res.json()
        if (json.success && json.dataUrl) {
          appLog('[PDF] ✅ Imagen cargada vía proxy del backend')
          return json.dataUrl
        }
      }
    } catch (proxyErr) {
      console.warn('[PDF] ⚠️ Proxy falló, intentando directo:', (proxyErr as Error).message)
    }

    // ─── Estrategia 2: <img crossOrigin> + Canvas ──────────────────────────────
    return new Promise((resolve) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      let settled = false
      const timeoutId = window.setTimeout(() => {
        if (settled) return
        settled = true
        console.warn('[PDF] ⚠️ Timeout cargando imagen (sin imagen en PDF)')
        resolve(null)
      }, 7000)

      img.onload = () => {
        if (settled) return
        try {
          const canvas = document.createElement('canvas')
          canvas.width = img.naturalWidth || img.width
          canvas.height = img.naturalHeight || img.height
          const ctx = canvas.getContext('2d')
          if (!ctx) {
            settled = true
            window.clearTimeout(timeoutId)
            resolve(null)
            return
          }
          ctx.drawImage(img, 0, 0)
          const dataUrl = canvas.toDataURL('image/png')
          appLog('[PDF] ✅ Imagen cargada vía canvas directo')
          settled = true
          window.clearTimeout(timeoutId)
          resolve(dataUrl)
        } catch (_e) {
          console.warn('[PDF] ⚠️ Canvas tainted, sin imagen')
          settled = true
          window.clearTimeout(timeoutId)
          resolve(null)
        }
      }

      img.onerror = () => {
        if (settled) return
        console.warn('[PDF] ⚠️ No se pudo cargar imagen (sin imagen en PDF)')
        settled = true
        window.clearTimeout(timeoutId)
        resolve(null)
      }

      img.src = imageUrl
    })
  }

  const buildRoutineFilename = (): string => {
    const rawName = (clientInfo?.xm || 'paciente').toString()
    const safeName = rawName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40) || 'paciente'

    const now = new Date()
    const date = now.toISOString().split('T')[0]
    const hh = String(now.getHours()).padStart(2, '0')
    const mm = String(now.getMinutes()).padStart(2, '0')
    const ss = String(now.getSeconds()).padStart(2, '0')

    return `rutina_${safeName}_${date}_${hh}${mm}${ss}.pdf`
  }

  const escapeHtml = (value: unknown): string =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')

  const truncateRoutineText = (value: unknown, maxLength: number): string => {
    const normalizedValue = String(value ?? '').replace(/\s+/g, ' ').trim()
    if (!normalizedValue || normalizedValue.length <= maxLength) return normalizedValue

    const slicedValue = normalizedValue.slice(0, maxLength)
    const safeCutIndex = slicedValue.lastIndexOf(' ')
    const finalValue = safeCutIndex > Math.floor(maxLength * 0.6) ? slicedValue.slice(0, safeCutIndex) : slicedValue
    return `${finalValue.trim()}...`
  }

  const chunkRoutineProducts = <T,>(items: T[], chunkSize: number): T[][] => {
    if (chunkSize <= 0) return [items]

    const chunks: T[][] = []
    for (let index = 0; index < items.length; index += chunkSize) {
      chunks.push(items.slice(index, index + chunkSize))
    }
    return chunks
  }

  const ROUTINE_QR_OPTIONS = {
    width: 300,
    margin: 2,
    errorCorrectionLevel: 'H' as const,
    color: {
      dark: BRAND_FUCHSIA,
      light: '#FFFFFF',
    },
  }

  const isMobileRoutineClient = (): boolean =>
    /Android|iPhone|iPad|iPod|Mobile|wv/i.test(navigator.userAgent || '')

  const shouldAutoDownloadRoutinePdf = (): boolean =>
    !isMobileRoutineClient()

  type AndroidPdfBridge = {
    openPdf?: (url: string) => void
    isAvailable?: () => boolean
  }

  const getAndroidPdfBridge = (): AndroidPdfBridge | null => {
    if (typeof window === 'undefined') return null

    const bridge = (window as Window & { AndroidPdfBridge?: AndroidPdfBridge }).AndroidPdfBridge
    if (!bridge || typeof bridge.openPdf !== 'function') {
      return null
    }

    try {
      if (typeof bridge.isAvailable === 'function' && !bridge.isAvailable()) {
        return null
      }
    } catch (error) {
      console.warn('[PDF] ⚠️ No se pudo consultar AndroidPdfBridge:', error)
      return null
    }

    return bridge
  }

  const openPdfInsideMobileApp = (url: string): boolean => {
    const bridge = getAndroidPdfBridge()
    if (!bridge) {
      return false
    }

    try {
      bridge.openPdf?.(url)
      return true
    } catch (error) {
      console.warn('[PDF] ⚠️ No se pudo abrir el PDF dentro de la app:', error)
      return false
    }
  }

  const buildRoutinePublicUrl = (filename: string): string =>
    new URL(getPdfUrl(filename), window.location.origin).toString()

  const buildRoutineQrDataUrl = (url: string): Promise<string> =>
    QRCode.toDataURL(url, ROUTINE_QR_OPTIONS)

  const uploadRoutinePdfBase64 = async ({
    pdfBase64,
    filename,
    patientData,
    timeoutMs,
  }: {
    pdfBase64: string
    filename: string
    patientData: { xm?: string; nl?: string | number; fecha: string }
    timeoutMs: number
  }): Promise<string | null> => {
    try {
      const controller = new AbortController()
      const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs)
      const serverResponse = await fetch(API_ENDPOINTS.GENERAR_RUTINA, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          pdfBase64,
          filename,
          patientData,
        }),
      })
      window.clearTimeout(timeoutId)

      if (!serverResponse.ok) {
        const errorText = await serverResponse.text()
        console.warn(`[PDF] ⚠️ Falló guardado en servidor (${serverResponse.status}):`, errorText)
        return null
      }

      const json = await serverResponse.json()
      return json?.success ? String(json.url || '') : null
    } catch (error) {
      console.warn('[PDF] ⚠️ Servidor no disponible, solo descarga local:', (error as Error).message)
      return null
    }
  }

  /**
   * Genera PDF de la rutina personalizada con QR code
   * Descarga directamente en el browser; guarda en servidor si está disponible
   */
  const generateRoutinePDF = async (selectedProducts: any[]) => {
    try {
      setIsGeneratingPDF(true)
      appLog('[PDF] 📄 Iniciando generación de PDF MEJORADO...')
      appLog('[PDF] Productos seleccionados:', selectedProducts.length)
      const completeSkinResults = getCompleteSkinResults()
      const { canonicalSkinTypeText, canonicalSkinTypeCode } = getCanonicalSkinTypeInfo(completeSkinResults)
      const integratedMetrics = getIntegratedMetrics()
      const topCritical = getTopCriticalMetrics()
      const filename = buildRoutineFilename()
      const predictedPublicUrl = buildRoutinePublicUrl(filename)
      const qrDataUrl = await buildRoutineQrDataUrl(predictedPublicUrl)
      const isMobileOrWebView = isMobileRoutineClient()
      const uploadTimeoutMs = 120000
      const normalizedSelectedProducts = normalizeRoutineDisplayProducts(selectedProducts)
      const sortedRoutineProducts = [...normalizedSelectedProducts].sort((a, b) => {
        const stepA = getProductRoutineStep(a)
        const stepB = getProductRoutineStep(b)
        const indexA = stepA ? ROUTINE_STEP_ORDER_LIST.indexOf(stepA as any) : Infinity
        const indexB = stepB ? ROUTINE_STEP_ORDER_LIST.indexOf(stepB as any) : Infinity
        return indexA - indexB
      })
      let pdf: jsPDF
      let routineProductsForState: any[] = sortedRoutineProducts

      // Cargar foto del paciente
      const patientPhotoUrl = getCurrentAnalysisImage()
      let patientPhotoBase64: string | null = null
      if (patientPhotoUrl) {
        try {
          patientPhotoBase64 = await loadImageAsBase64(patientPhotoUrl)
        } catch (e) {
          console.warn('[PDF] No se pudo cargar foto del paciente')
        }
      }

      // Cargar logo de marca para encabezado PDF (embebido para evitar fallos de carga)
      let pdfBrandLogoBase64: string | null = null
      if (branding.pdfLogoPath) {
        try {
          const absoluteLogoUrl = new URL(branding.pdfLogoPath, window.location.origin).toString()
          pdfBrandLogoBase64 = await loadImageAsBase64(absoluteLogoUrl)
        } catch (logoError) {
          console.warn('[PDF] ⚠️ No se pudo cargar el logo de marca para el PDF:', logoError)
        }
      }

      // ============================================
      // 1. CARGAR TODAS LAS IMÁGENES A BASE64
      // ============================================
      appLog('[PDF] 🖼️ Cargando imágenes de productos...')
      const productsWithImages = await Promise.all(
        sortedRoutineProducts.map(async (product) => ({
          ...product,
          imageBase64: product.image ? await loadImageAsBase64(product.image) : null
        }))
      )
      appLog('[PDF] ✅ Imágenes cargadas:', productsWithImages.filter(p => p.imageBase64).length)
      routineProductsForState = productsWithImages

      // ============================================
      // 3. CREAR ELEMENTO HTML CON TEMPLATE MEJORADO
      // ============================================
      const routineElement = document.createElement('div')
      routineElement.style.width = '210mm'
      routineElement.style.padding = '25px'
      routineElement.style.backgroundColor = '#ffffff'
      routineElement.style.color = '#333333'
      routineElement.style.fontFamily = "'Arial', sans-serif"
      routineElement.style.position = 'absolute'
      routineElement.style.left = '-9999px'
      routineElement.style.top = '0'

      // ============================================
      // 3a. ORDENAR PRODUCTOS POR ETAPA DE RUTINA
      // ============================================
      const sortedProductsWithImages = [...productsWithImages].sort((a, b) => {
        const stepA = getProductRoutineStep(a)
        const stepB = getProductRoutineStep(b)
        const indexA = stepA ? ROUTINE_STEP_ORDER_LIST.indexOf(stepA as any) : Infinity
        const indexB = stepB ? ROUTINE_STEP_ORDER_LIST.indexOf(stepB as any) : Infinity
        return indexA - indexB
      })

      const routineProductsPerPage = 2
      const productPages = chunkRoutineProducts(sortedProductsWithImages, routineProductsPerPage)
      const canAttachSummaryToLastProductPage =
        productPages.length > 0 && (productPages[productPages.length - 1]?.length ?? 0) <= 2
      const metricPages = chunkRoutineProducts(integratedMetrics, 24)
      const normalizedMetricPages = metricPages.length > 0 ? metricPages : [[]]
      const reportStaticPageCount = 2 + normalizedMetricPages.length // intro + métricas + plan
      const productPageStartNumber = reportStaticPageCount + 1

      const renderProductCard = (product: any) => `
        <article class="product-card">
          <div class="product-image">
            ${product.imageBase64
              ? `<img src="${product.imageBase64}" alt="${escapeHtml(product.name || 'Producto')}" />`
              : '<span class="product-no-image">Sin imagen</span>'}
          </div>
          <div class="product-content">
            <h3 class="product-name">${escapeHtml(product.name || 'Producto')}</h3>
            <div class="product-meta">
              ${product.indicators ? `<p class="product-indicator"><strong>Indicador:</strong> ${escapeHtml(product.indicators)}</p>` : ''}
              ${product.efficacy ? `<p class="product-efficacy"><strong>Función:</strong> ${escapeHtml(product.efficacy)}</p>` : ''}
              ${product.usage ? `<p class="product-usage"><strong>Uso:</strong> ${escapeHtml(truncateRoutineText(product.usage, 260))}</p>` : ''}
            </div>
          </div>
        </article>
      `

      const renderSummaryBlock = () => `
        <section class="summary-block">
          <h4>Indicaciones Generales</h4>
          <ul>
            <li>Aplicar los productos en el orden recomendado para mejores resultados.</li>
            <li>Utilizar diariamente, preferiblemente mañana y noche.</li>
            <li>Realizar prueba de sensibilidad antes de aplicar en toda la cara.</li>
            <li>Consultar con especialista si se presentan reacciones adversas.</li>
          </ul>
        </section>
        <section class="qr-block">
          <img src="${qrDataUrl}" alt="QR de rutina" />
          <p>Escanea el código QR para descargar o compartir esta rutina.</p>
          <p class="qr-footnote">Generado el: ${escapeHtml(new Date().toLocaleString('es-ES'))} | ${escapeHtml(branding.reportTagline)}</p>
        </section>
      `

      const renderSeverityColor = (level: number) => {
        if (level >= 5) return '#ef4444'
        if (level === 4) return '#f97316'
        if (level === 3) return '#eab308'
        if (level === 2) return '#22c55e'
        return '#16a34a'
      }

      const pdfLogoHtml = pdfBrandLogoBase64
        ? `<img src="${pdfBrandLogoBase64}" alt="${escapeHtml(branding.reportBrandName)}" class="brand-logo" />`
        : `<span>${escapeHtml(branding.reportBrandName)}</span>`

      const renderReportPages = () => `
        <!-- PÁGINA 1: Perfil del paciente + Resumen -->
        <section class="pdf-page">
          <header class="pdf-header pdf-header-main">
            <div class="brand-mark">
              ${pdfLogoHtml}
            </div>
            <h1>RUTINA PERSONALIZADA</h1>
            <p>Análisis de Piel - Recomendaciones Personalizadas</p>
          </header>

          <section class="report-patient-info">
            ${patientPhotoBase64 ? `<img src="${patientPhotoBase64}" alt="Foto del paciente" class="report-patient-photo" />` : ''}
            <div class="report-patient-details">
              <h2>${escapeHtml(clientInfo?.xm || 'Paciente')}</h2>
              <p><strong>Edad:</strong> ${escapeHtml(String(clientInfo?.nl || clientInfo?.age || 'N/A'))} años</p>
              ${report?.PredictAge ? `<p><strong>Edad de la piel:</strong> <span style="color:#A0227D;font-weight:700;">${escapeHtml(String(report.PredictAge))} años</span></p>` : ''}
              <p><strong>Género:</strong> ${escapeHtml(clientInfo?.xb === '2' || clientInfo?.xb === 'F' ? 'Femenino' : clientInfo?.xb === '1' || clientInfo?.xb === 'M' ? 'Masculino' : 'N/A')}</p>
              <p><strong>Fecha:</strong> ${escapeHtml(new Date().toLocaleDateString('es-ES'))}</p>
            </div>
          </section>

          <section class="report-skin-type">
            <h3>Tipo de Piel</h3>
            <div class="report-skin-type-content">
              <span class="report-skin-code">${escapeHtml(canonicalSkinTypeCode || '')}</span>
              <p>${escapeHtml(canonicalSkinTypeText)}</p>
            </div>
            ${report?.PredictAge ? `
            <div style="margin-top:10px;padding:10px 16px;background:#f9f0f6;border-left:4px solid #A0227D;border-radius:4px;display:flex;align-items:center;gap:12px;">
              <span style="font-size:1.5rem;">🧬</span>
              <div>
                <p style="margin:0;font-size:0.78rem;color:#666;">Edad biológica de la piel</p>
                <p style="margin:0;font-size:1.4rem;font-weight:800;color:#A0227D;">${escapeHtml(String(report.PredictAge))} años</p>
              </div>
              ${(clientInfo?.nl || clientInfo?.age) ? `
              <div style="margin-left:auto;text-align:right;">
                <p style="margin:0;font-size:0.78rem;color:#666;">Edad cronológica</p>
                <p style="margin:0;font-size:1.1rem;font-weight:600;color:#333;">${escapeHtml(String(clientInfo?.nl || clientInfo?.age))} años</p>
              </div>` : ''}
            </div>` : ''}
          </section>

          <section class="report-summary">
            <h3>Resumen del Análisis</h3>
            <p>${escapeHtml(completeSkinResults.summaryText)}</p>
          </section>

          ${topCritical.length > 0 ? `
          <section class="report-critical">
            <h3>Top ${topCritical.length} Áreas Críticas</h3>
            <div class="report-critical-items">
              ${topCritical.map((m) => `
                <div class="report-critical-item">
                  <span class="report-critical-name">${escapeHtml(m.jcmc || '')}</span>
                  <span class="report-critical-value" style="color: ${renderSeverityColor(getMetricLevel(m))}">${Math.round(parseFloat(m.jcz))}/100 · ${getSeverityLabel(getMetricLevel(m))}</span>
                </div>
              `).join('')}
            </div>
          </section>
          ` : ''}
        </section>

        ${normalizedMetricPages.map((metricChunk, metricPageIndex) => `
          <section class="pdf-page">
            <header class="pdf-header pdf-header-compact">
              <div>
                <h2>Métricas de Informes Integrados</h2>
                <p>Detalle completo de indicadores y severidad</p>
              </div>
              <span class="page-badge">Página ${metricPageIndex + 2}</span>
            </header>

            <section class="report-metrics report-metrics-page">
              <h3>Métricas de Informes Integrados</h3>
              <p class="report-metrics-scale">Escala de severidad: I (óptimo) a V (crítico)</p>
              <div class="report-metrics-grid">
                ${metricChunk.length > 0 ? metricChunk.map((m) => `
                  <div class="report-metric-card">
                    <div class="report-metric-header">
                      <span class="report-metric-name">${escapeHtml(m.jcmc || '')}</span>
                      <span class="report-metric-level" style="background: ${renderSeverityColor(m.level)}">${'I'.repeat(m.level)}</span>
                    </div>
                    <div class="report-metric-bar-bg">
                      <div class="report-metric-bar" style="width: ${Math.min(100, m.value)}%; background: ${renderSeverityColor(m.level)}"></div>
                    </div>
                    <span class="report-metric-value">${Math.round(m.value)}/100 · ${getSeverityLabel(m.level)}</span>
                  </div>
                `).join('') : '<p class="report-metrics-empty">No hay métricas disponibles.</p>'}
              </div>
            </section>
          </section>
        `).join('')}

        <!-- PLAN DE ACCIÓN -->
        <section class="pdf-page">
          <header class="pdf-header pdf-header-compact">
            <div>
              <h2>Plan de Acción</h2>
              <p>Guía de cuidado personalizada para tu tipo de piel</p>
            </div>
            <span class="page-badge">Página ${normalizedMetricPages.length + 2}</span>
          </header>

          <section class="action-plan">
            <div class="action-plan-section">
              <h3 class="action-plan-title action-plan-title-week">📋 ESTA SEMANA</h3>
              <ul class="action-plan-list">
                <li><span class="action-check">✓</span> Cambiar a limpiador suave sin jabón</li>
                <li><span class="action-check">✓</span> Añadir protección solar (SPF 30+) diariamente</li>
                <li><span class="action-check">✓</span> Introducir sérum específico para tu tipo de piel</li>
              </ul>
            </div>

            <div class="action-plan-section">
              <h3 class="action-plan-title action-plan-title-month">📆 PRÓXIMAS 4 SEMANAS</h3>
              <ul class="action-plan-list">
                <li><span class="action-check">✓</span> Mantener rutina consistente mañana y noche</li>
                <li><span class="action-check">✓</span> Exfoliación suave 1-2 veces por semana</li>
                <li><span class="action-check">✓</span> Hidratación profunda 2-3 veces por semana</li>
              </ul>
            </div>

            <div class="action-plan-followup">
              <h3 class="action-plan-title action-plan-title-followup">🔄 SEGUIMIENTO</h3>
              <p>Hacer otra medición en 4-6 semanas para evaluar progreso y ajustar rutina según sea necesario.</p>
            </div>

            <div class="action-plan-section">
              <h3 class="action-plan-title action-plan-title-tips">💡 INDICACIONES GENERALES</h3>
              <ul class="action-plan-list">
                <li><span class="action-check">✓</span> Aplicar los productos en el orden recomendado para mejores resultados</li>
                <li><span class="action-check">✓</span> Utilizar diariamente, preferiblemente mañana y noche</li>
                <li><span class="action-check">✓</span> Realizar prueba de sensibilidad antes de aplicar en toda la cara</li>
                <li><span class="action-check">✓</span> Consultar con especialista si se presentan reacciones adversas</li>
              </ul>
            </div>
          </section>
        </section>
      `

      const renderPageHeader = (pageIndex: number) => `
            <header class="pdf-header pdf-header-compact">
              <div>
                <h2>${pageIndex === 0 ? 'Productos Recomendados' : 'Productos Recomendados'}</h2>
                <p>${pageIndex === 0 ? 'Rutina personalizada para tu tipo de piel' : 'Continuación de la rutina personalizada'}</p>
              </div>
              <span class="page-badge">Página ${pageIndex + productPageStartNumber}</span>
            </header>
          `

      const renderProductPage = (products: any[], pageIndex: number, includeSummary: boolean) => {
        // Agrupar productos por etapa de rutina en esta página
        const groupedByStep: Record<string, any[]> = {}
        products.forEach((product) => {
          const step = getProductRoutineStep(product) || 'OTROS'
          if (!groupedByStep[step]) groupedByStep[step] = []
          groupedByStep[step].push(product)
        })

        // Renderizar cada grupo de productos con su encabezado de etapa
        const stepsInPage = ROUTINE_STEP_ORDER_LIST.filter(step => groupedByStep[step])
        const productsSections = stepsInPage
          .map((step) => {
            const stepLabel = ROUTINE_STEP_DISPLAY_LABELS[step] || step
            return `
              <div class="routine-step-section">
                <h4 class="routine-step-title">${escapeHtml(stepLabel)}</h4>
                <div class="products-grid">
                  ${groupedByStep[step].map((product) => renderProductCard(product)).join('')}
                </div>
              </div>
            `
          })
          .join('')

        return `
          <section class="pdf-page ${includeSummary ? 'pdf-page-with-summary' : ''}">
            ${renderPageHeader(pageIndex)}
            <section class="products-section">
              <h3 class="products-title">PRODUCTOS RECOMENDADOS (${sortedProductsWithImages.length})</h3>
              ${productsSections}
            </section>
            ${includeSummary ? renderSummaryBlock() : '<div class="page-spacer"></div>'}
          </section>
        `
      }

      const productPagesHtml = productPages
        .map((pageProducts, pageIndex) =>
          renderProductPage(
            pageProducts,
            pageIndex,
            canAttachSummaryToLastProductPage && pageIndex === productPages.length - 1
          )
        )
        .join('')

      const summaryPageHtml =
        canAttachSummaryToLastProductPage
          ? ''
          : `
            <section class="pdf-page pdf-page-summary-only">
              <header class="pdf-header pdf-header-compact">
                <div>
                  <h2>Indicaciones Finales</h2>
                  <p>Cierre de la rutina personalizada</p>
                </div>
                <span class="page-badge">Página ${productPages.length + productPageStartNumber}</span>
              </header>
              ${renderSummaryBlock()}
            </section>
          `

      routineElement.innerHTML = `
        <style>
          .pdf-page {
            width: 210mm;
            height: 297mm;
            box-sizing: border-box;
            padding: 16mm 14mm 14mm;
            background: #ffffff;
            color: #333333;
            display: flex;
            flex-direction: column;
            gap: 10px;
          }
          .pdf-page + .pdf-page {
            margin-top: 8mm;
          }
          .pdf-header {
            border-bottom: 2px solid ${BRAND_FUCHSIA_SOFT};
            padding-bottom: 8px;
          }
          .pdf-header-main {
            text-align: center;
            border-bottom: 3px solid ${BRAND_FUCHSIA};
            padding-bottom: 12px;
          }
          .brand-mark {
            display: flex;
            justify-content: center;
            align-items: center;
            margin-bottom: 12px;
          }
          .brand-mark span {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 52mm;
            height: 20mm;
            background: ${BRAND_FUCHSIA};
            color: #ffffff;
            border-radius: 3mm;
            font-family: 'Times New Roman', serif;
            font-size: 18pt;
            letter-spacing: 2.4mm;
            padding-left: 2.4mm;
            box-sizing: border-box;
          }
          .brand-logo {
            width: 96mm;
            height: auto;
            max-width: 96mm;
            object-fit: contain;
            display: block;
          }
          .pdf-header-main h1 {
            font-size: 21pt;
            color: ${BRAND_FUCHSIA};
            margin: 0 0 5px 0;
          }
          .pdf-header-main p,
          .pdf-header-compact p {
            margin: 0;
            color: #666666;
            font-size: 10.5pt;
          }
          .pdf-header-compact {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 10px;
          }
          .pdf-header-compact h2 {
            margin: 0 0 3px 0;
            color: ${BRAND_FUCHSIA};
            font-size: 16pt;
          }
          .page-badge {
            background: ${BRAND_FUCHSIA_SOFT};
            color: ${BRAND_FUCHSIA};
            border: 1px solid rgba(168, 50, 110, 0.25);
            border-radius: 999px;
            font-size: 9.5pt;
            font-weight: 700;
            padding: 5px 10px;
            white-space: nowrap;
          }
          .patient-summary {
            display: flex;
            justify-content: space-between;
            gap: 16px;
            font-size: 10.5pt;
            padding-top: 2px;
          }
          .patient-summary p {
            margin: 3px 0;
          }
          .patient-summary-right {
            text-align: right;
          }
          .products-section {
            flex: 1;
            display: flex;
            flex-direction: column;
            min-height: 0;
          }
          .products-title {
            margin: 2px 0 8px 0;
            color: ${BRAND_FUCHSIA};
            font-size: 14pt;
          }
          .routine-step-section {
            margin: 6px 0;
            width: 100%;
            display: flex;
            flex-direction: column;
          }
          .routine-step-title {
            margin: 4px 0 5px 0;
            color: ${BRAND_FUCHSIA};
            font-size: 11pt;
            font-weight: 700;
            border-bottom: 1px solid ${BRAND_FUCHSIA_SOFT};
            padding-bottom: 2px;
            width: 100%;
          }
          .products-grid {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 4mm;
            align-content: start;
            width: 100%;
          }
          .product-card {
            border: 1.4px solid ${BRAND_FUCHSIA};
            border-radius: 4mm;
            padding: 9px;
            background: #ffffff;
            display: flex;
            flex-direction: column;
            min-height: 0;
            box-shadow: 0 0 0 0.6px rgba(168, 50, 110, 0.04);
            width: 83mm;
            max-width: 100%;
            flex: 0 0 83mm;
          }
          .product-image {
            width: 100%;
            height: 33mm;
            background: #f4f4f4;
            border-radius: 3mm;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            margin-bottom: 8px;
          }
          .product-image img {
            width: 100%;
            height: 100%;
            object-fit: contain;
            display: block;
          }
          .product-no-image {
            color: #9a9a9a;
            font-size: 9pt;
          }
          .product-content {
            display: flex;
            flex-direction: column;
            gap: 7px;
          }
          .product-name {
            margin: 0;
            font-size: 10.8pt;
            line-height: 1.28;
            font-weight: 700;
            color: #333333;
            padding-bottom: 6px;
            border-bottom: 1px solid #e6e6e6;
            min-height: 22px;
          }
          .product-meta {
            display: flex;
            flex-direction: column;
            gap: 4px;
          }
          .product-meta p {
            margin: 0;
            font-size: 8pt;
            line-height: 1.48;
          }
          .product-indicator {
            color: #888888;
          }
          .product-efficacy {
            color: #16a34a;
          }
          .product-usage {
            color: #565656;
          }
          .summary-block {
            background: ${BRAND_FUCHSIA_SOFT};
            border-left: 3px solid ${BRAND_FUCHSIA};
            border-radius: 3mm;
            padding: 10px 12px;
          }
          .summary-block h4 {
            margin: 0 0 8px 0;
            color: ${BRAND_FUCHSIA};
            font-size: 11.5pt;
          }
          .summary-block ul {
            margin: 0;
            padding-left: 16px;
            color: #666666;
            font-size: 8.6pt;
            line-height: 1.55;
          }
          .qr-block {
            text-align: center;
            border-top: 1.5px solid ${BRAND_FUCHSIA_SOFT};
            padding-top: 10px;
          }
          .qr-block img {
            width: 24mm;
            height: 24mm;
            display: block;
            margin: 0 auto 6px;
          }
          .qr-block p {
            margin: 3px 0;
            color: #8a8a8a;
            font-size: 8pt;
          }
          .qr-footnote {
            font-size: 7.2pt !important;
            color: #b0b0b0 !important;
          }
          .page-spacer {
            height: 1px;
          }
          .pdf-page-summary-only {
            justify-content: space-between;
          }

          /* ===== REPORT PAGE STYLES ===== */
          .report-patient-info {
            display: flex;
            align-items: center;
            gap: 16px;
            padding: 12px 0;
            border-bottom: 1.5px solid #e6e6e6;
          }
          .report-patient-photo {
            width: 28mm;
            height: 28mm;
            border-radius: 50%;
            object-fit: cover;
            border: 2px solid ${BRAND_FUCHSIA};
          }
          .report-patient-details h2 {
            margin: 0 0 4px 0;
            font-size: 16pt;
            color: #333;
          }
          .report-patient-details p {
            margin: 2px 0;
            font-size: 9.5pt;
            color: #555;
          }
          .report-skin-type {
            padding: 8px 0;
          }
          .report-skin-type h3,
          .report-summary h3,
          .report-critical h3,
          .report-metrics h3 {
            margin: 0 0 6px 0;
            font-size: 12pt;
            color: ${BRAND_FUCHSIA};
            border-bottom: 1.5px solid ${BRAND_FUCHSIA_SOFT};
            padding-bottom: 4px;
          }
          .report-skin-type-content {
            display: flex;
            align-items: center;
            gap: 12px;
          }
          .report-skin-code {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: ${BRAND_FUCHSIA};
            color: #fff;
            font-weight: 700;
            font-size: 14pt;
            padding: 6px 14px;
            border-radius: 6px;
            letter-spacing: 1.5px;
          }
          .report-skin-type-content p {
            margin: 0;
            font-size: 10pt;
            color: #444;
          }
          .report-summary p {
            margin: 4px 0 0 0;
            font-size: 9pt;
            line-height: 1.5;
            color: #444;
          }
          .report-critical {
            padding: 6px 0;
          }
          .report-critical-items {
            display: flex;
            flex-direction: column;
            gap: 5px;
          }
          .report-critical-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 5px 10px;
            background: #fdf2f8;
            border-radius: 4px;
            border-left: 3px solid ${BRAND_FUCHSIA};
          }
          .report-critical-name {
            font-weight: 700;
            font-size: 9.5pt;
            color: #333;
          }
          .report-critical-value {
            font-weight: 600;
            font-size: 9pt;
          }
          .report-metrics {
            padding: 4px 0;
          }
          .report-metrics-page {
            flex: 1;
            display: flex;
            flex-direction: column;
            min-height: 0;
          }
          .report-metrics-scale {
            margin: 0 0 6px 0;
            font-size: 9pt;
            color: #888;
          }
          .report-metrics-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            align-content: start;
          }
          .report-metrics-empty {
            grid-column: 1 / -1;
            margin: 6px 0 0 0;
            font-size: 9pt;
            color: #777;
          }
          .report-metric-card {
            border: 1px solid #e6e6e6;
            border-radius: 6px;
            padding: 9px 10px;
            background: #fafafa;
          }
          .report-metric-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 5px;
          }
          .report-metric-name {
            font-size: 10pt;
            font-weight: 700;
            color: #333;
          }
          .report-metric-level {
            font-size: 8pt;
            font-weight: 700;
            color: #fff;
            padding: 2px 8px;
            border-radius: 3px;
          }
          .report-metric-bar-bg {
            width: 100%;
            height: 6px;
            background: #e6e6e6;
            border-radius: 2px;
            margin-bottom: 4px;
          }
          .report-metric-bar {
            height: 100%;
            border-radius: 2px;
          }
          .report-metric-value {
            font-size: 8.5pt;
            color: #666;
          }

          /* ===== ACTION PLAN STYLES ===== */
          .action-plan {
            display: flex;
            flex-direction: column;
            gap: 14px;
            flex: 1;
          }
          .action-plan-section {
            background: #fdf2f8;
            border-radius: 4mm;
            padding: 12px 16px;
            border-left: 4px solid ${BRAND_FUCHSIA};
          }
          .action-plan-title {
            margin: 0 0 8px 0;
            font-size: 12pt;
            font-weight: 700;
          }
          .action-plan-title-week { color: #16a34a; }
          .action-plan-title-month { color: #7c3aed; }
          .action-plan-title-followup { color: #2563eb; }
          .action-plan-title-tips { color: ${BRAND_FUCHSIA}; }
          .action-plan-list {
            margin: 0;
            padding: 0;
            list-style: none;
          }
          .action-plan-list li {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 10pt;
            color: #444;
            padding: 4px 0;
            line-height: 1.4;
          }
          .action-check {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            background: #10b981;
            color: #fff;
            font-size: 10pt;
            font-weight: 700;
            flex-shrink: 0;
          }
          .action-plan-followup {
            background: #f0f4ff;
            border-radius: 4mm;
            padding: 12px 16px;
            border-left: 4px solid #2563eb;
          }
          .action-plan-followup p {
            margin: 0;
            font-size: 10pt;
            color: #444;
            line-height: 1.5;
          }
        </style>
        ${renderReportPages()}
        ${productPagesHtml}
        ${summaryPageHtml}
      `

      document.body.appendChild(routineElement)
      try {
        // Esperar a que las imágenes base64 se rendericen
        await new Promise(resolve => setTimeout(resolve, 350))

        // ============================================
        // 4. CONVERTIR A CANVAS Y PDF (MULTI-PÁGINA POR PÁGINAS REALES)
        // ============================================
        appLog('[PDF] 🎨 Convirtiendo páginas HTML a PDF...')
        pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4',
          compress: true
        })

        const pdfWidth = pdf.internal.pageSize.getWidth()
        const pdfHeight = pdf.internal.pageSize.getHeight()
        const pageElements = Array.from(routineElement.querySelectorAll('.pdf-page')) as HTMLDivElement[]
        let pageCount = 0
        const pdfRenderScale = isMobileOrWebView
          ? Math.max(1.25, Math.min(1.6, (window.devicePixelRatio || 1) * 0.9))
          : Math.max(1.55, Math.min(2.1, (window.devicePixelRatio || 1) * 1.05))

        for (const pageElement of pageElements) {
          const canvas = await html2canvas(pageElement, {
            scale: pdfRenderScale,
            useCORS: true,
            allowTaint: false,
            backgroundColor: '#ffffff',
            logging: false,
            windowWidth: Math.ceil(pageElement.scrollWidth),
            windowHeight: Math.ceil(pageElement.scrollHeight),
          })

          const context = canvas.getContext('2d')
          if (context) {
            context.imageSmoothingEnabled = true
            context.imageSmoothingQuality = 'high'
          }

          const pageImgData = canvas.toDataURL('image/jpeg', 0.94)
          if (pageCount > 0) {
            pdf.addPage()
          }
          pdf.addImage(pageImgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'MEDIUM')
          pageCount += 1

          canvas.width = 1
          canvas.height = 1
          pageElement.remove()
          await new Promise((resolve) => window.setTimeout(resolve, 16))
        }

        appLog(`[PDF] 📄 PDF paginado en ${pageCount} página(s)`)
      } finally {
        if (document.body.contains(routineElement)) {
          document.body.removeChild(routineElement)
        }
      }

      // ============================================
      // 5. DESCARGA DIRECTA EN EL BROWSER
      // ============================================
      const pdfBlob = pdf.output('blob')
      const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' })
      setRoutinePdfFile(pdfFile)

      if (shouldAutoDownloadRoutinePdf()) {
        appLog('[PDF] 💾 Descargando PDF en el browser:', filename)
        pdf.save(filename)
      } else {
        appLog('[PDF] 📲 En móvil se omite la descarga automática; se prioriza el enlace público directo')
      }

      // ============================================
      // 6. INTENTAR GUARDAR EN SERVIDOR (opcional)
      // ============================================
      const pdfBase64 = pdf.output('datauristring')
      const pdfPublicUrl = await uploadRoutinePdfBase64({
        pdfBase64,
        filename,
        patientData: {
          xm: clientInfo?.xm,
          nl: clientInfo?.nl,
          fecha: new Date().toISOString(),
        },
        timeoutMs: uploadTimeoutMs,
      })
      if (pdfPublicUrl) {
        appLog('[PDF] ✅ PDF también guardado en servidor:', pdfPublicUrl)
      }

      // ============================================
      // 7. GENERAR QR (solo si existe URL real del servidor)
      // ============================================
      let qrFinalDataUrl: string | null = qrDataUrl
      if (pdfPublicUrl) {
        appLog('[PDF] 🔲 Generando QR...')
        qrFinalDataUrl = await buildRoutineQrDataUrl(pdfPublicUrl)
      } else {
        console.warn('[PDF] ⚠️ Sin URL pública definitiva: se usará QR provisional')
      }

      // ============================================
      // 8. ACTUALIZAR ESTADO Y MOSTRAR MODAL
      // ============================================
      setRoutinePdfUrl(pdfPublicUrl || 'local')
      setRoutineCreated(routineProductsForState)
      setIsGeneratingPDF(false)

      appLog('[PDF] ✅ ¡PDF generado exitosamente!')

      return { pdfUrl: pdfPublicUrl || 'local', qrUrl: qrFinalDataUrl }

    } catch (error) {
      console.error('[PDF] ❌ Error generando PDF:', error)
      setIsGeneratingPDF(false)
      alert('Error al generar el PDF: ' + (error as Error).message)
      return null
    }
  }

  const openPdfUrl = (url: string, options?: { revokeAfterMs?: number }) => {
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')
    try {
      if (isMobile) {
        if (openPdfInsideMobileApp(url)) {
          return
        }

        // Mobile browser fallback when the page is opened outside the app.
        window.location.href = url
      } else {
        // Desktop: open in new tab
        const w = window.open(url, '_blank', 'noopener,noreferrer')
        if (!w) {
          // Popup blocked – fallback to same-tab navigation
          window.location.href = url
        }
      }
    } finally {
      if (options?.revokeAfterMs) {
        setTimeout(() => URL.revokeObjectURL(url), options.revokeAfterMs)
      }
    }
  }

  const fileToBase64 = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer()
    let binary = ''
    const bytes = new Uint8Array(arrayBuffer)
    const chunkSize = 0x8000
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
    }
    return `data:application/pdf;base64,${btoa(binary)}`
  }

  const ensureRoutinePdfPublicUrl = async (): Promise<string | null> => {
    if (routinePdfUrl && routinePdfUrl !== 'local') return routinePdfUrl
    if (!routinePdfFile) return null
    try {
      const pdfBase64 = await fileToBase64(routinePdfFile)
      const url = await uploadRoutinePdfBase64({
        pdfBase64,
        filename: routinePdfFile.name,
        patientData: {
          xm: clientInfo?.xm,
          nl: clientInfo?.nl,
          fecha: new Date().toISOString(),
        },
        timeoutMs: 120000,
      })

      if (url) {
        setRoutinePdfUrl(url)
        const qrUrl = await buildRoutineQrDataUrl(url)
        setRoutineQrUrl(qrUrl)
      }

      return url
    } catch { return null }
  }

  const handleOpenRoutinePdf = () => {
    // All navigation must happen SYNCHRONOUSLY within the user gesture context.
    // Chrome mobile blocks window.location.href if called after any await.

    // Priority 1: HTTP server URL already saved → open directly (most reliable on mobile)
    if (routinePdfUrl && routinePdfUrl !== 'local') {
      if (isMobileRoutineClient() && openPdfInsideMobileApp(routinePdfUrl)) {
        return
      }

      openPdfUrl(routinePdfUrl)
      return
    }

    // Priority 2: PDF file in memory → create blob URL immediately (synchronous)
    if (routinePdfFile) {
      if (isMobileRoutineClient()) {
        alert('La rutina aun se esta publicando. Espera unos segundos y vuelve a tocar "Abrir PDF".')
        ensureRoutinePdfPublicUrl().catch(() => {})
        return
      }

      const blobUrl = URL.createObjectURL(routinePdfFile)
      openPdfUrl(blobUrl, { revokeAfterMs: 120_000 })
      // Upload to server silently in background so next open uses HTTP URL
      ensureRoutinePdfPublicUrl()
        .catch(() => {})
      return
    }

    alert('No se encontró el archivo PDF. Genera la rutina de nuevo.')
  }

  // Pre-cargar todas las imágenes para que el cambio sea instantáneo
  useEffect(() => {
    if (photos?.Yxcjs && photos.Yxcjs.length > 0) {
      photos.Yxcjs.forEach((photo) => {
        const img = new Image()
        img.src = getImageUrlWithQuality(photo.yx_dz)
      })
    }
  }, [photos])

  // Get metric configuration with API data
  const getMetricConfig = (metric: any): MetricConfig => {
    const metricName = metric?.jcmc || ''
    const metricId = metric?.jclx || ''

    // Get overlay configuration from jclx mapping
    const overlayConfig = METRIC_ID_TO_OVERLAY[metricId] || {
      overlayType: 'NONE',
      overlayColor: 'transparent',
      category: 'superficie',
    }

    // Get base config from METRIC_CONFIGS (for default products)
    let baseConfig = METRIC_CONFIGS[metricName]
    if (!baseConfig) {
      // Try partial match
      const configKey = Object.keys(METRIC_CONFIGS).find((key) => metricName.toLowerCase().includes(key.toLowerCase()))
      if (configKey) {
        baseConfig = METRIC_CONFIGS[configKey]
      }
    }

    // Recomendación estricta por métrica seleccionada (TAB Análisis).
    const metricSpecificProducts = selectRecommendedProductsForMetric(
      metric,
      accountScopedProductCatalog,
      recommendationRules,
      getAllScores(),
      baseConfig?.products || []
    )
    const normalizedProducts = normalizeRoutineDisplayProducts(metricSpecificProducts || [])

    // Generate tags based on metric name and type
    const tags = [metricName]
    if (overlayConfig.overlayType !== 'NONE') {
      tags.push(overlayConfig.overlayType)
    }
    if (metricName.includes('Mancha') || metricName.includes('UV')) {
      tags.push('Pigmento UV')
    }
    if (metricName.includes('Acné')) {
      tags.push('Acné UV', 'Diagrama termodinámico')
    }

    return {
      name: metricName,
      overlayType: overlayConfig.overlayType as any,
      overlayColor: overlayConfig.overlayColor,
      overlayDesc: getOverlayDescription(overlayConfig.overlayType, overlayConfig.overlayColor),
      tags,
      products: normalizedProducts.filter((product) =>
        !isFarmaciaAccount || resolveProductBrand(product) === farmaciaAllowedBrand
      ),
    }
  }

  // Get overlay description
  const getOverlayDescription = (overlayType: string, overlayColor: string): string => {
    switch (overlayType) {
      case 'LINES':
        return 'Líneas amarillas muestran arrugas detectadas'
      case 'DOTS':
        return 'Puntos rojos indican poros dilatados detectados'
      case 'HEATMAP':
        return 'Mapa de calor muestra intensidad (verde bajo, rojo alto)'
      case 'SPOTS':
        return overlayColor === '#9333EA' ? 'Manchas moradas indican daño UV profundo' : 'Manchas indican acumulación de pigmento'
      default:
        return 'Imagen natural sin overlay'
    }
  }

  const completeSkinResults = useMemo(() => getCompleteSkinResults(), [measurement, report])
  const {
    canonicalSkinTypeCode,
    canonicalSkinTypeDescription,
    canonicalSkinTypeText,
    canonicalActiveCodes,
    canonicalPredominantCode,
  } = useMemo(() => getCanonicalSkinTypeInfo(completeSkinResults), [completeSkinResults])
  const canonicalActiveCodesKey = canonicalActiveCodes.join('')

  useEffect(() => {
    if (selectedSkinType && !canonicalActiveCodes.includes(selectedSkinType)) {
      setSelectedSkinType(null)
    }
  }, [selectedSkinType, canonicalActiveCodes, canonicalActiveCodesKey])

  if (error) {
    return (
      <Box sx={{ p: 3, bgcolor: '#100A10', minHeight: '100vh' }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={handleBack}>
          Volver
        </Button>
      </Box>
    )
  }

  if (loading) {
    return (
      <Box sx={{ p: 3, bgcolor: '#100A10', minHeight: '100vh' }}>
        <Skeleton variant="rectangular" height={600} sx={{ bgcolor: '#1C1120' }} />
      </Box>
    )
  }

  return (
    <Box className="skin-analysis-page" sx={{ minHeight: '100vh', bgcolor: PANEL_BG_DARK }}>
      {/* Override CSS: Personalizada card grid fix */}
      <style>{`
        .skin-analysis-page .personalizada-card.MuiBox-root {
          display: grid !important;
          grid-template-columns: 28px 75px minmax(0, 1fr) !important;
          grid-template-areas: "check image content" !important;
          align-items: start !important;
          width: 100% !important;
          flex-direction: unset !important;
        }
        .skin-analysis-page .personalizada-card .MuiCheckbox-root {
          grid-area: check !important;
          align-self: start !important;
          width: auto !important;
        }
        .skin-analysis-page .personalizada-card .personalizada-image.MuiBox-root {
          grid-area: image !important;
          width: 75px !important;
          min-width: 75px !important;
          max-width: 75px !important;
          height: 75px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          flex-direction: column !important;
        }
        .skin-analysis-page .personalizada-card .personalizada-content.MuiBox-root {
          grid-area: content !important;
          width: auto !important;
          min-width: 0 !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: flex-start !important;
        }
        .skin-analysis-page .personalizada-card .personalizada-content .MuiBox-root {
          width: auto !important;
          align-items: flex-start !important;
        }
        @media (min-width: 600px) {
          .skin-analysis-page .personalizada-card.MuiBox-root {
            grid-template-columns: 32px 120px minmax(0, 1fr) !important;
          }
          .skin-analysis-page .personalizada-card .personalizada-image.MuiBox-root {
            width: 120px !important;
            min-width: 120px !important;
            max-width: 120px !important;
            height: 100px !important;
          }
        }
      `}</style>
      {/* Header - Sticky */}
      <Paper
        sx={{
          p: 0.5,
          borderRadius: 0,
          bgcolor: PANEL_BG,
          borderBottom: `1px solid ${PANEL_BORDER}`,
          position: 'sticky',
          top: 0, // Parent AppLayout already handles Topbar spacer
          zIndex: 1100,
        }}
      >
        <Box sx={{ position: 'relative', minHeight: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Button
            variant="text"
            startIcon={<ArrowBackIcon />}
            onClick={handleBack}
            size="small"
            sx={{
              color: MUTED_TEXT,
              py: 0,
              position: 'absolute',
              left: 0,
              minWidth: 0,
              px: { xs: 0.5, sm: 1 },
            }}
          >
            Volver
          </Button>
          <Typography
            variant="caption"
            sx={{
              color: MUTED_TEXT,
              fontWeight: 'bold',
              textAlign: 'center',
              px: { xs: 10, sm: 12 },
              width: '100%',
              display: 'block',
            }}
          >
            Sistema de Análisis de Piel
          </Typography>
          <Button
            variant="text"
            size="small"
            onClick={() => setIsFullscreen(true)}
            sx={{
              color: MUTED_TEXT,
              py: 0,
              px: { xs: 0.5, sm: 1 },
              minWidth: 0,
              position: 'absolute',
              right: 0,
              '&:hover': { color: '#00BCD4' },
            }}
            title="Pantalla completa"
          >
            <FullscreenIcon fontSize="small" />
          </Button>
        </Box>
      </Paper>

      {/* Fullscreen Overlay Container */}
      <Box
        sx={{
          ...(isFullscreen && {
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 1300,
            bgcolor: PANEL_BG_DARK,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            transition: 'all 0.3s ease',
          }),
        }}
      >
        {/* Navigation Tabs - Sticky below Header */}
        <Paper
          sx={{
            borderRadius: 0,
            bgcolor: PANEL_BG,
            position: 'sticky',
            top: isFullscreen ? 0 : 32,
            zIndex: 1099,
            borderBottom: `1px solid ${PANEL_BORDER}`,
          }}
        >
          <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              allowScrollButtonsMobile
              sx={{
                flex: 1,
                minHeight: { xs: 50, md: 60 },
                '& .MuiTab-root': {
                  color: MUTED_TEXT,
                  minWidth: { xs: 92, sm: 110, md: 160 },
                  fontSize: { xs: '0.64rem', sm: '0.72rem', md: '0.85rem' },
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                  '&.Mui-selected': {
                    color: BRAND_FUCHSIA,
                  },
                },
                '& .MuiTabs-flexContainer': {
                  justifyContent: { xs: 'center', sm: 'center' },
                },
                '& .MuiTabs-indicator': {
                  bgcolor: BRAND_FUCHSIA,
                  height: 3,
                },
                '& .MuiTabs-scrollButtons': {
                  color: BRAND_FUCHSIA,
                }
              }}
            >
              <Tab icon={<ImageIcon />} label="Multi-Espectro" iconPosition="start" />
              <Tab icon={<AssessmentIcon />} label="Análisis" iconPosition="start" />
              <Tab icon={<FaceIcon />} label="Tipo Piel" iconPosition="start" />
              <Tab icon={<DescriptionIcon />} label="Informe" iconPosition="start" />
              <Tab icon={<FaceIcon />} label="Simulación 3D" iconPosition="start" />
              <Tab icon={<FaceIcon />} label="Predicción" iconPosition="start" />
            </Tabs>
            {isFullscreen && (
              <Button
                variant="text"
                size="small"
                onClick={() => setIsFullscreen(false)}
                sx={{
                  color: MUTED_TEXT,
                  minWidth: 0,
                  px: 1.5,
                  py: 0,
                  flexShrink: 0,
                  '&:hover': { color: '#ef5350' },
                  transition: 'color 0.2s',
                }}
                title="Salir de pantalla completa"
              >
                <FullscreenExitIcon fontSize="small" />
              </Button>
            )}
          </Box>
        </Paper>

        {/* Tab Content */}
        <Box sx={{ p: 1 }}>
          {/* TAB 1: Visualización de imagen */}
          {/* TAB 1: Visualización de imagen */}
          <TabPanel value={activeTab} index={0}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '100%',
                maxWidth: 1200, // Increased from 800
                margin: '0 auto',
              }}
            >
              <Paper
                elevation={0}
                sx={{
                  width: '100%',
                  p: { xs: 1, md: 2 },
                  bgcolor: 'rgba(26, 35, 50, 0.4)',
                  borderRadius: 4,
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {photos?.Yxcjs && photos.Yxcjs.length > 0 ? (
                  <>
                    {/* Main Image Stage */}
                    <Box
                      sx={{
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'center',
                        mb: 3,
                        position: 'relative',
                      }}
                    >
                      <Fade in key={selectedPhotoType}>
                        <Box
                          sx={{
                            position: 'relative',
                            maxWidth: { xs: '100%', md: 720, lg: 820 },
                            width: '100%',
                            borderRadius: 3,
                            overflow: 'hidden',
                            boxShadow: '0 20px 80px rgba(0,0,0,0.8)',
                            border: '2px solid rgba(255,255,255,0.05)',
                            bgcolor: '#000',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Box
                            sx={{
                              width: '100%',
                              minHeight: { xs: '36vh', md: '54vh' }, // Previene colapso y saltos de scroll
                              bgcolor: '#000',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              position: 'relative',
                            }}
                          >
                            {isImageLoading && (
                              <Box
                                sx={{
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  bgcolor: 'rgba(0,0,0,0.5)',
                                  zIndex: 1,
                                }}
                              >
                                <CircularProgress size={40} sx={{ color: BRAND_FUCHSIA }} />
                              </Box>
                            )}
                            <Box
                              component="img"
                              src={getCurrentPhotoUrl()}
                              alt={getPhotoTypeLabel(selectedPhotoType)}
                              onLoad={() => setIsImageLoading(false)}
                              sx={{
                                width: '100%',
                                height: 'auto',
                                maxHeight: '70vh',
                                objectFit: 'contain',
                                display: 'block',
                                opacity: isImageLoading ? 0.3 : 1,
                                transition: 'opacity 0.3s ease, transform 0.5s ease',
                              }}
                            />
                          </Box>
                          {/* Overlay Label inside photo - Top Left Badge */}
                          <Box
                            sx={{
                              position: 'absolute',
                              top: 12,
                              left: 12, // Moved from right to left
                              bgcolor: 'rgba(0,0,0,0.7)',
                              backdropFilter: 'blur(8px)',
                              color: '#fff',
                              px: 1.2,
                              py: 0.6,
                              borderRadius: '6px',
                              fontSize: '0.65rem',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.8,
                              border: '1px solid rgba(255,255,255,0.15)',
                              zIndex: 2,
                              boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                              pointerEvents: 'none',
                            }}
                          >
                            <FaceIcon sx={{ fontSize: 12 }} />
                            <Typography
                              variant="caption"
                              sx={{
                                fontSize: 'inherit',
                                fontWeight: 'bold',
                                textTransform: 'uppercase',
                                letterSpacing: 0.5,
                              }}
                            >
                              Frente
                            </Typography>
                          </Box>
                        </Box>
                      </Fade>
                    </Box>

                    {/* Horizontal Thumbnail Strip (Navbar) - native div to avoid MUI overrides */}
                    <div
                      className="thumbnail-strip-navbar"
                      style={{
                        width: '100%',
                        marginTop: 8,
                        paddingBottom: 8,
                        paddingLeft: 16,
                        paddingRight: 16,
                        display: 'flex',
                        flexDirection: 'row',
                        flexWrap: 'nowrap',
                        justifyContent: 'flex-start',
                        alignItems: 'center',
                        gap: 12,
                        overflowX: 'auto',
                        boxSizing: 'border-box',
                      }}
                    >
                      {photos.Yxcjs.sort((a, b) => a.jlsx - b.jlsx).map((photo) => {
                        const photoInfo = ANALYZED_PHOTOS_INFO[photo.gplx] || {
                          label: photo.gplx,
                          description: 'Análisis',
                        }
                        const isSelected = selectedPhotoType === photo.gplx

                        return (
                          <div
                            key={photo.gplx}
                            onClick={() => handlePhotoTypeSelection(photo.gplx)}
                            style={{
                              flex: '0 0 90px',
                              width: 90,
                              minWidth: 90,
                              maxWidth: 90,
                              cursor: 'pointer',
                              textAlign: 'center',
                              opacity: isSelected ? 1 : 0.6,
                              transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                              transition: 'all 0.3s ease',
                            }}
                          >
                            <div
                              style={{
                                width: 90,
                                height: 65,
                                borderRadius: 8,
                                overflow: 'hidden',
                                border: isSelected ? `2.5px solid ${BRAND_FUCHSIA}` : '1px solid rgba(255,255,255,0.15)',
                                boxShadow: isSelected ? '0 0 15px rgba(160,34,125,0.4)' : 'none',
                                marginBottom: 6,
                                backgroundColor: '#000',
                                flexShrink: 0,
                              }}
                            >
                              <img
                                src={getImageUrlWithQuality(photo.yx_dz)}
                                alt={photoInfo.label}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover',
                                  display: 'block',
                                }}
                              />
                            </div>
                            <span
                              style={{
                                color: isSelected ? BRAND_FUCHSIA : '#FFFFFF',
                                fontSize: '0.58rem',
                                fontWeight: isSelected ? 700 : 400,
                                display: 'block',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                lineHeight: 1.2,
                                textTransform: 'uppercase',
                                letterSpacing: 0.5,
                                fontFamily: 'inherit',
                              }}
                            >
                              {photoInfo.label}
                            </span>
                          </div>
                        )
                      })}
                    </div>

                  </>
                ) : (
                  <Alert severity="info" sx={{ width: '100%' }}>
                    Sin imágenes disponibles
                  </Alert>
                )}
              </Paper>
            </Box>
          </TabPanel>

          {/* TAB 2: Análisis de la piel */}
          <TabPanel value={activeTab} index={1}>
            {/* Analysis Sub-tabs */}
            <Paper
              sx={{
                p: 3,
                bgcolor: PANEL_BG,
                borderRadius: 3,
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
              }}
            >
              <ButtonGroup fullWidth sx={{ mb: 3 }}>
                <Button
                  variant={analysisTab === 0 ? 'contained' : 'outlined'}
                  onClick={() => handleAnalysisTabChange(0)}
                  size="large"
                  sx={{
                    bgcolor: analysisTab === 0 ? BRAND_FUCHSIA : 'transparent',
                    color: analysisTab === 0 ? '#FFFFFF' : MUTED_TEXT,
                    borderColor: PANEL_BORDER,
                    '&:hover': {
                      bgcolor: analysisTab === 0 ? BRAND_FUCHSIA : PANEL_TINT,
                    },
                  }}
                >
                  Superficie
                </Button>
                <Button
                  variant={analysisTab === 1 ? 'contained' : 'outlined'}
                  onClick={() => handleAnalysisTabChange(1)}
                  size="large"
                  sx={{
                    bgcolor: analysisTab === 1 ? BRAND_FUCHSIA : 'transparent',
                    color: analysisTab === 1 ? '#FFFFFF' : MUTED_TEXT,
                    borderColor: PANEL_BORDER,
                    '&:hover': {
                      bgcolor: analysisTab === 1 ? BRAND_FUCHSIA : branding.accentSoft,
                    },
                  }}
                >
                  Profundas (Sebo)
                </Button>
              </ButtonGroup>

              {/* Metric Buttons */}
              <Box sx={{
                mb: 3,
                display: 'grid',
                gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)' },
                gap: 1,
              }}>
                {getCurrentMetrics().map((metric: any, index: number) => (
                  <Button
                    key={index}
                    variant={selectedMetric === metric ? 'contained' : 'outlined'}
                    onClick={() => setSelectedMetric(metric)}
                    fullWidth
                    sx={{
                      borderRadius: 3,
                      px: { xs: 1, sm: 2 },
                      py: { xs: 1.2, sm: 1 },
                      fontSize: { xs: '0.8rem', sm: '0.875rem' },
                      bgcolor: selectedMetric === metric ? BRAND_FUCHSIA : 'rgba(255,255,255,0.05)',
                      color: selectedMetric === metric ? '#FFFFFF' : MUTED_TEXT,
                      borderColor: PANEL_BORDER,
                      fontWeight: selectedMetric === metric ? 'bold' : 'normal',
                      transition: 'all 0.2s ease',
                      textTransform: 'none',
                      '&:hover': {
                        bgcolor: selectedMetric === metric ? BRAND_FUCHSIA : branding.accentSoft,
                      },
                    }}
                  >
                    {metric.jcmc}
                  </Button>
                ))}
              </Box>

              {/* Metric Details */}
              {selectedMetric && (
                <Fade in key={selectedMetric.jcmc}>
                  <Box>
                    <Typography variant="h6" sx={{ color: '#FFFFFF', mb: 3, textAlign: 'center' }}>
                      {selectedMetric.jcmc} - Indicadores cuantitativos
                    </Typography>

                    <Grid
                      container
                      spacing={{ xs: 2, md: 1.5 }}
                      className="skin-analysis-content"
                      sx={{ maxWidth: { md: 1120, lg: 1200 }, mx: 'auto' }}
                    >
                      {/* Image with Overlay */}
                      <Grid size={{ xs: 12, md: 5 }} className="skin-analysis-image-column">
                        {(() => {
                          const config = getMetricConfig(selectedMetric)
                          return (
                            <Box>
                              {/* Image Container - Centered */}
                              <Box
                                className="skin-analysis-image-wrapper"
                                sx={{
                                  display: 'flex',
                                  justifyContent: { xs: 'center', md: 'flex-end' },
                                  alignItems: 'center',
                                  width: '100%',
                                  mb: 3,
                                  pr: { md: 1.5 },
                                }}
                              >
                                <Box
                                  className="skin-analysis-image-container"
                                  onClick={() => setZoomModalOpen(true)}
                                  sx={{
                                    position: 'relative',
                                    width: { xs: 300, md: 360, lg: 400 },
                                    maxWidth: '100%',
                                    margin: '0 auto',
                                    borderRadius: 2,
                                    overflow: 'hidden',
                                    border: `3px solid ${config.overlayColor === 'transparent' ? 'rgba(212,84,138,0.25)' : config.overlayColor}`,
                                    boxShadow: `0 8px 32px ${config.overlayColor}40`,
                                    cursor: 'zoom-in',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                      transform: 'scale(1.02)',
                                      boxShadow: `0 12px 48px ${config.overlayColor}60`,
                                    },
                                  }}
                                >
                                  <Box
                                    className="skin-analysis-image"
                                    component="img"
                                    src={getCurrentAnalysisImage() || '/placeholder-skin.png'}
                                    alt={selectedMetric.jcmc}
                                    sx={{
                                      width: '100%',
                                      height: 'auto',
                                      minHeight: { xs: '400px', md: '470px', lg: '520px' },
                                      objectFit: 'contain',
                                      display: 'block',
                                    }}
                                    onError={(e: any) => {
                                      console.error('[MainImage] Failed to load:', getCurrentAnalysisImage())
                                      console.error('[MainImage] Error event:', e)
                                    }}
                                    onLoad={(e: any) => {
                                      appLog('[MainImage] ✅ Loaded successfully!')
                                      appLog('[MainImage] Natural dimensions:', e.target.naturalWidth, 'x', e.target.naturalHeight)
                                      appLog('[MainImage] Display dimensions:', e.target.width, 'x', e.target.height)
                                    }}
                                  />

                                  {/* ❌ Overlay Layer DISABLED - API returns image with analysis already drawn */}
                                  {/*
                              {config.overlayType !== 'NONE' && (
                                <Box
                                  sx={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '100%',
                                    height: '100%',
                                    pointerEvents: 'none',
                                  }}
                                >
                                  {config.overlayType === 'LINES' && (
                                    <svg width="100%" height="100%" style={{ position: 'absolute' }}>
                                      <line x1="30%" y1="25%" x2="45%" y2="35%" stroke={config.overlayColor} strokeWidth="3" opacity="0.8" />
                                      <line x1="55%" y1="25%" x2="70%" y2="35%" stroke={config.overlayColor} strokeWidth="3" opacity="0.8" />
                                      <line x1="40%" y1="45%" x2="60%" y2="45%" stroke={config.overlayColor} strokeWidth="2" opacity="0.7" />
                                      <line x1="35%" y1="55%" x2="50%" y2="65%" stroke={config.overlayColor} strokeWidth="2" opacity="0.7" />
                                      <line x1="50%" y1="55%" x2="65%" y2="65%" stroke={config.overlayColor} strokeWidth="2" opacity="0.7" />
                                    </svg>
                                  )}

                                  {config.overlayType === 'DOTS' && (
                                    <svg width="100%" height="100%" style={{ position: 'absolute' }}>
                                      {[...Array(25)].map((_, i) => (
                                        <circle
                                          key={i}
                                          cx={`${Math.random() * 80 + 10}%`}
                                          cy={`${Math.random() * 80 + 10}%`}
                                          r={Math.random() * 4 + 2}
                                          fill={config.overlayColor}
                                          opacity={Math.random() * 0.4 + 0.5}
                                        />
                                      ))}
                                    </svg>
                                  )}

                                  {config.overlayType === 'HEATMAP' && (
                                    <Box
                                      sx={{
                                        width: '100%',
                                        height: '100%',
                                        background: `radial-gradient(circle at 50% 40%, rgba(255,0,0,0.3) 0%, rgba(255,255,0,0.2) 40%, rgba(0,255,0,0.1) 100%)`,
                                        mixBlendMode: 'multiply',
                                      }}
                                    />
                                  )}

                                  {config.overlayType === 'SPOTS' && (
                                    <svg width="100%" height="100%" style={{ position: 'absolute' }}>
                                      {[...Array(12)].map((_, i) => (
                                        <ellipse
                                          key={i}
                                          cx={`${Math.random() * 70 + 15}%`}
                                          cy={`${Math.random() * 70 + 15}%`}
                                          rx={Math.random() * 8 + 5}
                                          ry={Math.random() * 6 + 4}
                                          fill={config.overlayColor}
                                          opacity={Math.random() * 0.3 + 0.4}
                                          filter="blur(2px)"
                                        />
                                      ))}
                                    </svg>
                                  )}
                                </Box>
                              )}
                              */}

                                  {/* Overlay Type Badge */}
                                  <Chip
                                    label={config.overlayType}
                                    size="small"
                                    sx={{
                                      position: 'absolute',
                                      top: 8,
                                      right: 8,
                                      bgcolor: config.overlayColor === 'transparent' ? 'rgba(212,84,138,0.25)' : `${config.overlayColor}CC`,
                                      color: '#FFFFFF',
                                      fontWeight: 'bold',
                                      fontSize: '0.7rem',
                                    }}
                                  />
                                </Box>
                              </Box>

                              {/* Tags */}
                              <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
                                {config.tags.map((tag, i) => (
                                  <Chip
                                    key={i}
                                    label={tag}
                                    size="small"
                                    sx={{
                                      bgcolor: PANEL_TINT_MEDIUM,
                                      color: BRAND_FUCHSIA,
                                      border: `1px solid ${BRAND_FUCHSIA}`,
                                      fontWeight: 'bold',
                                    }}
                                  />
                                ))}
                              </Stack>

                              {/* Overlay Description */}
                              <Typography
                                variant="caption"
                                sx={{
                                  color: MUTED_TEXT,
                                  display: 'block',
                                  mt: 1,
                                  fontStyle: 'italic',
                                  textAlign: 'center',
                                }}
                              >
                                {config.overlayDesc}
                              </Typography>

                              {/* Click to Zoom Hint */}
                              <Typography
                                variant="caption"
                                sx={{
                                  color: BRAND_FUCHSIA,
                                  display: 'block',
                                  mt: 1.5,
                                  textAlign: 'center',
                                  fontWeight: 'bold',
                                  fontSize: '0.75rem',
                                }}
                              >
                                🔍 Toca la imagen para ampliar
                              </Typography>
                            </Box>
                          )
                        })()}
                      </Grid>

                      {/* Gauge */}
                      <Grid size={{ xs: 12, md: 7 }} className="skin-analysis-gauge-column">
                        <Box
                          className="skin-analysis-gauge"
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: { xs: 'center', md: 'flex-start' },
                            justifyContent: 'center',
                            minHeight: 420,
                            width: '100%',
                            pl: { md: 1.5 },
                          }}
                        >
                          {(() => {
                            const metricValue = Math.max(0, Math.min(100, parseFloat(selectedMetric.jcz) || 0))
                            const metricColor = getMetricColor(metricValue)
                            const romanLevel = ROMAN_NUMERALS[parseInt(selectedMetric.dlcfgjz) - 1] || 'N/A'
                            const severityLabel = getSeverityLabel(parseInt(selectedMetric.dlcfgjz) || 1)
                            const progressDegrees = metricValue * 3.6

                            return (
                              <Box
                                sx={{
                                  width: '100%',
                                  maxWidth: 460,
                                  p: { xs: 2, md: 2.5 },
                                  borderRadius: 3,
                                  bgcolor: 'rgba(15,20,30,0.72)',
                                  border: `1px solid ${metricColor}55`,
                                  boxShadow: `0 12px 34px ${metricColor}22`,
                                }}
                              >
                                <Stack alignItems="center" spacing={2}>
                                  <Chip
                                    label={selectedMetric.jcmc}
                                    sx={{
                                      bgcolor: `${metricColor}22`,
                                      color: metricColor,
                                      border: `1px solid ${metricColor}66`,
                                      fontWeight: 700,
                                    }}
                                  />

                                  <Box
                                    sx={{
                                      position: 'relative',
                                      width: { xs: 160, sm: 190, md: 220 },
                                      height: { xs: 160, sm: 190, md: 220 },
                                      borderRadius: '50%',
                                      background: `conic-gradient(${metricColor} ${progressDegrees}deg, rgba(176,184,193,0.18) 0deg)`,
                                      padding: '10px',
                                      boxShadow: `0 0 0 1px ${metricColor}33, 0 0 28px ${metricColor}44`,
                                      flexShrink: 0,
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        width: '100%',
                                        height: '100%',
                                        borderRadius: '50%',
                                        backgroundColor: '#19253a',
                                        border: '1px solid rgba(255,255,255,0.08)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                      }}
                                    >
                                      <Typography
                                        sx={{
                                          color: metricColor,
                                          fontWeight: 900,
                                          lineHeight: 1,
                                          fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                                        }}
                                      >
                                        {metricValue.toFixed(0)}
                                      </Typography>
                                      <Typography sx={{ color: '#E8D0DD', fontWeight: 800, mt: 0.5, fontSize: { xs: '0.8rem', sm: '0.9rem', md: '1rem' } }}>
                                        {romanLevel}
                                      </Typography>
                                      <Typography sx={{ color: MUTED_TEXT, fontSize: { xs: '0.7rem', sm: '0.78rem', md: '0.82rem' }, mt: 0.5 }}>
                                        /100
                                      </Typography>
                                    </Box>
                                  </Box>

                                  <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="center">
                                    <Chip
                                      label={`${getStatusEmoji(metricValue)} ${severityLabel}`}
                                      sx={{
                                        bgcolor: 'rgba(255,255,255,0.08)',
                                        color: '#E6EDF8',
                                        fontWeight: 700,
                                      }}
                                    />
                                    <Chip
                                      label={`Nivel ${romanLevel}`}
                                      sx={{
                                        bgcolor: `${metricColor}22`,
                                        color: metricColor,
                                        border: `1px solid ${metricColor}66`,
                                        fontWeight: 700,
                                      }}
                                    />
                                  </Stack>

                                  <Typography
                                    variant="body2"
                                    sx={{
                                      color: '#B8C5D8',
                                      textAlign: 'center',
                                      lineHeight: 1.72,
                                      px: 1,
                                    }}
                                  >
                                    {getMetricDescription(selectedMetric)}
                                  </Typography>
                                </Stack>
                              </Box>
                            )
                          })()}
                        </Box>
                      </Grid>
                    </Grid>

                    {/* 🟠 FOTOS ANALIZADAS SECTION */}
                    <div
                      style={{
                        marginTop: '40px',
                        paddingTop: '30px',
                      borderTop: `1px solid ${PANEL_BORDER}`,
                        width: '100%',
                      }}
                    >
                      <h3
                        style={{
                          fontSize: '18px',
                          fontWeight: 600,
                          color: '#FFFFFF',
                          marginBottom: '20px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          justifyContent: 'center',
                        }}
                      >
                        <span>📸</span>
                        Fotos Analizadas
                      </h3>

                      {/* GRID DE 4 FOTOS */}
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                          gap: '16px',
                          maxWidth: '700px',
                          margin: '0 auto',
                        }}
                      >
                        {ANALYZED_PHOTOS_CONFIG.map((photoConfig) => {
                          // Obtener foto del estado photos
                          const photo = getPhotoByGplx(photoConfig.gplx)

                          appLog(`🔍 [PhotoGrid] ${photoConfig.gplx}:`, {
                            config: photoConfig,
                            photo: photo,
                            hasImage: !!photo?.yx_dz,
                            imageUrl: photo?.yx_dz,
                            allPhotos: photos?.Yxcjs,
                          })

                          if (!photo?.yx_dz) {
                            console.warn(`[PhotoGrid] No image found for ${photoConfig.gplx}`)
                            return null
                          }

                          return (
                            <div
                              key={photoConfig.id}
                              style={{
                                background: PANEL_BG,
                                border: `1px solid ${PANEL_BORDER}`,
                                borderRadius: '8px',
                                padding: '12px',
                                textAlign: 'center',
                                transition: 'all 0.3s ease',
                                cursor: 'pointer',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = BRAND_FUCHSIA
                                e.currentTarget.style.boxShadow = `0 4px 12px ${PANEL_SHADOW}`
                                e.currentTarget.style.transform = 'translateY(-2px)'
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = PANEL_BORDER
                                e.currentTarget.style.boxShadow = 'none'
                                e.currentTarget.style.transform = 'translateY(0)'
                              }}
                            >
                              {/* IMAGEN */}
                              <div
                                style={{
                                  width: '100%',
                                  aspectRatio: '1',
                                  marginBottom: '8px',
                                  borderRadius: '6px',
                                  overflow: 'hidden',
                                  background: PANEL_BG_DARK,
                                  border: '2px solid rgba(255,255,255,0.1)',
                                }}
                              >
                                <img
                                  src={getImageUrlWithQuality(photo.yx_dz)}
                                  alt={photoConfig.label}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    display: 'block',
                                  }}
                                  onError={(e) => {
                                    console.error(`Failed to load image: ${photo.yx_dz}`)
                                    e.currentTarget.style.display = 'none'
                                  }}
                                />
                              </div>

                              {/* NOMBRE FILTRO */}
                              <h4
                                style={{
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  color: '#FFFFFF',
                                  margin: '8px 0',
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.5px',
                                }}
                              >
                                {photoConfig.label}
                              </h4>

                              {/* TAGS */}
                              <div
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: '4px',
                                  marginBottom: '8px',
                                  justifyContent: 'center',
                                }}
                              >
                                {photoConfig.tags.map((tag, idx) => (
                                  <span
                                    key={idx}
                                    style={{
                                      fontSize: '10px',
                                      background: PANEL_TINT_MEDIUM,
                                      color: BRAND_FUCHSIA,
                                      padding: '2px 6px',
                                      borderRadius: '3px',
                                      border: `1px solid ${PANEL_BORDER_STRONG}`,
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>

                              {/* DESCRIPCIÓN */}
                              <p
                                style={{
                                  fontSize: '11px',
                                  color: MUTED_TEXT,
                                  lineHeight: '1.3',
                                  margin: 0,
                                }}
                              >
                                {photoConfig.description}
                              </p>
                            </div>
                          )
                        })}
                      </div>

                      {/* DEBUG - Mostrar si no hay fotos */}
                      {(!photos?.Yxcjs || photos.Yxcjs.length === 0) && (
                        <div
                          style={{
                            color: BRAND_FUCHSIA,
                            marginTop: '20px',
                            textAlign: 'center',
                            padding: '20px',
                            background: PANEL_TINT,
                            borderRadius: '8px',
                            border: `1px solid ${PANEL_BORDER_STRONG}`,
                          }}
                        >
                          ⚠️ No hay fotos disponibles en el estado
                        </div>
                      )}
                    </div>

                    {/* Products Section - Recommended from analysis + product catalog */}
                    {(() => {
                      const metricConfig = getMetricConfig(selectedMetric)
                      const recommendedProducts = (metricConfig.products || []).filter((product) =>
                        !isFarmaciaAccount || resolveProductBrand(product) === farmaciaAllowedBrand
                      )

                      if (recommendedProducts.length === 0) {
                        return null
                      }

                      return (
                        <Box className="skin-analysis-products" sx={{ mt: 5 }}>
                          <Divider sx={{ mb: 4, borderColor: PANEL_BORDER }} />
                          <Typography
                            variant="h5"
                            sx={{
                              color: '#FFFFFF',
                              fontWeight: 'bold',
                              mb: 3,
                              textAlign: 'center',
                            }}
                          >
                            🛍️ PRODUCTOS RECOMENDADOS PARA {selectedMetric.jcmc.toUpperCase()}
                          </Typography>

                          <Grid container spacing={3} className="skin-analysis-products-grid">
                            {recommendedProducts.map((product, index) => {
                              const displayProduct = normalizeRoutineDisplayProduct(product, index)
                              return (
                                <Grid size={{ xs: 6, sm: 6, md: 6, lg: 3 }} key={displayProduct.id || index}>
                                  <Card
                                    className="skin-analysis-product-card"
                                    sx={{
                                      bgcolor: PANEL_BG_DARK,
                                      border: `2px solid ${PANEL_BORDER}`,
                                      borderRadius: 3,
                                      transition: 'all 0.3s ease',
                                      height: '100%',
                                      display: 'flex',
                                      flexDirection: 'column',
                                      '&:hover': {
                                        transform: 'translateY(-8px)',
                                        borderColor: BRAND_FUCHSIA,
                                        boxShadow: branding.id === 'farmacias-chavez' ? '0 12px 32px rgba(16,164,232,0.32)' : '0 12px 32px rgba(160,34,125,0.4)',
                                      },
                                    }}
                                  >
                                    <Box
                                      onClick={() => setSelectedProduct(displayProduct)}
                                      sx={{
                                        height: { xs: 140, sm: 180, md: 200 },
                                        bgcolor: PANEL_BG,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        borderBottom: `2px solid ${PANEL_BORDER}`,
                                        overflow: 'hidden',
                                        flexShrink: 0,
                                        cursor: 'pointer',
                                      }}
                                    >
                                      {displayProduct.image ? (
                                        <img
                                          src={getImageUrlWithQuality(displayProduct.image)}
                                          alt={displayProduct.name}
                                          referrerPolicy="no-referrer"
                                          style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'contain',
                                            padding: '10px',
                                          }}
                                          onError={(e) => {
                                            e.currentTarget.style.display = 'none'
                                          }}
                                        />
                                      ) : (
                                        <Typography variant="h3">📦</Typography>
                                      )}
                                    </Box>

                                    <CardContent sx={{ flexGrow: 1, p: 2 }}>
                                      <Typography
                                        variant="subtitle1"
                                        sx={{
                                          color: '#FFFFFF',
                                          fontWeight: 'bold',
                                          mb: 1,
                                          minHeight: 48,
                                          display: '-webkit-box',
                                          WebkitLineClamp: 2,
                                          WebkitBoxOrient: 'vertical',
                                          overflow: 'hidden',
                                        }}
                                      >
                                        {displayProduct.name || 'Producto recomendado'}
                                      </Typography>

                                      {displayProduct.rating && (
                                        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 1.5 }}>
                                          <Typography variant="h6" sx={{ color: '#FFD700' }}>
                                            {'★'.repeat(Math.floor(displayProduct.rating))}
                                            {'☆'.repeat(5 - Math.floor(displayProduct.rating))}
                                          </Typography>
                                          <Typography variant="body2" sx={{ color: '#FFD700', fontWeight: 'bold' }}>
                                            {displayProduct.rating}
                                          </Typography>
                                        </Stack>
                                      )}

                                      {displayProduct.description && (
                                        <Typography
                                          variant="body2"
                                          sx={{
                                            color: '#D0B8C8',
                                            mb: 2,
                                            lineHeight: 1.6,
                                            minHeight: 60,
                                            display: '-webkit-box',
                                            WebkitLineClamp: 3,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden',
                                          }}
                                        >
                                          {displayProduct.description}
                                        </Typography>
                                      )}

                                      <Button
                                        variant="outlined"
                                        fullWidth
                                        size="small"
                                        onClick={() => setSelectedProduct(displayProduct)}
                                        sx={{
                                          borderColor: BRAND_FUCHSIA,
                                          color: BRAND_FUCHSIA,
                                          fontWeight: 'bold',
                                          '&:hover': {
                                            bgcolor: BRAND_FUCHSIA,
                                            color: '#FFFFFF',
                                            borderColor: BRAND_FUCHSIA,
                                          },
                                        }}
                                      >
                                        Ver más
                                      </Button>
                                    </CardContent>
                                  </Card>
                                </Grid>
                              )
                            })}
                          </Grid>
                        </Box>
                      )
                    })()}

                  </Box>
                </Fade>
              )}
            </Paper>


          </TabPanel>

          {/* TAB 3: Tipo de piel */}
          <TabPanel value={activeTab} index={2}>
            <Paper
              className="skin-type-section"
              sx={{
                p: 4,
                bgcolor: PANEL_BG,
                borderRadius: 3,
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
              }}
            >
              <Typography
                variant="h5"
                sx={{
                  color: '#FFFFFF',
                  fontWeight: 'bold',
                  mb: 1,
                  textAlign: 'center',
                }}
              >
                Clasificación del Tipo de Piel
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: MUTED_TEXT,
                  mb: 4,
                  textAlign: 'center',
                }}
              >
                Sistema DOSPWNRT | 8 Tipos de Piel
              </Typography>
              <Divider sx={{ mb: 4, borderColor: PANEL_BORDER }} />

              {/* Tu tipo predominante */}
              <Paper
                sx={{
                  p: 1.5,
                  mb: 2,
                  bgcolor: PANEL_BG_DARK,
                  borderRadius: 2,
                  border: `2px solid ${BRAND_FUCHSIA}`,
                  textAlign: 'center',
                }}
              >
                <Typography variant="caption" sx={{ color: MUTED_TEXT, mb: 0.5, display: 'block' }}>
                  TU TIPO DE PIEL:
                </Typography>
                <Typography
                  variant="h4"
                  sx={{
                    color: BRAND_FUCHSIA,
                    fontWeight: 'bold',
                    mb: 0.5,
                    letterSpacing: 2,
                  }}
                >
                  {canonicalSkinTypeCode}
                </Typography>
                <Typography variant="caption" sx={{ color: MUTED_TEXT, mb: 1, display: 'block' }}>
                  {canonicalSkinTypeDescription}
                </Typography>
                <Chip
                  icon={<CheckCircleIcon sx={{ fontSize: '16px !important' }} />}
                  label={`Tipo predominante: ${canonicalPredominantCode} (${SKIN_TYPES[canonicalPredominantCode]?.name || canonicalPredominantCode})`}
                  size="small"
                  sx={{
                    bgcolor: SKIN_TYPES[canonicalPredominantCode]?.color || '#10B981',
                    color: '#FFFFFF',
                    fontWeight: 'bold',
                    minHeight: 24,
                    maxWidth: '100%',
                    '& .MuiChip-label': {
                      px: 1,
                      textAlign: 'center',
                      whiteSpace: 'normal',
                      lineHeight: 1.2,
                    },
                  }}
                />
              </Paper>

              {/* Grid 2x4 */}
              <Typography variant="subtitle2" sx={{ color: '#FFFFFF', mb: 1.5, textAlign: 'center' }}>
                Selecciona un tipo para ver detalles
              </Typography>
              <Grid container spacing={1.5} sx={{ mb: 3 }} className="skin-type-options-grid">
                {canonicalActiveCodes
                  .map((code) => {
                    const data = SKIN_TYPES[code]
                    if (!data) return null
                    const isPredominant = canonicalPredominantCode === code
                    const isSelected = selectedSkinType === code
                    const isActive = isSelected || (selectedSkinType === null && isPredominant)

                    return (
                      <Grid size={{ xs: 6, sm: 6, md: 3 }} key={code} className="skin-type-option-item">
                        <Card
                          className="skin-type-option-card"
                          onClick={() => setSelectedSkinType(code)}
                          sx={{
                            cursor: 'pointer',
                            textAlign: 'center',
                            width: '100%',
                            minHeight: { xs: 102, sm: 116 },
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            p: 1.5,
                            bgcolor: isActive ? `${data.color}20` : 'rgba(255,255,255,0.05)',
                            color: '#FFFFFF',
                            border: 2,
                            borderColor: isActive ? data.color : PANEL_BORDER,
                            borderRadius: 2,
                            position: 'relative',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            transform: isActive ? 'scale(1.02)' : 'scale(1)',
                            '&:hover': {
                              transform: 'scale(1.05)',
                              borderColor: data.color,
                              boxShadow: `0 8px 25px ${data.color}40`,
                            },
                          }}
                        >
                          {isPredominant && (
                            <Chip
                              label="✓"
                              size="small"
                              sx={{
                                position: 'absolute',
                                top: 4,
                                right: 4,
                                bgcolor: data.color,
                                color: '#FFFFFF',
                                fontWeight: 'bold',
                                minWidth: 20,
                                height: 20,
                                fontSize: 10,
                              }}
                            />
                          )}
                          <Typography variant="h4" sx={{ mb: 0.5 }}>
                            {data.icon}
                          </Typography>
                          <Typography
                            variant="h6"
                            sx={{
                              fontWeight: 'bold',
                              mb: 0,
                              lineHeight: 1,
                              color: isActive ? data.color : '#FFFFFF',
                            }}
                          >
                            {code}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              fontSize: 10,
                              color: isActive ? '#FFFFFF' : MUTED_TEXT,
                              fontWeight: isActive ? 'bold' : 'normal',
                            }}
                          >
                            {data.name}
                          </Typography>
                        </Card>
                      </Grid>
                    )
                  })}
              </Grid>

              {/* Selected Type Details */}
              {(selectedSkinType || canonicalPredominantCode) && (
                <Fade in>
                  <Box className="skin-type-details">
                    <Divider sx={{ mb: 4, borderColor: PANEL_BORDER }} />
                    {(() => {
                      const rawTypeCode = selectedSkinType || canonicalPredominantCode
                      const typeCode = SKIN_TYPES[rawTypeCode] ? rawTypeCode : canonicalPredominantCode
                      const typeData = SKIN_TYPES[typeCode] || SKIN_TYPES.N
                      return (
                        <Paper
                          className="skin-type-detail-card"
                          sx={{
                            p: 4,
                            bgcolor: PANEL_BG_DARK,
                            borderRadius: 3,
                            border: `3px solid ${typeData.color}`,
                            boxShadow: `0 8px 32px ${typeData.color}40`,
                          }}
                        >
                          {/* Header */}
                          <Box
                            className="skin-type-detail-header"
                            sx={{
                              mb: 2,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              textAlign: 'center',
                              gap: 0.5,
                            }}
                          >
                            <Typography variant="h4">{typeData.icon}</Typography>
                            <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 'bold' }}>
                              {typeData.fullName}
                            </Typography>
                            <Typography variant="caption" sx={{ color: typeData.color, fontWeight: 'bold', display: 'block' }}>
                              Tipo {typeCode}
                            </Typography>
                          </Box>

                          <Typography
                            variant="caption"
                            sx={{
                              color: MUTED_TEXT,
                              mb: 2,
                              fontSize: '0.8rem',
                              lineHeight: 1.5,
                              display: 'block',
                              textAlign: 'center',
                            }}
                          >
                            {typeData.description}
                          </Typography>

                          <Box
                            className="skin-type-detail-grid"
                            sx={{
                              display: 'grid',
                              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
                              gap: { xs: 2, md: 3 },
                            }}
                          >
                            {/* Characteristics */}
                            <Box className="skin-type-detail-column">
                              <Paper
                                sx={{
                                  p: 1.5,
                                  bgcolor: PANEL_BG,
                                  borderRadius: 2,
                                  border: `2px solid ${typeData.color}40`,
                                }}
                              >
                                <Typography
                                  variant="subtitle2"
                                  sx={{
                                    color: typeData.color,
                                    mb: 1,
                                    fontWeight: 'bold',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    fontSize: '0.75rem',
                                  }}
                                >
                                  <FaceIcon sx={{ fontSize: 18 }} /> CARACTERÍSTICAS PRINCIPALES
                                </Typography>
                                <List sx={{ py: 0 }}>
                                  {typeData.characteristics.map((char: string, i: number) => (
                                    <ListItem key={i} sx={{ py: 1, px: 0 }}>
                                      <ListItemIcon sx={{ minWidth: 36 }}>
                                        <CheckCircleIcon sx={{ color: typeData.color, fontSize: 24 }} />
                                      </ListItemIcon>
                                      <ListItemText
                                        primary={char}
                                        primaryTypographyProps={{
                                          sx: { color: '#FFFFFF', fontWeight: 500 },
                                        }}
                                      />
                                    </ListItem>
                                  ))}
                                </List>
                              </Paper>
                            </Box>

                            {/* Care Points */}
                            <Box className="skin-type-detail-column">
                              <Paper
                                sx={{
                                  p: 1.5,
                                  bgcolor: PANEL_BG,
                                  borderRadius: 2,
                                  border: `2px solid #10B98140`,
                                }}
                              >
                                <Typography
                                  variant="subtitle2"
                                  sx={{
                                    color: '#10B981',
                                    mb: 1,
                                    fontWeight: 'bold',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    fontSize: '0.75rem',
                                  }}
                                >
                                  <LightbulbIcon sx={{ fontSize: 18 }} /> PUNTOS DE CUIDADO
                                </Typography>
                                <List sx={{ py: 0 }}>
                                  {typeData.carePoints.map((care: string, i: number) => (
                                    <ListItem key={i} sx={{ py: 1, px: 0 }}>
                                      <ListItemIcon sx={{ minWidth: 36 }}>
                                        <CheckCircleIcon sx={{ color: '#10B981', fontSize: 24 }} />
                                      </ListItemIcon>
                                      <ListItemText
                                        primary={care}
                                        primaryTypographyProps={{
                                          sx: { color: '#FFFFFF', fontWeight: 500 },
                                        }}
                                      />
                                    </ListItem>
                                  ))}
                                </List>
                              </Paper>
                            </Box>

                            {/* Routine */}
                            <Box className="skin-type-routine-column" sx={{ gridColumn: '1 / -1' }}>
                              <Paper
                                sx={{
                                  p: 1.5,
                                  bgcolor: branding.id === 'farmacias-chavez' ? '#182133' : '#1C1120',
                                  borderRadius: 2,
                                  border: `2px solid ${branding.id === 'farmacias-chavez' ? 'rgba(79,199,255,0.28)' : '#A8326E40'}`,
                                }}
                              >
                                <Typography
                                  variant="subtitle2"
                                  sx={{
                                    color: BRAND_FUCHSIA,
                                    mb: 1.5,
                                    fontWeight: 'bold',
                                    textAlign: 'center',
                                    fontSize: '0.75rem',
                                  }}
                                >
                                  RUTINA RECOMENDADA
                                </Typography>
                                <Box
                                  className="skin-type-routine-grid"
                                  sx={{
                                    display: 'grid',
                                    gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
                                    gap: { xs: 2, md: 3 },
                                  }}
                                >
                                  {/* Morning */}
                                  <Box>
                                    <Paper
                                      sx={{
                                        p: 1.5,
                                        bgcolor: PANEL_BG_DARK,
                                        borderRadius: 2,
                                        border: `2px solid ${PANEL_BORDER_STRONG}`,
                                      }}
                                    >
                                      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Typography
                                          variant="subtitle2"
                                          sx={{
                                            color: BRAND_FUCHSIA,
                                            fontWeight: 'bold',
                                            fontSize: '0.75rem',
                                          }}
                                        >
                                          ☀️ MAÑANA
                                        </Typography>
                                      </Box>
                                      {typeData.morningRoutine.map((step: string, i: number) => (
                                        <Box
                                          className="skin-type-routine-step"
                                          key={i}
                                          sx={{
                                            mb: 1.5,
                                            display: 'flex',
                                            gap: 1.5,
                                            alignItems: 'flex-start',
                                            justifyContent: 'flex-start',
                                          }}
                                        >
                                          <Chip
                                            label={i + 1}
                                            size="small"
                                            sx={{
                                              bgcolor: BRAND_FUCHSIA,
                                              color: '#FFFFFF',
                                              fontWeight: 'bold',
                                              minWidth: 32,
                                            }}
                                          />
                                          <Typography variant="body1" sx={{ color: MUTED_TEXT, lineHeight: 1.8 }}>
                                            {step}
                                          </Typography>
                                        </Box>
                                      ))}
                                    </Paper>
                                  </Box>

                                  {/* Night */}
                                  <Box>
                                    <Paper
                                      sx={{
                                        p: 1.5,
                                        bgcolor: branding.id === 'farmacias-chavez' ? '#111828' : '#100A10',
                                        borderRadius: 2,
                                        border: `2px solid ${branding.id === 'farmacias-chavez' ? 'rgba(79,199,255,0.4)' : '#A8326E60'}`,
                                      }}
                                    >
                                      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Typography
                                          variant="subtitle2"
                                          sx={{
                                            color: BRAND_FUCHSIA,
                                            fontWeight: 'bold',
                                            fontSize: '0.75rem',
                                          }}
                                        >
                                          🌙 NOCHE
                                        </Typography>
                                      </Box>
                                      {typeData.nightRoutine.map((step: string, i: number) => (
                                        <Box
                                          className="skin-type-routine-step"
                                          key={i}
                                          sx={{
                                            mb: 1.5,
                                            display: 'flex',
                                            gap: 1.5,
                                            alignItems: 'flex-start',
                                            justifyContent: 'flex-start',
                                          }}
                                        >
                                          <Chip
                                            label={i + 1}
                                            size="small"
                                            sx={{
                                              bgcolor: BRAND_FUCHSIA,
                                              color: '#FFFFFF',
                                              fontWeight: 'bold',
                                              minWidth: 32,
                                            }}
                                          />
                                          <Typography variant="body1" sx={{ color: MUTED_TEXT, lineHeight: 1.8 }}>
                                            {step}
                                          </Typography>
                                        </Box>
                                      ))}
                                    </Paper>
                                  </Box>
                                </Box>
                              </Paper>
                            </Box>
                          </Box>

                          {/* Footer Note */}
                          <Alert
                            severity="info"
                            sx={{
                              mt: 4,
                              bgcolor: PANEL_BG,
                              color: MUTED_TEXT,
                              '& .MuiAlert-icon': { color: BRAND_FUCHSIA },
                            }}
                          >
                            <Typography variant="body2">
                              <strong>Nota:</strong> Esta clasificación se basa en el análisis de tu piel. Consulta con un
                              dermatólogo para un diagnóstico profesional y un plan de tratamiento personalizado.
                            </Typography>
                          </Alert>
                        </Paper>
                      )
                    })()}
                  </Box>
                </Fade>
              )}
            </Paper>
          </TabPanel>

          {/* TAB 4: Informe integrado */}
          <TabPanel value={activeTab} index={3}>
            <Stack spacing={3}>
              {/* CARD 1: Client Info */}
              <Card
                className="integrated-client-card"
                sx={{
                  background: ANALYSIS_CARD_GRADIENT,
                  borderRadius: 3,
                  border: `1px solid ${PANEL_BORDER_STRONG}`,
                  boxShadow: '0 10px 28px rgba(0,0,0,0.32)',
                }}
              >
                <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                  <Grid container spacing={{ xs: 2, md: 3 }} alignItems="center">
                    <Grid size={{ xs: 12, md: 4 }}>
                      <Stack alignItems="center" spacing={1.25}>
                        <Avatar
                          className="integrated-client-avatar"
                          src={report?.WhiteImage || ''}
                          sx={{
                            width: { xs: 88, sm: 96, md: 108 },
                            height: { xs: 88, sm: 96, md: 108 },
                            border: `3px solid ${BRAND_FUCHSIA}`,
                            boxShadow: branding.id === 'farmacias-chavez' ? '0 0 0 3px rgba(16,164,232,0.28), 0 10px 24px rgba(0,0,0,0.4)' : '0 0 0 3px rgba(168,50,110,0.35), 0 10px 24px rgba(0,0,0,0.4)',
                            '& img': {
                              objectFit: 'cover',
                            },
                          }}
                        />
                        <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 800, lineHeight: 1.1 }}>
                          {clientInfo?.xm || 'N/A'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: MUTED_TEXT, letterSpacing: 0.4 }}>
                          PERFIL DE PACIENTE
                        </Typography>
                      </Stack>
                    </Grid>
                    <Grid size={{ xs: 12, md: 8 }}>
                      <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
                        <Chip
                          label={`${formatGender(clientInfo?.xb || '')} · ${clientInfo?.age || 'N/A'} años`}
                          sx={{ bgcolor: 'rgba(255,255,255,0.08)', color: '#E8EEF8', fontWeight: 600 }}
                        />
                        <Chip
                          icon={<PhoneIcon sx={{ color: '#F0D8E8 !important' }} />}
                          label={clientInfo?.sjhm || 'N/A'}
                          sx={{ bgcolor: 'rgba(59,130,246,0.12)', color: '#F0D8E8', fontWeight: 600 }}
                        />
                        <Chip
                          icon={<CalendarIcon sx={{ color: '#FDE68A !important' }} />}
                          label={measurement?.cfrq || 'N/A'}
                          sx={{ bgcolor: 'rgba(250,204,21,0.12)', color: '#FDE68A', fontWeight: 600 }}
                        />
                      </Stack>
                      <Paper
                        sx={{
                          p: 1.5,
                          borderRadius: 2,
                          border: `1px solid ${PANEL_BORDER}`,
                          bgcolor: PANEL_TINT_SOFT,
                        }}
                      >
                        <Typography variant="overline" sx={{ color: MUTED_TEXT_STRONG, letterSpacing: 1 }}>
                          Diagnóstico Integrado
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#D2DEEE', lineHeight: 1.7 }}>
                          Perfil cutáneo procesado con análisis por superficie y profundidad para orientar recomendaciones y rutina personalizada.
                        </Typography>
                      </Paper>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {/* CARD 1.5: Skin Age */}
              <SkinAgeCard predictAge={report?.PredictAge} realAge={clientInfo?.age || clientInfo?.nl} />

              {/* CARD 2: Skin Summary */}
              <Card
                sx={{
                  background: ANALYSIS_CARD_GRADIENT_ALT,
                  borderRadius: 3,
                  border: `1px solid ${PANEL_BORDER_STRONG}`,
                  boxShadow: '0 10px 24px rgba(0,0,0,0.3)',
                }}
              >
                <CardContent>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
                    <Box>
                      <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 800 }}>
                        Resumen de Piel
                      </Typography>
                      <Typography variant="caption" sx={{ color: MUTED_TEXT }}>
                        Lectura rápida del perfil actual
                      </Typography>
                    </Box>
                    <Chip
                      label={getGeneralStatus()}
                      sx={{
                        bgcolor: 'rgba(34,197,94,0.16)',
                        color: '#86EFAC',
                        fontWeight: 700,
                        border: '1px solid rgba(134,239,172,0.35)'
                      }}
                    />
                  </Stack>
                  <Divider sx={{ mb: 2, borderColor: PANEL_BORDER }} />
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 7 }}>
                      <Paper
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          bgcolor: PANEL_TINT,
                          border: `1px solid ${PANEL_BORDER_STRONG}`,
                        }}
                      >
                        <Typography variant="caption" sx={{ color: MUTED_TEXT_STRONG, letterSpacing: 0.8 }}>
                          Tipo de Piel
                        </Typography>
                        <Typography variant="h4" sx={{ color: '#FFFFFF', fontWeight: 900, lineHeight: 1.15, mt: 0.3 }}>
                          {canonicalSkinTypeCode}
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#D4DEEC', mt: 0.8, lineHeight: 1.65 }}>
                          {canonicalSkinTypeDescription ||
                            'Tu piel presenta características equilibradas. Con una rutina adecuada, verás mejoras en 4-6 semanas.'}
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid size={{ xs: 12, md: 5 }}>
                      <Paper
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          bgcolor: 'rgba(36,47,69,0.85)',
                          border: '1px solid rgba(143,164,194,0.28)',
                          height: '100%',
                        }}
                      >
                        <Typography variant="caption" sx={{ color: '#9FB3CE', letterSpacing: 0.8 }}>
                          Atributos Detectados
                        </Typography>
                        <Stack direction="row" gap={0.8} flexWrap="wrap" sx={{ mt: 1.2 }}>
                          {canonicalActiveCodes.map((code) => (
                            <Chip
                              key={code}
                              label={`${code} · ${SKIN_TYPES[code]?.name || code}`}
                              size="small"
                              sx={{
                                bgcolor: 'rgba(255,255,255,0.06)',
                                color: '#E5ECF7',
                                border: '1px solid rgba(255,255,255,0.16)',
                                fontWeight: 600,
                              }}
                            />
                          ))}
                        </Stack>
                      </Paper>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {/* CARD 3: Complete Skin Test Results */}
              <Card
                sx={{
                  bgcolor: branding.id === 'farmacias-chavez' ? '#182133' : '#1C1120',
                  borderRadius: 3,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                }}
              >
                <CardContent>
                  <Typography variant="h6" sx={{ color: '#FFFFFF', mb: 2, fontWeight: 'bold' }}>
                    Resultados completos de las pruebas cutáneas
                  </Typography>
                  <div
                    style={{
                      background: PANEL_BG_SOFT,
                      borderRadius: '12px',
                      border: '1px solid rgba(58, 76, 102, 0.8)',
                      padding: '16px',
                    }}
                  >
                    <div style={{ display: 'grid', gap: '10px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', color: MUTED_TEXT_STRONG, fontSize: '16px' }}>
                        <strong style={{ color: '#FFFFFF' }}>Tipo de piel:</strong>
                        <span style={{ color: '#FFD166' }}>
                          {canonicalSkinTypeText}
                        </span>
                      </div>
                    </div>

                    <div
                      style={{
                        height: '1px',
                        background: 'rgba(156, 179, 207, 0.35)',
                        margin: '14px 0',
                      }}
                    />

                    <Typography variant="subtitle1" sx={{ color: '#FFFFFF', mb: 1, fontWeight: 700 }}>
                      Resumen completo:
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        color: '#C6D1E0',
                        lineHeight: 1.85,
                        whiteSpace: 'pre-line',
                        textAlign: 'left',
                      }}
                    >
                      {completeSkinResults.summaryText}
                    </Typography>
                  </div>
                </CardContent>
              </Card>

              {/* CARD 4: All Integrated Metrics */}
              <Card
                sx={{
                  bgcolor: PANEL_BG,
                  borderRadius: 3,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                }}
              >
                <CardContent>
                  <Typography variant="h5" sx={{ color: '#FFFFFF', mb: 2.5, fontWeight: 'bold' }}>
                    Métricas de informes integrados
                  </Typography>
                  <Typography variant="body2" sx={{ color: MUTED_TEXT, mb: 2 }}>
                    Escala de severidad: I (óptimo) a V (crítico)
                  </Typography>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: '12px',
                      width: '100%',
                    }}
                  >
                    {getIntegratedMetrics().map((metric, index) => {
                      const color = getMetricColor(metric.value)
                      const romanLevel = ROMAN_NUMERALS[metric.level - 1] || 'I'
                      const severity = getSeverityLabel(metric.level)
                      return (
                        <div
                          key={`${metric.jclx}-${metric.jcmc}-${metric.type}-${index}`}
                          style={{
                            background: PANEL_BG_SOFT,
                            borderRadius: '12px',
                            border: `1px solid ${color}44`,
                            padding: '12px 14px',
                            width: '100%',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '8px',
                            }}
                          >
                            <div
                              style={{
                                color: '#FFFFFF',
                                fontWeight: 700,
                                fontSize: '14px',
                                lineHeight: 1.25,
                              }}
                            >
                              {metric.jcmc}
                            </div>
                            <div
                              style={{
                                color: PANEL_BG_DARK,
                                background: color,
                                borderRadius: '999px',
                                fontWeight: 800,
                                fontSize: '12px',
                                minWidth: '28px',
                                textAlign: 'center',
                                padding: '2px 8px',
                              }}
                            >
                              {romanLevel}
                            </div>
                          </div>

                          <div style={{ color: MUTED_TEXT, fontSize: '11px', marginTop: '4px' }}>
                            {metric.type}
                          </div>

                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                              gap: '6px',
                              marginTop: '10px',
                            }}
                          >
                            {[1, 2, 3, 4, 5].map((segment) => (
                              <div
                                key={segment}
                                style={{
                                  height: '7px',
                                  borderRadius: '999px',
                                  background: segment <= metric.level ? color : 'rgba(176,184,193,0.25)',
                                }}
                              />
                            ))}
                          </div>

                          <div
                            style={{
                              marginTop: '8px',
                              color: MUTED_TEXT,
                              fontSize: '12px',
                            }}
                          >
                            {Math.round(metric.value)}/100 · {severity}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* CARD 4: Top 3 Critical Metrics */}
              <Card
                sx={{
                  bgcolor: PANEL_BG,
                  borderRadius: 3,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                }}
              >
                <CardContent>
                  <Typography variant="h6" sx={{ color: '#FFFFFF', mb: 2, fontWeight: 'bold' }}>
                    Top 3 Áreas Críticas
                  </Typography>
                  <Divider sx={{ mb: 2, borderColor: PANEL_BORDER }} />
                  <Stack spacing={2}>
                    {getTopCriticalMetrics().map((metric, index) => {
                      const emoji = getStatusEmoji(metric.value)
                      const color = getMetricColor(metric.value)
                      return (
                        <Paper
                          key={index}
                          sx={{
                            p: 2,
                            bgcolor: PANEL_BG_DARK,
                            borderRadius: 2,
                            borderLeft: `4px solid ${color}`,
                          }}
                        >
                          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                            <Typography variant="h6" sx={{ color: '#FFFFFF' }}>
                              {index + 1}️⃣
                            </Typography>
                            <Typography variant="subtitle1" sx={{ color: '#FFFFFF', fontWeight: 'bold', flexGrow: 1 }}>
                              {metric.jcmc}
                            </Typography>
                            <Typography variant="h6" sx={{ color }}>
                              {metric.value.toFixed(0)}/100 {emoji}
                            </Typography>
                          </Stack>
                          <Typography variant="body2" sx={{ color: MUTED_TEXT }}>
                            <strong>Recomendación:</strong>{' '}
                            {metric.value < 30
                              ? 'Mantener rutina actual de cuidado. Tu piel está en excelente estado.'
                              : metric.value < 60
                                ? 'Considerar tratamiento preventivo especializado para mantener y mejorar.'
                                : 'Se recomienda consultar dermatólogo para tratamiento específico. Incorporar productos dirigidos a esta área.'}
                          </Typography>
                        </Paper>
                      )
                    })}
                  </Stack>
                </CardContent>
              </Card>

              {/* CARD 5: Action Plan */}
              <Card
                sx={{
                  bgcolor: PANEL_BG,
                  borderRadius: 3,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                }}
              >
                <CardContent>
                  <Typography variant="h6" sx={{ color: '#FFFFFF', mb: 2, fontWeight: 'bold' }}>
                    Plan de Acción
                  </Typography>
                  <Divider sx={{ mb: 2, borderColor: PANEL_BORDER }} />

                  {/* This Week */}
                  <Typography variant="subtitle1" sx={{ color: BRAND_FUCHSIA, fontWeight: 'bold', mb: 1 }}>
                    ESTA SEMANA:
                  </Typography>
                  <List>
                    <ListItem>
                      <ListItemIcon>
                        <CheckCircleIcon sx={{ color: '#10B981' }} />
                      </ListItemIcon>
                      <ListItemText primary="Cambiar a limpiador suave sin jabón" sx={{ color: MUTED_TEXT }} />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <CheckCircleIcon sx={{ color: '#10B981' }} />
                      </ListItemIcon>
                      <ListItemText primary="Añadir protección solar (SPF 30+) diariamente" sx={{ color: MUTED_TEXT }} />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <CheckCircleIcon sx={{ color: '#10B981' }} />
                      </ListItemIcon>
                      <ListItemText primary="Introducir sérum específico para tu tipo de piel" sx={{ color: MUTED_TEXT }} />
                    </ListItem>
                  </List>

                  {/* Next 4 Weeks */}
                  <Typography variant="subtitle1" sx={{ color: BRAND_FUCHSIA, fontWeight: 'bold', mb: 1, mt: 2 }}>
                    PRÓXIMAS 4 SEMANAS:
                  </Typography>
                  <List>
                    <ListItem>
                      <ListItemIcon>
                        <CheckCircleIcon sx={{ color: '#10B981' }} />
                      </ListItemIcon>
                      <ListItemText primary="Mantener rutina consistente mañana y noche" sx={{ color: MUTED_TEXT }} />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <CheckCircleIcon sx={{ color: '#10B981' }} />
                      </ListItemIcon>
                      <ListItemText primary="Exfoliación suave 1-2 veces por semana" sx={{ color: MUTED_TEXT }} />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <CheckCircleIcon sx={{ color: '#10B981' }} />
                      </ListItemIcon>
                      <ListItemText primary="Hidratación profunda 2-3 veces por semana" sx={{ color: MUTED_TEXT }} />
                    </ListItem>
                  </List>

                  {/* Follow-up */}
                  <Paper sx={{ p: 2, mt: 2, bgcolor: PANEL_BG_DARK, borderRadius: 2 }}>
                    <Typography variant="subtitle1" sx={{ color: '#FFFFFF', fontWeight: 'bold', mb: 1 }}>
                      SEGUIMIENTO:
                    </Typography>
                    <Typography variant="body2" sx={{ color: MUTED_TEXT }}>
                      Hacer otra medición en 4-6 semanas para evaluar progreso y ajustar rutina según sea necesario.
                    </Typography>
                  </Paper>

                  {/* Botón de Crear Rutina o Mostrar Rutina */}
                  {!routineCreated ? (
                    <Button
                      variant="contained"
                      startIcon={<RoutineIcon />}
                      fullWidth
                      size="large"
                      sx={{
                        mt: 3,
                        background: `linear-gradient(135deg, ${branding.secondary}, ${BRAND_FUCHSIA})`,
                        color: '#FFFFFF',
                        fontWeight: 'bold',
                        py: 1.5,
                        borderRadius: 2,
                        '&:hover': {
                          background: `linear-gradient(135deg, ${BRAND_FUCHSIA_DARK}, ${BRAND_FUCHSIA})`,
                        },
                      }}
                      onClick={() => {
                        appLog('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
                        appLog('[Button] 🖱️ Botón "Crear Rutina Personalizada" clickeado')
                        appLog('[Button] Abriendo modal en vista básica (productos mínimos)')

                        setRoutineViewMode('BASICA')
                        setSelectedRoutineProducts([])
                        appLog('[Button] Productos preseleccionados:', 0)
                        appLog('[Button] Abriendo modal...')
                        setRoutineModalOpen(true)
                        appLog('[Button] ✓ routineModalOpen = true')
                        appLog('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
                      }}
                    >
                      Crear Rutina Personalizada
                    </Button>
                  ) : (
                    <Box sx={{ mt: 4 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
                        <ProductsIcon sx={{ color: BRAND_FUCHSIA }} />
                        <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 'bold' }}>
                          RUTINA CREADA
                        </Typography>
                      </Box>
                      <Paper
                        sx={{
                          p: 2,
                          bgcolor: PANEL_TINT_SOFT,
                          border: `1px solid ${PANEL_BORDER_STRONG}`,
                          borderRadius: 3
                        }}
                      >
                        <List disablePadding>
                          {routineCreated.map((product, idx) => (
                            <ListItem key={idx} sx={{ px: 1 }}>
                              <ListItemIcon sx={{ minWidth: 32 }}>
                                <CheckCircleIcon sx={{ color: BRAND_FUCHSIA, fontSize: 18 }} />
                              </ListItemIcon>
                              <ListItemText
                                primary={product.name}
                                primaryTypographyProps={{
                                  color: '#FFFFFF',
                                  fontWeight: 600,
                                  fontSize: '0.9rem'
                                }}
                              />
                            </ListItem>
                          ))}
                        </List>
                        <Button
                          size="small"
                          onClick={() => {
                            setRoutineCreated(null)
                            setRoutineViewMode('BASICA')
                            setSelectedRoutineProducts([])
                            setRoutineModalOpen(true)
                          }}
                          sx={{ mt: 2, color: BRAND_FUCHSIA, textTransform: 'none' }}
                        >
                          Editar Rutina
                        </Button>
                      </Paper>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Stack>
          </TabPanel>

          {/* Tab 4: Simulación 3D */}
          <TabPanel value={activeTab} index={4}>
            <Card
              sx={{
                bgcolor: PANEL_BG,
                borderRadius: 3,
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
              }}
            >
              <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                {activeTab === 4 && (
                  <Suspense
                    fallback={
                      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                        <CircularProgress sx={{ color: BRAND_FUCHSIA }} />
                      </Box>
                    }
                  >
                    <SkinTexture3D
                      photos={photos?.Yxcjs || null}
                      whitePhotoUrl={getWhitePhotoUrl()}
                      textureScore={
                        Number(
                          allScoresMemo.find((s: any) =>
                            String(s?.jcmc || '').toLowerCase().includes('textura')
                          )?.jcz
                        ) || undefined
                      }
                      wrinkleScore={
                        Number(
                          allScoresMemo.find((s: any) =>
                            String(s?.jcmc || '').toLowerCase().includes('arruga')
                          )?.jcz
                        ) || undefined
                      }
                      poreScore={
                        Number(
                          allScoresMemo.find((s: any) =>
                            String(s?.jcmc || '').toLowerCase().includes('poro')
                          )?.jcz
                        ) || undefined
                      }
                      pigmentScore={
                        Number(
                          allScoresMemo.find((s: any) => {
                            const name = String(s?.jcmc || '').toLowerCase()
                            return name.includes('mancha') || name.includes('pigment')
                          })?.jcz
                        ) || undefined
                      }
                    />
                  </Suspense>
                )}
              </CardContent>
            </Card>
          </TabPanel>

          {/* Tab 5: Predicción de Piel */}
          <TabPanel value={activeTab} index={5}>
            <Stack spacing={3}>
              <Card
                sx={{
                  bgcolor: PANEL_BG,
                  borderRadius: 3,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                }}
              >
                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                  <Typography variant="h6" sx={{ color: '#FFFFFF', mb: 1, fontWeight: 'bold' }}>
                    🔮 Predicción de la Piel
                  </Typography>
                  <Typography variant="body2" sx={{ color: MUTED_TEXT, mb: 3 }}>
                    Desliza para ver cómo podría evolucionar tu piel con tratamiento profesional o sin intervención.
                  </Typography>
                  <Divider sx={{ mb: 3, borderColor: PANEL_BORDER }} />
                  <SkinPrediction
                    recordId={measurement?.cfxh || recordId}
                    photoUrl={getWhitePhotoUrl()}
                    photoUrls={Object.fromEntries(
                      (photos?.Yxcjs || []).map((p) => [p.gplx, p.yx_dz])
                    )}
                    predictAge={report?.PredictAge}
                    realAge={clientInfo?.age || clientInfo?.nl}
                    patientName={clientInfo?.xm}
                    scores={getAllScores()}
                    availablePhotoTypes={photos?.Yxcjs?.map((photo) => photo.gplx) || []}
                  />
                </CardContent>
              </Card>
            </Stack>
          </TabPanel>
        </Box>
        {/* End Fullscreen Overlay Container */}

        {/* Routine Creation Modal - Grouped by Problem Type */}
        <Dialog
          open={routineModalOpen}
          onClose={() => setRoutineModalOpen(false)}
          maxWidth="md"
          fullWidth
          fullScreen={isNarrowScreen}
          PaperProps={{
            sx: {
              bgcolor: PANEL_BG,
              color: '#FFFFFF',
              borderRadius: isNarrowScreen ? 0 : 3,
              border: `1px solid ${PANEL_BORDER}`,
              maxHeight: isNarrowScreen ? '100vh' : '90vh',
              display: 'flex',
              flexDirection: 'column',
              margin: isNarrowScreen ? 0 : undefined,
              mx: isNarrowScreen ? 0 : { xs: 1, sm: 2, md: 4 },
              width: isNarrowScreen
                ? '100%'
                : {
                    xs: 'calc(100% - 16px)',
                    sm: 'calc(100% - 32px)',
                    md: 'calc(100% - 64px)',
                  },
              overflow: 'hidden',
            }
          }}
        >
          {/* CSS overrides for routine cards inside Dialog portal */}
          <style>{`
            .personalizada-card.MuiBox-root {
              display: grid !important;
              grid-template-columns: 24px 170px minmax(0, 1fr) !important;
              grid-template-areas: "check image content" !important;
              align-items: start !important;
              gap: 10px !important;
              overflow: hidden !important;
            }
            .personalizada-card .MuiCheckbox-root {
              grid-area: check !important;
              align-self: start !important;
              width: auto !important;
              padding: 0 !important;
            }
            .personalizada-card .personalizada-image.MuiBox-root {
              grid-area: image !important;
              width: 170px !important;
              min-width: 170px !important;
              max-width: 170px !important;
              height: 170px !important;
            }
            .personalizada-card .personalizada-content.MuiBox-root {
              grid-area: content !important;
              width: auto !important;
              min-width: 0 !important;
              overflow: hidden !important;
            }
            .personalizada-card .personalizada-content .MuiBox-root {
              width: auto !important;
            }
            .personalizada-card .personalizada-content .MuiTypography-root {
              word-break: break-word !important;
              overflow-wrap: anywhere !important;
            }
            @media (min-width: 600px) {
              .personalizada-card.MuiBox-root {
                grid-template-columns: 32px 200px minmax(0, 1fr) !important;
                gap: 12px !important;
              }
              .personalizada-card .personalizada-image.MuiBox-root {
                width: 200px !important;
                min-width: 200px !important;
                max-width: 200px !important;
                height: 180px !important;
              }
            }
          `}</style>
          <DialogTitle sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            borderBottom: `1px solid ${PANEL_BORDER}`,
            py: { xs: 1.5, sm: 2 },
            px: { xs: 2, sm: 3 }
          }}>
            <RoutineIcon sx={{ color: BRAND_FUCHSIA, fontSize: { xs: 20, sm: 24 } }} />
            <Typography variant={isNarrowScreen ? "subtitle1" : "h6"} sx={{ fontWeight: 'bold' }}>
              Crear Rutina Personalizada
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ mt: 1, px: { xs: 1, sm: 2 }, flex: 1, overflowY: 'auto', overflowX: 'hidden', minHeight: 0 }}>
            <Tabs
              value={routineViewMode}
              onChange={(_, value: RoutineViewMode) => setRoutineViewMode(value)}
              variant={isNarrowScreen ? "fullWidth" : "standard"}
              sx={{
                mb: 2,
                '& .MuiTabs-indicator': { backgroundColor: BRAND_FUCHSIA },
                '& .MuiTab-root': {
                  fontSize: { xs: '0.75rem', sm: '0.875rem' },
                  minWidth: { xs: 0, sm: 90 },
                  px: { xs: 1, sm: 2 }
                }
              }}
            >
              <Tab
                value="BASICA"
                label="Rutina básica"
                sx={{ textTransform: 'none', fontWeight: 700, color: MUTED_TEXT }}
              />
              <Tab
                value="RECOMENDADA"
                label="Rutina recomendada"
                sx={{ textTransform: 'none', fontWeight: 700, color: MUTED_TEXT }}
              />
              <Tab
                value="PERSONALIZADA"
                label="Personalizada"
                sx={{ textTransform: 'none', fontWeight: 700, color: MUTED_TEXT }}
              />
            </Tabs>

            <Typography variant="body2" sx={{ color: MUTED_TEXT, mb: { xs: 2, sm: 3 }, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
              {routineViewMode === 'BASICA'
                ? 'Vista básica: todos los productos mínimos sugeridos están seleccionados automáticamente. Si falta alguno, puedes sumarlo en Agregados.'
                : routineViewMode === 'RECOMENDADA'
                  ? 'Vista recomendada: 1 producto por etapa (Limpieza → Tónico → Sérum → Contorno → Hidratación → Protector Solar → Adicional) seleccionado según el análisis individual de la paciente.'
                  : 'Personalizada: selecciona manualmente cualquier producto del catálogo para armar la rutina.'}
            </Typography>

            <Box sx={{ mb: { xs: 2, sm: 2.5 } }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                  mb: 1,
                  flexWrap: 'wrap',
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: MUTED_TEXT,
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                  }}
                >
                  Marcas para mostrar en la rutina
                </Typography>
                {!isFarmaciaAccount && (
                  <Button
                    size="small"
                    variant="text"
                    onClick={() => setSelectedRoutineBrands([])}
                    sx={{
                      color: MUTED_TEXT,
                      minWidth: 'auto',
                      px: 1,
                      fontSize: '0.72rem',
                      textTransform: 'none',
                    }}
                  >
                    Mostrar todas
                  </Button>
                )}
              </Box>

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                {availableRoutineBrands.map((brand) => {
                  const isSelected = selectedRoutineBrands.includes(brand)
                  const isEnabled = enabledRoutineBrands.includes(brand)

                  return (
                    <Chip
                      key={brand}
                      label={brand}
                      clickable={isEnabled}
                      disabled={!isEnabled}
                      onClick={() => {
                        if (!isEnabled) return
                        setSelectedRoutineBrands((prev) =>
                          prev.includes(brand)
                            ? prev.filter((item) => item !== brand)
                            : [...prev, brand]
                        )
                      }}
                      sx={{
                        bgcolor: isSelected ? PANEL_TINT_MEDIUM : 'rgba(255,255,255,0.05)',
                        color: isSelected ? '#FFFFFF' : isEnabled ? MUTED_TEXT : 'rgba(191,211,232,0.4)',
                        border: '1px solid',
                        borderColor: isSelected ? BRAND_FUCHSIA : isEnabled ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)',
                        fontWeight: isSelected ? 700 : 500,
                        opacity: isEnabled ? 1 : 0.55,
                        '&:hover': {
                          bgcolor: isSelected ? PANEL_TINT : isEnabled ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.05)',
                        },
                      }}
                    />
                  )
                })}
              </Box>
            </Box>

            {routineViewMode !== 'PERSONALIZADA' && (
              <Box
                sx={{
                  mb: { xs: 2, sm: 2.5 },
                  p: { xs: 1.25, sm: 1.5 },
                  borderRadius: 2.5,
                  border: `1px solid ${PANEL_BORDER}`,
                  bgcolor: 'rgba(255,255,255,0.03)',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    gap: 1.25,
                    flexWrap: 'wrap',
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="subtitle2"
                      sx={{ color: '#FFFFFF', fontWeight: 700, mb: 0.5 }}
                    >
                      Agregar productos extra
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: MUTED_TEXT, display: 'block', lineHeight: 1.5 }}
                    >
                      Si falta algún producto en la rutina automática, agrégalo y aparecerá en la sección <strong>Agregados</strong>.
                    </Typography>
                  </Box>

                  <Button
                    size="small"
                    variant={currentExtraRoutinePickerOpen ? 'contained' : 'outlined'}
                    startIcon={<AddCircleOutlineIcon />}
                    onClick={() => {
                      if (!isAutoRoutineMode(routineViewMode)) return
                      setExtraRoutinePickerOpenByMode((prev) => ({
                        ...prev,
                        [routineViewMode]: !prev[routineViewMode],
                      }))
                    }}
                    sx={{
                      whiteSpace: 'nowrap',
                      borderColor: BRAND_FUCHSIA,
                      color: currentExtraRoutinePickerOpen ? '#FFFFFF' : BRAND_FUCHSIA,
                      bgcolor: currentExtraRoutinePickerOpen ? BRAND_FUCHSIA : 'transparent',
                      '&:hover': {
                        borderColor: BRAND_FUCHSIA,
                        bgcolor: currentExtraRoutinePickerOpen
                          ? BRAND_FUCHSIA_DARK
                          : PANEL_TINT,
                      },
                    }}
                  >
                    {currentExtraRoutinePickerOpen ? 'Ocultar' : 'Agregar producto'}
                  </Button>
                </Box>

                {currentExtraRoutinePickerOpen && (
                  <Box sx={{ mt: 1.5 }}>
                    <TextField
                      size="small"
                      placeholder="Buscar producto extra..."
                      value={currentExtraRoutineSearchRaw}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        if (!isAutoRoutineMode(routineViewMode)) return
                        const value = e.target.value
                        setExtraRoutineSearchWithDebounce(routineViewMode as RoutineAutoViewMode, value)
                      }}
                      fullWidth
                      sx={{
                        mb: 1,
                        '& .MuiOutlinedInput-root': {
                          color: '#fff',
                          '& fieldset': { borderColor: PANEL_BORDER_STRONG },
                          '&:hover fieldset': { borderColor: BRAND_FUCHSIA },
                          '&.Mui-focused fieldset': { borderColor: BRAND_FUCHSIA },
                        },
                        '& input::placeholder': { color: MUTED_TEXT, opacity: 1 },
                      }}
                    />

                    <Typography variant="caption" sx={{ color: MUTED_TEXT, display: 'block', mb: 1, lineHeight: 1.5 }}>
                      {extraRoutineCatalogSummaryMemo.isSearchActive
                        ? `${extraRoutineCatalogSummaryMemo.visibleAvailableCount} coincidencia${extraRoutineCatalogSummaryMemo.visibleAvailableCount !== 1 ? 's' : ''} de ${extraRoutineCatalogSummaryMemo.availableCount} disponible${extraRoutineCatalogSummaryMemo.availableCount !== 1 ? 's' : ''} para agregar · ${extraRoutineCatalogSummaryMemo.autoIncludedCount} ya vienen en la rutina · ${extraRoutineCatalogSummaryMemo.addedCount} agregado${extraRoutineCatalogSummaryMemo.addedCount !== 1 ? 's' : ''} · ${extraRoutineCatalogSummaryMemo.catalogCount} en catálogo`
                        : `${extraRoutineCatalogSummaryMemo.catalogCount} en catálogo · ${extraRoutineCatalogSummaryMemo.autoIncludedCount} ya vienen en la rutina · ${extraRoutineCatalogSummaryMemo.availableCount} disponible${extraRoutineCatalogSummaryMemo.availableCount !== 1 ? 's' : ''} para agregar · ${extraRoutineCatalogSummaryMemo.addedCount} agregado${extraRoutineCatalogSummaryMemo.addedCount !== 1 ? 's' : ''}`}
                    </Typography>

                    {addableExtraRoutineProductsMemo.length === 0 ? (
                      <Alert severity="info" sx={{ mb: 0, bgcolor: 'rgba(59,130,246,0.08)', color: '#D0E6FF' }}>
                        No hay productos extra para mostrar con los filtros actuales.
                      </Alert>
                    ) : (
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: {
                            xs: 'repeat(2, 1fr)',
                            sm: 'repeat(3, 1fr)',
                          },
                          gap: 1.5,
                          maxHeight: 420,
                          overflowY: 'auto',
                          pr: 0.5,
                        }}
                      >
                        {addableExtraRoutineProductsMemo.slice(0, 12).map((product, productIndex) => {
                          const productName = product.name || `Producto ${productIndex + 1}`
                          const productBrand = resolveProductBrand(product)
                          const productImageRaw =
                            product.image ||
                            (product as any)?.cptp ||
                            (product as any)?.ProductImageSlt ||
                            (product as any)?.ProductImage ||
                            ''

                          return (
                            <Box
                              key={`extra-${product.id || productName}-${productIndex}`}
                              sx={{
                                borderRadius: 2,
                                border: '1px solid rgba(255,255,255,0.10)',
                                bgcolor: 'rgba(255,255,255,0.03)',
                                display: 'flex',
                                flexDirection: 'column',
                                overflow: 'hidden',
                                transition: 'border-color 0.2s, background-color 0.2s',
                                '&:hover': {
                                  border: `1px solid ${BRAND_FUCHSIA}55`,
                                  bgcolor: 'rgba(255,45,122,0.05)',
                                },
                              }}
                            >
                              {/* Product Image */}
                              <Box
                                sx={{
                                  width: '100%',
                                  aspectRatio: '1 / 1',
                                  bgcolor: '#FFFFFF',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  overflow: 'hidden',
                                  flexShrink: 0,
                                }}
                              >
                                {productImageRaw ? (
                                  <img
                                    src={getImageUrlWithQuality(productImageRaw)}
                                    alt={productName}
                                    style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                                  />
                                ) : (
                                  <Typography sx={{ fontSize: 36 }}>📦</Typography>
                                )}
                              </Box>

                              {/* Info */}
                              <Box sx={{ p: 1, flex: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                <Typography
                                  variant="caption"
                                  sx={{
                                    color: '#FFFFFF',
                                    fontWeight: 700,
                                    lineHeight: 1.3,
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                    fontSize: '0.72rem',
                                  }}
                                >
                                  {productName}
                                </Typography>
                                {productBrand && (
                                  <Typography variant="caption" sx={{ color: BRAND_FUCHSIA, fontWeight: 600, fontSize: '0.65rem' }}>
                                    {productBrand}
                                  </Typography>
                                )}
                                {(product.efficacy || product.indicators) && (
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      color: '#9CA3AF',
                                      fontSize: '0.62rem',
                                      display: '-webkit-box',
                                      WebkitLineClamp: 2,
                                      WebkitBoxOrient: 'vertical',
                                      overflow: 'hidden',
                                      lineHeight: 1.3,
                                    }}
                                  >
                                    {firstNonEmptyString(product.efficacy, product.indicators)}
                                  </Typography>
                                )}

                                <Button
                                  size="small"
                                  variant="contained"
                                  startIcon={<AddCircleOutlineIcon sx={{ fontSize: '0.85rem !important' }} />}
                                  onClick={(event) => {
                                    event.stopPropagation()
                                    handleAddExtraRoutineProduct(product)
                                  }}
                                  sx={{
                                    mt: 'auto',
                                    pt: 0.5,
                                    bgcolor: BRAND_FUCHSIA,
                                    color: '#FFFFFF',
                                    fontSize: '0.65rem',
                                    minHeight: 28,
                                    '&:hover': { bgcolor: BRAND_FUCHSIA_DARK },
                                  }}
                                >
                                  Agregar
                                </Button>
                              </Box>
                            </Box>
                          )
                        })}
                      </Box>
                    )}
                  </Box>
                )}
              </Box>
            )}

            {/* Tab PERSONALIZADA: catálogo completo con buscador */}
            {routineViewMode === 'PERSONALIZADA' && (
              <Box sx={{ width: '100%' }}>
                {/* Buscador + Seleccionar todos */}
                <Box sx={{ display: 'flex', gap: 1, mb: 1.5, alignItems: 'center', flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
                  <TextField
                    size="small"
                    placeholder="Buscar producto..."
                    value={customProductSearch}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomProductSearchWithDebounce(e.target.value)}
                    fullWidth
                    sx={{
                        '& .MuiOutlinedInput-root': {
                          color: '#fff',
                          '& fieldset': { borderColor: PANEL_BORDER_STRONG },
                          '&:hover fieldset': { borderColor: BRAND_FUCHSIA },
                          '&.Mui-focused fieldset': { borderColor: BRAND_FUCHSIA },
                        },
                      '& input::placeholder': { color: MUTED_TEXT, opacity: 1 },
                    }}
                  />
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => {
                      const allNames = filteredCatalogForCustom.map((p) => p.name).filter(Boolean) as string[]
                      setSelectedRoutineProducts((prev) => {
                        const s = new Set(prev)
                        allNames.forEach((n) => s.add(n))
                        return Array.from(s)
                      })
                    }}
                    sx={{
                      borderColor: BRAND_FUCHSIA,
                      color: BRAND_FUCHSIA,
                      whiteSpace: 'nowrap',
                      fontSize: '0.75rem',
                      flexShrink: 0,
                      width: { xs: '100%', sm: 'auto' },
                      '&:hover': { borderColor: BRAND_FUCHSIA, bgcolor: PANEL_TINT }
                    }}
                  >
                    Sel. todos
                  </Button>
                </Box>

                <Typography variant="caption" sx={{ color: MUTED_TEXT, mb: 1.5, display: 'block' }}>
                  {filteredCatalogForCustom.length} producto{filteredCatalogForCustom.length !== 1 ? 's' : ''} — {selectedRoutineProducts.length} seleccionado{selectedRoutineProducts.length !== 1 ? 's' : ''}
                </Typography>

                {visibleCustomCatalog.map((product, productIndex) => {
                  const productName = product.name || `Producto ${productIndex + 1}`
                  const isSelected = selectedRoutineProductsSet.has(productName)
                  const productBrand = resolveProductBrand(product)
                  const productEfficacyRaw = (product as any)?.efficacy || (product as any)?.gxlxMc || (product as any)?.GxlxMc || ''
                  const productIndicatorsRaw = (product as any)?.indicators || (product as any)?.gszbMc || (product as any)?.GszbMc || ''
                  const productImageRaw = (product as any)?.image || (product as any)?.cptp || (product as any)?.ProductImageSlt || (product as any)?.ProductImage || ''

                  return (
                    <Box
                      className="personalizada-card"
                      key={`custom-${(product as any).id || productIndex}`}
                      onClick={() => {
                        toggleRoutineProductSelection(productName)
                      }}
                      sx={{
                        p: { xs: 1.25, sm: 2 },
                        borderRadius: 2.5,
                        bgcolor: isSelected
                          ? PANEL_TINT_SOFT
                          : 'rgba(255,255,255,0.03)',
                        border: '2px solid',
                        borderColor: isSelected
                          ? BRAND_FUCHSIA
                          : 'rgba(255,255,255,0.08)',
                        cursor: 'pointer',
                        display: 'grid',
                        gridTemplateColumns: {
                          xs: '28px 75px minmax(0, 1fr)',
                          sm: '32px 120px minmax(0, 1fr)',
                        },
                        gridTemplateAreas: {
                          xs: '"check image content"',
                          sm: '"check image content"',
                        },
                        alignItems: 'start',
                        columnGap: { xs: 1, sm: 1.5 },
                        rowGap: { xs: 1, sm: 0 },
                        overflow: 'hidden',
                        contentVisibility: 'auto',
                        containIntrinsicSize: '0 130px',
                        transition: 'background-color 0.15s ease, border-color 0.15s ease',
                        '&:hover': {
                          bgcolor: isSelected
                            ? PANEL_TINT_MEDIUM
                            : 'rgba(255,255,255,0.06)',
                          borderColor: BRAND_FUCHSIA,
                        }
                      }}
                    >
                      {/* Checkbox */}
                      <Checkbox
                        checked={isSelected}
                        onClick={(event) => event.stopPropagation()}
                        onChange={(event) => setRoutineProductSelection(productName, event.target.checked)}
                        sx={{
                          color: PANEL_BORDER,
                          padding: 0,
                          mt: 0.25,
                          alignSelf: 'start',
                          gridArea: 'check',
                          '&.Mui-checked': {
                            color: BRAND_FUCHSIA,
                            '& .MuiSvgIcon-root': {
                              fontSize: 28
                            }
                          },
                          '& .MuiSvgIcon-root': {
                            fontSize: 28
                          }
                        }}
                      />

                      {/* Imagen del producto */}
                      <Box
                        className="personalizada-image"
                        sx={{
                          gridArea: 'image',
                          width: { xs: 75, sm: 120 },
                          minWidth: { xs: 75, sm: 120 },
                          maxWidth: { xs: 75, sm: 120 },
                          height: { xs: 75, sm: 100, md: 110 },
                          borderRadius: 2,
                          overflow: 'hidden',
                          bgcolor: '#FFFFFF',
                          border: '2px solid rgba(255,255,255,0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                          flexShrink: 0
                        }}
                      >
                        {productImageRaw ? (
                          <img
                            src={productImageRaw}
                            alt={productName}
                            style={{
                              width: '100%',
                              height: '100%',
                              maxWidth: '100%',
                              maxHeight: '100%',
                              objectFit: 'contain',
                              display: 'block'
                            }}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none'
                              e.currentTarget.parentElement!.innerHTML = '<span style="font-size: 40px">📦</span>'
                            }}
                          />
                        ) : (
                          <Typography sx={{ fontSize: 40 }}>📦</Typography>
                        )}
                      </Box>

                      {/* Contenido del producto */}
                      <Box
                        className="personalizada-content"
                        sx={{
                          gridArea: 'content',
                          minWidth: 0,
                          width: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'flex-start',
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            alignItems: { xs: 'flex-start', sm: 'flex-start' },
                            justifyContent: 'space-between',
                            mb: 1,
                            gap: 1
                          }}
                        >
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontWeight: 700,
                              color: '#FFFFFF',
                              fontSize: '1rem',
                              lineHeight: 1.3,
                              flex: 1,
                              width: '100%',
                              wordBreak: 'break-word',
                              overflowWrap: 'anywhere'
                            }}
                          >
                            {productName}
                          </Typography>
                        </Box>

                        {productBrand && (
                          <Typography
                            variant="caption"
                            sx={{
                              color: MUTED_TEXT_STRONG,
                              display: 'block',
                              mb: 1,
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              letterSpacing: '0.04em',
                              textTransform: 'uppercase',
                            }}
                          >
                            Marca: {productBrand}
                          </Typography>
                        )}

                        {/* Tags: Indicadores + Eficacia */}
                        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 1 }}>
                          {productIndicatorsRaw && (
                            <Chip
                              label={productIndicatorsRaw}
                              size="small"
                              sx={{
                                bgcolor: PANEL_TINT_MEDIUM,
                                color: '#A78BFA',
                                border: `1px solid ${PANEL_BORDER_STRONG}`,
                                fontSize: '0.7rem',
                                height: 22,
                                maxWidth: '100%',
                                '& .MuiChip-label': {
                                  px: 1,
                                  maxWidth: { xs: '62vw', sm: '42vw', md: '280px' },
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  display: 'block'
                                }
                              }}
                            />
                          )}
                          {productEfficacyRaw && (
                            <Chip
                              label={`Eficacia: ${productEfficacyRaw}`}
                              size="small"
                              sx={{
                                bgcolor: 'rgba(34,197,94,0.15)',
                                color: '#4ADE80',
                                border: '1px solid rgba(34,197,94,0.3)',
                                fontSize: '0.7rem',
                                height: 22,
                                maxWidth: '100%',
                                '& .MuiChip-label': {
                                  px: 1,
                                  maxWidth: { xs: '62vw', sm: '42vw', md: '280px' },
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  display: 'block'
                                }
                              }}
                            />
                          )}
                        </Box>
                      </Box>
                    </Box>
                  )
                })}

                {visibleCustomCatalog.length < filteredCatalogForCustom.length && (
                  <Box sx={{ mt: 1.5, textAlign: 'center' }}>
                    <Button
                      variant="outlined"
                      onClick={() => setCustomCatalogRenderLimit((prev) => prev + 60)}
                      sx={{
                        borderColor: PANEL_BORDER_STRONG,
                        color: MUTED_TEXT_STRONG,
                        '&:hover': {
                          borderColor: BRAND_FUCHSIA,
                          bgcolor: PANEL_TINT_SOFT
                        }
                      }}
                    >
                      Mostrar más ({visibleCustomCatalog.length}/{filteredCatalogForCustom.length})
                    </Button>
                  </Box>
                )}
              </Box>
            )}

            {/* Productos agrupados por tipo de problema (BASICA / RECOMENDADA) */}
            {routineViewMode !== 'PERSONALIZADA' && Object.keys(groupedRoutineProductsMemo).length === 0 ? (
              <Alert severity="info" sx={{ mb: 2 }}>
                No se encontraron productos para la vista seleccionada con las marcas activas.
              </Alert>
            ) : routineViewMode !== 'PERSONALIZADA' && (
              <Stack spacing={2}>
                {Object.entries(groupedRoutineProductsMemo)
                  .sort(([keyA, groupA], [keyB, groupB]) => {
                    const aIsSkinType = keyA === 'TIPO_DE_PIEL'
                    const bIsSkinType = keyB === 'TIPO_DE_PIEL'
                    if (aIsSkinType && !bIsSkinType) return -1
                    if (!aIsSkinType && bIsSkinType) return 1

                    const priorityA = groupA?.priority ?? 0
                    const priorityB = groupB?.priority ?? 0
                    if (priorityB !== priorityA) return priorityB - priorityA

                    return String(groupA?.metricName || keyA).localeCompare(String(groupB?.metricName || keyB), 'es', {
                      sensitivity: 'base',
                    })
                  })
                  .map(([key, group]) => (
                    <Accordion
                      key={key}
                      TransitionProps={{ timeout: 0 }}
                      expanded={expandedRoutineGroupsForCurrentView.includes(key)}
                      onChange={(_, isExpanded) => {
                        setExpandedRoutineGroupsByMode((prev) => {
                          const currentModeExpanded = prev[routineViewMode] || []

                          if (isExpanded) {
                            if (currentModeExpanded.includes(key)) return prev
                            return {
                              ...prev,
                              [routineViewMode]: [...currentModeExpanded, key],
                            }
                          }

                          return {
                            ...prev,
                            [routineViewMode]: currentModeExpanded.filter((groupKey) => groupKey !== key),
                          }
                        })
                      }}
                      sx={{
                        bgcolor: PANEL_BG_DARK,
                        border: `1px solid ${PANEL_BORDER}`,
                        borderRadius: '8px !important',
                        '&:before': { display: 'none' },
                        '&.Mui-expanded': {
                          margin: '0 !important',
                        }
                      }}
                    >
                      <AccordionSummary
                        expandIcon={<ExpandMoreIcon sx={{ color: BRAND_FUCHSIA }} />}
                        sx={{
                          bgcolor: PANEL_TINT_SOFT,
                          borderBottom: `1px solid ${PANEL_BORDER}`,
                          '&.Mui-expanded': {
                            minHeight: 48,
                          },
                          '& .MuiAccordionSummary-content': {
                            margin: '12px 0',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                          }
                        }}
                      >
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 'bold',
                            color: BRAND_FUCHSIA,
                            textTransform: 'uppercase',
                            fontSize: '0.95rem'
                          }}
                        >
                          {group.metricName}
                        </Typography>
                        <Chip
                          label={`${group.products.length} producto${group.products.length !== 1 ? 's' : ''}`}
                          size="small"
                          sx={{
                            bgcolor: PANEL_TINT_MEDIUM,
                            color: BRAND_FUCHSIA,
                            fontWeight: 'bold',
                            fontSize: '0.75rem'
                          }}
                        />
                      </AccordionSummary>
                      <AccordionDetails sx={{ p: { xs: 1, sm: 2 } }}>
                        {group.products.length === 0 ? (
                          <Alert
                            severity="info"
                            sx={{
                              bgcolor: 'rgba(255,255,255,0.03)',
                              color: MUTED_TEXT,
                              border: `1px solid ${PANEL_BORDER}`,
                              '& .MuiAlert-icon': { color: BRAND_FUCHSIA },
                            }}
                          >
                            No hay productos recomendados de las marcas seleccionadas para esta seccion.
                          </Alert>
                        ) : (
                        <Stack spacing={1.5}>
                          {group.products.map((product, productIndex) => {
                            const displayProduct = normalizeRoutineDisplayProduct(product, productIndex)
                            const productName =
                              firstNonEmptyString(
                                displayProduct?.name,
                                product?.name,
                                product?.cpmc,
                                product?.ProductName,
                                product?.productName,
                                product?.title
                              ) || `Producto recomendado ${productIndex + 1}`
                            const productDescription =
                              firstNonEmptyString(
                                displayProduct?.description,
                                product?.description,
                                product?.cpgx,
                                product?.cpms,
                                product?.syff,
                                product?.summary
                              ) || 'Producto recomendado para tu análisis de piel.'
                            const productImage = firstNonEmptyString(
                              displayProduct?.image,
                              product?.image,
                              product?.cptp,
                              product?.ProductImageSlt,
                              product?.ProductImage,
                              product?.productImage
                            )
                            const productIndicators = firstNonEmptyString(
                              displayProduct?.indicators,
                              product?.indicators,
                              product?.gszbMc,
                              product?.GszbMc
                            )
                            const productBrand = firstNonEmptyString(displayProduct?.brand, resolveProductBrand(product))
                            const productEfficacy = firstNonEmptyString(
                              displayProduct?.efficacy,
                              product?.efficacy,
                              product?.gxlxMc,
                              product?.GxlxMc
                            )
                            const isSelected = selectedRoutineProductsSet.has(productName)
                            const isAddedGroup = key === ROUTINE_EXTRA_GROUP_KEY

                            return (
                              <Box
                                className="personalizada-card"
                                key={`${product.id || productName || 'product'}-${productIndex}`}
                                onClick={() => {
                                  toggleRoutineProductSelection(productName)
                                }}
                                sx={{
                                  p: { xs: 1, sm: 2 },
                                  borderRadius: 2.5,
                                  bgcolor: isSelected
                                    ? PANEL_TINT_SOFT
                                    : 'rgba(255,255,255,0.03)',
                                  border: '2px solid',
                                  borderColor: isSelected
                                    ? BRAND_FUCHSIA
                                    : 'rgba(255,255,255,0.08)',
                                  cursor: 'pointer',
                                  display: 'grid',
                                  gridTemplateColumns: { xs: '24px 100px minmax(0, 1fr)', sm: '32px 120px minmax(0, 1fr)' },
                                  gridTemplateAreas: '"check image content"',
                                  alignItems: 'start',
                                  gap: { xs: 1, sm: 1.5 },
                                  overflow: 'hidden',
                                  contentVisibility: 'auto',
                                  containIntrinsicSize: '0 130px',
                                  transition: 'background-color 0.15s ease, border-color 0.15s ease',
                                  boxShadow: isSelected
                                    ? `0 4px 12px ${PANEL_SHADOW}`
                                    : '0 2px 8px rgba(0,0,0,0.1)',
                                  '&:hover': {
                                    bgcolor: isSelected
                                      ? PANEL_TINT_MEDIUM
                                      : 'rgba(255,255,255,0.06)',
                                    borderColor: BRAND_FUCHSIA
                                  }
                                }}
                              >
                                {/* Checkbox */}
                                <Checkbox
                                    checked={isSelected}
                                  onClick={(event) => event.stopPropagation()}
                                  onChange={(event) => setRoutineProductSelection(productName, event.target.checked)}
                                  sx={{
                                    color: PANEL_BORDER,
                                    padding: 0,
                                    mt: 0.25,
                                    gridArea: 'check',
                                    '&.Mui-checked': {
                                      color: BRAND_FUCHSIA,
                                      '& .MuiSvgIcon-root': {
                                        fontSize: { xs: 22, sm: 28 }
                                      }
                                    },
                                    '& .MuiSvgIcon-root': {
                                      fontSize: { xs: 22, sm: 28 }
                                    }
                                  }}
                                />

                                {/* Imagen del producto */}
                                <Box
                                  className="personalizada-image"
                                  sx={{
                                    gridArea: 'image',
                                    width: { xs: '100px', sm: '120px' },
                                    height: { xs: '100px', sm: '100px', md: '110px' },
                                    borderRadius: 2,
                                    overflow: 'hidden',
                                    bgcolor: '#FFFFFF',
                                    border: '2px solid rgba(255,255,255,0.1)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                                  }}
                                >
                                  {productImage ? (
                                    <img
                                      src={getImageUrlWithQuality(productImage)}
                                      alt={productName}
                                      loading="lazy"
                                      style={{
                                        width: '100px',
                                        height: '100px',
                                        objectFit: 'contain',
                                        display: 'block'
                                      }}
                                      onError={(e) => {
                                        e.currentTarget.style.display = 'none'
                                        e.currentTarget.parentElement!.innerHTML = '<span style="font-size: 40px">📦</span>'
                                      }}
                                    />
                                  ) : (
                                    <Typography sx={{ fontSize: 40 }}>📦</Typography>
                                  )}
                                </Box>

                                {/* Contenido del producto */}
                                <Box className="personalizada-content" sx={{ gridArea: 'content', minWidth: 0, overflow: 'hidden' }}>
                                  {/* Nombre + Score */}
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      flexDirection: { xs: 'column', sm: 'row' },
                                      alignItems: { xs: 'flex-start', sm: 'flex-start' },
                                      justifyContent: 'space-between',
                                      mb: 1,
                                      gap: 1
                                    }}
                                  >
                                    <Typography
                                      variant="subtitle1"
                                      sx={{
                                        fontWeight: 700,
                                        color: '#FFFFFF',
                                        fontSize: '1rem',
                                        lineHeight: 1.3,
                                        flex: 1,
                                        width: '100%',
                                        wordBreak: 'break-word',
                                        overflowWrap: 'anywhere'
                                      }}
                                    >
                                      {productName}
                                    </Typography>

                                    <Box
                                      sx={{
                                        display: 'flex',
                                        gap: 0.75,
                                        flexWrap: 'wrap',
                                        alignSelf: { xs: 'flex-start', sm: 'center' },
                                      }}
                                    >
                                      {/* Score Rating */}
                                      {product.score && (
                                        <Rating
                                          value={scoreToRating(product.score)}
                                          readOnly
                                          size="small"
                                          sx={{
                                            color: '#F59E0B',
                                            '& .MuiRating-iconFilled': {
                                              color: '#F59E0B'
                                            },
                                            '& .MuiRating-iconEmpty': {
                                              color: 'rgba(245,158,11,0.2)'
                                            }
                                          }}
                                        />
                                      )}

                                      {isAddedGroup && (
                                        <Button
                                          size="small"
                                          variant="outlined"
                                          startIcon={<RemoveCircleOutlineIcon sx={{ fontSize: 16 }} />}
                                          onClick={(event) => {
                                            event.stopPropagation()
                                            handleRemoveExtraRoutineProduct(productName)
                                          }}
                                          sx={{
                                            borderColor: 'rgba(248,113,113,0.45)',
                                            color: '#FCA5A5',
                                            minWidth: 'auto',
                                            px: 1.1,
                                            py: 0.25,
                                            fontSize: '0.7rem',
                                            '&:hover': {
                                              borderColor: '#F87171',
                                              bgcolor: 'rgba(248,113,113,0.08)',
                                            },
                                          }}
                                        >
                                          Quitar
                                        </Button>
                                      )}
                                    </Box>
                                  </Box>

                                  {productBrand && (
                                    <Typography
                                      variant="caption"
                                      sx={{
                                        color: MUTED_TEXT_STRONG,
                                        display: 'block',
                                        mb: 1,
                                        fontSize: '0.72rem',
                                        fontWeight: 700,
                                        letterSpacing: '0.04em',
                                        textTransform: 'uppercase',
                                      }}
                                    >
                                      Marca: {productBrand}
                                    </Typography>
                                  )}

                                  {/* Etapa de rutina */}
                                  {(() => {
                                    const step = displayProduct?.routineStep || getProductRoutineStep(product)
                                    const stepLabel = step ? (ROUTINE_STEP_DISPLAY_LABELS[step] || step) : null
                                    if (!stepLabel) return null
                                    return (
                                      <Chip
                                        label={stepLabel}
                                        size="small"
                                        sx={{
                                          mb: 0.75,
                                          bgcolor: 'rgba(6,182,212,0.15)',
                                          color: '#22D3EE',
                                          border: '1px solid rgba(6,182,212,0.4)',
                                          fontWeight: 700,
                                          fontSize: '0.7rem',
                                          height: 22,
                                          '& .MuiChip-label': { px: 1 }
                                        }}
                                      />
                                    )
                                  })()}

                                  {/* Tags: Indicadores + Eficacia */}
                                  <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 1 }}>
                                    {productIndicators && (
                                      <Chip
                                        label={productIndicators}
                                        size="small"
                                        sx={{
                                          bgcolor: PANEL_TINT_MEDIUM,
                                          color: '#A78BFA',
                                          border: `1px solid ${PANEL_BORDER_STRONG}`,
                                          fontSize: '0.7rem',
                                          height: 22,
                                          maxWidth: '100%',
                                          '& .MuiChip-label': {
                                            px: 1,
                                            maxWidth: { xs: '62vw', sm: '42vw', md: '280px' },
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            display: 'block'
                                          }
                                        }}
                                      />
                                    )}
                                    {productEfficacy && (
                                      <Chip
                                        label={`Eficacia: ${productEfficacy}`}
                                        size="small"
                                        sx={{
                                          bgcolor: 'rgba(34,197,94,0.15)',
                                          color: '#4ADE80',
                                          border: '1px solid rgba(34,197,94,0.3)',
                                          fontSize: '0.7rem',
                                          height: 22,
                                          maxWidth: '100%',
                                          '& .MuiChip-label': {
                                            px: 1,
                                            maxWidth: { xs: '62vw', sm: '42vw', md: '280px' },
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            display: 'block'
                                          }
                                        }}
                                      />
                                    )}
                                  </Box>

                                  {/* Descripción */}
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      color: '#9CA3AF',
                                      display: '-webkit-box',
                                      lineHeight: 1.5,
                                      fontSize: '0.8rem',
                                      mt: 0.5,
                                      wordBreak: 'break-word',
                                      overflowWrap: 'anywhere',
                                      WebkitLineClamp: { xs: 4, sm: 5 },
                                      WebkitBoxOrient: 'vertical',
                                      overflow: 'hidden'
                                    }}
                                  >
                                    {productDescription}
                                  </Typography>
                                </Box>
                              </Box>
                            )
                          })}
                        </Stack>
                        )}
                      </AccordionDetails>
                    </Accordion>
                  ))}
              </Stack>
            )}
          </DialogContent>
          <DialogActions
            sx={{
              p: { xs: 1.5, sm: 3 },
              pt: { xs: 1, sm: 2 },
              borderTop: `1px solid ${PANEL_BORDER}`,
              gap: 1,
              flexWrap: 'wrap',
              justifyContent: 'flex-end'
            }}
          >
            <Button
              onClick={() => setRoutineModalOpen(false)}
              sx={{
                color: MUTED_TEXT,
                minWidth: { xs: 'calc(50% - 4px)', sm: 100 },
                flex: { xs: '1 1 auto', sm: '0 0 auto' },
                fontSize: { xs: '0.72rem', sm: '0.875rem' },
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.05)'
                }
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="outlined"
              onClick={() => {
                // Deseleccionar todos
                setSelectedRoutineProducts([])
              }}
              sx={{
                borderColor: BRAND_FUCHSIA,
                color: BRAND_FUCHSIA,
                minWidth: { xs: 'calc(50% - 4px)', sm: 140 },
                flex: { xs: '1 1 auto', sm: '0 0 auto' },
                fontSize: { xs: '0.72rem', sm: '0.875rem' },
                '&:hover': {
                  borderColor: BRAND_FUCHSIA,
                  bgcolor: PANEL_TINT
                }
              }}
            >
              Limpiar Selección
            </Button>
            <Button
              variant="contained"
              fullWidth={isNarrowScreen}
              onClick={async () => {
                appLog('[CreateRoutine] 🎯 Botón "Crear Rutina" clickeado')
                let routine: any[]
                if (routineViewMode === 'PERSONALIZADA') {
                  // Use the full normalized catalog to ensure we get all selected products even if hidden by filters
                  routine = normalizedCatalogForCustom.filter((p) => selectedRoutineProducts.includes(p.name))
                } else {
                  routine = routineProductsInViewMemo.filter((p) =>
                    selectedRoutineProducts.includes(p.name)
                  )
                }

                appLog('[CreateRoutine] Productos en la rutina:', routine.length)
                setRoutineQrUrl(null)
                setRoutinePdfUrl(null)
                setRoutinePdfFile(null)

                // Generar PDF y descargar directamente (el servidor es opcional)
                const result = await generateRoutinePDF(routine)

                if (result) {
                  appLog('[CreateRoutine] ✅ PDF generado y descargado')
                  setRoutineQrUrl(result.qrUrl || null)
                  setRoutineModalOpen(false)
                  setShowSuccessModal(true)
                } else {
                  console.error('[CreateRoutine] ❌ Error generando PDF')
                }
              }}
              disabled={selectedRoutineProducts.length === 0 || isGeneratingPDF}
              sx={{
                bgcolor: BRAND_FUCHSIA,
                fontWeight: 'bold',
                px: 3,
                minWidth: { xs: '31%', sm: 170 },
                flex: { xs: '1 1 31%', sm: '0 0 auto' },
                fontSize: { xs: '0.72rem', sm: '0.875rem' },
                '&:hover': { bgcolor: BRAND_FUCHSIA_DARK },
                '&.Mui-disabled': {
                  bgcolor: branding.id === 'farmacias-chavez' ? 'rgba(16,164,232,0.35)' : 'rgba(160,34,125,0.35)',
                  color: 'rgba(255,255,255,0.3)'
                }
              }}
            >
              {isGeneratingPDF ? 'Generando...' : `Crear Rutina (${selectedRoutineProducts.length})`}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Success Modal - Rutina Generada MEJORADO */}
        <Dialog
          open={showSuccessModal}
          onClose={() => setShowSuccessModal(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              bgcolor: PANEL_BG,
              color: '#FFFFFF',
              borderRadius: 3,
              border: `1px solid ${PANEL_BORDER}`
            }
          }}
        >
          <DialogTitle sx={{ textAlign: 'center', borderBottom: `1px solid ${PANEL_BORDER}` }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <CheckCircleIcon sx={{ fontSize: 60, color: BRAND_FUCHSIA }} />
              <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#FFFFFF' }}>
                ¡Rutina Creada Exitosamente!
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ mt: 3 }}>
            <Typography variant="body2" sx={{ color: MUTED_TEXT, mb: 3, textAlign: 'center' }}>
              {routinePdfUrl && routinePdfUrl !== 'local'
                ? isMobileRoutineClient()
                  ? 'Tu rutina personalizada ha sido generada y guardada en el servidor. Puedes abrir el PDF aquí mismo dentro de la app.'
                  : 'Tu rutina personalizada ha sido generada y guardada en el servidor.'
                : shouldAutoDownloadRoutinePdf()
                  ? 'Tu rutina personalizada fue generada y descargada en este dispositivo. No se obtuvo enlace público del servidor en este intento.'
                  : 'Tu rutina personalizada fue generada en este dispositivo, pero aún no se obtuvo un enlace público del servidor en este intento.'}
            </Typography>

            <Stack spacing={2}>
              {/* Información de la rutina */}
              <Paper sx={{ p: 2, bgcolor: PANEL_TINT_SOFT, border: `1px solid ${PANEL_BORDER_STRONG}`, borderRadius: 2 }}>
                <Typography variant="subtitle2" sx={{ color: BRAND_FUCHSIA, fontWeight: 'bold', mb: 1 }}>
                  📋 Detalles de la Rutina
                </Typography>
                <Typography variant="body2" sx={{ color: MUTED_TEXT }}>
                  • Paciente: {clientInfo?.xm || 'N/A'}<br />
                  • Productos: {routineCreated?.length || 0}<br />
                  • Fecha: {new Date().toLocaleDateString('es-ES')}<br />
                  • Tipo de Piel: {canonicalSkinTypeText}<br />
                  • Edad real/piel: {clientInfo?.age || clientInfo?.nl || 'N/A'} / {report?.PredictAge || 'N/A'} años
                </Typography>
                {getTopCriticalMetrics().slice(0, 3).length > 0 && (
                  <Box sx={{ mt: 1.25, pt: 1, borderTop: `1px solid ${PANEL_BORDER}` }}>
                    <Typography variant="caption" sx={{ color: MUTED_TEXT_STRONG, fontWeight: 700, display: 'block', mb: 0.5 }}>
                      Top áreas críticas:
                    </Typography>
                    <Typography variant="caption" sx={{ color: MUTED_TEXT }}>
                      {getTopCriticalMetrics()
                        .slice(0, 3)
                        .map((metric) => `${metric.jcmc}: ${Math.round(metric.value)}/100`)
                        .join(' · ')}
                    </Typography>
                  </Box>
                )}
              </Paper>

              {/* QR Code */}
              {routineQrUrl && (
                <Box sx={{ textAlign: 'center', py: 2 }}>
                  <img
                    src={routineQrUrl}
                    alt="QR Code Rutina"
                    style={{
                      width: 280,
                      height: 280,
                      margin: '0 auto',
                      border: `3px solid ${BRAND_FUCHSIA}`,
                      borderRadius: 8,
                      padding: 10,
                      backgroundColor: '#FFFFFF'
                    }}
                  />
                  <Typography variant="caption" sx={{ color: MUTED_TEXT, mt: 1, display: 'block' }}>
                    Escanea con tu celular para descargar la rutina
                  </Typography>
                </Box>
              )}

              {/* Estado PDF */}
              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                <Paper sx={{ p: 2, bgcolor: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 2, width: '100%' }}>
                  <Typography variant="body2" sx={{ color: '#22c55e', textAlign: 'center', fontWeight: 'bold' }}>
                    {shouldAutoDownloadRoutinePdf()
                      ? '✅ El PDF ha sido descargado automáticamente a tu dispositivo'
                      : routinePdfUrl && routinePdfUrl !== 'local'
                        ? '✅ El PDF está listo para abrirse dentro de la app'
                        : '✅ El PDF fue generado en este dispositivo y está pendiente de publicación'}
                  </Typography>
                </Paper>
                {routinePdfUrl === 'local' && (
                  <Paper sx={{ p: 2, bgcolor: 'rgba(250,173,20,0.08)', border: '1px solid rgba(250,173,20,0.35)', borderRadius: 2, width: '100%' }}>
                    <Typography variant="body2" sx={{ color: '#facc15', textAlign: 'center', fontWeight: 'bold' }}>
                      ⚠️ No se pudo guardar en el servidor; por eso no hay QR público en este intento
                    </Typography>
                  </Paper>
                )}
              </Box>

              <Button
                variant="contained"
                fullWidth
                size="large"
                onClick={handleOpenRoutinePdf}
                sx={{
                  bgcolor: BRAND_FUCHSIA,
                  color: '#FFFFFF',
                  fontWeight: 'bold',
                  py: 1.5,
                  '&:hover': {
                    bgcolor: BRAND_FUCHSIA_DARK
                  }
                }}
              >
                📄 Abrir PDF
              </Button>

              {/* Botón cerrar */}
              <Button
                variant="outlined"
                fullWidth
                onClick={() => setShowSuccessModal(false)}
                sx={{
                  borderColor: PANEL_BORDER,
                  color: MUTED_TEXT,
                  py: 1.2,
                  '&:hover': {
                    borderColor: BRAND_FUCHSIA,
                    color: BRAND_FUCHSIA,
                    bgcolor: PANEL_TINT_SOFT
                  }
                }}
              >
                Cerrar
              </Button>
            </Stack>
          </DialogContent>
        </Dialog>

        {/* Image Zoom Modal */}
        <ImageZoomModal
          open={zoomModalOpen}
          onClose={() => setZoomModalOpen(false)}
          imageSrc={getCurrentAnalysisImage() || '/placeholder-skin.png'}
          alt={selectedMetric?.jcmc || 'Análisis de piel'}
        />

        {/* Product Detail Modal */}
        <Dialog
          open={!!selectedProduct}
          onClose={() => setSelectedProduct(null)}
          maxWidth="sm"
          fullWidth
          PaperProps={{ sx: { bgcolor: PANEL_BG, border: `1px solid ${PANEL_BORDER}`, borderRadius: 3 } }}
        >
          <DialogTitle sx={{ color: '#fff', borderBottom: `1px solid ${PANEL_BORDER}`, pr: 6 }}>
            {selectedProduct?.name || 'Producto'}
          </DialogTitle>
          <DialogContent sx={{ p: 0 }}>
            {selectedProduct?.image && (
              <Box sx={{ bgcolor: PANEL_BG_DARK, display: 'flex', justifyContent: 'center', p: 3, borderBottom: `1px solid ${PANEL_BORDER}` }}>
                <img
                  src={getImageUrlWithQuality(selectedProduct.image)}
                  alt={selectedProduct.name}
                  referrerPolicy="no-referrer"
                  style={{ maxHeight: 220, maxWidth: '100%', objectFit: 'contain' }}
                  onError={(e) => { e.currentTarget.style.display = 'none' }}
                />
              </Box>
            )}
            <Box sx={{ p: 3 }}>
              {selectedProduct?.rating && (
                <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 2 }}>
                  <Typography sx={{ color: '#FFD700', fontSize: '1.1rem' }}>
                    {'★'.repeat(Math.floor(selectedProduct.rating))}{'☆'.repeat(5 - Math.floor(selectedProduct.rating))}
                  </Typography>
                  <Typography sx={{ color: '#FFD700', fontWeight: 700 }}>{selectedProduct.rating}</Typography>
                </Stack>
              )}
              {selectedProduct?.description && (
                <Box sx={{ mb: 2 }}>
                  <Typography sx={{ color: MUTED_TEXT, fontSize: '0.75rem', fontWeight: 700, mb: 0.5, textTransform: 'uppercase' }}>Descripción</Typography>
                  <Typography sx={{ color: '#E8D0DD', lineHeight: 1.7 }}>{selectedProduct.description}</Typography>
                </Box>
              )}
              {selectedProduct?.efficacy && (
                <Box sx={{ mb: 2 }}>
                  <Typography sx={{ color: MUTED_TEXT, fontSize: '0.75rem', fontWeight: 700, mb: 0.5, textTransform: 'uppercase' }}>Eficacia</Typography>
                  <Typography sx={{ color: '#E8D0DD', lineHeight: 1.7 }}>{selectedProduct.efficacy}</Typography>
                </Box>
              )}
              {selectedProduct?.indicators && (
                <Box sx={{ mb: 2 }}>
                  <Typography sx={{ color: MUTED_TEXT, fontSize: '0.75rem', fontWeight: 700, mb: 0.5, textTransform: 'uppercase' }}>Indicadores</Typography>
                  <Typography sx={{ color: '#E8D0DD', lineHeight: 1.7 }}>{selectedProduct.indicators}</Typography>
                </Box>
              )}
              {selectedProduct?.score !== undefined && (
                <Box sx={{ mt: 2, p: 1.5, bgcolor: PANEL_TINT, borderRadius: 2, border: `1px solid ${PANEL_BORDER_STRONG}` }}>
                  <Typography sx={{ color: BRAND_FUCHSIA, fontWeight: 700, textAlign: 'center' }}>
                    Score de compatibilidad: {selectedProduct.score}
                  </Typography>
                </Box>
              )}
            </Box>
          </DialogContent>
          <DialogActions sx={{ borderTop: `1px solid ${PANEL_BORDER}`, px: 3, py: 2 }}>
            <Button onClick={() => setSelectedProduct(null)} sx={{ color: MUTED_TEXT }}>Cerrar</Button>
          </DialogActions>
        </Dialog>

        {isGeneratingPDF && (
          <Box
            sx={{
              position: 'fixed',
              inset: 0,
              zIndex: 2000,
              bgcolor: 'rgba(8, 6, 12, 0.72)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              px: 3,
            }}
          >
            <Paper
              elevation={0}
              sx={{
                minWidth: { xs: 220, sm: 280 },
                px: { xs: 3, sm: 4 },
                py: { xs: 3, sm: 3.5 },
                borderRadius: 3,
                bgcolor: PANEL_BG,
                border: `1px solid ${PANEL_BORDER_STRONG}`,
                boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
                textAlign: 'center',
              }}
            >
              <CircularProgress size={46} thickness={4.5} sx={{ color: BRAND_FUCHSIA, mb: 2 }} />
              <Typography sx={{ color: '#FFFFFF', fontWeight: 700, fontSize: '1rem', mb: 0.75 }}>
                Creando rutina
              </Typography>
              <Typography sx={{ color: MUTED_TEXT, fontSize: '0.9rem' }}>
                Estamos generando el PDF personalizado.
              </Typography>
            </Paper>
          </Box>
        )}
      </Box>
    </Box>
  )
}
