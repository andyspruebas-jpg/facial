import React, { useState, useEffect, useCallback } from 'react';
import {
  getCorrespondingProductsListEx,
  getCpgxlxItems,
  saveJcdycpgx,
  type RecommendedEfficacyParams,
} from '../api/recommendedEfficacy';
import { getStoredJgbm } from '../utils/auth';

// --- Types ---
interface EfficacyRow {
  xh: string;
  jcmc: string;
  cjcpgx: string;
  cjcpgxMc: string;
  zjcpgx: string;
  zjcpgxMc: string;
  gjcpgx: string;
  gjcpgxMc: string;
  raw: any;
}

interface CatalogOption {
  code: string;
  label: string;
}

type TabType = 'PFJC' | 'JFFX';

const PAGE_SIZE = 10;

// ─── Styles ──────────────────────────────────────────────────────────────────
const s = {
  container: {
    padding: '24px',
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    color: '#E0E0E0',
    backgroundColor: 'transparent',
    minHeight: '100vh',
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
    backgroundColor: active ? 'rgba(99,102,241,0.1)' : 'transparent',
    color: active ? '#818CF8' : '#888',
    border: active ? '1px solid rgba(129,140,248,0.3)' : '1px solid transparent',
  }),

  card: {
    backgroundColor: 'rgba(30,30,45,0.6)',
    borderRadius: '16px',
    border: '1px solid rgba(255,255,255,0.05)',
    backdropFilter: 'blur(10px)',
    overflow: 'hidden',
    boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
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
    backgroundColor: 'rgba(0,0,0,0.2)',
  } as React.CSSProperties,

  td: {
    padding: '16px 20px',
    fontSize: '13px',
    borderBottom: '1px solid rgba(255,255,255,0.03)',
    color: '#D1D1D1',
    lineHeight: 1.4,
  } as React.CSSProperties,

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
    borderTop: '1px solid rgba(255,255,255,0.05)',
  } as React.CSSProperties,

  pageBtn: (active: boolean, disabled?: boolean): React.CSSProperties => ({
    padding: '6px 12px',
    marginLeft: '8px',
    backgroundColor: active ? '#818CF8' : (disabled ? 'rgba(255,255,255,0.05)' : 'rgba(99,102,241,0.1)'),
    color: active ? '#FFF' : (disabled ? '#555' : '#818CF8'),
    border: active ? '1px solid #818CF8' : '1px solid rgba(99,102,241,0.2)',
    borderRadius: '6px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: '13px',
    fontWeight: active ? 600 : 400,
  }),

  // Overlay & Modal
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
    zIndex: 1500,
    backdropFilter: 'blur(10px)',
    overflowY: 'auto',
    padding: '20px',
  } as React.CSSProperties,

  modal: {
    backgroundColor: '#1E1E2D',
    width: '100%',
    maxWidth: '900px',
    borderRadius: '20px',
    padding: '32px',
    border: '1px solid rgba(255,255,255,0.1)',
    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  } as React.CSSProperties,

  modalTitle: { margin: 0, color: '#FFF', fontSize: '24px', fontWeight: 600 },

  fieldRow: { display: 'flex', gap: '24px', marginBottom: '8px' } as React.CSSProperties,

  fieldLabelSide: {
    width: '180px',
    textAlign: 'right',
    paddingTop: '8px',
    fontSize: '13px',
    fontWeight: 600,
    color: 'rgba(255,255,255,0.8)',
  } as React.CSSProperties,

  chipContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px',
    flex: 1,
  } as React.CSSProperties,

  chip: (selected: boolean): React.CSSProperties => ({
    padding: '8px 16px',
    borderRadius: '4px',
    backgroundColor: selected ? '#4A6CF7' : 'rgba(255,255,255,0.05)',
    color: selected ? '#FFF' : 'rgba(255,255,255,0.7)',
    border: '1px solid transparent',
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    position: 'relative',
    boxShadow: selected ? '0 4px 12px rgba(74, 108, 247, 0.4)' : 'none',
  }),

  chipCheck: {
    width: '0',
    height: '0',
    borderStyle: 'solid',
    borderWidth: '0 0 12px 12px',
    borderColor: 'transparent transparent #FFF transparent',
    position: 'absolute',
    bottom: '2px',
    right: '2px',
    transform: 'rotate(0deg)',
  } as React.CSSProperties,

  footer: {
    display: 'flex',
    justifyContent: 'flex-start',
    gap: '16px',
    marginTop: '20px',
    paddingLeft: '204px', // Align with chips
  } as React.CSSProperties,

  btnSave: {
    padding: '12px 36px',
    borderRadius: '8px',
    backgroundColor: '#4A6CF7',
    color: '#FFF',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: '14px',
    boxShadow: '0 4px 15px rgba(74, 108, 247, 0.3)',
  } as React.CSSProperties,

  btnCancel: {
    padding: '12px 36px',
    borderRadius: '8px',
    backgroundColor: 'rgba(255,255,255,0.1)',
    color: '#FFF',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '14px',
  } as React.CSSProperties,
};

