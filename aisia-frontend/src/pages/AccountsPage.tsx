import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import {
  getAccounts,
  createAccount,
  updateAccount,
  deleteAccount,
  syncDeleteProducts,
  syncImportProducts,
  getCustomerInfoForExport,
} from '../api/accounts';
import { getStoredJgbm, getStoredRybm } from '../utils/auth';

// --- Types ---
interface Account {
  rybm: string;
  xm: string;
  xb: string; // 1 for Male, 0 for Female
  sjhm: string;
  dzyx: string;
  dlzh: string;
  dlmm?: string;
  sfty: string; // "1" for Enabled, "0" for Disabled
  lrsj: string;
  gwbm: string;
  dqmc: string;
  bz: string;
  [key: string]: any;
}

// --- Styles ---
const s = {
  container: {
    padding: '24px',
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    color: '#E0E0E0',
    backgroundColor: 'transparent',
    minHeight: '100vh',
  } as React.CSSProperties,

  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '32px'
  } as React.CSSProperties,

  titleArea: { flex: 1 } as React.CSSProperties,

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

  actionGroups: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '12px',
  } as React.CSSProperties,

  searchRow: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  } as React.CSSProperties,

  input: {
    padding: '10px 16px',
    borderRadius: '10px',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: '#FFF',
    fontSize: '14px',
    width: '240px',
    outline: 'none',
  } as React.CSSProperties,

  buttonRow: {
    display: 'flex',
    gap: '8px',
  } as React.CSSProperties,

  btn: (type: 'primary' | 'secondary' | 'danger' | 'success'): React.CSSProperties => {
    let bg = '#818CF8';
    if (type === 'danger') bg = '#EF4444';
    if (type === 'success') bg = '#10B981';
    if (type === 'secondary') bg = 'rgba(255, 255, 255, 0.08)';

    return {
      padding: '10px 20px',
      borderRadius: '10px',
      backgroundColor: bg,
      color: '#FFF',
      border: type === 'secondary' ? '1px solid rgba(255, 255, 255, 0.1)' : 'none',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: 600,
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'all 0.2s',
      boxShadow: type !== 'secondary' ? `0 4px 12px ${bg}44` : 'none',
    };
  },

  card: {
    backgroundColor: 'rgba(30, 30, 45, 0.6)',
    borderRadius: '16px',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(10px)',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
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
    padding: '16px 20px',
    fontSize: '14px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
    color: '#D1D1D1',
  } as React.CSSProperties,

  operationCell: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  } as React.CSSProperties,

  actionLink: {
    color: '#3B82F6',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 500,
    textDecoration: 'none',
    background: 'none',
    border: 'none',
    padding: 0,
  } as React.CSSProperties,

  status: (active: boolean) => ({
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: 600,
    backgroundColor: active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
    color: active ? '#10B981' : '#EF4444',
  }),

  paginationArea: {
    padding: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
  } as React.CSSProperties,

  pageBtn: (disabled: boolean) => ({
    padding: '6px 12px',
    backgroundColor: 'rgba(129, 140, 248, 0.1)',
    color: disabled ? '#555' : '#818CF8',
    border: '1px solid rgba(129, 140, 248, 0.2)',
    borderRadius: '6px',
    cursor: disabled ? 'default' : 'pointer',
    fontSize: '13px',
    marginLeft: '8px',
  }),

  // Modal Styles
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  } as React.CSSProperties,

  modal: {
    backgroundColor: '#1E1E2D',
    borderRadius: '20px',
    padding: '32px',
    width: '90%',
    maxWidth: '600px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
    border: '1px solid rgba(255,255,255,0.1)',
  } as React.CSSProperties,

  modalHeader: { marginBottom: '24px' } as React.CSSProperties,

  formGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    marginBottom: '32px',
  } as React.CSSProperties,

  field: { display: 'flex', flexDirection: 'column', gap: '8px' } as React.CSSProperties,

  label: { fontSize: '13px', color: '#888', fontWeight: 600 } as React.CSSProperties,

  modalInput: {
    padding: '12px 16px',
    borderRadius: '10px',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: '#FFF',
    fontSize: '14px',
    outline: 'none',
  } as React.CSSProperties,

  modalSelect: {
    padding: '12px 16px',
    borderRadius: '10px',
    backgroundColor: '#1E1E2D',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: '#FFF',
    fontSize: '14px',
    outline: 'none',
  } as React.CSSProperties,
};

