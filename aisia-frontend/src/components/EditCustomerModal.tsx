import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Box,
    CircularProgress,
    Alert,
} from '@mui/material';
import { saveMember, getMemberByHyid } from '../api/aisia';

interface EditCustomerModalProps {
    open: boolean;
    onClose: () => void;
    onSuccess: (updatedData: any) => void;
    memberData: any;
    loadingData?: boolean;
}

export default function EditCustomerModal({
    open,
    onClose,
    onSuccess,
    memberData,
    loadingData = false,
}: EditCustomerModalProps) {
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form fields
    const [name, setName] = useState('');
    const [gender, setGender] = useState('2'); // Default to Woman ('2')
    const [mobile, setMobile] = useState('');
    const [age, setAge] = useState('');

    useEffect(() => {
        if (memberData) {
            setName(memberData.xm || memberData.name || '');
            setGender(memberData.xb || '2');
            setMobile(memberData.sjhm || memberData.phone || '');
            setAge(memberData.age?.toString() || memberData.nl?.toString() || '');
        }
    }, [memberData]);

    const handleSave = async () => {
        if (!name || !mobile || !age) {
            setError('Por favor complete todos los campos obligatorios');
            return;
        }

        setSaving(true);
        setError(null);

        try {
            // Calculate birth date from age
            const ageNum = parseInt(age, 10);
            const currentDate = new Date();
            const currentYear = currentDate.getFullYear();
            const birthYear = currentYear - ageNum;

            // Try to preserve existing month/day if available, otherwise use current month/day
            let birthDate: string;
            if (memberData.csrq) {
                // Parse existing birth date to preserve month and day
                const existingDate = new Date(memberData.csrq);
                if (!isNaN(existingDate.getTime())) {
                    const month = String(existingDate.getMonth() + 1).padStart(2, '0');
                    const day = String(existingDate.getDate()).padStart(2, '0');
                    birthDate = `${birthYear}-${month}-${day}`;
                } else {
                    // Fallback if existing date is invalid
                    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
                    const day = String(currentDate.getDate()).padStart(2, '0');
                    birthDate = `${birthYear}-${month}-${day}`;
                }
            } else {
                // No existing birth date, use current month and day
                const month = String(currentDate.getMonth() + 1).padStart(2, '0');
                const day = String(currentDate.getDate()).padStart(2, '0');
                birthDate = `${birthYear}-${month}-${day}`;
            }

            // Build exactly the payload expected by the backend
            const payload = {
                ...memberData, // Keep original data (hyid, jgbm, etc.)
                xm: name,
                xb: gender,
                sjhm: mobile,
                age: ageNum,
                nl: ageNum, // Send nl as well as per backend requirement
                csrq: birthDate, // Update birth date based on age
            };

            console.log('[EditCustomerModal] Final payload sync:', payload);

            const response = await saveMember(payload);

            if (response?.api_code === "1") {
                // Immediately pass back the updated payload
                // This ensures the UI updates right away with the data we just saved
                console.log('[EditCustomerModal] Save successful, updating UI with:', payload);
                onSuccess(payload);
                onClose();

                // Optionally, we could fetch fresh data in the background
                // but this shouldn't block the UI update
                const targetHyid = payload.hyid || payload.hyxxid || payload.ID;
                if (targetHyid) {
                    getMemberByHyid(targetHyid).then(detailResponse => {
                        if (detailResponse?.api_code === "1" && detailResponse?.api_data) {
                            console.log('[EditCustomerModal] Fresh data fetched:', detailResponse.api_data);
                            // Could call onSuccess again here with fresh data if needed
                            // onSuccess(detailResponse.api_data);
                        }
                    }).catch(e => {
                        console.warn('[EditCustomerModal] Background fetch failed:', e);
                    });
                }
            } else {
                throw new Error(response?.api_message || response?.msg || 'Error al guardar');
            }
        } catch (err) {
            console.error('[EditCustomerModal] Save error:', err);
            setError(err instanceof Error ? err.message : 'Error al guardar los datos');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
            <DialogTitle>Editar Cliente</DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                {loadingData ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                        <CircularProgress size={40} />
                    </Box>
                ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                        {error && <Alert severity="error">{error}</Alert>}

                        <TextField
                            label="Nombre"
                            variant="outlined"
                            fullWidth
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={saving}
                        />

                        <FormControl fullWidth variant="outlined">
                            <InputLabel>Género</InputLabel>
                            <Select
                                value={gender}
                                onChange={(e) => setGender(e.target.value as string)}
                                label="Género"
                                disabled={saving}
                            >
                                <MenuItem value="1">Hombre</MenuItem>
                                <MenuItem value="2">Mujer</MenuItem>
                            </Select>
                        </FormControl>

                        <TextField
                            label="Número de teléfono móvil"
                            variant="outlined"
                            fullWidth
                            required
                            value={mobile}
                            onChange={(e) => setMobile(e.target.value)}
                            disabled={saving}
                        />

                        <TextField
                            label="Edad"
                            variant="outlined"
                            fullWidth
                            required
                            type="number"
                            value={age}
                            onChange={(e) => setAge(e.target.value)}
                            disabled={saving}
                        />
                    </Box>
                )}
            </DialogContent>
            <DialogActions sx={{ p: 2, pt: 0 }}>
                <Button onClick={onClose} disabled={saving}>
                    Cancelar
                </Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    disabled={saving || loadingData}
                    startIcon={saving ? <CircularProgress size={20} /> : null}
                >
                    {saving ? 'Guardando...' : 'OK'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
