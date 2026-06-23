import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
    Box,
    Typography,
    TextField,
    Button,
    Paper,
    Grid,
    IconButton,
    FormControl,
    FormLabel,
    RadioGroup,
    FormControlLabel,
    Radio,
    Select,
    MenuItem,
    Chip,
} from '@mui/material';
import {
    ArrowBack as ArrowBackIcon,
    CloudUpload as UploadIcon,
    AutoAwesome as MagicIcon,
    Inventory as ProductIcon,
    Settings as SettingsIcon,
} from '@mui/icons-material';
import { createProduct, saveProduct, createProductImageTp, uploadImage, getFullProductList } from '../api/aisia';
import { getStoredJgbm, getStoredRybm } from '../utils/auth';
import { CANONICAL_BRANDS } from '../utils/canonicalProductBrands';
import { canonicalizeBrand, resolveProductBrand, normalizeCanonicalProductName } from '../utils/productBrand';
import skin1004DermoOverrides from '../data/skin1004DermoOverrides.json';
import routineByProductName from '../data/routineByProductName.json';

// Mapeo EXACTO: Label → ID numérico del backend
const FUNCTION_TYPES: { label: string; id: string }[] = [
    { label: 'Limpieza', id: '1001' },
    { label: 'Control de grasa', id: '1002' },
    { label: 'Minimizador de poros', id: '1003' },
    { label: 'Rehidratación', id: '1004' },
    { label: 'Hidratación', id: '1005' },
    { label: 'Iluminación', id: '1007' },
    { label: 'Protector solar', id: '1009' },
    { label: 'Rejuvenecimiento de la piel', id: '1010' },
    { label: 'Inyección de oxígeno', id: '1011' },
    { label: 'Anti edad', id: '1014' },
    { label: 'Reparación', id: '1015' },
    { label: 'Calmante', id: '1016' },
    { label: 'Disipar el acné', id: '1017' },
    { label: 'Antioxidación', id: '1021' },
    { label: 'Control de sebo', id: '1026' },
    { label: 'Corrección de tono', id: '1027' },
    { label: 'Tonificador', id: '1028' },
    { label: 'Prevención', id: '1029' },
    { label: 'Emparejamiento del tono', id: '1030' },
    { label: 'Profunda hidratación', id: '1031' },
    { label: 'Antinflamatorio', id: '1032' },
    { label: 'Preparador', id: '1033' },
    { label: 'Tratamiento contra el acné', id: '1034' },
    { label: 'Corrector de manchas', id: '1035' },
    { label: 'Exfoliante', id: '1036' },
];

const INDICATORS: { label: string; id: string }[] = [
    { label: 'Sebo t', id: '1000' },
    { label: 'Sebo u', id: '1001' },
    { label: 'Arrugas', id: '1003' },
    { label: 'Textura', id: '1004' },
    { label: 'Contraste', id: '1005' },
    { label: 'Mancha de color', id: '1006' },
    { label: 'Manchas UV', id: '1007' },
    { label: 'Pigmento', id: '1008' },
    { label: 'Poros', id: '1010' },
    { label: 'Puntos Negros', id: '1011' },
    { label: 'Acné', id: '1012' },
    { label: 'Acné UV', id: '1013' },
    { label: 'Color de la piel', id: '1014' },
    { label: 'Sensibilidad', id: '1015' },
    { label: 'Porfirina', id: '1018' },
    { label: 'Humedad', id: '1021' },
    { label: 'Protección solar', id: '1025' },
];

const ROUTINE_OPTIONS = [
    'LIMPIEZA',
    'TONICO',
    'SERUM',
    'CONTORNO',
    'HIDRATACIÓN',
    'PROTECTOR',
    'EXFOLIANTE',
    'ADICIONAL',
] as const;

const SHOW_PRODUCT_PRICE = false;

const normalizeMatchLabel = (value: string) => {
    const normalized = String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

    const aliases: Record<string, string> = {
        'anti envejecimiento': 'anti edad',
        'anti edad': 'anti edad',
        'antiedad': 'anti edad',
        'antinflamatorio': 'antinflamatorio',
        'antiinflamatorio': 'antinflamatorio',
        'prevension': 'prevencion',
        'prevencion': 'prevencion',
        'subo u': 'sebo u',
        'sebo u': 'sebo u',
        'sebo t': 'sebo t',
        'proteccion solar': 'proteccion solar',
    };

    return aliases[normalized] || normalized;
};

