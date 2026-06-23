import React, { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  getSysBlpzk,
  createSysBlpzk,
  saveSysBlpzk,
  getSysDxBlpzk,
  saveDxBlpzk,
} from '../api/totalConfig';
import { getStoredJgbm, getStoredRybm } from '../utils/auth';

// --- Types ---
interface SliderState {
  xh: string | null;
  blz: number;
  loading: boolean;
  saving: boolean;
}

interface DxItem {
  xh: string;
  jgbm: string;
  rybm: string;
  jclx: string;
  blz: number;
  dqjgbm: string;
  dqrybm: string;
  jcmc: string;
}

type TabType = 'GENERAL' | 'SINGLE';

// --- Premium Styles ---
const s = {
  container: {
    padding: '24px',
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    color: '#E0E0E0',
    backgroundColor: 'transparent',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  } as React.CSSProperties,

  header: { marginBottom: '32px' } as React.CSSProperties,

  title: {
    fontSize: '28px',
    fontWeight: 700,
    margin: 0,
    background: 'linear-gradient(90deg, #FFFFFF 0%, #A0A0A0 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '-0.5px',
  } as React.CSSProperties,

  subtitle: { fontSize: '14px', color: '#888', marginTop: '8px' } as React.CSSProperties,

  tabs: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    paddingBottom: '12px',
  } as React.CSSProperties,

  tab: (active: boolean): React.CSSProperties => ({
    padding: '10px 20px',
    cursor: 'pointer',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 600,
    transition: 'all 0.3s ease',
    backgroundColor: active ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
    color: active ? '#818CF8' : '#888',
    border: active ? '1px solid rgba(129, 140, 248, 0.3)' : '1px solid transparent',
  }),

  card: {
    backgroundColor: 'rgba(30, 30, 45, 0.6)',
    borderRadius: '16px',
    padding: '32px',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(10px)',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
    overflow: 'hidden',
  } as React.CSSProperties,

  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' } as React.CSSProperties,

  th: {
    padding: '16px 20px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#818CF8',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  } as React.CSSProperties,

  td: {
    padding: '14px 20px',
    fontSize: '14px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
    color: '#D1D1D1',
  } as React.CSSProperties,

  sliderRow: { display: 'flex', alignItems: 'center', gap: '12px' } as React.CSSProperties,

  slider: {
    height: '6px',
    WebkitAppearance: 'none',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '3px',
    outline: 'none',
    cursor: 'pointer',
    flex: 1,
  } as React.CSSProperties,

  controlBtn: {
    width: '30px',
    height: '30px',
    borderRadius: '8px',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: '#FFF',
    fontSize: '16px',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    transition: 'all 0.2s',
  } as React.CSSProperties,

  valueText: {
    width: '35px',
    textAlign: 'center',
    fontWeight: 700,
    color: '#FFF',
    fontSize: '15px'
  } as React.CSSProperties,

  btnAction: (type: 'SAVE' | 'RESET' | 'PRIMARY'): React.CSSProperties => ({
    padding: '6px 14px',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 600,
    marginLeft: '8px',
    backgroundColor: type === 'PRIMARY' || type === 'SAVE' ? '#818CF8' : 'rgba(255, 255, 255, 0.08)',
    color: '#FFF',
    boxShadow: type === 'SAVE' ? '0 4px 12px rgba(129, 140, 248, 0.2)' : 'none',
    transition: 'opacity 0.2s',
  }),
};

