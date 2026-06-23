import React, { useState, useEffect, useCallback } from 'react';
import {
  getDetectionKnowledgeListEx,
  saveJczsk,
  type ProductTextParams,
} from '../api/productTextConfig';
import { getStoredJgbm } from '../utils/auth';

// --- Types ---
interface KnowledgeRow {
  xh: string;
  jcmc: string;      // Tipo de detección
  dlcfgjz: string;   // Nivel de prueba / Key configuradora
  dlcfjg: string;    // Resultados de la prueba cutánea
  dlcfzysx: string;  // Notas adicionales (Precauciones)
  dlcfhfjy: string;  // Consejos de cuidado de la piel (Health advice)
  raw: any;
}

type TabType = 'PFJC' | 'JFFX';

const PAGE_SIZE = 10;

// --- Helper: Convert Level Number to Roman ---
const toRoman = (val: any): string => {
  const s = String(val);
  if (s === '1') return 'I';
  if (s === '2') return 'II';
  if (s === '3') return 'III';
  if (s === '4') return 'IV';
  if (s === '5') return 'V';
  return s;
};

// --- Premium Styles (Vanilla CSS in JS) ---
const styles = {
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
    border: '1px solid rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(10px)',
    overflow: 'hidden',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
  } as React.CSSProperties,

  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' } as React.CSSProperties,

  th: {
    padding: '16px 20px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#818CF8',
    textTransform: 'none',
    letterSpacing: '0.5px',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  } as React.CSSProperties,

  td: {
    padding: '16px 20px',
    fontSize: '13px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
    color: '#D1D1D1',
    lineHeight: 1.5,
    wordBreak: 'break-word',
    whiteSpace: 'normal',
    verticalAlign: 'top',
  } as React.CSSProperties,

  rowHover: { backgroundColor: 'rgba(255, 255, 255, 0.02)' } as React.CSSProperties,

  actionBtn: {
    color: '#818CF8',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 500,
    padding: '4px 8px',
    transition: 'opacity 0.2s',
  } as React.CSSProperties,

  pagination: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
  } as React.CSSProperties,

  pageBtn: (active: boolean, disabled?: boolean): React.CSSProperties => ({
    minWidth: '32px',
    padding: '6px 12px',
    marginLeft: '6px',
    backgroundColor: active ? '#818CF8' : (disabled ? 'rgba(255, 255, 255, 0.05)' : 'rgba(99, 102, 241, 0.1)'),
    color: active ? '#FFF' : (disabled ? '#555' : '#818CF8'),
    border: active ? '1px solid #818CF8' : '1px solid rgba(99, 102, 241, 0.2)',
    borderRadius: '6px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: '13px',
    fontWeight: active ? 600 : 400,
  }),

  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1500,
    backdropFilter: 'blur(10px)',
  } as React.CSSProperties,

  modal: {
    backgroundColor: '#1E1E2D',
    width: '90%',
    maxWidth: '700px',
    borderRadius: '20px',
    padding: '32px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
  } as React.CSSProperties,

  modalTitle: { margin: '0 0 24px 0', color: '#FFF', fontSize: '22px', fontWeight: 600 },

  label: {
    display: 'block',
    fontSize: '12px',
    fontWeight: 600,
    color: '#818CF8',
    marginBottom: '6px',
    textTransform: 'uppercase',
  } as React.CSSProperties,

  textarea: {
    width: '100%',
    minHeight: '100px',
    padding: '12px',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '8px',
    color: '#FFF',
    fontSize: '14px',
    marginBottom: '16px',
    fontFamily: 'inherit',
    outline: 'none',
    resize: 'vertical',
  } as React.CSSProperties,

  footer: { display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' } as React.CSSProperties,

  btnSave: {
    padding: '12px 28px',
    borderRadius: '10px',
    backgroundColor: '#818CF8',
    color: '#FFF',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 700,
    boxShadow: '0 4px 14px rgba(129, 140, 248, 0.3)',
  } as React.CSSProperties,

  btnCancel: {
    padding: '12px 28px',
    borderRadius: '10px',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    color: '#FFF',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    cursor: 'pointer',
    fontWeight: 600,
  } as React.CSSProperties,
};