const normalizeRoutineValue = (value: string) => {
    const normalized = String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase()
        .trim();

    const routineMap: Record<string, string> = {
        LIMPIEZA: 'LIMPIEZA',
        TONICO: 'TONICO',
        SERUM: 'SERUM',
        CONTORNO: 'CONTORNO',
        HIDRATACION: 'HIDRATACIÓN',
        PROTECTOR: 'PROTECTOR',
        EXFOLIANTE: 'EXFOLIANTE',
        ADICIONAL: 'ADICIONAL',
    };

    return routineMap[normalized] || '';
};

const toApiRoutineValue = (value: string) => {
    const normalized = String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase()
        .trim();

    const routineMap: Record<string, string> = {
        LIMPIEZA: 'LIMPIEZA',
        TONICO: 'TONICO',
        SERUM: 'SERUM',
        CONTORNO: 'CONTORNO',
        HIDRATACION: 'HIDRATACION',
        PROTECTOR: 'PROTECTOR',
        EXFOLIANTE: 'EXFOLIANTE',
        ADICIONAL: 'ADICIONAL',
    };

    return routineMap[normalized] || '';
};

const stripPresentationTokens = (value: string) =>
    value
        .replace(/\b\d+(?:[.,]\d+)?\s*(ML|GR|G|KG|UN|PZS|PZ|PZA|PADS?)\b/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

const getCsvRoutineByName = (productName: string, csvMap: Record<string, string>) => {
    const normalizedName = normalizeCanonicalProductName(productName);
    if (!normalizedName) return '';

    const direct = csvMap[normalizedName];
    if (direct) return direct;

    const strippedName = stripPresentationTokens(normalizedName);
    if (!strippedName) return '';

    const strippedDirect = csvMap[strippedName];
    if (strippedDirect) return strippedDirect;

    for (const [csvName, routine] of Object.entries(csvMap)) {
        if (stripPresentationTokens(csvName) === strippedName) {
            return routine;
        }
    }

    return '';
};

const isRenderableImageUrl = (value?: string) => {
    const trimmed = String(value || '').trim();
    if (!trimmed) return false;
    if (trimmed.startsWith('data:image/')) return true;

    const lower = trimmed.toLowerCase();
    return /\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/.test(lower)
        || lower.includes('cdn.shopify.com/')
        || lower.includes('oss-accelerate.aliyuncs.com/')
        || lower.includes('images.unsplash.com/');
};

export default function ProductCreatePage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        cpmc: '',
        bz: '',
        cpjg: '',
        hbdw: 'bs',
        cpgx: '', // Efficacy
        syff: '', // How to use
        cpzl: '', // Rutina
        cpjb: '1', // Level: 1, 2, 3
        cphllx: '1', // Treatment: 1, 2
        sfty: '1', // Status: 1=Habilitar, 0=Inhabilitar (confirmed from API)
        cptp_dz: '',
    });

    const { id: editId } = useParams();
    const location = useLocation();
    const [imageRecordId] = useState<string | null>(null);
    const [selectedFunctions, setSelectedFunctions] = useState<string[]>([]);
    const [selectedIndicators, setSelectedIndicators] = useState<string[]>([]);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const csvRoutineMap = routineByProductName as Record<string, string>;
    const dermoOverrides = skin1004DermoOverrides as Record<string, {
        imageUrl?: string;
        indicators?: string[];
        commercialName?: string;
        functions?: string[];
        secondaryIndicator?: string;
        level?: string;
        usage?: string;
        skinType?: string;
    }>;

    const extractList = (resp: any): any[] => {
        if (Array.isArray(resp)) return resp;
        if (!resp) return [];

        const candidates = [
            resp.api_data?.Cpxxks,
            resp.api_data?.cpxxks,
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
        ];

        for (const candidate of candidates) {
            if (Array.isArray(candidate)) return candidate;
        }

        const obj = resp.api_data && typeof resp.api_data === 'object'
            ? resp.api_data
            : (typeof resp === 'object' ? resp : null);

        if (obj) {
            for (const key of Object.keys(obj)) {
                if (Array.isArray((obj as any)[key])) return (obj as any)[key];
            }
        }

        return [];
    };

    const splitLabels = (labels: string | string[]) => {
        if (Array.isArray(labels)) return labels.map((label) => String(label || '').trim()).filter(Boolean);
        if (!labels) return [];
        return String(labels)
            .split(/\||•|,/)
            .map((label) => label.trim())
            .filter(Boolean);
    };

    const matchIds = (labels: string | string[], pool: { label: string; id: string }[]) => {
        const requested = new Set(splitLabels(labels).map(normalizeMatchLabel));
        return pool
            .filter((item) => requested.has(normalizeMatchLabel(item.label)))
            .map((item) => item.id);
    };

    const hydrateFormFromProduct = (product: any) => {
        const raw = product?.raw || product;
        const productName = raw?.cpmc || product?.name || '';
        const override = dermoOverrides[normalizeCanonicalProductName(productName)];
        const funcLabels = raw?.gxlxMc || raw?.GxlxMc || raw?.gxlx_mc || product?.func || '';
        const indicatorLabels = raw?.gszbMc || raw?.GszbMc || raw?.gszb_mc || product?.indicator || '';
        const currentImageUrl = raw?.ProductImageSlt || raw?.ProductImage || raw?.productImage || product?.image || '';
        const overrideImageUrl = isRenderableImageUrl(override?.imageUrl) ? String(override?.imageUrl) : '';
        const imageUrl = overrideImageUrl || currentImageUrl || '';
        const levelValue = String(raw?.cpjb || product?.cpjb || '').trim();
        const statusValue = String(raw?.sfty ?? product?.sfty ?? '').trim();
        const overrideFunctionLabels = override?.functions || [];
        const overrideIndicatorLabels = override?.indicators || [];
        const overrideLevel = override?.level === 'Avanzado' ? '3' : override?.level === 'Intermedio' ? '2' : override?.level === 'Principiante' ? '1' : '';
        const overrideEfficacy = override?.functions?.join(' • ') || '';
        const csvRoutineByName = getCsvRoutineByName(productName, csvRoutineMap);
        const routineCandidates = [
            raw?.cpzl,
            raw?.Cpzl,
            product?.cpzl,
            product?.rutina,
            csvRoutineByName,
        ];
        const routineValue = routineCandidates
            .map((candidate) => normalizeRoutineValue(String(candidate || '')))
            .find(Boolean) || '';

        setFormData({
            cpmc: productName,
            bz: canonicalizeBrand(raw?.bz || product?.brand || resolveProductBrand(raw) || resolveProductBrand(product) || ''),
            cpjg: String(raw?.cpjg ?? product?.price ?? ''),
            hbdw: raw?.hbdw || 'bs',
            cpgx: overrideEfficacy || raw?.cpgx || product?.efficacyDesc || product?.cpgx || product?.func || '',
            syff: override?.usage || raw?.syff || product?.usage || product?.syff || '',
            cpzl: routineValue,
            cpjb: overrideLevel || (levelValue === '2' || levelValue === '3' ? levelValue : '1'),
            cphllx: raw?.cphllx || '1',
            sfty: statusValue === '0' || statusValue.toLowerCase() === 'inhabilitar' ? '0' : '1',
            cptp_dz: imageUrl,
        });

        setSelectedFunctions(matchIds(overrideFunctionLabels.length ? overrideFunctionLabels : funcLabels, FUNCTION_TYPES));
        setSelectedIndicators(matchIds(overrideIndicatorLabels.length ? overrideIndicatorLabels : indicatorLabels, INDICATORS));
    };

    useEffect(() => {
        let cancelled = false;

        const loadEditProduct = async () => {
            if (!editId) return;

            const fallbackProduct = location.state?.product;
            if (fallbackProduct) {
                hydrateFormFromProduct(fallbackProduct);
            }

            try {
                const jgbm = getStoredJgbm();
                if (!jgbm) return;
                const response = await getFullProductList(jgbm);
                const list = extractList(response);
                const latestProduct = list.find((item: any) => String(item?.cpxh || item?.id || item?.xh || '') === String(editId));
                if (!cancelled && latestProduct) {
                    hydrateFormFromProduct(latestProduct);
                }
            } catch (err) {
                console.warn('[ProductCreatePage] No se pudo recargar el producto desde API, usando fallback si existe.', err);
            }
        };

        void loadEditProduct();
        return () => {
            cancelled = true;
        };
    }, [editId, location.state]);

    // Sincronización en tiempo real: actualizar cpgx cada vez que cambian los chips seleccionados
    useEffect(() => {
        const labels = selectedFunctions
            .map(id => FUNCTION_TYPES.find(f => f.id === id)?.label || id);
        if (labels.length > 0) {
            setFormData(prev => ({
                ...prev,
                cpgx: labels.join(' • ')
            }));
        } else {
            setFormData(prev => ({ ...prev, cpgx: '' }));
        }
    }, [selectedFunctions]);

    const handleChange = (e: any) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onload = (event) => {
                setFormData(prev => ({ ...prev, cptp_dz: event.target?.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    // value is the numeric ID
    const handleChipToggle = (field: 'gxlx' | 'gszb', id: string) => {
        if (field === 'gxlx') {
            setSelectedFunctions((prev: string[]) =>
                prev.includes(id) ? prev.filter((v: string) => v !== id) : [...prev, id]
            );
        } else {
            setSelectedIndicators((prev: string[]) =>
                prev ? (prev.includes(id) ? prev.filter((v: string) => v !== id) : [...prev, id]) : [id]
            );
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const generateId = () => {
            if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
                return crypto.randomUUID();
            }
            return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        };

        try {
            const brand = canonicalizeBrand(formData.bz);
            if (!brand) {
                setError('Selecciona una de las 5 marcas oficiales antes de guardar el producto.');
                setLoading(false);
                return;
            }

            let imageUrl = formData.cptp_dz;

            // IF it's a new local file, upload it first
            if (selectedFile) {
                try {
                    console.log('[DEBUG] Uploading local file to OSS...');
                    const uploadedUrl = await uploadImage(selectedFile);
                    console.log('[DEBUG] Upload successful:', uploadedUrl);
                    imageUrl = uploadedUrl;
                } catch (uploadError) {
                    console.error('[DEBUG] Failed to upload image:', uploadError);
                    // Continue without image URL - let the product save without the image
                    console.log('[DEBUG] Continuing to save product without image upload');
                    imageUrl = '';  // Clear the image URL to avoid using a broken link
                }
            }

            const jgbm = getStoredJgbm();
            const rybm = getStoredRybm() || jgbm;

            // Debug: Validate that we are sending the correct tenant/user
            console.log('[DEBUG] Submitting product with JGBM:', jgbm, 'RYBM:', rybm);

            // Si editamos, usamos el ID existente; si no, generamos uno nuevo.
            const cpxh = editId || generateId();

            // IDs numéricos separados por '|' — exactamente como espera el backend
            const gxlxIds = selectedFunctions.join('|');
            const gszbIds = (selectedIndicators || []).join('|');
            // Labels para visualización en gxlxMc/gszbMc
            const gxlxLabels = selectedFunctions
                .map(id => FUNCTION_TYPES.find(f => f.id === id)?.label || id)
                .join('|');
            const gszbLabels = (selectedIndicators || [])
                .map(id => INDICATORS.find(f => f.id === id)?.label || id)
                .join('|');

            const productPayload = {
                cpxh,
                jgbm,
                rybm: jgbm,
                gxlx: gxlxIds,
                gxlxMc: gxlxLabels,
                gsbpslx: '',
                gszb: gszbIds,
                gszbMc: gszbLabels,
                sfty: editId ? formData.sfty : "1",  // ✅ Siempre "1" (Habilitado) para productos nuevos
                sftyMc: null,
                cpmc: formData.cpmc,
                bz: brand,
                cpjg: formData.cpjg,
                cpgx: formData.cpgx || (editId ? '' : gxlxLabels),
                cpzl: toApiRoutineValue(formData.cpzl) || null,
                cpjb: formData.cpjb,
                cpjbMc: null,
                syff: formData.syff || (editId ? '' : 'Uso profesional'),
                hbdw: formData.hbdw,
                cphllx: formData.cphllx,
                xtyy: "Spanish",
                ProductImage: imageUrl,
                ProductImageSlt: imageUrl,
                Cptps: []
            };

            if (editId) {
                await saveProduct(productPayload);
            } else {
                await createProduct(productPayload);
            }

            // Save image record - non-blocking, don't fail if this errors
            if (imageUrl.trim() && !imageUrl.startsWith('data:')) {
                try {
                    await createProductImageTp({
                        xh: imageRecordId || generateId(),
                        cpxh,
                        cptp_dz: imageUrl.trim(),
                        cptp_dz_slt: imageUrl.trim(),
                        jlsx: 0
                    });
                } catch (imgErr) {
                    console.warn('[DEBUG] createProductImageTp failed (non-fatal):', imgErr);
                }
            }

            navigate('/products');
        } catch (err: any) {
            console.error('[DEBUG] Save product error:', err);
            setError(err.message || 'Error al guardar el producto. Intenta de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    const sectionTitleStyle = {
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        mt: 1.5,
        mb: 1.5,
        color: 'rgba(255,255,255,0.7)',
        fontWeight: 600,
        fontSize: '0.9rem',
        textTransform: 'uppercase',
        letterSpacing: '0.05em'
    };

    const chipStyle = (isSelected: boolean) => ({
        borderRadius: 1.5,
        px: 0.5,
        py: 0.2,
        height: '24px',
        fontSize: '0.75rem',
        bgcolor: isSelected ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.05)',
        color: isSelected ? '#D4548A' : 'rgba(255,255,255,0.6)',
        border: `1px solid ${isSelected ? '#A8326E' : 'rgba(255,255,255,0.1)'}`,
        '&:hover': {
            bgcolor: isSelected ? 'rgba(99, 102, 241, 0.25)' : 'rgba(255, 255, 255, 0.08)',
        },
        transition: 'all 0.2s ease',
        cursor: 'pointer'
    });

    return (
        <Box sx={{
            minHeight: '100vh',
            bgcolor: '#100A10',
            color: 'white',
            p: { xs: 2, md: 6 },
            display: 'flex',
            justifyContent: 'center',
            background: 'radial-gradient(circle at 10% 10%, rgba(99, 102, 241, 0.08) 0%, rgba(11, 15, 26, 1) 50%)'
        }}>
            <Box sx={{ width: '100%', maxWidth: 1400 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <IconButton
                        onClick={() => navigate('/products')}
                        sx={{
                            color: 'white',
                            mr: 2,
                            bgcolor: 'rgba(255,255,255,0.05)',
                            '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
                        }}
                    >
                        <ArrowBackIcon />
                    </IconButton>
                    <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>
                            {editId ? 'Editar Producto' : 'Agregar Producto'}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        {/* Botones de acción ahora están solo en la parte inferior del formulario para evitar redundancia */}
                    </Box>
                </Box>

                <Paper sx={{
                    p: 3,
                    bgcolor: 'rgba(255,255,255,0.01)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: 4,
                    boxShadow: '0 40px 100px rgba(0,0,0,0.5)'
                }}>
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={2}>
                            {/* COLUMNA IZQUIERDA: Info y Categorización */}
                            <Grid size={{ xs: 12, md: 7 }}>
                                <Typography sx={sectionTitleStyle}>
                                    <ProductIcon sx={{ fontSize: 20 }} /> Información Básica
                                </Typography>
                                <Grid container spacing={2} sx={{ mb: 2 }}>
                                    <Grid size={SHOW_PRODUCT_PRICE ? 8 : 12}>
                                        <TextField fullWidth label="Nombre del producto *" name="cpmc" value={formData.cpmc} onChange={handleChange} required size="small" />
                                    </Grid>
                                    {SHOW_PRODUCT_PRICE && (
                                    <Grid size={4}>
                                        <TextField
                                            fullWidth
                                            label="Precio *"
                                            name="cpjg"
                                            type="number"
                                            value={formData.cpjg}
                                            onChange={handleChange}
                                            required
                                            size="small"
                                            placeholder="0"
                                            InputLabelProps={{ shrink: true }}
                                            sx={{
                                                '& .MuiInputBase-input::placeholder': {
                                                    opacity: 0.4,
                                                    color: 'white'
                                                }
                                            }}
                                        />
                                    </Grid>
                                    )}
                                    <Grid size={12}>
                                        <FormControl fullWidth size="small" required>
                                            <Typography variant="caption" sx={{ mb: 0.5, color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>MARCA *</Typography>
                                            <Select
                                                name="bz"
                                                value={formData.bz}
                                                onChange={handleChange}
                                                displayEmpty
                                                sx={{
                                                    bgcolor: 'rgba(255,255,255,0.05)',
                                                    borderRadius: 2,
                                                    color: formData.bz ? 'white' : 'rgba(255,255,255,0.45)',
                                                    fontSize: '0.85rem',
                                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.1)' }
                                                }}
                                            >
                                                <MenuItem value="" disabled>
                                                    Selecciona una marca oficial
                                                </MenuItem>
                                                {CANONICAL_BRANDS.map((brand) => (
                                                    <MenuItem key={brand} value={brand}>
                                                        {brand}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </Grid>
                                </Grid>

                                <Typography sx={sectionTitleStyle}>
                                    <MagicIcon sx={{ fontSize: 18 }} /> Categorización & Atributos
                                </Typography>

                                <Box sx={{ mb: 2 }}>
                                    <Typography variant="caption" sx={{ mb: 1, display: 'block', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>RUTINA</Typography>
                                    <FormControl fullWidth size="small">
                                        <Select
                                            name="cpzl"
                                            value={formData.cpzl}
                                            onChange={handleChange}
                                            displayEmpty
                                            sx={{
                                                bgcolor: 'rgba(255,255,255,0.05)',
                                                borderRadius: 2,
                                                color: formData.cpzl ? 'white' : 'rgba(255,255,255,0.45)',
                                                fontSize: '0.85rem',
                                                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.1)' }
                                            }}
                                        >
                                            <MenuItem value="">
                                                Selecciona una etapa
                                            </MenuItem>
                                            {ROUTINE_OPTIONS.map((routine) => (
                                                <MenuItem key={routine} value={routine}>
                                                    {routine}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Box>

                                <Box sx={{ mb: 2 }}>
                                    <Typography variant="caption" sx={{ mb: 1, display: 'block', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>TIPO DE FUNCIÓN *</Typography>
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                                        {FUNCTION_TYPES.map(ft => (
                                            <Chip
                                                key={ft.id}
                                                label={ft.label}
                                                onClick={() => handleChipToggle('gxlx', ft.id)}
                                                sx={chipStyle(selectedFunctions.includes(ft.id))}
                                            />
                                        ))}
                                    </Box>
                                </Box>

                                <Box>
                                    <Typography variant="caption" sx={{ mb: 1, display: 'block', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>INDICADOR</Typography>
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                                        {INDICATORS.map(ind => (
                                            <Chip
                                                key={ind.id}
                                                label={ind.label}
                                                onClick={() => handleChipToggle('gszb', ind.id)}
                                                sx={chipStyle((selectedIndicators || []).includes(ind.id))}
                                            />
                                        ))}
                                    </Box>
                                </Box>
                            </Grid>

                            {/* COLUMNA DERECHA: Configuración y Multimedia */}
                            <Grid size={{ xs: 12, md: 5 }}>
                                <Typography sx={sectionTitleStyle}>
                                    <SettingsIcon sx={{ fontSize: 18 }} /> Configuración Técnica
                                </Typography>

                                <Grid container spacing={2} sx={{ mb: 2 }}>
                                    <Grid size={6}>
                                        <FormControl component="fieldset" size="small">
                                            <FormLabel component="legend" sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', fontWeight: 600 }}>NIVEL *</FormLabel>
                                            <RadioGroup name="cpjb" value={formData.cpjb} onChange={handleChange} row>
                                                <FormControlLabel value="1" control={<Radio size="small" sx={{ color: '#A8326E', p: 0.5 }} />} label={<Typography variant="caption">Principiante</Typography>} />
                                                <FormControlLabel value="2" control={<Radio size="small" sx={{ color: '#A8326E', p: 0.5 }} />} label={<Typography variant="caption">Intermedio</Typography>} />
                                                <FormControlLabel value="3" control={<Radio size="small" sx={{ color: '#A8326E', p: 0.5 }} />} label={<Typography variant="caption">Avanzado</Typography>} />
                                            </RadioGroup>
                                        </FormControl>
                                    </Grid>
                                    <Grid size={6}>
                                        <FormControl fullWidth size="small">
                                            <Typography variant="caption" sx={{ mb: 0.5, color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>ESTADO *</Typography>
                                            <Select
                                                name="sfty"
                                                value={formData.sfty}
                                                onChange={handleChange}
                                                sx={{
                                                    bgcolor: 'rgba(255,255,255,0.05)',
                                                    borderRadius: 2,
                                                    color: 'white',
                                                    fontSize: '0.85rem',
                                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.1)' }
                                                }}
                                            >
                                                <MenuItem value="1">Habilitar</MenuItem>
                                                <MenuItem value="0">Inhabilitar</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </Grid>
                                </Grid>

                                <Typography sx={sectionTitleStyle}>
                                    <UploadIcon sx={{ fontSize: 18 }} /> Multimedia & Detalles
                                </Typography>

                                <Grid container spacing={2}>
                                    <Grid size={12}>
                                        <Box sx={{
                                            border: '1px dashed rgba(255,255,255,0.2)',
                                            borderRadius: 2,
                                            p: 2,
                                            textAlign: 'center',
                                            bgcolor: 'rgba(255,255,255,0.02)',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                bgcolor: 'rgba(99, 102, 241, 0.05)',
                                                borderColor: '#A8326E'
                                            },
                                            position: 'relative'
                                        }}>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                style={{ display: 'none' }}
                                                id="product-image-upload"
                                                onChange={handleFileChange}
                                            />
                                            <label htmlFor="product-image-upload" style={{ cursor: 'pointer', display: 'block' }}>
                                                {formData.cptp_dz ? (
                                                    <Box sx={{ position: 'relative' }}>
                                                        <Box
                                                            component="img"
                                                            src={formData.cptp_dz.startsWith('http') ? formData.cptp_dz : formData.cptp_dz}
                                                            sx={{
                                                                width: '100%',
                                                                maxHeight: 180,
                                                                objectFit: 'contain',
                                                                borderRadius: 1
                                                            }}
                                                        />
                                                        <Typography variant="caption" sx={{
                                                            position: 'absolute',
                                                            bottom: 0,
                                                            left: '50%',
                                                            transform: 'translateX(-50%)',
                                                            bgcolor: '#A8326E',
                                                            color: 'white',
                                                            px: 1,
                                                            borderRadius: 1,
                                                            fontSize: '0.65rem'
                                                        }}>
                                                            Click para cambiar
                                                        </Typography>
                                                    </Box>
                                                ) : (
                                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, py: 2 }}>
                                                        <UploadIcon sx={{ fontSize: 32, color: 'rgba(255,255,255,0.3)' }} />
                                                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                                                            Subir Imagen del Producto
                                                        </Typography>
                                                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)' }}>
                                                            Formatos: JPG, PNG, WEBP
                                                        </Typography>
                                                    </Box>
                                                )}
                                            </label>
                                            {formData.cptp_dz && (
                                                <IconButton
                                                    size="small"
                                                    onClick={() => setFormData(prev => ({ ...prev, cptp_dz: '' }))}
                                                    sx={{
                                                        position: 'absolute',
                                                        top: 5,
                                                        right: 5,
                                                        bgcolor: 'rgba(0,0,0,0.5)',
                                                        color: 'white',
                                                        '&:hover': { bgcolor: 'rgba(244, 63, 94, 0.8)' }
                                                    }}
                                                >
                                                    <Typography variant="caption" sx={{ fontSize: '10px' }}>×</Typography>
                                                </IconButton>
                                            )}
                                        </Box>
                                    </Grid>
                                    <Grid size={6}>
                                        <TextField fullWidth multiline rows={2} label="Eficacia" name="cpgx" value={formData.cpgx} onChange={handleChange} size="small" />
                                    </Grid>
                                    <Grid size={6}>
                                        <TextField fullWidth multiline rows={2} label="Uso" name="syff" value={formData.syff} onChange={handleChange} size="small" />
                                    </Grid>
                                </Grid>

                                {error && (
                                    <Box sx={{ mt: 2, p: 1.5, bgcolor: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.2)', borderRadius: 2 }}>
                                        <Typography color="#f43f5e" variant="caption" display="block" textAlign="center">{error}</Typography>
                                    </Box>
                                )}
                            </Grid>
                        </Grid>
                        <Grid size={12} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
                            <Button
                                onClick={() => navigate('/products')}
                                sx={{ color: 'rgba(255,255,255,0.5)', px: 3, textTransform: 'none', fontWeight: 600, fontSize: '0.8rem' }}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                variant="contained"
                                disabled={loading}
                                sx={{
                                    bgcolor: '#A8326E',
                                    px: 4,
                                    py: 1,
                                    borderRadius: 3,
                                    fontWeight: 700,
                                    textTransform: 'none',
                                    fontSize: '0.85rem',
                                    boxShadow: '0 10px 30px rgba(99, 102, 241, 0.3)',
                                    '&:hover': { bgcolor: '#4f46e5' }
                                }}
                            >
                                {loading ? 'Guardando...' : (editId ? 'Actualizar Producto' : 'Guardar Producto')}
                            </Button>
                        </Grid>
                    </form>
                </Paper>
            </Box>
        </Box>
    );
}
