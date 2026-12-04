// Home Screen + Patient Records
const HomeScreen = ({ user, onNavigate, patients, theme }) => {
  const t = theme || {};
  const accent = t.accent || "#E879F9";
  const accent2 = t.accent2 || "#FBBF24";
  const accentBg = t.accentBg || "rgba(232,121,249,0.15)";
  const accentBorder = t.accentBorder || "rgba(232,121,249,0.2)";
  const today = new Date().toISOString().split("T")[0];
  return (
    <div style={homeStyles.container}>
      <div style={homeStyles.header} className="anim-fade-up">
        <div style={{...homeStyles.avatar, background: `linear-gradient(135deg, ${accent}, ${accent2})`}}>{user.name.charAt(0)}</div>
        <div>
          <h2 style={homeStyles.greeting}>Hola, {user.name}</h2>
          <p style={homeStyles.role}>{user.role === "admin" ? "Administrador" : `Sala ${user.sala.charAt(0).toUpperCase() + user.sala.slice(1)}`}</p>
        </div>
        <button style={homeStyles.logoutBtn} onClick={() => onNavigate("logout")}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M7 17H4a1 1 0 01-1-1V4a1 1 0 011-1h3M13 14l4-4-4-4M17 10H7" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
      </div>

      <div style={homeStyles.statsRow} className="anim-fade-up" >
        <button style={{...homeStyles.statCard, borderColor: accentBorder, cursor:"pointer"}} onClick={() => onNavigate("records")}>
          <span style={{...homeStyles.statNum, color: accent}}>{patients.length}</span>
          <span style={homeStyles.statLabel}>Pacientes</span>
        </button>
        <button style={{...homeStyles.statCard, borderColor: "rgba(251,191,36,0.3)", cursor:"pointer"}} onClick={() => onNavigate("recordsToday")}>
          <span style={{...homeStyles.statNum, color: "#FBBF24"}}>{patients.filter(p => p.date === today).length}</span>
          <span style={homeStyles.statLabel}>Hoy</span>
        </button>
      </div>

      <div style={homeStyles.actions} className="anim-fade-up" >
        <button style={homeStyles.actionCard} onClick={() => onNavigate("newAnalysis")}>
          <div style={{...homeStyles.actionIcon, background: `${accent}15`, borderColor: `${accent}50`}}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="13" r="8" stroke={accent} strokeWidth="1.5"/><path d="M8 28c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke={accent} strokeWidth="1.5" strokeLinecap="round"/><circle cx="22" cy="8" r="5" fill="#0F0B1E" stroke={accent2} strokeWidth="1.5"/><path d="M22 6v4M20 8h4" stroke={accent2} strokeWidth="1.5" strokeLinecap="round"/></svg>
          </div>
          <h3 style={homeStyles.actionTitle}>Nuevo Análisis</h3>
          <p style={homeStyles.actionDesc}>Registrar paciente y analizar piel</p>
        </button>
        <button style={homeStyles.actionCard} onClick={() => onNavigate("records")}>
          <div style={{...homeStyles.actionIcon, background: "rgba(96,165,250,0.1)", borderColor: "rgba(96,165,250,0.3)"}}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect x="5" y="4" width="22" height="24" rx="3" stroke="#60A5FA" strokeWidth="1.5"/><line x1="10" y1="11" x2="22" y2="11" stroke="#60A5FA" strokeWidth="1.2"/><line x1="10" y1="16" x2="22" y2="16" stroke="#60A5FA" strokeWidth="1.2"/><line x1="10" y1="21" x2="18" y2="21" stroke="#60A5FA" strokeWidth="1.2"/></svg>
          </div>
          <h3 style={homeStyles.actionTitle}>Ver Registros</h3>
          <p style={homeStyles.actionDesc}>{user.role === "admin" ? "Todas las salas" : `Sala ${user.sala}`}</p>
        </button>
        <button style={{...homeStyles.actionCard, flex:"0 0 auto", width:"calc(50% - 6px)"}} onClick={() => onNavigate("products")}>
          <div style={{...homeStyles.actionIcon, background: "rgba(251,191,36,0.1)", borderColor: "rgba(251,191,36,0.3)"}}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect x="4" y="8" width="24" height="20" rx="3" stroke="#FBBF24" strokeWidth="1.5"/><path d="M11 8V6a5 5 0 0110 0v2" stroke="#FBBF24" strokeWidth="1.5" strokeLinecap="round"/><circle cx="16" cy="18" r="3" stroke="#FBBF24" strokeWidth="1.5"/></svg>
          </div>
          <h3 style={homeStyles.actionTitle}>Catálogo</h3>
          <p style={homeStyles.actionDesc}>Ver todos los productos</p>
        </button>
        <button style={{...homeStyles.actionCard, flex:"0 0 auto", width:"calc(50% - 6px)"}} onClick={() => onNavigate("quickForm")}>
          <div style={{...homeStyles.actionIcon, background: "rgba(52,211,153,0.1)", borderColor: "rgba(52,211,153,0.3)"}}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><path d="M16 6v20M6 16h20" stroke="#34D399" strokeWidth="1.8" strokeLinecap="round"/><rect x="4" y="4" width="24" height="24" rx="8" stroke="#34D399" strokeWidth="1.2" opacity="0.4"/></svg>
          </div>
          <h3 style={homeStyles.actionTitle}>Rutina Rápida</h3>
          <p style={homeStyles.actionDesc}>Sin foto: solo datos y preocupaciones</p>
        </button>
      </div>

      <div style={homeStyles.recentSection} className="anim-fade-up" >
        <h3 style={homeStyles.recentTitle}>Últimos análisis</h3>
        {patients.slice(0, 3).map(p => (
          <button key={p.id} style={homeStyles.patientRow} onClick={() => onNavigate("viewPatient", p)}>
            <div style={{...homeStyles.patientAvatar, background: accentBg, color: accent, overflow:"hidden"}}>
              {p.photo ? <img src={p.photo} style={{width:"100%",height:"100%",objectFit:"cover"}} alt="" /> : p.name.charAt(0)}
            </div>
            <div style={{flex:1}}>
              <div style={homeStyles.patientName}>{p.name}</div>
              <div style={homeStyles.patientMeta}>{p.type} · {p.age} años · {p.phone} · {p.date}</div>
            </div>
            <span style={{...homeStyles.ratingBadge, background: p.rating === "Bueno" ? "rgba(52,211,153,0.15)" : p.rating === "Moderado" ? "rgba(251,191,36,0.15)" : "rgba(248,113,113,0.15)", color: p.rating === "Bueno" ? "#34D399" : p.rating === "Moderado" ? "#FBBF24" : "#F87171"}}>{p.rating}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

const homeStyles = {
  container: { minHeight: "100%", background: "#0F0B1E", padding: "20px 16px 100px" },
  header: { display: "flex", alignItems: "center", gap: 12, marginBottom: 24 },
  avatar: { width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg, #E879F9, #FBBF24)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 18, color: "#0F0B1E", flexShrink: 0 },
  greeting: { margin: 0, fontSize: 18, fontWeight: 600, color: "#fff" },
  role: { margin: 0, fontSize: 12, color: "rgba(255,255,255,0.5)" },
  logoutBtn: { marginLeft: "auto", background: "none", border: "none", cursor: "pointer", padding: 8 },
  statsRow: { display: "flex", gap: 12, marginBottom: 24 },
  statCard: { flex: 1, background: "rgba(255,255,255,0.03)", border: "1px solid var(--accent-border)", borderRadius: 16, padding: "16px", textAlign: "center", cursor: "pointer", fontFamily: "inherit" },
  statNum: { display: "block", fontSize: 28, fontWeight: 700, color: "var(--accent)" },
  statLabel: { fontSize: 12, color: "rgba(255,255,255,0.5)" },
  actions: { display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 28 },
  actionCard: { flex: 1, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "20px 14px", textAlign: "center", cursor: "pointer", transition: "all 0.2s", fontFamily: "inherit" },
  actionIcon: { width: 56, height: 56, borderRadius: "50%", background: "var(--accent-bg)", border: "1px solid var(--accent-border)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" },
  actionTitle: { margin: 0, fontSize: 15, fontWeight: 600, color: "#fff" },
  actionDesc: { margin: "4px 0 0", fontSize: 11, color: "rgba(255,255,255,0.4)" },
  recentSection: { },
  recentTitle: { fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.7)", marginBottom: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  patientRow: { display: "flex", alignItems: "center", gap: 12, width: "100%", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: "12px", marginBottom: 8, cursor: "pointer", fontFamily: "inherit", textAlign: "left" },
  patientAvatar: { width: 36, height: 36, borderRadius: "50%", background: "rgba(232,121,249,0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#E879F9", fontWeight: 600, fontSize: 14, flexShrink: 0 },
  patientName: { fontSize: 14, fontWeight: 500, color: "#fff" },
  patientMeta: { fontSize: 11, color: "rgba(255,255,255,0.4)" },
  ratingBadge: { fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 20, flexShrink: 0 }
};

// Records Screen
const RecordsScreen = ({ patients, onBack, onSelect, user, initialDateFilter, realPatientIds, onDelete, onEdit }) => {
  const today = new Date().toISOString().split("T")[0];
  const [search, setSearch] = React.useState("");
  const [filterSala, setFilterSala] = React.useState("all");
  const [filterSucursal, setFilterSucursal] = React.useState("all");
  const [dateFrom, setDateFrom] = React.useState(initialDateFilter ? today : "");
  const [dateTo, setDateTo] = React.useState(initialDateFilter ? today : "");
  const [showFilters, setShowFilters] = React.useState(!!initialDateFilter);
  const [confirmDelete, setConfirmDelete] = React.useState(null);
  const [editingPatient, setEditingPatient] = React.useState(null);

  const allSucursales = [...new Set(patients.map(p => p.sucursal).filter(Boolean))];
  
  const filtered = patients.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.phone.includes(search);
    const matchSala = filterSala === "all" || p.sala === filterSala;
    const matchSucursal = filterSucursal === "all" || p.sucursal === filterSucursal;
    const matchDateFrom = !dateFrom || p.date >= dateFrom;
    const matchDateTo = !dateTo || p.date <= dateTo;
    return matchSearch && matchSala && matchSucursal && matchDateFrom && matchDateTo;
  });

  const exportRecordsPDF = () => {
    const date = new Date().toLocaleDateString("es-BO");
    const rows = filtered.map(p => `<tr><td style="padding:8px;border-bottom:1px solid #e5e7eb">${p.name}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${p.age}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${p.phone}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${p.date}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${p.sucursal||'-'}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${p.sala||'-'}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:700">${p.type}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${p.rating||'-'}</td></tr>`).join("");
    const filterDesc = [filterSala !== "all" ? `Sala: ${filterSala}` : "", filterSucursal !== "all" ? `Sucursal: ${filterSucursal}` : "", dateFrom ? `Desde: ${dateFrom}` : "", dateTo ? `Hasta: ${dateTo}` : ""].filter(Boolean).join(" · ") || "Todos los registros";
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Registros Dermo ATI</title><style>@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}body{font-family:Helvetica,Arial,sans-serif;margin:0;padding:24px;color:#1f2937;font-size:12px}table{width:100%;border-collapse:collapse}th{background:#7C3AED;color:#fff;padding:8px;text-align:left;font-size:11px}</style></head><body><div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #7C3AED;padding-bottom:12px;margin-bottom:16px"><div><h1 style="font-size:22px;margin:0;color:#7C3AED">Dermo ATI</h1><p style="margin:2px 0 0;color:#6b7280;font-size:11px">Reporte de Registros de Pacientes</p></div><div style="text-align:right;font-size:11px;color:#6b7280">${date}<br>${filterDesc}</div></div><p style="margin:0 0 12px;font-size:13px"><strong>${filtered.length}</strong> registros encontrados</p><table><thead><tr><th>Nombre</th><th>Edad</th><th>Teléfono</th><th>Fecha</th><th>Sucursal</th><th>Sala</th><th>Tipo</th><th>Estado</th></tr></thead><tbody>${rows}</tbody></table><div style="margin-top:20px;text-align:center;color:#9ca3af;font-size:10px">Dermo ATI · ${date}</div></body></html>`;
    const blob = new Blob([html], {type:"text/html"});
    const w = window.open(URL.createObjectURL(blob), "_blank");
    if (w) setTimeout(() => w.print(), 500);
  };

  return (
    <div style={recStyles.container}>
      <div style={recStyles.topBar}>
        <button style={recStyles.backBtn} onClick={onBack}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 4l-6 6 6 6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>
        </button>
        <h2 style={recStyles.title}>Registros</h2>
        <div style={{width:36}}></div>
      </div>
      <div style={{display:"flex",gap:8,marginBottom:12}}>
        <input style={{...recStyles.search, flex:1, marginBottom:0}} placeholder="Buscar paciente..." value={search} onChange={e => setSearch(e.target.value)} />
        <button style={{...recStyles.filterBtn, ...(showFilters ? recStyles.filterActive : {}), padding:"0 14px",borderRadius:12,flexShrink:0}} onClick={() => setShowFilters(!showFilters)}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M2 4h14M5 9h8M7 14h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
        </button>
        <button style={{...recStyles.filterBtn, padding:"0 14px",borderRadius:12,flexShrink:0,color:"#FBBF24",borderColor:"rgba(251,191,36,0.3)"}} onClick={exportRecordsPDF} title="Exportar PDF">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M3 12v2a2 2 0 002 2h8a2 2 0 002-2v-2M9 3v9M6 9l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
      </div>

      {showFilters && (
        <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:12,padding:12,marginBottom:12}}>
          {user.role === "admin" && (
            <div style={{marginBottom:10}}>
              <label style={{fontSize:11,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>SALA</label>
              <div style={recStyles.filterRow}>
                {["all","nuba","chavez"].map(s => (
                  <button key={s} style={{...recStyles.filterBtn, ...(filterSala===s ? recStyles.filterActive : {})}} onClick={() => setFilterSala(s)}>
                    {s === "all" ? "Todas" : s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          )}
          {allSucursales.length > 0 && (
            <div style={{marginBottom:10}}>
              <label style={{fontSize:11,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>SUCURSAL</label>
              <div style={{...recStyles.filterRow,flexWrap:"wrap"}}>
                <button style={{...recStyles.filterBtn, ...(filterSucursal==="all" ? recStyles.filterActive : {})}} onClick={() => setFilterSucursal("all")}>Todas</button>
                {allSucursales.map(s => (
                  <button key={s} style={{...recStyles.filterBtn, ...(filterSucursal===s ? recStyles.filterActive : {})}} onClick={() => setFilterSucursal(s)}>{s}</button>
                ))}
              </div>
            </div>
          )}
          <div>
            <label style={{fontSize:11,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:6}}>RANGO DE FECHAS</label>
            <div style={{display:"flex",gap:8}}>
              <input type="date" style={{...recStyles.search,flex:1,marginBottom:0,fontSize:12,colorScheme:"dark"}} value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
              <input type="date" style={{...recStyles.search,flex:1,marginBottom:0,fontSize:12,colorScheme:"dark"}} value={dateTo} onChange={e => setDateTo(e.target.value)} />
            </div>
          </div>
        </div>
      )}

      {user.role === "admin" && !showFilters && (
        <div style={recStyles.filterRow}>
          {["all","nuba","chavez"].map(s => (
            <button key={s} style={{...recStyles.filterBtn, ...(filterSala===s ? recStyles.filterActive : {})}} onClick={() => setFilterSala(s)}>
              {s === "all" ? "Todas" : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      )}

      <div style={recStyles.list}>
        {filtered.map(p => {
          const isReal = realPatientIds?.has(p.id);
          return (
            <div key={p.id} style={{...recStyles.row, cursor:"default", display:"flex", alignItems:"center", gap:12}}>
              <div style={{display:"flex",alignItems:"center",gap:12,flex:1,minWidth:0,cursor:"pointer"}} onClick={() => onSelect(p)}>
                <div style={recStyles.avatar}>
                  {p.photo ? <img src={p.photo} style={{width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%"}} alt="" /> : p.name.charAt(0)}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={recStyles.name}>{p.name}</div>
                  <div style={recStyles.meta}>{p.age} años · {p.phone} · {p.date}</div>
                </div>
                <div style={{textAlign:"right",flexShrink:0}}>
                  <div style={recStyles.type}>{p.type}</div>
                  {p.sucursal && <div style={{fontSize:10,color:"rgba(255,255,255,0.5)",marginTop:1}}>{p.sucursal}</div>}
                  {p.sala && <div style={recStyles.sala}>{p.sala}</div>}
                </div>
              </div>
              {isReal && (
                <div style={{display:"flex",flexDirection:"column",gap:4,flexShrink:0}}>
                  <button style={recStyles.actionBtn} onClick={() => setEditingPatient({...p})} title="Editar">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M9.5 1.5l3 3L4 13H1v-3L9.5 1.5z" stroke="#60A5FA" strokeWidth="1.2" strokeLinejoin="round"/></svg>
                  </button>
                  <button style={{...recStyles.actionBtn, borderColor:"rgba(248,113,113,0.3)"}} onClick={() => setConfirmDelete(p)} title="Eliminar">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 4h10M5 4V2h4v2M11 4l-1 8H4L3 4" stroke="#F87171" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && <p style={recStyles.empty}>No se encontraron registros</p>}
      </div>

      {confirmDelete && (
        <div style={recStyles.modalOverlay}>
          <div style={recStyles.modal}>
            <p style={{color:"#fff",fontSize:15,fontWeight:600,marginBottom:8}}>¿Eliminar registro?</p>
            <p style={{color:"rgba(255,255,255,0.5)",fontSize:13,marginBottom:20}}>{confirmDelete.name}</p>
            <div style={{display:"flex",gap:10}}>
              <button style={{...recStyles.modalBtn, background:"rgba(255,255,255,0.08)"}} onClick={() => setConfirmDelete(null)}>Cancelar</button>
              <button style={{...recStyles.modalBtn, background:"rgba(248,113,113,0.2)", color:"#F87171", borderColor:"rgba(248,113,113,0.3)"}} onClick={() => { onDelete(confirmDelete.id); setConfirmDelete(null); }}>Eliminar</button>
            </div>
          </div>
        </div>
      )}

      {editingPatient && (
        <div style={recStyles.modalOverlay}>
          <div style={recStyles.modal}>
            <p style={{color:"#fff",fontSize:15,fontWeight:600,marginBottom:16}}>Editar Paciente</p>
            {[["Nombre","name","text"],["Teléfono","phone","tel"],["Edad","age","number"],["Sucursal","sucursal","text"]].map(([label,field,type]) => (
              <div key={field} style={{marginBottom:12}}>
                <label style={{fontSize:11,color:"rgba(255,255,255,0.4)",display:"block",marginBottom:4,textTransform:"uppercase"}}>{label}</label>
                <input
                  style={{width:"100%",padding:"10px 12px",borderRadius:8,border:"1px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.05)",color:"#fff",fontSize:14,fontFamily:"inherit",boxSizing:"border-box"}}
                  type={type}
                  value={editingPatient[field] || ""}
                  onChange={e => setEditingPatient(prev => ({...prev, [field]: e.target.value}))}
                />
              </div>
            ))}
            <div style={{display:"flex",gap:10,marginTop:4}}>
              <button style={{...recStyles.modalBtn, background:"rgba(255,255,255,0.08)"}} onClick={() => setEditingPatient(null)}>Cancelar</button>
              <button style={{...recStyles.modalBtn, background:"var(--accent-bg)", color:"var(--accent)", borderColor:"var(--accent-border)"}} onClick={() => { onEdit(editingPatient); setEditingPatient(null); }}>Guardar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const recStyles = {
  container: { minHeight: "100%", background: "#0F0B1E", padding: "0 16px 100px" },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0" },
  backBtn: { background: "none", border: "none", cursor: "pointer", padding: 4 },
  title: { margin: 0, fontSize: 17, fontWeight: 600, color: "#fff" },
  search: { width: "100%", padding: "12px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: 14, outline: "none", boxSizing: "border-box", marginBottom: 12, fontFamily: "inherit" },
  filterRow: { display: "flex", gap: 8, marginBottom: 16 },
  filterBtn: { padding: "8px 16px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.1)", background: "transparent", color: "rgba(255,255,255,0.5)", fontSize: 13, cursor: "pointer", fontFamily: "inherit" },
  filterActive: { background: "var(--accent-bg)", borderColor: "var(--accent-border)", color: "var(--accent)" },
  list: {},
  row: { display: "flex", alignItems: "center", gap: 12, width: "100%", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: "12px", marginBottom: 8, cursor: "pointer", fontFamily: "inherit", textAlign: "left" },
  avatar: { width: 40, height: 40, borderRadius: "50%", background: "var(--accent-bg)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent)", fontWeight: 600, fontSize: 15, flexShrink: 0, overflow: "hidden" },
  name: { fontSize: 14, fontWeight: 500, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  meta: { fontSize: 11, color: "rgba(255,255,255,0.4)" },
  type: { fontSize: 13, fontWeight: 700, color: "#FBBF24", letterSpacing: 1 },
  sala: { fontSize: 10, color: "rgba(255,255,255,0.35)", textTransform: "uppercase" },
  empty: { textAlign: "center", color: "rgba(255,255,255,0.3)", fontSize: 14, marginTop: 40 },
  actionBtn: { width: 28, height: 28, borderRadius: 6, border: "1px solid rgba(96,165,250,0.3)", background: "rgba(96,165,250,0.08)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0 },
  modalOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, padding: 24 },
  modal: { background: "#1A1035", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, padding: "20px", width: "100%", maxWidth: 320 },
  modalBtn: { flex: 1, padding: "10px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)", color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }
};

// ── PRODUCT IMAGE with proxy fallback ────────────────────────────────────────
const ProductImage = ({ src, size }) => {
  const [imgSrc, setImgSrc] = React.useState(src || null);
  const didProxy = React.useRef(false);
  if (!src) return <span style={{fontSize: size ? size * 0.55 : 32}}>🧴</span>;
  if (!imgSrc) return <span style={{fontSize: size ? size * 0.55 : 32}}>🧴</span>;
  const handleError = () => {
    if (didProxy.current) { setImgSrc(null); return; }
    didProxy.current = true;
    fetch(`/api/rutinas/proxy-image?url=${encodeURIComponent(src)}`)
      .then(r => r.json())
      .then(d => { if (d.dataUrl) setImgSrc(d.dataUrl); else setImgSrc(null); })
      .catch(() => setImgSrc(null));
  };
  return <img src={imgSrc} style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}} alt="" onError={handleError} />;
};

// ── PRODUCTS CATALOG SCREEN ───────────────────────────────────────────────────
const ProductsScreen = ({ onBack, theme }) => {
  const accent  = theme?.accent  || "#E879F9";
  const accent2 = theme?.accent2 || "#FBBF24";
  const [search, setSearch] = React.useState("");
  const [filterCat, setFilterCat] = React.useState("all");
  const [filterBrand, setFilterBrand] = React.useState("all");
  const [selectedProduct, setSelectedProduct] = React.useState(null);

  const allProducts = window.PRODUCTS_DB || [];
  const ROUTINE_CATS = ["all","LIMPIEZA","TONICO","SERUM","CONTORNO","HIDRATACIÓN","PROTECTOR","ADICIONAL"];
  const brands = ["all", ...new Set(allProducts.map(p => p.brand))];

  const filtered = allProducts.filter(p => {
    const q = search.trim().toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.line.toLowerCase().includes(q);
    const matchCat   = filterCat   === "all" || p.routine   === filterCat;
    const matchBrand = filterBrand === "all" || p.brand     === filterBrand;
    return matchSearch && matchCat && matchBrand;
  });

  return (
    <div style={{minHeight:"100%",background:"#0F0B1E",padding:"0 16px 100px"}}>
      {/* Header */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"16px 0"}}>
        <button style={{background:"none",border:"none",cursor:"pointer",padding:4}} onClick={onBack}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 4l-6 6 6 6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>
        </button>
        <h2 style={{margin:0,fontSize:17,fontWeight:600,color:"#fff"}}>Catálogo de Productos</h2>
        <div style={{width:36}}></div>
      </div>

      {/* Search */}
      <div style={{position:"relative",marginBottom:12}}>
        <svg style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",opacity:0.4}} width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.5" stroke="#fff" strokeWidth="1.5"/><path d="M11 11l3 3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>
        <input
          style={{width:"100%",padding:"12px 12px 12px 36px",borderRadius:12,border:"1px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.05)",color:"#fff",fontSize:14,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}
          placeholder="Buscar producto, marca, línea..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && (
          <button style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:"rgba(255,255,255,0.4)",cursor:"pointer",fontSize:18,padding:0}}
            onClick={() => setSearch("")}>✕</button>
        )}
      </div>

      {/* Category filter */}
      <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:6,marginBottom:8,scrollbarWidth:"none"}}>
        {ROUTINE_CATS.map(c => (
          <button key={c} style={{padding:"6px 12px",borderRadius:16,border:"1px solid rgba(255,255,255,0.1)",background:"transparent",color:filterCat===c?accent:"rgba(255,255,255,0.5)",fontSize:11,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0,
            ...(filterCat===c ? {background:`${accent}20`,borderColor:`${accent}60`} : {})}}
            onClick={() => setFilterCat(c)}>
            {c === "all" ? "Todos" : c}
          </button>
        ))}
      </div>

      {/* Brand filter */}
      <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:8,marginBottom:14,scrollbarWidth:"none"}}>
        {brands.map(b => (
          <button key={b} style={{padding:"5px 10px",borderRadius:14,border:"1px solid rgba(255,255,255,0.08)",background:"transparent",color:filterBrand===b?"#FBBF24":"rgba(255,255,255,0.4)",fontSize:10,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0,
            ...(filterBrand===b ? {background:"rgba(251,191,36,0.1)",borderColor:"rgba(251,191,36,0.3)"} : {})}}
            onClick={() => setFilterBrand(b)}>
            {b === "all" ? "Todas las marcas" : b}
          </button>
        ))}
      </div>

      <div style={{fontSize:11,color:"rgba(255,255,255,0.3)",marginBottom:12}}>{filtered.length} productos · Toca para ver detalles</div>

      {/* Product grid */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        {filtered.map(p => (
          <button key={p.code} onClick={() => setSelectedProduct(p)} style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:14,overflow:"hidden",cursor:"pointer",textAlign:"left",padding:0,fontFamily:"inherit",display:"block",width:"100%"}}>
            <div style={{width:"100%",aspectRatio:"1/1",background:"rgba(255,255,255,0.04)",display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",position:"relative"}}>
              <ProductImage src={p.image} />
              <div style={{position:"absolute",bottom:4,left:4,background:"rgba(0,0,0,0.65)",borderRadius:6,padding:"2px 6px",fontSize:8,color:"rgba(255,255,255,0.7)",fontWeight:700,textTransform:"uppercase",letterSpacing:0.5}}>
                {p.routine}
              </div>
            </div>
            <div style={{padding:"10px 10px 12px"}}>
              <div style={{fontSize:12,fontWeight:600,color:"#fff",overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",lineHeight:1.3,marginBottom:3}}>{p.name}</div>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.4)"}}>{p.brand} · {p.line}</div>
            </div>
          </button>
        ))}
      </div>
      {filtered.length === 0 && (
        <p style={{textAlign:"center",color:"rgba(255,255,255,0.3)",fontSize:14,marginTop:40}}>Sin resultados</p>
      )}

      {/* Product detail modal */}
      {selectedProduct && (
        <div style={{position:"fixed",inset:0,zIndex:9000,background:"rgba(0,0,0,0.85)",display:"flex",alignItems:"flex-end",justifyContent:"center"}}
          onClick={() => setSelectedProduct(null)}>
          <div style={{background:"#1A1035",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"20px 20px 0 0",padding:"20px 20px 40px",width:"100%",maxWidth:480,maxHeight:"88vh",overflowY:"auto"}}
            onClick={e => e.stopPropagation()}>
            <div style={{width:40,height:4,background:"rgba(255,255,255,0.15)",borderRadius:2,margin:"0 auto 16px"}}></div>
            <div style={{display:"flex",gap:14,marginBottom:16}}>
              <div style={{width:88,height:88,borderRadius:12,overflow:"hidden",background:"rgba(255,255,255,0.05)",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
                <ProductImage src={selectedProduct.image} size={88} />
              </div>
              <div style={{flex:1}}>
                <div style={{fontSize:15,fontWeight:700,color:"#fff",lineHeight:1.3,marginBottom:4}}>{selectedProduct.name}</div>
                <div style={{fontSize:12,color:accent,fontWeight:600,marginBottom:2}}>{selectedProduct.brand}</div>
                <div style={{fontSize:11,color:"rgba(255,255,255,0.4)"}}>{selectedProduct.line}</div>
              </div>
            </div>
            <div style={{display:"flex",gap:8,marginBottom:14}}>
              <span style={{background:`${accent}20`,borderRadius:20,padding:"4px 12px",fontSize:11,color:accent,fontWeight:600,border:`1px solid ${accent}40`}}>{selectedProduct.routine}</span>
              <span style={{background:"rgba(255,255,255,0.06)",borderRadius:20,padding:"4px 12px",fontSize:11,color:"rgba(255,255,255,0.5)"}}>Cod: {selectedProduct.code}</span>
            </div>
            <div style={{marginBottom:14}}>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",textTransform:"uppercase",letterSpacing:0.5,marginBottom:8}}>Indicado para</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                {(selectedProduct.indicators || []).map((ind,i) => (
                  <span key={i} style={{background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:16,padding:"4px 10px",fontSize:11,color:"rgba(255,255,255,0.7)"}}>{ind}</span>
                ))}
              </div>
            </div>
            <button style={{width:"100%",padding:"12px",borderRadius:12,border:"none",background:`linear-gradient(135deg,${accent},${accent2})`,color:"#0F0B1E",fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}
              onClick={() => setSelectedProduct(null)}>Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
};

window.HomeScreen = HomeScreen;
window.RecordsScreen = RecordsScreen;
window.ProductsScreen = ProductsScreen;
window.ProductImage = ProductImage;