export default function ProductTextPage() {
  const [tab, setTab] = useState<TabType>('PFJC');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<KnowledgeRow[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRow, setSelectedRow] = useState<KnowledgeRow | null>(null);
  const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);

  // Edit fields
  const [editResult, setEditResult] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editAdvice, setEditAdvice] = useState('');
  const [saving, setSaving] = useState(false);

  const jgbm: string = getStoredJgbm();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: ProductTextParams = {
        jgbm,
        SearchInfoPfjc: tab === 'PFJC' ? 'PFJC' : '',
        SearchInfoJffx: tab === 'JFFX' ? 'JFFX' : '',
        PageSize: PAGE_SIZE,
        CurrentPage: currentPage,
      };

      const resp = await getDetectionKnowledgeListEx(params);
      if (resp.HasError) throw new Error(resp.api_message || 'Error API');

      const items = resp?.api_data?.Jczsks ?? [];
      const total = resp?.api_data?.TotalRowCount ?? items.length;
      const pages = resp?.api_data?.TotalPageCount ?? Math.max(1, Math.ceil(total / PAGE_SIZE));

      const processedRows: KnowledgeRow[] = items.map((item: any) => ({
        xh: item.xh,
        jcmc: item.jcmc ?? '-',
        dlcfgjz: item.dlcfgjz ?? '-',
        dlcfjg: item.dlcfjg ?? '-',
        dlcfzysx: item.dlcfzysx ?? '-',
        dlcfhfjy: item.dlcfhfjy ?? '-',
        raw: item,
      }));

      setRows(processedRows);
      setTotalRows(total);
      setTotalPages(pages);
    } catch (err: any) {
      setError(err.message || 'Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  }, [tab, currentPage, jgbm]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleTabChange = (newTab: TabType) => {
    setTab(newTab);
    setCurrentPage(1);
  };

  const openModal = (row: KnowledgeRow) => {
    setSelectedRow(row);
    setEditResult(row.dlcfjg === '-' ? '' : row.dlcfjg);
    setEditNotes(row.dlcfzysx === '-' ? '' : row.dlcfzysx);
    setEditAdvice(row.dlcfhfjy === '-' ? '' : row.dlcfhfjy);
  };

  const handleSave = async () => {
    if (!selectedRow) return;
    setSaving(true);
    try {
      const payload = {
        ...selectedRow.raw,
        dlcfjg: editResult,
        dlcfzysx: editNotes,
        dlcfhfjy: editAdvice,
        xtyy: 'Spanish',
        dqjgbm: jgbm,
      };

      await saveJczsk(payload);
      setSelectedRow(null);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Error al guardar los cambios');
    } finally {
      setSaving(false);
    }
  };

  const renderPageButtons = () => {
    const btns = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i > 15) break;
      btns.push(
        <button
          key={i}
          style={styles.pageBtn(currentPage === i)}
          onClick={() => setCurrentPage(i)}
        >
          {i}
        </button>
      );
    }
    return btns;
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Configuración de Texto del Producto</h1>
        <p style={styles.subtitle}>Gestión profesional de descripciones y notas de detección cutánea.</p>
      </header>

      <div style={styles.tabs}>
        <div style={styles.tab(tab === 'PFJC')} onClick={() => handleTabChange('PFJC')}>Detección de piel</div>
        <div style={styles.tab(tab === 'JFFX')} onClick={() => handleTabChange('JFFX')}>Tipo de piel</div>
      </div>

      <div style={styles.card}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#818CF8' }}>Cargando datos...</div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#F87171' }}>{error}</div>
        ) : (
          <div style={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Tipo de detección</th>
                  {tab === 'PFJC' && <th style={styles.th}>Nivel de prueba de piel</th>}
                  <th style={styles.th}>Resultados de la prueba cutánea</th>
                  <th style={styles.th}>Notas</th>
                  {tab === 'JFFX' && <th style={styles.th}>Consejos de cuidado de la piel</th>}
                  <th style={styles.th}>Operación</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={tab === 'PFJC' ? 5 : 5} style={{ ...styles.td, textAlign: 'center', padding: '60px' }}>No se encontraron conocimientos registrados</td>
                  </tr>
                ) : (
                  rows.map((row) => (
                    <tr
                      key={row.xh}
                      style={hoveredRowId === row.xh ? styles.rowHover : {}}
                      onMouseEnter={() => setHoveredRowId(row.xh)}
                      onMouseLeave={() => setHoveredRowId(null)}
                    >
                      <td style={styles.td}>{row.jcmc}</td>
                      {tab === 'PFJC' && <td style={styles.td}>{toRoman(row.dlcfgjz)}</td>}
                      <td style={styles.td}>{row.dlcfjg}</td>
                      <td style={styles.td}>{row.dlcfzysx}</td>
                      {tab === 'JFFX' && <td style={styles.td}>{row.dlcfhfjy}</td>}
                      <td style={styles.td}>
                        <button style={styles.actionBtn} onClick={() => openModal(row)}>Editar</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <div style={styles.pagination}>
          <div style={{ color: '#888', fontSize: '13px' }}>Total: <strong>{totalRows}</strong></div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <button
              style={styles.pageBtn(false, currentPage === 1)}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Anterior
            </button>
            <div style={{ display: 'flex' }}>
              {renderPageButtons()}
            </div>
            <button
              style={styles.pageBtn(false, currentPage >= totalPages)}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>

      {/* --- MODAL EDITAR --- */}
      {selectedRow && (
        <div style={styles.overlay} onClick={() => setSelectedRow(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Editar Texto de Producto</h2>

            <div style={{ display: 'flex', gap: '20px', marginBottom: '24px' }}>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Tipo de detección</label>
                <div style={{ padding: '12px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', fontSize: '14px' }}>{selectedRow.jcmc}</div>
              </div>
              {tab === 'PFJC' && (
                <div style={{ flex: 1 }}>
                  <label style={styles.label}>Nivel de prueba</label>
                  <div style={{ padding: '12px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', fontSize: '14px' }}>{toRoman(selectedRow.dlcfgjz)}</div>
                </div>
              )}
            </div>

            <label style={styles.label}>Resultados de la prueba cutánea</label>
            <textarea
              style={styles.textarea}
              value={editResult}
              onChange={e => setEditResult(e.target.value)}
              placeholder="Describa el resultado de la detección..."
            />

            <label style={styles.label}>Notas</label>
            <textarea
              style={styles.textarea}
              value={editNotes}
              onChange={e => setEditNotes(e.target.value)}
              placeholder="Notas o precauciones..."
            />

            {tab === 'JFFX' && (
              <>
                <label style={styles.label}>Consejos de cuidado de la piel</label>
                <textarea
                  style={styles.textarea}
                  value={editAdvice}
                  onChange={e => setEditAdvice(e.target.value)}
                  placeholder="Recomendaciones de cuidado..."
                />
              </>
            )}

            <div style={styles.footer}>
              <button
                style={styles.btnCancel}
                onClick={() => setSelectedRow(null)}
                disabled={saving}
              >
                Cancelar
              </button>
              <button
                style={{ ...styles.btnSave, opacity: saving ? 0.7 : 1, cursor: saving ? 'wait' : 'pointer' }}
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? 'Guardando...' : 'Guardar ahora'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
