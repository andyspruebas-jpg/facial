// Rutina Rápida — formulario simplificado: sin foto ni cuestionario,
// la vendedora escribe los datos de la clienta y le pone a cada indicador un
// nivel de severidad I(óptimo)-V(crítico), igual a la escala del sistema real.
// Borrador de Rutina Rápida: sobrevive a recargas de la página. Se guarda en
// localStorage (formulario, foto, niveles marcados y rutina armada) y se borra
// al generar la rutina o al iniciar otra clienta.
const QUICK_DRAFT_KEY = "nuba_quick_draft";
window.quickDraft = {
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(QUICK_DRAFT_KEY)) || {};
      return (d.updatedAt && Date.now() - d.updatedAt > 12 * 3600 * 1000) ? {} : d; // borradores de +12 h se descartan
    } catch (e) { return {}; }
  },
  save(part) {
    try { localStorage.setItem(QUICK_DRAFT_KEY, JSON.stringify({ ...this.load(), ...part, updatedAt: Date.now() })); }
    catch (e) { /* cuota llena o storage bloqueado: se sigue sin persistir */ }
  },
  clear() { try { localStorage.removeItem(QUICK_DRAFT_KEY); } catch (e) {} }
};

const QUICK_CONCERNS = [
  "Acné", "Acné UV", "Sensibilidad", "Textura", "Arrugas",
  "Mancha de color", "Pigmento", "Manchas UV", "Color de la piel",
  "Poros", "Puntos Negros", "Sebo T", "Sebo U", "Porfirina",
  "Humedad", "Protección solar", "Contraste"
];

// Captura de una sola foto (cámara frontal) para adjuntar a la clienta.
// Si el navegador no da acceso a la cámara, cae al selector de archivos/cámara nativa.
const QuickPhotoCapture = ({ photo, onChange }) => {
  const [open, setOpen] = React.useState(false);
  const [camError, setCamError] = React.useState(false);
  const videoRef = React.useRef(null);
  const streamRef = React.useRef(null);
  const fileRef = React.useRef(null);

  const stop = () => {
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
  };
  React.useEffect(() => stop, []);

  const shrink = (source, w, h) => {
    const max = 720;
    const k = Math.min(1, max / Math.max(w, h));
    const c = document.createElement("canvas");
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext("2d").drawImage(source, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.82);
  };

  const start = async () => {
    setCamError(false);
    if (!navigator.mediaDevices?.getUserMedia) { fileRef.current?.click(); return; }
    setOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play().catch(() => {}); }
    } catch (e) {
      setOpen(false); setCamError(true); fileRef.current?.click();
    }
  };

  const snap = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    onChange(shrink(v, v.videoWidth, v.videoHeight));
    stop(); setOpen(false);
  };

  const cancel = () => { stop(); setOpen(false); };

  const onFile = (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const img = new Image();
    img.onload = () => { onChange(shrink(img, img.naturalWidth, img.naturalHeight)); URL.revokeObjectURL(img.src); };
    img.src = URL.createObjectURL(f);
  };

  return (
    <div style={qfStyles.field}>
      <label style={qfStyles.label}>Foto de la clienta (opcional)</label>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={qfStyles.photoBox}>
          {photo
            ? <img src={photo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            : <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <button type="button" style={qfStyles.photoBtn} onClick={start}>{photo ? "Retomar foto" : "Tomar foto"}</button>
          {photo && <button type="button" style={{ ...qfStyles.photoBtn, color: "#F87171", borderColor: "rgba(248,113,113,0.4)" }} onClick={() => onChange(null)}>Quitar</button>}
        </div>
      </div>
      {camError && <span style={qfStyles.err}>No se pudo abrir la cámara; elige o toma la foto desde el selector.</span>}
      <input ref={fileRef} type="file" accept="image/*" capture="user" style={{ display: "none" }} onChange={onFile} />

      {open && (
        <div style={qfStyles.camOverlay}>
          <video ref={videoRef} playsInline muted style={qfStyles.camVideo} />
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 28, padding: "18px 0 28px" }}>
            <button type="button" style={qfStyles.camCancel} onClick={cancel}>Cancelar</button>
            <button type="button" aria-label="Capturar" style={qfStyles.camShutter} onClick={snap}></button>
            <div style={{ width: 70 }}></div>
          </div>
        </div>
      )}
    </div>
  );
};

