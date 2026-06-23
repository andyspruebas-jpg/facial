import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Slider,
  Typography,
  CircularProgress,
  Alert,
  Snackbar,
  Tabs,
  Tab,
  IconButton,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { getCfzbResultItem, savePfjcDxszCfzb } from '../api/uniqueValue';
import type { UniqueValueItem } from '../api/uniqueValue';

interface UniqueValueModalProps {
  open: boolean;
  onClose: () => void;
  cfxh: string;
  userName?: string;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`unique-value-tabpanel-${index}`}
      aria-labelledby={`unique-value-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 2 }}>{children}</Box>}
    </div>
  );
}

export default function UniqueValueModal({ open, onClose, cfxh, userName }: UniqueValueModalProps) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [currentTab, setCurrentTab] = useState(0);

  // Data states for different lists
  const [pfjcList, setPfjcList] = useState<UniqueValueItem[]>([]);
  const [fxjcList, setFxjcList] = useState<UniqueValueItem[]>([]);
  const [nofxjcList, setNofxjcList] = useState<UniqueValueItem[]>([]);
  const [yzjcList, setYzjcList] = useState<UniqueValueItem[]>([]);
  const [zcjcList, setZcjcList] = useState<UniqueValueItem[]>([]);
  const [jffxList, setJffxList] = useState<UniqueValueItem[]>([]);

  // Original data for restore functionality
  const [originalData, setOriginalData] = useState<{
    pfjc: UniqueValueItem[];
    fxjc: UniqueValueItem[];
    nofxjc: UniqueValueItem[];
    yzjc: UniqueValueItem[];
    zcjc: UniqueValueItem[];
    jffx: UniqueValueItem[];
  } | null>(null);

  // Determine available tabs based on data
  const availableTabs: { label: string; list: string }[] = [];
  if (pfjcList.length > 0) availableTabs.push({ label: 'Indicadores principales', list: 'pfjc' });
  if (fxjcList.length > 0) availableTabs.push({ label: 'Análisis de piel', list: 'fxjc' });
  if (nofxjcList.length > 0) availableTabs.push({ label: 'Sin análisis', list: 'nofxjc' });
  if (yzjcList.length > 0) availableTabs.push({ label: 'Análisis de aceite', list: 'yzjc' });
  if (zcjcList.length > 0) availableTabs.push({ label: 'Análisis estándar', list: 'zcjc' });
  if (jffxList.length > 0) availableTabs.push({ label: 'Análisis de puntaje', list: 'jffx' });

  useEffect(() => {
    if (open && cfxh) {
      fetchData();
    }
  }, [open, cfxh]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getCfzbResultItem(cfxh);

      if (response.api_code !== "1") {
        throw new Error(response.api_message || 'Error al obtener los datos');
      }

      const data = response.api_data;
      if (!data) {
        throw new Error('No se recibieron datos del servidor');
      }

      // Set all lists
      setPfjcList(data.pfjcList || []);
      setFxjcList(data.fxjcList || []);
      setNofxjcList(data.NofxjcList || []);
      setYzjcList(data.YzjcList || []);
      setZcjcList(data.ZcjcList || []);
      setJffxList(data.jffxList || []);

      // Store original data for restore
      setOriginalData({
        pfjc: data.pfjcList || [],
        fxjc: data.fxjcList || [],
        nofxjc: data.NofxjcList || [],
        yzjc: data.YzjcList || [],
        zcjc: data.ZcjcList || [],
        jffx: data.jffxList || [],
      });

    } catch (err) {
      console.error('Error fetching unique value data:', err);
      setError(err instanceof Error ? err.message : 'Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const handleSliderChange = (listName: string, index: number, newValue: number | number[]) => {
    const value = Array.isArray(newValue) ? newValue[0] : newValue;

    const updateList = (list: UniqueValueItem[]) => {
      const newList = [...list];
      newList[index] = {
        ...newList[index],
        csz: value,
        jcz: value, // Keep jcz synchronized with csz as per requirements
      };
      return newList;
    };

    switch (listName) {
      case 'pfjc':
        setPfjcList(updateList(pfjcList));
        break;
      case 'fxjc':
        setFxjcList(updateList(fxjcList));
        break;
      case 'nofxjc':
        setNofxjcList(updateList(nofxjcList));
        break;
      case 'yzjc':
        setYzjcList(updateList(yzjcList));
        break;
      case 'zcjc':
        setZcjcList(updateList(zcjcList));
        break;
      case 'jffx':
        setJffxList(updateList(jffxList));
        break;
    }
  };

  const handleRestore = () => {
    if (originalData) {
      setPfjcList([...originalData.pfjc]);
      setFxjcList([...originalData.fxjc]);
      setNofxjcList([...originalData.nofxjc]);
      setYzjcList([...originalData.yzjc]);
      setZcjcList([...originalData.zcjc]);
      setJffxList([...originalData.jffx]);
      setSuccessMessage('Datos restaurados exitosamente');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);

    try {
      // Filter the pfjcList as per requirements:
      // 1. Include only items with hyid non-null
      // 2. Include only items whose jclx is numeric
      const filteredPayload = pfjcList.filter(item => {
        const isNumericJclx = item.jclx && /^\d+$/.test(item.jclx);
        const hasHyid = item.hyid !== null && item.hyid !== undefined;
        return hasHyid && isNumericJclx;
      });

      console.log('[UniqueValue] Final payload to send:', JSON.stringify(filteredPayload, null, 2));

      const response = await savePfjcDxszCfzb(filteredPayload);

      console.log('[UniqueValue] Save response:', {
        api_code: response?.api_code,
        success: response?.success,
        api_message: response?.api_message
      });

      const ok = response?.api_code === "1" || response?.success === true;

      if (ok) {
        setSuccessMessage('Datos guardados exitosamente');
        // Update original data after successful save
        setOriginalData({
          pfjc: [...pfjcList],
          fxjc: [...fxjcList],
          nofxjc: [...nofxjcList],
          yzjc: [...yzjcList],
          zcjc: [...zcjcList],
          jffx: [...jffxList],
        });

        // Close modal after a short delay to show success message
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        throw new Error(response?.api_message || 'Error al guardar los datos');
      }
    } catch (err) {
      console.error('Error saving unique value data:', err);
      setError(err instanceof Error ? err.message : 'Error al guardar los datos');
    } finally {
      setSaving(false);
    }
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const renderSliderList = (list: UniqueValueItem[], listName: string) => {
    if (list.length === 0) return null;

    return (
      <Box sx={{ px: 2 }}>
        {list.map((item, index) => (
          <Box key={item.jcxh || index} sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', minWidth: 200 }}>
                {item.jcmc || `Indicador ${index + 1}`}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 'bold', minWidth: 60, textAlign: 'right' }}>
                {item.csz}%
              </Typography>
            </Box>
            <Slider
              value={item.csz}
              onChange={(_e, value) => handleSliderChange(listName, index, value)}
              min={0}
              max={100}
              step={1}
              disabled={saving}
              sx={{
                '& .MuiSlider-track': {
                  backgroundColor: 'primary.main',
                },
                '& .MuiSlider-thumb': {
                  backgroundColor: 'primary.main',
                },
                '& .MuiSlider-rail': {
                  opacity: 0.3,
                },
              }}
            />
          </Box>
        ))}
      </Box>
    );
  };

  const getCurrentListForTab = () => {
    if (availableTabs.length === 0) return [];
    const currentTabData = availableTabs[currentTab];
    if (!currentTabData) return [];

    switch (currentTabData.list) {
      case 'pfjc': return pfjcList;
      case 'fxjc': return fxjcList;
      case 'nofxjc': return nofxjcList;
      case 'yzjc': return yzjcList;
      case 'zcjc': return zcjcList;
      case 'jffx': return jffxList;
      default: return [];
    }
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: 'background.paper',
            backgroundImage: 'none',
          },
        }}
      >
        <DialogTitle sx={{ m: 0, p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h6">Valor único</Typography>
            {userName && (
              <Typography variant="body2" color="text.secondary">
                {userName}
              </Typography>
            )}
          </Box>
          <IconButton
            aria-label="close"
            onClick={onClose}
            sx={{
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ px: 0 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ m: 2 }}>
              {error}
            </Alert>
          ) : (
            <>
              {availableTabs.length > 1 && (
                <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
                  <Tabs value={currentTab} onChange={handleTabChange} aria-label="unique value tabs">
                    {availableTabs.map((tab, index) => (
                      <Tab key={index} label={tab.label} />
                    ))}
                  </Tabs>
                </Box>
              )}

              {availableTabs.length > 0 ? (
                availableTabs.length > 1 ? (
                  availableTabs.map((tab, index) => (
                    <TabPanel key={index} value={currentTab} index={index}>
                      {renderSliderList(
                        index === currentTab ? getCurrentListForTab() : [],
                        tab.list
                      )}
                    </TabPanel>
                  ))
                ) : (
                  // If only one list has data, show it directly without tabs
                  <Box sx={{ py: 2 }}>
                    {renderSliderList(getCurrentListForTab(), availableTabs[0].list)}
                  </Box>
                )
              ) : (
                <Alert severity="info" sx={{ m: 2 }}>
                  No hay datos disponibles para mostrar
                </Alert>
              )}
            </>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={handleRestore}
            disabled={loading || saving || !originalData}
            sx={{ mr: 'auto' }}
          >
            Restaurar datos
          </Button>
          <Button onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={loading || saving || availableTabs.length === 0}
            startIcon={saving ? <CircularProgress size={20} /> : null}
          >
            {saving ? 'Guardando...' : 'Guardar datos'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={!!successMessage}
        autoHideDuration={3000}
        onClose={() => setSuccessMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSuccessMessage(null)} severity="success">
          {successMessage}
        </Alert>
      </Snackbar>
    </>
  );
}