// --- General Slider Section ---
function GeneralSection({
  title,
  state,
  onChange,
  onSave,
  onReset
}: {
  title: string;
  state: SliderState;
  onChange: (val: number) => void;
  onSave: () => void;
  onReset: () => void;
}) {
  return (
    <div style={{ ...s.card, marginBottom: '24px' }}>
      <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#818CF8', margin: '0 0 24px 0' }}>{title}</h3>
      <div style={s.sliderRow}>
        <button style={s.controlBtn} onClick={() => onChange(Math.max(0, state.blz - 1))}>-</button>
        <input
          type="range" min="0" max="200" value={state.blz}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{
            ...s.slider,
            background: `linear-gradient(to right, ${state.blz > 100 ? '#F87171' : '#34D399'} ${(state.blz / 200) * 100}%, rgba(255,255,255,0.1) ${(state.blz / 200) * 100}%)`
          }}
        />
        <button style={s.controlBtn} onClick={() => onChange(Math.min(200, state.blz + 1))}>+</button>
        <div style={s.valueText}>{state.blz}</div>
        <button style={s.btnAction('SAVE')} onClick={onSave} disabled={state.saving}>{state.saving ? '...' : 'Guardar'}</button>
        <button style={s.btnAction('RESET')} onClick={onReset}>Restablecer</button>
      </div>
    </div>
  );
}