const QuickPatientForm = ({ onNext, onBack, onRecords, theme }) => {
  const accent = theme?.accent || "#E879F9";
  const accent2 = theme?.accent2 || "#FBBF24";
  const levels = window.SEVERITY_LEVELS || [
    { label: "Óptimo", level: "I", color: "#34D399" },
    { label: "Leve", level: "II", color: "#FBBF24" },
    { label: "Moderado", level: "III", color: "#FB923C" },
    { label: "Alto", level: "IV", color: "#F87171" },
    { label: "Crítico", level: "V", color: "#EF4444" }
  ];

  const nameRef = React.useRef(null);
  const ageRef = React.useRef(null);
  const phoneRef = React.useRef(null);
  const sucursalRef = React.useRef(null);
  const draft = React.useMemo(() => window.quickDraft.load().form || {}, []);
  const [selected, setSelected] = React.useState(draft.selected || {}); // { [concern]: 1-5 }
  const [errors, setErrors] = React.useState({});
  const [photo, setPhoto] = React.useState(draft.photo || null);

  const persist = () => window.quickDraft.save({ form: {
    name: nameRef.current?.value || "", age: ageRef.current?.value || "",
    phone: phoneRef.current?.value || "", sucursal: sucursalRef.current?.value || "",
    selected, photo
  } });
  React.useEffect(() => { persist(); }, [selected, photo]);

  const setLevel = (c, lvl) => setSelected(prev => {
    const n = { ...prev };
    if (n[c] === lvl) delete n[c]; else n[c] = lvl;
    return n;
  });

  const handleSubmit = () => {
    const name = nameRef.current?.value?.trim() || "";
    const age = ageRef.current?.value || "";
    const phone = phoneRef.current?.value?.trim() || "";
    const sucursal = sucursalRef.current?.value?.trim() || "";
    const e = {};
    if (!name) e.name = "Requerido";
    const ageNum = parseInt(age);
    if (!age || isNaN(ageNum) || ageNum < 1 || ageNum > 100) e.age = "Edad válida (1-100)";
    setErrors(e);
    if (Object.keys(e).length === 0) {
      const problems = Object.entries(selected).map(([label, level]) => ({ label, level }));
      onNext({ name, age, phone, sucursal, problems, photo });
    }
  };

  return (
    <div style={qfStyles.container}>
      <div style={qfStyles.topBar}>
        <button style={qfStyles.backBtn} onClick={onBack}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 4l-6 6 6 6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" /></svg>
        </button>
        <h2 style={qfStyles.title}>Rutina Rápida</h2>
        {onRecords
          ? <button style={qfStyles.recordsBtn} onClick={onRecords}>Registros</button>
          : <div style={{ width: 36 }}></div>}
      </div>
      <p style={qfStyles.hint}>Sin cuestionario: escribe los datos de la clienta, toma una foto si quieres, y ponle a cada indicador un nivel de 1 (óptimo) a 5 (crítico) según lo que notes o te comente.</p>

      <div style={qfStyles.field}>
        <label style={qfStyles.label}>Nombre completo</label>
        <input
          ref={nameRef}
          style={{ ...qfStyles.input, ...(errors.name ? { borderColor: "#F87171" } : {}) }}
          type="text" placeholder="María López" autoComplete="off" autoCapitalize="words" defaultValue={draft.name || ""}
          onChange={() => { setErrors(e => ({ ...e, name: null })); persist(); }}
        />
        {errors.name && <span style={qfStyles.err}>{errors.name}</span>}
      </div>

      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ ...qfStyles.field, flex: 1 }}>
          <label style={qfStyles.label}>Edad</label>
          <input
            ref={ageRef}
            style={{ ...qfStyles.input, ...(errors.age ? { borderColor: "#F87171" } : {}) }}
            type="number" placeholder="28" inputMode="numeric" defaultValue={draft.age || ""}
            onChange={() => { setErrors(e => ({ ...e, age: null })); persist(); }}
          />
          {errors.age && <span style={qfStyles.err}>{errors.age}</span>}
        </div>
        <div style={{ ...qfStyles.field, flex: 1 }}>
          <label style={qfStyles.label}>Celular (opcional)</label>
          <input ref={phoneRef} style={qfStyles.input} type="tel" placeholder="75213325" inputMode="tel" autoComplete="tel" defaultValue={draft.phone || ""} onChange={persist} />
        </div>
      </div>

      <div style={qfStyles.field}>
        <label style={qfStyles.label}>Sucursal (opcional)</label>
        <input ref={sucursalRef} style={qfStyles.input} type="text" placeholder="Ej. Sopocachi" autoComplete="off" defaultValue={draft.sucursal || ""} onChange={persist} />
      </div>

      <QuickPhotoCapture photo={photo} onChange={setPhoto} />

      <div style={qfStyles.field}>
        <label style={qfStyles.label}>Escala de severidad: 1 (óptimo) a 5 (crítico)</label>
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          {levels.map((sv, i) => (
            <div key={sv.level} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: sv.color, display: "inline-block" }}></span>
              <span style={{ fontSize: 10, color: "rgba(255,255,255,0.45)" }}>{i + 1} {sv.label}</span>
            </div>
          ))}
        </div>

        {QUICK_CONCERNS.map(c => {
          const lvl = selected[c];
          const sv = lvl ? levels[lvl - 1] : null;
          return (
            <div key={c} style={qfStyles.concernRow}>
              <span style={{ ...qfStyles.concernLabel, ...(sv ? { color: sv.color } : {}) }}>{c}</span>
              <div style={{ display: "flex", gap: 6 }}>
                {[1, 2, 3, 4, 5].map(n => {
                  const active = lvl === n;
                  const color = levels[n - 1].color;
                  return (
                    <button key={n} onClick={() => setLevel(c, n)}
                      style={{ ...qfStyles.levelBtn, ...(active ? { background: color, borderColor: color, color: "#0F0B1E" } : {}) }}
                    >{n}</button>
                  );
                })}
              </div>
            </div>
          );
        })}
        {Object.keys(selected).length === 0 && (
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 8, display: "block" }}>
            Sin nada marcado se sugerirá una rutina base con un producto por etapa.
          </span>
        )}
      </div>

      <button style={{ ...qfStyles.nextBtn, background: `linear-gradient(135deg, ${accent}, ${accent2})` }} onClick={handleSubmit}>Ver Rutina Sugerida</button>
    </div>
  );
};