export default function AccountsPage() {
  const navigate = useNavigate();
  const [list, setList] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRows, setTotalRows] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize] = useState(10);

  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    rybm: '',
    xm: '',
    xb: '1',
    sjhm: '',
    dzyx: '',
    dlzh: '',
    dlmm: '',
    sfty: '1',
    bz: '',
    raw: {} as any
  });

  const jgbm: string = getStoredJgbm();
  const rybm_creator: string = getStoredRybm();

  const fetchList = useCallback(async (isFresh = false) => {
    setLoading(true);
    try {
      const actualSearch = isFresh ? '' : searchTerm;
      const resp = await getAccounts({
        Jgbm: jgbm,
        Search: actualSearch,
        PageSize: pageSize,
        CurrentPage: isFresh ? 1 : currentPage
      });

      if (resp.api_code === "1") {
        setList(resp.api_data?.Ygxxks ?? []);
        setTotalRows(resp.api_data?.TotalRowCount ?? 0);
        setTotalPages(resp.api_data?.TotalPageCount ?? 1);
        if (isFresh) setCurrentPage(1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [jgbm, searchTerm, pageSize, currentPage]);

  useEffect(() => {
    fetchList();
  }, [currentPage]);

  const handleSearch = () => {
    setCurrentPage(1);
    fetchList();
  };

  const syncDelete = async () => {
    if (!window.confirm('¿Eliminar todos los productos con un clic?')) return;
    try {
      await syncDeleteProducts({ rybm: rybm_creator, jgbm });
      alert('Sincronización (Eliminar) enviada');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const syncImport = async () => {
    try {
      await syncImportProducts({ rybm: rybm_creator, jgbm });
      alert('Sincronización (Importar) iniciada');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleExport = async () => {
    try {
      const resp = await getCustomerInfoForExport({
        CurrentPage: 1,
        PageSize: 1000,
        Rybm: rybm_creator,
        Jgbm: jgbm
      });
      if (resp.api_code === "1") {
        const rows = resp.api_data?.Hyxxks || [];
        if (rows.length === 0) {
          alert('No hay clientes para exportar');
          return;
        }
        // Basic CSV Export
        const headers = ['Nombre', 'Género', 'Teléfono', 'Nivel', 'Correo', 'Fecha'];
        const csvContent = [
          headers.join(','),
          ...rows.map((r: any) => [
            r.xm,
            r.xb === '1' ? 'Masculino' : 'Femenino',
            r.sjhm,
            r.hyjbMc || '',
            r.dzyx,
            r.lrsj
          ].map(v => `"${v}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Clientes_${new Date().toLocaleDateString()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Row Actions
  const handleEditRow = (row: Account) => {
    setIsEditing(true);
    setFormData({
      rybm: row.rybm,
      xm: row.xm,
      xb: row.xb,
      sjhm: row.sjhm,
      dzyx: row.dzyx,
      dlzh: row.dlzh,
      dlmm: '', // Usually not returned/shown for security
      sfty: row.sfty,
      bz: row.bz || '',
      raw: row
    });
    setShowAddModal(true);
  };

  const handleDeleteRow = async (row: Account) => {
    if (!window.confirm(`¿Está seguro de que desea eliminar a ${row.xm}?`)) return;
    try {
      await deleteAccount(row.rybm, row);
      alert('Cuenta eliminada correctamente');
      fetchList();
    } catch (err: any) {
      alert(err.message || 'Error al eliminar');
    }
  };

  const handleImp = async (row: Account) => {
    alert('Función de Impresión/Exportación para ' + row.xm + '. Identificando endpoint...');
    // Here we would call the endpoint identified via hook
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const nowStr = new Date().toISOString().replace('T', ' ').split('.')[0];

      if (isEditing) {
        const payload = {
          ...formData.raw,
          xm: formData.xm,
          xb: formData.xb,
          sjhm: formData.sjhm,
          dzyx: formData.dzyx,
          dlzh: formData.dlzh,
          sfty: formData.sfty,
          bz: formData.bz,
          zhxgrybm: rybm_creator,
          zhxgjbgm: jgbm,
          zhxgsj: nowStr,
        };
        // Update password only if provided
        if (formData.dlmm) {
          payload.dlmm = formData.dlmm;
        }
        await updateAccount(payload);
        alert('Cuenta actualizada correctamente');
      } else {
        const payload = {
          rybm: uuidv4(),
          zhxgrybm: rybm_creator,
          zhxgjbgm: jgbm,
          zhxgsj: nowStr,
          xm: formData.xm,
          xb: formData.xb,
          sjhm: formData.sjhm,
          dzyx: formData.dzyx,
          jgbm: jgbm,
          dlzh: formData.dlzh,
          dlmm: formData.dlmm,
          sfty: formData.sfty,
          dqbm: "",
          dqmc: "",
          bz: formData.bz,
          gwbm: "1001",
          lrrybm: rybm_creator,
          lrjgbm: jgbm,
          zhxgrbm: rybm_creator,
          lrsj: nowStr
        };
        await createAccount(payload);
        alert('Cuenta creada correctamente');
        setSearchTerm(''); // requirement
      }

      setShowAddModal(false);
      setIsEditing(false);
      setFormData({ rybm: '', xm: '', xb: '1', sjhm: '', dzyx: '', dlzh: '', dlmm: '', sfty: '1', bz: '', raw: {} });
      fetchList(!isEditing); // fresh only on create
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openAdd = () => {
    setIsEditing(false);
    setFormData({ rybm: '', xm: '', xb: '1', sjhm: '', dzyx: '', dlzh: '', dlmm: '', sfty: '1', bz: '', raw: {} });
    setShowAddModal(true);
  };

  return (
    <div style={s.container}>
      <header style={s.header}>
        <div style={s.titleArea}>
          <h1 style={s.title}>Centro de Cuentas</h1>
          <p style={s.subtitle}>Gestión de usuarios del sistema, permisos y sincronización de datos.</p>
        </div>

        <div style={s.actionGroups}>
          <div style={s.searchRow}>
            <input
              style={s.input}
              placeholder="Palabra clave (Nombre/Usuario)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button style={s.btn('primary')} onClick={handleSearch}>Buscar</button>
          </div>
          <div style={s.buttonRow}>
            <button style={s.btn('danger')} onClick={syncDelete}>Eliminar con un clic</button>
            <button style={s.btn('secondary')} onClick={syncImport}>Sincronizar productos</button>
            <button style={s.btn('secondary')} onClick={handleExport}>Exportar información</button>
            <button style={s.btn('success')} onClick={openAdd}>+ Agregar cuenta</button>
          </div>
        </div>
      </header>

      <div style={s.card}>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>Nombre</th>
              <th style={s.th}>Usuario</th>
              <th style={s.th}>Género</th>
              <th style={s.th}>Teléfono</th>
              <th style={s.th}>Estado</th>
              <th style={s.th}>Registro</th>
              <th style={s.th}>Operación</th>
            </tr>
          </thead>
          <tbody>
            {loading && list.length === 0 ? (
              <tr><td colSpan={7} style={{ ...s.td, textAlign: 'center', padding: '40px' }}>Cargando usuarios...</td></tr>
            ) : list.length === 0 ? (
              <tr><td colSpan={7} style={{ ...s.td, textAlign: 'center', padding: '40px' }}>No se encontraron cuentas</td></tr>
            ) : (
              list.map((row) => (
                <tr key={row.rybm}>
                  <td style={s.td}>{row.xm}</td>
                  <td style={s.td}><code style={{ color: '#818CF8' }}>{row.dlzh}</code></td>
                  <td style={s.td}>{row.xb === '1' ? 'Masc.' : 'Fem.'}</td>
                  <td style={s.td}>{row.sjhm || '-'}</td>
                  <td style={s.td}>
                    <span style={s.status(row.sfty === '1')}>
                      {row.sfty === '1' ? 'Habilitado' : 'Desactivado'}
                    </span>
                  </td>
                  <td style={s.td}>{row.lrsj}</td>
                  <td style={s.td}>
                    <div style={s.operationCell}>
                      <button style={s.actionLink} onClick={() => handleEditRow(row)}>Editar</button>
                      <button style={s.actionLink} onClick={() => navigate(`/settings/total-config?rybm=${row.rybm}`)}>Valor único</button>
                      <button style={s.actionLink} onClick={() => alert('Próximamente: Cheques por lotes para ' + row.xm)}>Cheques por lotes</button>
                      <button style={s.actionLink} onClick={() => alert('Próximamente: Cheque único para ' + row.xm)}>Cheque único</button>
                      <button style={s.actionLink} onClick={() => handleImp(row)}>Imp</button>
                      <button style={{ ...s.actionLink, color: '#F87171' }} onClick={() => handleDeleteRow(row)}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div style={s.paginationArea}>
          <div style={{ fontSize: '14px', color: '#888' }}>
            Total <strong>{totalRows}</strong> registros
          </div>
          <div style={{ display: 'flex' }}>
            <button
              style={s.pageBtn(currentPage === 1)}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Anterior
            </button>
            <div style={{ padding: '6px 16px', fontSize: '14px', color: '#FFF' }}>
              Página {currentPage} de {totalPages}
            </div>
            <button
              style={s.pageBtn(currentPage === totalPages)}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>

      {/* Modal Agregar / Editar */}
      {showAddModal && (
        <div style={s.overlay}>
          <div style={s.modal}>
            <div style={s.modalHeader}>
              <h2 style={{ margin: 0, color: '#FFF' }}>{isEditing ? 'Editar Cuenta' : 'Agregar Nueva Cuenta'}</h2>
              <p style={{ margin: '4px 0 0 0', color: '#888', fontSize: '13px' }}>
                {isEditing ? 'Modifique los datos del usuario seleccionado.' : 'Complete los datos para registrar un nuevo usuario.'}
              </p>
            </div>

            <form onSubmit={handleAddSubmit}>
              <div style={s.formGrid}>
                <div style={s.field}>
                  <label style={s.label}>Nombre completo *</label>
                  <input
                    required style={s.modalInput}
                    value={formData.xm} onChange={e => setFormData({ ...formData, xm: e.target.value })}
                  />
                </div>
                <div style={s.field}>
                  <label style={s.label}>Género</label>
                  <select
                    style={s.modalSelect}
                    value={formData.xb} onChange={e => setFormData({ ...formData, xb: e.target.value })}
                  >
                    <option value="1">Masculino</option>
                    <option value="0">Femenino</option>
                  </select>
                </div>
                <div style={s.field}>
                  <label style={s.label}>Nombre de usuario *</label>
                  <input
                    required style={s.modalInput}
                    value={formData.dlzh} onChange={e => setFormData({ ...formData, dlzh: e.target.value })}
                  />
                </div>
                <div style={s.field}>
                  <label style={s.label}>Contraseña {isEditing ? '(dejar en blanco para no cambiar)' : '*'}</label>
                  <input
                    type="password" required={!isEditing} style={s.modalInput}
                    value={formData.dlmm} onChange={e => setFormData({ ...formData, dlmm: e.target.value })}
                  />
                </div>
                <div style={s.field}>
                  <label style={s.label}>Teléfono</label>
                  <input
                    style={s.modalInput}
                    value={formData.sjhm} onChange={e => setFormData({ ...formData, sjhm: e.target.value })}
                  />
                </div>
                <div style={s.field}>
                  <label style={s.label}>Correo electrónico</label>
                  <input
                    type="email" style={s.modalInput}
                    value={formData.dzyx} onChange={e => setFormData({ ...formData, dzyx: e.target.value })}
                  />
                </div>
                <div style={s.field}>
                  <label style={s.label}>Estado</label>
                  <select
                    style={s.modalSelect}
                    value={formData.sfty} onChange={e => setFormData({ ...formData, sfty: e.target.value })}
                  >
                    <option value="1">Habilitado</option>
                    <option value="0">Desactivado</option>
                  </select>
                </div>
              </div>

              <div style={{ ...s.field, marginBottom: '24px' }}>
                <label style={s.label}>Observaciones</label>
                <textarea
                  style={{ ...s.modalInput, height: '60px', resize: 'none' }}
                  value={formData.bz} onChange={e => setFormData({ ...formData, bz: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" style={s.btn('secondary')} onClick={() => setShowAddModal(false)}>Cancelar</button>
                <button type="submit" style={s.btn('success')} disabled={saving}>
                  {saving ? 'Guardando...' : (isEditing ? 'Actualizar Cuenta' : 'Guardar Cuenta')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