export default function TotalConfigPage() {
  const [activeTab, setActiveTab] = useState<TabType>('GENERAL');

  // General State
  const [pfjc, setPfjc] = useState<SliderState>({ xh: null, blz: 100, loading: true, saving: false });
  const [jffx, setJffx] = useState<SliderState>({ xh: null, blz: 100, loading: true, saving: false });

  // Single Value State
  const [dxList, setDxList] = useState<DxItem[]>([]);
  const [dxLoading, setDxLoading] = useState(false);
  const [dxSaving, setDxSaving] = useState(false);

  const jgbm: string = getStoredJgbm();
  const rybm: string = getStoredRybm();

  // Helper to pick from array or object
  const pickValue = (apiData: any, ywlx: string) => {
    const arr = Array.isArray(apiData) ? apiData : (apiData ? [apiData] : []);
    const row = arr.find((x: any) => x?.ywlx === ywlx) ?? arr[0] ?? null;
    return { xh: row?.xh ?? null, blz: Number(row?.blz ?? 100) };
  };

  const loadGeneral = useCallback(async (ywlx: 'PFJC' | 'JFFX') => {
    const set = ywlx === 'PFJC' ? setPfjc : setJffx;
    set(prev => ({ ...prev, loading: true }));
    try {
      const resp = await getSysBlpzk({ jgbm, ywlx });
      if (resp.api_code === "1" && resp.api_data) {
        const extracted = pickValue(resp.api_data, ywlx);
        set({ xh: extracted.xh, blz: extracted.blz, loading: false, saving: false });
      } else {
        set(prev => ({ ...prev, loading: false }));
      }
    } catch (err) {
      set(prev => ({ ...prev, loading: false }));
    }
  }, [jgbm]);

  const loadDxList = useCallback(async () => {
    setDxLoading(true);
    try {
      const resp = await getSysDxBlpzk({ jgbm, rybm });
      if (resp.api_code === "1" && Array.isArray(resp.api_data)) {
        setDxList(resp.api_data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDxLoading(false);
    }
  }, [jgbm, rybm]);

  useEffect(() => {
    if (activeTab === 'GENERAL') {
      loadGeneral('PFJC');
      loadGeneral('JFFX');
    } else {
      loadDxList();
    }
  }, [activeTab, loadGeneral, loadDxList]);

  // Handlers for General
  const handleGeneralSave = async (ywlx: 'PFJC' | 'JFFX') => {
    const state = ywlx === 'PFJC' ? pfjc : jffx;
    const set = ywlx === 'PFJC' ? setPfjc : setJffx;
    set(prev => ({ ...prev, saving: true }));
    try {
      if (state.xh) {
        await saveSysBlpzk({ xh: state.xh, jgbm, ywlx, blz: state.blz });
      } else {
        await createSysBlpzk({ xh: uuidv4(), blz: state.blz, jgbm, ywlx });
      }
      loadGeneral(ywlx);
    } catch (err: any) {
      alert(err.message);
      set(prev => ({ ...prev, saving: false }));
    }
  };

  const handleGeneralReset = async (ywlx: 'PFJC' | 'JFFX') => {
    const state = ywlx === 'PFJC' ? pfjc : jffx;
    if (state.xh) {
      const set = ywlx === 'PFJC' ? setPfjc : setJffx;
      set(prev => ({ ...prev, saving: true }));
      try {
        await saveSysBlpzk({ xh: state.xh, jgbm, ywlx, blz: 100 });
        loadGeneral(ywlx);
      } catch (err: any) {
        alert(err.message);
        set(prev => ({ ...prev, saving: false }));
      }
    }
  };

  // Handlers for Single Value
  const handleDxChange = (index: number, val: number) => {
    const newList = [...dxList];
    newList[index] = { ...newList[index], blz: val };
    setDxList(newList);
  };

  const handleDxSave = async () => {
    setDxSaving(true);
    try {
      // Send the WHOLE array as per requirement
      await saveDxBlpzk(dxList);
      loadDxList();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setDxSaving(false);
    }
  };

  const handleDxReset = async (index: number) => {
    const newList = [...dxList];
    newList[index] = { ...newList[index], blz: 100 };
    setDxList(newList);
    setDxSaving(true);
    try {
      await saveDxBlpzk(newList);
      loadDxList();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setDxSaving(false);
    }
  };

  return (
    <div style={s.container}>
      <header style={s.header}>
        <h1 style={s.title}>Configuración de Valor Total</h1>
        <p style={s.subtitle}>Gestione los multiplicadores y valores del sistema para diagnósticos precisos.</p>
      </header>

      <div style={s.tabs}>
        <div style={s.tab(activeTab === 'GENERAL')} onClick={() => setActiveTab('GENERAL')}>General</div>
        <div style={s.tab(activeTab === 'SINGLE')} onClick={() => setActiveTab('SINGLE')}>Valor único</div>
      </div>

      {activeTab === 'GENERAL' ? (
        <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
          <GeneralSection
            title="Detección de piel (PFJC)"
            state={pfjc}
            onChange={(val) => setPfjc(prev => ({ ...prev, blz: val }))}
            onSave={() => handleGeneralSave('PFJC')}
            onReset={() => handleGeneralReset('PFJC')}
          />
          <GeneralSection
            title="Tipo de piel (JFFX)"
            state={jffx}
            onChange={(val) => setJffx(prev => ({ ...prev, blz: val }))}
            onSave={() => handleGeneralSave('JFFX')}
            onReset={() => handleGeneralReset('JFFX')}
          />
        </div>
      ) : (
        <div style={s.card}>
          {dxLoading && dxList.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#818CF8' }}>Cargando lista...</div>
          ) : (
            <div style={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>
              <table style={s.table}>
                <thead>
                  <tr>
                    <th style={s.th}>Nombre del Indicador</th>
                    <th style={{ ...s.th, width: '350px' }}>Valor</th>
                    <th style={{ ...s.th, textAlign: 'right' }}>Operación</th>
                  </tr>
                </thead>
                <tbody>
                  {dxList.map((item, idx) => (
                    <tr key={item.xh || idx}>
                      <td style={s.td}>{item.jcmc}</td>
                      <td style={s.td}>
                        <div style={s.sliderRow}>
                          <button style={s.controlBtn} onClick={() => handleDxChange(idx, Math.max(0, item.blz - 1))}>-</button>
                          <input
                            type="range" min="0" max="200" value={item.blz}
                            onChange={(e) => handleDxChange(idx, Number(e.target.value))}
                            style={{
                              ...s.slider,
                              background: `linear-gradient(to right, ${item.blz > 100 ? '#F87171' : '#34D399'} ${(item.blz / 200) * 100}%, rgba(255,255,255,0.1) ${(item.blz / 200) * 100}%)`
                            }}
                          />
                          <button style={s.controlBtn} onClick={() => handleDxChange(idx, Math.min(200, item.blz + 1))}>+</button>
                          <div style={s.valueText}>{item.blz}</div>
                        </div>
                      </td>
                      <td style={{ ...s.td, textAlign: 'right' }}>
                        <button
                          style={s.btnAction('SAVE')}
                          onClick={() => handleDxSave()}
                          disabled={dxSaving}
                        >
                          {dxSaving ? '...' : 'Guardar'}
                        </button>
                        <button
                          style={s.btnAction('RESET')}
                          onClick={() => handleDxReset(idx)}
                          disabled={dxSaving}
                        >
                          Restablecer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