const qfStyles = {
  container: { minHeight: "100%", background: "#0F0B1E", padding: "0 16px 40px" },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0" },
  backBtn: { background: "none", border: "none", cursor: "pointer", padding: 4 },
  title: { margin: 0, fontSize: 17, fontWeight: 600, color: "#fff" },
  hint: { fontSize: 12, color: "rgba(255,255,255,0.45)", margin: "0 0 20px" },
  field: { marginBottom: 20 },
  label: { display: "block", fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 },
  input: { width: "100%", padding: "14px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: 15, outline: "none", boxSizing: "border-box", fontFamily: "inherit" },
  err: { fontSize: 11, color: "#F87171", marginTop: 4, display: "block" },
  concernRow: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.06)" },
  concernLabel: { fontSize: 13, color: "rgba(255,255,255,0.75)", flexShrink: 0 },
  levelBtn: { width: 28, height: 28, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", padding: 0 },
  recordsBtn: { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 10, color: "#fff", fontSize: 12, fontWeight: 600, padding: "8px 12px", cursor: "pointer", fontFamily: "inherit" },
  photoBox: { width: 84, height: 84, borderRadius: 16, overflow: "hidden", background: "rgba(255,255,255,0.05)", border: "1px dashed rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  photoBtn: { padding: "9px 16px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.25)", background: "transparent", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
  camOverlay: { position: "fixed", inset: 0, zIndex: 9500, background: "#000", display: "flex", flexDirection: "column" },
  camVideo: { flex: 1, minHeight: 0, width: "100%", objectFit: "cover", transform: "scaleX(-1)" },
  camShutter: { width: 70, height: 70, borderRadius: "50%", border: "4px solid #fff", background: "rgba(255,255,255,0.25)", cursor: "pointer", padding: 0 },
  camCancel: { width: 70, background: "none", border: "none", color: "#fff", fontSize: 14, cursor: "pointer", fontFamily: "inherit" },
  nextBtn: { width: "100%", padding: "14px", borderRadius: 12, border: "none", color: "#0F0B1E", fontSize: 16, fontWeight: 700, cursor: "pointer", marginTop: 12, fontFamily: "inherit" }
};

window.QuickPatientForm = QuickPatientForm;