// ─── ChipGroup Component ─────────────────────────────────────────────────────
interface ChipGroupProps {
  label: string;
  catalog: CatalogOption[];
  selectedCodes: string[];
  onToggle: (code: string) => void;
}

function ChipGroup({ label, catalog, selectedCodes, onToggle }: ChipGroupProps) {
  return (
    <div style={s.fieldRow}>
      <div style={s.fieldLabelSide}>{label}:</div>
      <div style={s.chipContainer}>
        {catalog.map((opt) => {
          const isSelected = selectedCodes.includes(opt.code);
          return (
            <div
              key={opt.code}
              style={s.chip(isSelected)}
              onClick={() => onToggle(opt.code)}
            >
              {opt.label}
              {isSelected && (
                <div style={{
                  position: 'absolute',
                  bottom: '0',
                  right: '0',
                  width: '14px',
                  height: '14px',
                  background: 'linear-gradient(135deg, transparent 50%, #FFF 50%)',
                  borderRadius: '0 0 4px 0'
                }}>
                  <span style={{
                    position: 'absolute',
                    bottom: '0',
                    right: '1px',
                    fontSize: '8px',
                    color: '#4A6CF7',
                    fontWeight: 900
                  }}>✓</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function RecommendedEfficacyPage() {
  const [tab, setTab] = useState<TabType>('PFJC');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<EfficacyRow[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRow, setSelectedRow] = useState<EfficacyRow | null>(null);
  const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);

  // Edit states
  const [catalog, setCatalog] = useState<CatalogOption[]>([]);
  const [selectedCodes, setSelectedCodes] = useState<{
    primary: string[];
    middle: string[];
    advanced: string[];
  }>({ primary: [], middle: [], advanced: [] });
  const [saving, setSaving] = useState(false);

  const jgbm: string = getStoredJgbm();

  // --- Data Fetching ---
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: RecommendedEfficacyParams = {
        jgbm,
        SearchInfoPfjc: tab === 'PFJC' ? 'PFJC' : '',
        SearchInfoJffx: tab === 'JFFX' ? 'JFFX' : '',
        PageSize: PAGE_SIZE,
        CurrentPage: currentPage,
      };

      const resp = await getCorrespondingProductsListEx(params);
      if (resp.HasError) throw new Error(resp.api_message || 'Error API');

      const items = resp?.api_data?.Jdycpgxs ?? [];
      const total = resp?.api_data?.TotalRowCount ?? items.length;
      const pages = resp?.api_data?.TotalPageCount ?? Math.max(1, Math.ceil(total / PAGE_SIZE));

      const rows: EfficacyRow[] = items.map((item: any) => ({
        xh: item.xh ?? Math.random().toString(),
        jcmc: item.jcmc ?? '-',
        cjcpgx: item.cjcpgx ?? '',
        cjcpgxMc: item.cjcpgxMc ?? '-',
        zjcpgx: item.zjcpgx ?? '',
        zjcpgxMc: item.zjcpgxMc ?? '-',
        gjcpgx: item.gjcpgx ?? '',
        gjcpgxMc: item.gjcpgxMc ?? '-',
        raw: item,
      }));

      setData(rows);
      setTotalRows(total);
      setTotalPages(pages);
    } catch (err: any) {
      setError(err.message || 'Error al conectar');
    } finally {
      setLoading(false);
    }
  }, [tab, currentPage, jgbm]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // --- Catalog Loading ---
  const [catalogLoading, setCatalogLoading] = useState(false);

  const loadCatalog = async () => {
    if (catalog.length > 0) return;
    setCatalogLoading(true);
    try {
      const items = await getCpgxlxItems();
      const mapped = items.map((it: any) => ({
        code: String(it.gxbm),
        label: String(it.gxmc),
      })).filter(o => o.code && o.label);
      setCatalog(mapped);
    } catch (err) {
      console.error('Error loading catalog:', err);
    } finally {
      setCatalogLoading(false);
    }
  };

  // --- Handlers ---
  const handleTabChange = (newTab: TabType) => {
    setTab(newTab);
    setCurrentPage(1);
  };

  const handleEdit = async (row: EfficacyRow) => {
    // Show modal immediately to provide feedback, then load catalog
    setSelectedRow(row);
    await loadCatalog();

    // Process existing values (split by |)
    const parseCodes = (val: string) => (val || '').split('|').map(s => s.trim()).filter(Boolean);

    setSelectedCodes({
      primary: parseCodes(row.cjcpgx),
      middle: parseCodes(row.zjcpgx),
      advanced: parseCodes(row.gjcpgx),
    });
  };

  const toggleCode = (section: 'primary' | 'middle' | 'advanced', code: string) => {
    setSelectedCodes((prev) => {
      const current = prev[section];

      // Multiple selections for all sections
      const next = current.includes(code)
        ? current.filter((c) => c !== code)
        : [...current, code];
      return { ...prev, [section]: next };
    });
  };

  const handleSave = async () => {
    if (!selectedRow) return;
    setSaving(true);
    try {
      // Create a map for quick lookup
      const labelMap = new Map<string, string>();
      catalog.forEach(opt => labelMap.set(opt.code, opt.label));

      // Construct names for each section
      const getNames = (codes: string[]) =>
        codes.map(c => labelMap.get(c) || '').filter(Boolean).join('|');

      const payload = {
        ...selectedRow.raw,
        // Update selection codes
        cjcpgx: selectedCodes.primary.join('|'),
        zjcpgx: selectedCodes.middle.join('|'),
        gjcpgx: selectedCodes.advanced.join('|'),
        // Update selection names
        cjcpgxMc: getNames(selectedCodes.primary),
        zjcpgxMc: getNames(selectedCodes.middle),
        gjcpgxMc: getNames(selectedCodes.advanced),
        // Ensure system fields are correct
        dqjgbm: getStoredJgbm(),
        jgbm: selectedRow.raw.jgbm || "0000",
        xtyy: 'Spanish',
      };

      await saveJcdycpgx(payload);
      setSelectedRow(null);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const renderPageButtons = () => {
    const btns = [];
    for (let i = 1; i <= totalPages; i++) {
      btns.push(
        <button
          key={i}
          style={s.pageBtn(currentPage === i)}
          onClick={() => setCurrentPage(i)}
        >
          {i}
        </button>
      );
    }
    return btns;
  };

  return (
    <div style={s.container}>
      <header style={{ marginBottom: '28px' }}>
        <h1 style={s.title}>Eficacia Recomendada del Producto</h1>
        <p style={s.subtitle}>Configuración de parámetros de eficacia recomendada para productos.</p>
      </header>

      <div style={s.tabs}>
        <div style={s.tab(tab === 'PFJC')} onClick={() => handleTabChange('PFJC')}>
          Detección de piel
        </div>
        <div style={s.tab(tab === 'JFFX')} onClick={() => handleTabChange('JFFX')}>
          Tipo de piel
        </div>
      </div>

      <div style={s.card}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#818CF8' }}>
            Cargando...
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#F87171' }}>
            {error}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={s.table}>
              <thead>
                <tr>
                  <th style={s.th}>Tipo de detección</th>
                  <th style={s.th}>Eficacia del producto primario</th>
                  <th style={s.th}>Eficacia del producto intermedio</th>
                  <th style={s.th}>Eficacia avanzada del producto</th>
                  <th style={s.th}>Operación</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row) => (
                  <tr
                    key={row.xh}
                    style={hoveredRowId === row.xh ? { backgroundColor: 'rgba(255,255,255,0.02)' } : {}}
                    onMouseEnter={() => setHoveredRowId(row.xh)}
                    onMouseLeave={() => setHoveredRowId(null)}
                  >
                    <td style={s.td}>{row.jcmc}</td>
                    <td style={s.td}>{row.cjcpgxMc}</td>
                    <td style={s.td}>{row.zjcpgxMc}</td>
                    <td style={s.td}>{row.gjcpgxMc}</td>
                    <td style={s.td}>
                      <button style={s.actionBtn} onClick={() => handleEdit(row)}>
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div style={s.pagination}>
          <div style={{ color: '#888', fontSize: '13px' }}>
            Total: <strong>{totalRows}</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <button
              style={s.pageBtn(false, currentPage === 1)}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              &lt; Anterior
            </button>
            {renderPageButtons()}
            <button
              style={s.pageBtn(false, currentPage >= totalPages)}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
            >
              Siguiente &gt;
            </button>
          </div>
        </div>
      </div>

      {/* --- MODAL EDITAR --- */}
      {selectedRow && (
        <div style={s.overlay} onClick={() => setSelectedRow(null)}>
          <div style={s.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={s.modalTitle}>Editar</h2>

            <div style={s.fieldRow}>
              <div style={s.fieldLabelSide}><span style={{ color: '#F87171', marginRight: '4px' }}>*</span>Indicador:</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#FFF', paddingTop: '8px' }}>
                {selectedRow.jcmc}
              </div>
            </div>

            {catalogLoading ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#818CF8' }}>
                Cargando opciones de eficacia...
              </div>
            ) : (
              <>
                <ChipGroup
                  label="Eficacia del producto primario"
                  catalog={catalog}
                  selectedCodes={selectedCodes.primary}
                  onToggle={(code) => toggleCode('primary', code)}
                />

                <ChipGroup
                  label="Eficacia del producto intermedio"
                  catalog={catalog}
                  selectedCodes={selectedCodes.middle}
                  onToggle={(code) => toggleCode('middle', code)}
                />

                <ChipGroup
                  label="Eficacia avanzada del producto"
                  catalog={catalog}
                  selectedCodes={selectedCodes.advanced}
                  onToggle={(code) => toggleCode('advanced', code)}
                />
              </>
            )}

            <div style={s.footer}>
              <button
                style={{ ...s.btnSave, opacity: (saving || catalogLoading) ? 0.7 : 1 }}
                onClick={handleSave}
                disabled={saving || catalogLoading}
              >
                {saving ? 'Guardando...' : 'Guardar ahora'}
              </button>
              <button style={s.btnCancel} onClick={() => setSelectedRow(null)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
