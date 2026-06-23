import React, { useState, useEffect, useCallback } from 'react';
import {
  getDetectionIndicators,
  saveDetectionIndicators,
} from '../api/detectionIndicator';
import { getStoredJgbm } from '../utils/auth';

// --- Types ---
interface IndicatorItem {
  xh: string;
  jcbm: string;
  jclx: string;
  jcmc: string;
  ywlx: string;
  sflh: string;
  jcz: string;
  xtyy: string;
  xskz: 'Y' | 'N';
  sfzs: boolean;
  jgbm: string;
  dqjgbm: string;
}

// --- Premium Styles ---
const s = {
  container: {
    padding: '24px',
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    color: '#E0E0E0',
    backgroundColor: 'transparent',
    minHeight: '100vh',
  } as React.CSSProperties,

  header: { marginBottom: '24px' } as React.CSSProperties,

  title: {
    fontSize: '24px',
    fontWeight: 700,
    margin: 0,
    background: 'linear-gradient(90deg, #FFFFFF 0%, #A0A0A0 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '-0.5px',
  } as React.CSSProperties,

  subtitle: { fontSize: '13px', color: '#888', marginTop: '4px' } as React.CSSProperties,

  card: {
    backgroundColor: 'rgba(30, 30, 45, 0.6)',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(10px)',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
  } as React.CSSProperties,

  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '12px 24px',
    marginBottom: '24px'
  } as React.CSSProperties,

  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 16px',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: '8px',
    border: '1px solid rgba(255, 255, 255, 0.03)',
    transition: 'background-color 0.2s'
  } as React.CSSProperties,

  itemName: {
    fontSize: '14px',
    color: '#D1D1D1',
    fontWeight: 500
  } as React.CSSProperties,

  // Custom Toggle Switch
  switch: (active: boolean) => ({
    width: '40px',
    height: '20px',
    backgroundColor: active ? '#818CF8' : 'rgba(255, 255, 255, 0.1)',
    borderRadius: '10px',
    position: 'relative',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    border: active ? '1px solid #818CF8' : '1px solid rgba(255, 255, 255, 0.2)',
  } as React.CSSProperties),

  switchThumb: (active: boolean) => ({
    width: '14px',
    height: '14px',
    backgroundColor: '#FFF',
    borderRadius: '50%',
    position: 'absolute',
    top: '2px',
    left: active ? '22px' : '2px',
    transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
  } as React.CSSProperties),

  btnSave: {
    padding: '10px 24px',
    borderRadius: '10px',
    backgroundColor: '#818CF8',
    color: '#FFF',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: '14px',
    boxShadow: '0 4px 14px rgba(129, 140, 248, 0.3)',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: 'fit-content',
    marginLeft: 'auto'
  } as React.CSSProperties,
};

export default function DetectionIndicatorPage() {
  const [items, setItems] = useState<IndicatorItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const jgbm: string = getStoredJgbm();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await getDetectionIndicators(jgbm);
      if (resp.api_code === "1" && Array.isArray(resp.api_data)) {
        setItems(resp.api_data);
      } else {
        throw new Error(resp.api_message || "Error al cargar datos");
      }
    } catch (err: any) {
      setError(err.message || "Error de conexión");
    } finally {
      setLoading(false);
    }
  }, [jgbm]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleToggle = (index: number) => {
    const newItems = [...items];
    const current = newItems[index];

    const isNowOn = current.xskz !== 'Y';

    newItems[index] = {
      ...current,
      xskz: isNowOn ? 'Y' : 'N',
      sfzs: isNowOn
    };

    setItems(newItems);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveDetectionIndicators(items);
      await fetchData();
      alert("Cambios guardados correctamente");
    } catch (err: any) {
      alert(err.message || "Error al guardar los cambios");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={s.container}>
      <header style={s.header}>
        <h1 style={s.title}>Control del Indicador de Detección</h1>
        <p style={s.subtitle}>Configure la visibilidad de los indicadores en el monitor.</p>
      </header>

      <div style={s.card}>
        {loading && items.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#818CF8' }}>Cargando indicadores...</div>
        ) : error ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#F87171' }}>{error}</div>
        ) : (
          <>
            <div style={s.grid}>
              {items.map((item, idx) => {
                const isActive = item.xskz === 'Y' || item.sfzs === true;
                return (
                  <div key={item.xh || idx} style={s.itemRow}>
                    <span style={s.itemName}>{item.jcmc}</span>
                    <div
                      style={s.switch(isActive)}
                      onClick={() => handleToggle(idx)}
                    >
                      <div style={s.switchThumb(isActive)} />
                    </div>
                  </div>
                );
              })}
              {items.length === 0 && (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#888' }}>
                  No hay indicadores configurados
                </div>
              )}
            </div>

            <button
              style={{ ...s.btnSave, opacity: saving ? 0.7 : 1 }}
              onClick={handleSave}
              disabled={saving || items.length === 0}
            >
              {saving ? 'Guardando...' : 'Guardar Configuración'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
