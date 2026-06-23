// Routine Creator — Básica + Personalizada + PDF con QR
const ROUTINE_ORDER = ["LIMPIEZA", "TONICO", "SERUM", "CONTORNO", "HIDRATACIÓN", "PROTECTOR", "ADICIONAL"];
const SERVER_BASE = (typeof window !== 'undefined' && window.location.protocol === 'file:') ? 'https://dermo.ati.com.bo' : '';

const RoutineCreator = ({ patient, analysis, photo, onBack, theme, userSala }) => {
  const isChavez = userSala === "chavez";
  const accent = theme?.accent || (isChavez ? "#60A5FA" : "#E879F9");
  const accent2 = theme?.accent2 || (isChavez ? "#38BDF8" : "#FBBF24");

  // PDF brand colors
  const pdfPrimary = isChavez ? "#2563EB" : "#C026D3";
  const pdfSecondary = isChavez ? "#38BDF8" : "#FBBF24";
  const pdfLight = isChavez ? "#EFF6FF" : "#FDF4FF";
  const pdfBorder = isChavez ? "#BFDBFE" : "#F5D0FE";
  const pdfName = isChavez ? "Farmacias Chávez" : "NUBA";

  const [tab, setTab] = React.useState("recomendada"); // "basica" | "recomendada" | "personalizada"
  const [manualSelected, setManualSelected] = React.useState({});
  const [extraSelected, setExtraSelected] = React.useState({}); // additional products for basica/recomendada
  const [productTimes, setProductTimes] = React.useState({}); // { [code]: { m: bool, n: bool } }
  const [showAddModal, setShowAddModal] = React.useState(false);
  const [modalSearch, setModalSearch] = React.useState("");
  const [modalFilter, setModalFilter] = React.useState("all");
  const [filterRoutine, setFilterRoutine] = React.useState("all");
  const [searchPersonal, setSearchPersonal] = React.useState("");
  const [showPreview, setShowPreview] = React.useState(false);
  const [savedUrl, setSavedUrl] = React.useState(null);
  const [exporting, setExporting] = React.useState(false);
  const [pdfContent, setPdfContent] = React.useState(null); // iframe PDF overlay
  const [qrImg, setQrImg] = React.useState(null); // QR data URL shown before opening PDF
  const [showPdfIframe, setShowPdfIframe] = React.useState(false);

  const allProducts = window.PRODUCTS_DB || [];
  const problems = analysis.problems || [];

  const getRelevance = (product) => {
    let score = 0;
    (product.indicators || []).forEach(ind => {
      if (problems.some(p => p.toLowerCase().includes(ind.toLowerCase()) || ind.toLowerCase().includes(p.toLowerCase()))) score += 2;
    });
    return score;
  };

  // Básica: only 3 essential categories, first available product each
  const buildBasicRoutine = () => {
    const essential = ["LIMPIEZA", "HIDRATACIÓN", "PROTECTOR"];
    const byCategory = {};
    allProducts.forEach(p => { if (!byCategory[p.routine]) byCategory[p.routine] = p; });
    const result = {};
    ROUTINE_ORDER.forEach(cat => {
      if (byCategory[cat] && essential.includes(cat)) result[cat] = [byCategory[cat]];
    });
    return result;
  };

  // Recomendada: all categories, top 1 per category by relevance to detected skin problems
  const buildRecommendedRoutine = () => {
    const byCategory = {};
    allProducts.forEach(p => {
      const rel = getRelevance(p);
      if (!byCategory[p.routine] || rel > byCategory[p.routine].rel)
        byCategory[p.routine] = { product: p, rel };
    });
    const essential = ["LIMPIEZA", "HIDRATACIÓN", "PROTECTOR"];
    const result = {};
    ROUTINE_ORDER.forEach(cat => {
      if (byCategory[cat] && (byCategory[cat].rel > 0 || essential.includes(cat))) {
        result[cat] = [byCategory[cat].product];
      }
    });
    return result;
  };

  const basicGrouped = React.useMemo(() => buildBasicRoutine(), []);
  const recommendedGrouped = React.useMemo(() => buildRecommendedRoutine(), [problems.join(",")]);

  const sortedProducts = [...allProducts].sort((a, b) => getRelevance(b) - getRelevance(a));
  const filteredProducts = sortedProducts.filter(p => {
    const matchCategory = filterRoutine === "all" || p.routine === filterRoutine;
    const q = searchPersonal.trim().toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.line.toLowerCase().includes(q);
    return matchCategory && matchSearch;
  });

  const toggleManual = (code) => {
    setManualSelected(prev => {
      const next = { ...prev };
      if (next[code]) delete next[code]; else next[code] = true;
      return next;
    });
  };

  const manualList = allProducts.filter(p => manualSelected[p.code]);
  const manualGrouped = {};
  manualList.forEach(p => {
    if (!manualGrouped[p.routine]) manualGrouped[p.routine] = [];
    manualGrouped[p.routine].push(p);
  });

  const extraList = allProducts.filter(p => extraSelected[p.code]);
  const extraGrouped = {};
  extraList.forEach(p => {
    if (!extraGrouped[p.routine]) extraGrouped[p.routine] = [];
    extraGrouped[p.routine].push(p);
  });

  const mergeGrouped = (base) => {
    const merged = { ...base };
    extraList.forEach(p => {
      if (!merged[p.routine]) merged[p.routine] = [];
      if (!merged[p.routine].find(x => x.code === p.code)) merged[p.routine] = [...merged[p.routine], p];
    });
    return merged;
  };

  const activeGrouped = tab === "basica" ? mergeGrouped(basicGrouped) : tab === "recomendada" ? mergeGrouped(recommendedGrouped) : manualGrouped;
  const activeList = tab === "basica"
    ? [...Object.values(basicGrouped).flat(), ...extraList]
    : tab === "recomendada"
    ? [...Object.values(recommendedGrouped).flat(), ...extraList]
    : manualList;

  const toggleExtra = (code) => setExtraSelected(prev => { const n = {...prev}; if (n[code]) delete n[code]; else n[code] = true; return n; });

  const getDefaultTime = (routine) => routine === "PROTECTOR" ? { m: true, n: false } : { m: true, n: true };
  const getTime = (code, routine) => productTimes[code] || getDefaultTime(routine);
  const getTimeMode = (code, routine) => {
    const t = getTime(code, routine);
    return t.m && t.n ? 'both' : t.m ? 'm' : 'n';
  };
  const setProductTime = (code, mode) => {
    const map = { m: { m: true, n: false }, both: { m: true, n: true }, n: { m: false, n: true } };
    setProductTimes(prev => ({ ...prev, [code]: map[mode] }));
  };

  // ── PDF BUILDER ────────────────────────────────────────────────────────────
  const buildPdfHtml = (qrDataUrl, pubUrl) => {
    const letterNames = { D:"Seca", O:"Oleosa", S:"Sensible", P:"Pigmentada", W:"Arrugada", N:"Normal", R:"Resistente", T:"Firme" };
    const fullType = analysis.type.split("").map(l => letterNames[l] || l).join(" · ");
    const date = new Date().toLocaleDateString("es-BO", { day:"2-digit", month:"long", year:"numeric" });
    const buildColForTime = (slot) => {
      const rows = [];
      ROUTINE_ORDER.forEach(cat => {
        if (!activeGrouped[cat]) return;
        const prods = activeGrouped[cat].filter(p => getTime(p.code, p.routine)[slot]);
        prods.forEach(p => rows.push({ p, cat }));
      });
      if (rows.length === 0) return '<p style="font-size:11px;color:#9ca3af;padding:8px 0">Sin productos</p>';
      let html = "";
      let lastCat = null;
      rows.forEach(({ p, cat }, i) => {
        if (cat !== lastCat) {
          lastCat = cat;
          html += `<div style="font-size:9px;color:${pdfPrimary};font-weight:700;text-transform:uppercase;letter-spacing:0.8px;margin-top:${i>0?'10px':'2px'};margin-bottom:3px;padding-bottom:3px;border-bottom:1px solid ${pdfBorder}">${cat}</div>`;
        }
        const imgSrc = (p.image && !p.image.startsWith('http') && !p.image.startsWith('data:')) ? `${SERVER_BASE}/dermo-ati/${p.image}` : p.image;
        const imgHtml = imgSrc
          ? `<img src="${imgSrc}" style="width:52px;height:52px;object-fit:cover;border-radius:8px;border:1px solid ${pdfBorder};flex-shrink:0" onerror="this.style.display='none'">`
          : `<div style="width:52px;height:52px;border-radius:8px;background:${pdfLight};display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0">🧴</div>`;
        html += `<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid ${pdfBorder}">
          ${imgHtml}
          <div style="min-width:0">
            <div style="font-size:12px;font-weight:600;color:#1e1b4b">${i+1}. ${p.name}</div>
            <div style="font-size:10px;color:#6b7280;margin-top:2px">${p.brand}</div>
          </div>
        </div>`;
      });
      return html;
    };

    const photoHtml = photo
      ? `<img src="${photo}" style="width:64px;height:64px;border-radius:50%;object-fit:cover;border:3px solid ${pdfPrimary};flex-shrink:0">`
      : `<div style="width:64px;height:64px;border-radius:50%;background:${pdfLight};border:3px solid ${pdfPrimary};display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:700;color:${pdfPrimary};flex-shrink:0">${patient.name.charAt(0).toUpperCase()}</div>`;

    const qrSection = qrDataUrl ? `
      <div style="text-align:center;margin-top:20px;padding:16px;background:${pdfLight};border-radius:12px;border:1px solid ${pdfBorder}">
        <img src="${qrDataUrl}" style="width:110px;height:110px">
        <p style="margin:8px 0 0;font-size:11px;color:${pdfPrimary};font-weight:700">Escanea para ver tu rutina digital</p>
        ${pubUrl ? `<p style="margin:3px 0 0;font-size:9px;color:#9ca3af;word-break:break-all">${pubUrl}</p>` : ""}
      </div>` : "";

    const dataSource = analysis.fromDermo
      ? `<span style="background:#d1fae5;color:#065f46;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:600">✓ Datos del Dermo Máquina</span>`
      : `<span style="background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:600">Basado en cuestionario</span>`;

    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Rutina ${patient.name} — ${pdfName}</title>
<style>
@media print { body { -webkit-print-color-adjust:exact; print-color-adjust:exact; } @page { margin:15mm; } }
body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin:0; padding:24px; color:#1f2937; font-size:13px; line-height:1.5; max-width:720px; margin:0 auto; }
</style></head>
<body>
<!-- HEADER -->
<div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;margin-bottom:18px;border-bottom:3px solid ${pdfPrimary}">
  <div style="display:flex;align-items:center;gap:12px">
    <div style="width:42px;height:42px;border-radius:10px;background:linear-gradient(135deg,${pdfPrimary},${pdfSecondary});display:flex;align-items:center;justify-content:center;font-size:22px">🧬</div>
    <div>
      <h1 style="font-size:22px;margin:0;background:linear-gradient(135deg,${pdfPrimary},${pdfSecondary});-webkit-background-clip:text;-webkit-text-fill-color:transparent;font-weight:800">${pdfName}</h1>
      <p style="margin:0;font-size:11px;color:#6b7280">Análisis Facial Inteligente · Sistema DOSPWNRT</p>
    </div>
  </div>
  <div style="text-align:right;font-size:11px;color:#6b7280">
    <div>${date}</div>
    <div style="margin-top:2px">${tab === "basica" ? "Rutina Básica" : tab === "recomendada" ? "Rutina Recomendada" : "Rutina Personalizada"}</div>
  </div>
</div>

<!-- PATIENT -->
<div style="background:${pdfLight};border-radius:14px;padding:14px 16px;margin-bottom:16px;display:flex;gap:14px;align-items:center;border:1px solid ${pdfBorder}">
  ${photoHtml}
  <div style="flex:1">
    <h2 style="margin:0;font-size:18px;font-weight:700;color:#111">${patient.name}</h2>
    <p style="margin:3px 0 0;color:#6b7280;font-size:12px">${patient.age} años · ${patient.phone}${patient.sucursal ? ` · ${patient.sucursal}` : ''}</p>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;align-items:center">
      <span style="background:${pdfPrimary};color:#fff;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:700">Tipo: ${analysis.type}</span>
      <span style="color:#6b7280;font-size:11px">${fullType}</span>
      ${dataSource}
    </div>
  </div>
</div>

<!-- EDAD REAL VS PIEL -->
<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:16px;background:${pdfLight};border-radius:14px;padding:14px;border:1px solid ${pdfBorder}">
  <div style="text-align:center">
    <div style="font-size:10px;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px">Edad Real</div>
    <div style="font-size:32px;font-weight:800;color:#1e1b4b">${patient.age}</div>
  </div>
  <div style="text-align:center;border-left:1px solid ${pdfBorder}">
    <div style="font-size:10px;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px">Edad de Piel</div>
    <div style="font-size:32px;font-weight:800;color:${(analysis.skinAge || 0) <= (patient.age || 0) ? '#059669' : '#dc2626'}">${analysis.skinAge != null ? analysis.skinAge : '—'}</div>
  </div>
</div>

<!-- SKIN SCORES SUMMARY -->
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px">
  ${[...window.SURFACE_METRICS.slice(0,3), ...window.DEEP_METRICS.slice(0,3)].map(m => {
    const sc = ({...analysis.surface,...analysis.deep}[m.key]) || 0;
    const sv = window.SEVERITY_LEVELS.find(s => sc >= s.min && sc <= s.max);
    return `<div style="background:#f9fafb;border-radius:10px;padding:8px;border:1px solid #e5e7eb;text-align:center">
      <div style="font-size:18px;font-weight:700;color:${sv.color}">${sc}</div>
      <div style="font-size:9px;color:#6b7280;margin-top:1px">${m.label}</div>
      <div style="font-size:9px;color:${sv.color};font-weight:600">${sv.label}</div>
    </div>`;
  }).join("")}
</div>

<!-- ROUTINE COLUMNS -->
<h2 style="font-size:16px;font-weight:700;color:#111;margin:0 0 4px">${tab === "basica" ? "⭐ Rutina Básica" : tab === "recomendada" ? "✨ Rutina Recomendada" : "✏️ Rutina Personalizada"}</h2>
<p style="color:#6b7280;font-size:12px;margin:0 0 14px">${activeList.length} productos · Piel tipo ${analysis.type}</p>

<div style="display:flex;gap:16px">
  <div style="flex:1">
    <div style="background:${pdfPrimary};color:#fff;padding:7px 12px;border-radius:10px;font-size:12px;font-weight:700;margin-bottom:8px;text-align:center">☀️ MAÑANA</div>
    ${buildColForTime('m')}
  </div>
  <div style="flex:1">
    <div style="background:linear-gradient(135deg,${pdfPrimary},${pdfSecondary});color:#fff;padding:7px 12px;border-radius:10px;font-size:12px;font-weight:700;margin-bottom:8px;text-align:center">🌙 NOCHE</div>
    ${buildColForTime('n')}
  </div>
</div>

${qrSection}

<div style="background:#fef9c3;border-radius:10px;padding:10px 14px;margin-top:18px;font-size:11px;color:#854d0e;border:1px solid #fde68a">
  ⚠️ <strong>Nota:</strong> Esta rutina es una recomendación basada en el análisis facial. Consulta con un especialista dermatológico para diagnóstico y tratamiento personalizados.
</div>
<div style="text-align:center;margin-top:20px;color:#9ca3af;font-size:9px;border-top:1px solid #f3f4f6;padding-top:10px">
  ${pdfName} · Dermo ATI · Sistema DOSPWNRT v1.0 · ${date}
</div>
</body></html>`;
  };

  // ── QR + SAVE ──────────────────────────────────────────────────────────────
  const generateQR = (url) => new Promise((resolve) => {
    const div = document.createElement("div");
    div.style.cssText = "position:fixed;left:-9999px;top:-9999px;width:200px;height:200px";
    document.body.appendChild(div);
    try {
      new QRCode(div, { text: url, width: 200, height: 200, correctLevel: QRCode.CorrectLevel.M });
      setTimeout(() => {
        const img = div.querySelector("img");
        const canvas = div.querySelector("canvas");
        const dataUrl = img?.src || canvas?.toDataURL("image/png") || null;
        document.body.removeChild(div);
        resolve(dataUrl);
      }, 400);
    } catch(e) { try { document.body.removeChild(div); } catch(_){} resolve(null); }
  });

  const saveToServer = async (html, filename) => {
    try {
      const res = await fetch(SERVER_BASE + "/api/rutinas/guardar-html", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ htmlContent: html, filename, patientData: patient })
      });
      const data = await res.json();
      return data.success ? data.url : null;
    } catch(e) { return null; }
  };

  const exportPDF = async () => {
    setExporting(true);
    try {
      const uuid = (typeof crypto !== 'undefined' && crypto.randomUUID && crypto.randomUUID()) ||
        ('xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
          const r = Math.random() * 16 | 0;
          return (c === 'x' ? r : (r & 3 | 8)).toString(16);
        }));
      const filename = `rutina_${uuid}.html`;
      const origin = SERVER_BASE || window.location.origin || "https://dermo.ati.com.bo";
      const publicUrl = `${origin}/rutinas/${filename}`;
      setSavedUrl(publicUrl);
      // Save placeholder first (no QR yet)
      await saveToServer(buildPdfHtml(null, null), filename);
      // Generate QR from known URL
      const qrData = await generateQR(publicUrl);
      setQrImg(qrData); // show QR in UI
      // Save final HTML with QR embedded
      const finalHtml = buildPdfHtml(qrData, publicUrl);
      await saveToServer(finalHtml, filename);
      setPdfContent(finalHtml); // ready to open on demand, NOT auto-shown
    } catch(err) {
      console.error("exportPDF error:", err);
    } finally { setExporting(false); }
  };

  // ── PDF IFRAME OVERLAY — shown only when user taps "Abrir PDF" ─────────────
  if (showPdfIframe && pdfContent) {
    return (
      <div style={{position:"fixed",inset:0,zIndex:9999,background:"#0F0B1E",display:"flex",flexDirection:"column"}}>
        <div style={{display:"flex",alignItems:"center",gap:8,padding:"10px 14px",background:"#0F0B1E",flexShrink:0,borderBottom:"1px solid rgba(255,255,255,0.1)"}}>
          <button style={{background:"none",border:"none",color:"#fff",cursor:"pointer",padding:"4px 8px",fontSize:13,fontFamily:"inherit",display:"flex",alignItems:"center",gap:6}}
            onClick={() => setShowPdfIframe(false)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 3l-5 5 5 5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>
            Volver
          </button>
          <span style={{flex:1,textAlign:"center",fontSize:12,color:"rgba(255,255,255,0.5)",fontWeight:600}}>
            {tab === "basica" ? "Rutina Básica" : tab === "recomendada" ? "Rutina Recomendada" : "Rutina Personalizada"} · PDF
          </span>
          {savedUrl && (
            <a href={savedUrl} target="_blank"
              style={{fontSize:12,color:"var(--accent)",textDecoration:"none",fontWeight:700,padding:"4px 10px",background:"var(--accent-bg)",borderRadius:8,border:"1px solid var(--accent-border)"}}>
              Compartir ↗
            </a>
          )}
        </div>
        <iframe
          srcDoc={pdfContent}
          style={{flex:1,border:"none",width:"100%",background:"#fff"}}
          sandbox="allow-same-origin allow-scripts"
        />
      </div>
    );
  }

  // ── PREVIEW / PDF SCREEN ───────────────────────────────────────────────────
  if (showPreview) {
    return (
      <div style={rt.container}>
        <div style={rt.topBar}>
          <button style={rt.backBtn} onClick={() => setShowPreview(false)}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 4l-6 6 6 6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </button>
          <h2 style={rt.topTitle}>Vista Previa</h2>
          <div style={{width:36}}></div>
        </div>

        <div style={rt.previewCard}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
            <div style={{width:36,height:36,borderRadius:"50%",background:`${accent}20`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>
              {tab === "basica" ? "⭐" : tab === "recomendada" ? "✨" : "✏️"}
            </div>
            <div>
              <div style={{fontSize:14,fontWeight:600,color:"#fff"}}>{tab === "basica" ? "Rutina Básica" : tab === "recomendada" ? "Rutina Recomendada" : "Rutina Personalizada"}</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.4)"}}>{activeList.length} productos · Tipo {analysis.type} · {pdfName}</div>
            </div>
          </div>

          {analysis.fromDermo && (
            <div style={{background:"rgba(52,211,153,0.1)",border:"1px solid rgba(52,211,153,0.3)",borderRadius:10,padding:"8px 12px",marginBottom:12,fontSize:11,color:"#34D399"}}>
              ✓ Análisis basado en datos reales del Dermo Máquina
            </div>
          )}

          {ROUTINE_ORDER.map(cat => activeGrouped[cat] ? (
            <div key={cat} style={{marginBottom:14}}>
              <div style={{fontSize:11,color:"var(--accent)",fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>{cat}</div>
              {activeGrouped[cat].map((p) => {
                const t = getTime(p.code, p.routine);
                return (
                  <div key={p.code} style={{display:"flex",gap:10,alignItems:"flex-start",padding:"10px 0",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
                    <div style={{width:64,height:64,borderRadius:10,overflow:"hidden",flexShrink:0,border:"1px solid rgba(255,255,255,0.08)",background:"rgba(255,255,255,0.04)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                      <ProductImage src={p.image} size={64} />
                    </div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:13,color:"#fff",fontWeight:600,marginBottom:2}}>{p.name}</div>
                      <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginBottom:6}}>{p.brand} · {p.line}</div>
                      {(() => {
                        const mode = getTimeMode(p.code, p.routine);
                        return (
                          <div style={{display:"flex",gap:4,background:"rgba(255,255,255,0.05)",borderRadius:10,padding:3}}>
                            {[
                              { id:'m',    label:'☀️ Mañana', bg:`linear-gradient(135deg,${accent},${accent2})`, color:'#0F0B1E' },
                              { id:'both', label:'☀️🌙 Ambos', bg:`linear-gradient(135deg,${accent},#818CF8)`,    color:'#fff'    },
                              { id:'n',    label:'🌙 Noche',  bg:`linear-gradient(135deg,#818CF8,#6366F1)`,      color:'#fff'    },
                            ].map(opt => (
                              <button key={opt.id}
                                onClick={() => setProductTime(p.code, opt.id)}
                                style={{flex:1,padding:"5px 6px",borderRadius:8,border:"none",fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"inherit",
                                  background: mode===opt.id ? opt.bg : "transparent",
                                  color: mode===opt.id ? opt.color : "rgba(255,255,255,0.3)"}}>
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null)}
        </div>

        {/* QR + PDF flow */}
        {qrImg && savedUrl ? (
          <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:18,padding:"20px 16px",marginBottom:12,textAlign:"center"}}>
            <div style={{fontSize:12,color:"#34D399",fontWeight:700,marginBottom:14}}>✓ QR generado — la clienta puede escanear</div>
            <div style={{background:"#fff",borderRadius:14,padding:12,display:"inline-block",marginBottom:12,boxShadow:"0 4px 24px rgba(0,0,0,0.3)"}}>
              <img src={qrImg} style={{width:160,height:160,display:"block"}} alt="QR rutina" />
            </div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",marginBottom:16,wordBreak:"break-all",padding:"0 8px"}}>{savedUrl}</div>
            <button
              style={{width:"100%",padding:"14px",borderRadius:12,border:"none",background:`linear-gradient(135deg,${accent},${accent2})`,color:"#0F0B1E",fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}
              onClick={() => setShowPdfIframe(true)}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="3" y="2" width="12" height="14" rx="2" stroke="#0F0B1E" strokeWidth="1.5"/><path d="M6 6h6M6 9h6M6 12h4" stroke="#0F0B1E" strokeWidth="1.5" strokeLinecap="round"/></svg>
              Abrir PDF
            </button>
          </div>
        ) : (
          <button
            style={{...rt.pdfBtn, background: exporting ? "rgba(255,255,255,0.08)" : `linear-gradient(135deg,${accent},${accent2})`, opacity: exporting ? 0.7 : 1, marginBottom:12}}
            onClick={exportPDF} disabled={exporting}
          >
            {exporting ? "⏳ Generando QR y PDF..." : (
              <>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style={{marginRight:8}}><path d="M3 12v2a2 2 0 002 2h8a2 2 0 002-2v-2M9 3v9M6 9l3 3 3-3" stroke="#0F0B1E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Generar QR y PDF
              </>
            )}
          </button>
        )}
      </div>
    );
  }

  // ── MAIN SELECTION SCREEN ─────────────────────────────────────────────────
  return (
    <div style={rt.container}>
      {/* Sticky header: back button + title + tab selector always visible */}
      <div style={{position:"sticky",top:0,zIndex:50,background:"#0F0B1E",paddingTop:0,marginLeft:-16,marginRight:-16,paddingLeft:16,paddingRight:16,paddingBottom:12,borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
        <div style={rt.topBar}>
          <button style={rt.backBtn} onClick={onBack}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 4l-6 6 6 6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </button>
          <h2 style={rt.topTitle}>Crear Rutina</h2>
          <div style={{width:36}}></div>
        </div>
        {/* Tab selector — always visible */}
        <div style={{display:"flex",background:"rgba(255,255,255,0.05)",borderRadius:14,padding:3,gap:2}}>
          {[
            { id:"basica",        label:"⭐ Básica" },
            { id:"recomendada",   label:"✨ Recomendada" },
            { id:"personalizada", label:"✏️ Personal" },
          ].map(t => (
            <button key={t.id}
              style={{flex:1,padding:"9px 4px",borderRadius:12,border:"none",fontFamily:"inherit",fontSize:11,fontWeight:600,cursor:"pointer",
                background: tab===t.id ? `linear-gradient(135deg,${accent},${accent2})` : "transparent",
                color: tab===t.id ? "#0F0B1E" : "rgba(255,255,255,0.5)"}}
              onClick={() => setTab(t.id)}
            >{t.label}</button>
          ))}
        </div>
      </div>

      {tab !== "personalizada" ? (
        /* ── BÁSICA / RECOMENDADA ── */
        <div style={{paddingTop:14}}>
          {/* Info banner + Añadir button row */}
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
            <div style={{flex:1,background:"rgba(52,211,153,0.08)",border:"1px solid rgba(52,211,153,0.2)",borderRadius:12,padding:"10px 14px",fontSize:12,color:"rgba(255,255,255,0.7)"}}>
              {tab === "basica"
                ? "Rutina esencial: Limpieza, Hidratación y Protección solar"
                : analysis.fromDermo
                  ? "✓ Selección basada en tus métricas reales del Dermo Máquina"
                  : "Selección automática según tu análisis facial individual"}
            </div>
            <button
              onClick={() => { setModalSearch(""); setModalFilter("all"); setShowAddModal(true); }}
              style={{flexShrink:0,padding:"10px 14px",borderRadius:12,border:`1.5px solid var(--accent-border)`,background:"var(--accent-bg)",color:"var(--accent)",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:6}}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              Añadir{extraList.length > 0 ? ` (${extraList.length})` : ""}
            </button>
          </div>

          {ROUTINE_ORDER.map(cat => activeGrouped[cat] ? (
            <div key={cat} style={{marginBottom:12}}>
              <div style={{fontSize:11,color:"var(--accent)",fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>{cat}</div>
              {activeGrouped[cat].map(p => {
                const mode = getTimeMode(p.code, p.routine);
                return (
                  <div key={p.code} style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.06)",borderRadius:14,marginBottom:8,overflow:"hidden"}}>
                    <ProductImage src={p.image} size={160} />
                    <div style={{padding:"10px 12px"}}>
                      <div style={{fontSize:13,color:"#fff",fontWeight:600}}>{p.name}</div>
                      <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginTop:2}}>{p.brand} · {p.line}</div>
                      {getRelevance(p) > 0 && <div style={{fontSize:10,color:"#FBBF24",marginTop:4}}>★ Recomendado para tu tipo de piel</div>}
                      {extraSelected[p.code] && <div style={{fontSize:10,color:"var(--accent)",marginTop:4}}>+ Agregado manualmente</div>}
                      <div style={{display:"flex",gap:4,background:"rgba(255,255,255,0.05)",borderRadius:10,padding:3,marginTop:8}}>
                        {[
                          { id:'m',    label:'☀️ Mañana', bg:`linear-gradient(135deg,${accent},${accent2})`, color:'#0F0B1E' },
                          { id:'both', label:'☀️🌙 Ambos', bg:`linear-gradient(135deg,${accent},#818CF8)`,    color:'#fff'    },
                          { id:'n',    label:'🌙 Noche',  bg:`linear-gradient(135deg,#818CF8,#6366F1)`,      color:'#fff'    },
                        ].map(opt => (
                          <button key={opt.id}
                            onClick={e => { e.stopPropagation(); setProductTime(p.code, opt.id); }}
                            style={{flex:1,padding:"5px 4px",borderRadius:8,border:"none",fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"inherit",
                              background: mode===opt.id ? opt.bg : "transparent",
                              color: mode===opt.id ? opt.color : "rgba(255,255,255,0.3)"}}>
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null)}

          <button
            style={{...rt.createBtn, background:`linear-gradient(135deg,${accent},${accent2})`}}
            onClick={() => setShowPreview(true)}
          >Ver Rutina y Exportar PDF</button>

          {/* ── MODAL AÑADIR PRODUCTOS ── */}
          {showAddModal && (
            <div style={{position:"fixed",inset:0,zIndex:9000,display:"flex",flexDirection:"column",background:"#0F0B1E"}}>
              {/* Modal header */}
              <div style={{display:"flex",alignItems:"center",gap:10,padding:"14px 16px",borderBottom:"1px solid rgba(255,255,255,0.08)",flexShrink:0}}>
                <button onClick={() => setShowAddModal(false)} style={{background:"none",border:"none",color:"rgba(255,255,255,0.6)",cursor:"pointer",padding:4,display:"flex",alignItems:"center"}}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
                </button>
                <span style={{flex:1,fontSize:15,fontWeight:700,color:"#fff"}}>Agregar productos adicionales</span>
                {extraList.length > 0 && (
                  <span style={{fontSize:12,color:"var(--accent)",fontWeight:700,background:"var(--accent-bg)",border:"1px solid var(--accent-border)",borderRadius:20,padding:"3px 10px"}}>
                    {extraList.length} sel.
                  </span>
                )}
              </div>

              {/* Search */}
              <div style={{padding:"10px 16px 0",flexShrink:0}}>
                <div style={{position:"relative"}}>
                  <svg style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",opacity:0.4}} width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.5" stroke="#fff" strokeWidth="1.5"/><path d="M11 11l3 3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>
                  <input
                    style={{width:"100%",padding:"10px 12px 10px 36px",borderRadius:12,border:"1px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.05)",color:"#fff",fontSize:13,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}
                    placeholder="Buscar producto, marca, línea..."
                    value={modalSearch}
                    onChange={e => setModalSearch(e.target.value)}
                  />
                  {modalSearch && (
                    <button style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:"rgba(255,255,255,0.4)",cursor:"pointer",fontSize:16,lineHeight:1,padding:0}}
                      onClick={() => setModalSearch("")}>✕</button>
                  )}
                </div>
              </div>

              {/* Category filter pills */}
              <div style={{display:"flex",gap:6,overflowX:"auto",padding:"10px 16px 0",flexShrink:0,scrollbarWidth:"none"}}>
                {["all",...ROUTINE_ORDER].map(r => (
                  <button key={r}
                    style={{padding:"6px 12px",borderRadius:16,border:"1px solid rgba(255,255,255,0.1)",background: modalFilter===r?"var(--accent-bg)":"transparent",color: modalFilter===r?"var(--accent)":"rgba(255,255,255,0.5)",borderColor: modalFilter===r?"var(--accent-border)":"rgba(255,255,255,0.1)",fontSize:11,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0}}
                    onClick={() => setModalFilter(r)}>
                    {r === "all" ? "Todos" : r}
                  </button>
                ))}
              </div>

              {/* Products grid */}
              <div style={{flex:1,overflowY:"auto",padding:"10px 16px 16px",WebkitOverflowScrolling:"touch"}}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                  {allProducts.filter(p => {
                    const mCat = modalFilter === "all" || p.routine === modalFilter;
                    const q = modalSearch.trim().toLowerCase();
                    const mSearch = !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.line.toLowerCase().includes(q);
                    return mCat && mSearch;
                  }).sort((a,b) => getRelevance(b)-getRelevance(a)).map(p => {
                    const sel = !!extraSelected[p.code];
                    const relevant = getRelevance(p) > 0;
                    return (
                      <button key={p.code}
                        style={{background: sel?"var(--accent-bg)":"rgba(255,255,255,0.03)",border:`1.5px solid ${sel?"var(--accent-border)":"rgba(255,255,255,0.06)"}`,borderRadius:14,padding:0,cursor:"pointer",fontFamily:"inherit",textAlign:"left",overflow:"visible",position:"relative"}}
                        onClick={() => toggleExtra(p.code)}>
                        {sel && (
                          <div style={{position:"absolute",top:8,right:8,width:22,height:22,borderRadius:"50%",background:"var(--accent)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:2,fontSize:12,color:"#0F0B1E",fontWeight:700}}>✓</div>
                        )}
                        <div style={{width:"100%",position:"relative",paddingBottom:"100%",background:"rgba(255,255,255,0.04)",overflow:"hidden",borderRadius:"13px 13px 0 0"}}>
                          <div style={{position:"absolute",inset:0}}>
                            <ProductImage src={p.image} size={140} />
                          </div>
                        </div>
                        <div style={{padding:"8px 10px 10px"}}>
                          <div style={{fontSize:12,color:"#fff",fontWeight:600,lineHeight:1.3,wordBreak:"break-word"}}>{p.name}</div>
                          <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",marginTop:2}}>{p.brand} · {p.routine}</div>
                          {relevant && <div style={{fontSize:10,color:"#FBBF24",marginTop:3}}>★ Recomendado</div>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Aceptar button */}
              <div style={{padding:"12px 16px",borderTop:"1px solid rgba(255,255,255,0.08)",flexShrink:0}}>
                <button
                  style={{width:"100%",padding:"15px",borderRadius:14,border:"none",background:`linear-gradient(135deg,${accent},${accent2})`,color:"#0F0B1E",fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}
                  onClick={() => setShowAddModal(false)}
                >
                  Aceptar{extraList.length > 0 ? ` — ${extraList.length} producto${extraList.length>1?"s":""} agregado${extraList.length>1?"s":""}` : ""}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ── PERSONALIZADA ── */
        <div style={{paddingTop:14}}>
          <p style={{fontSize:12,color:"rgba(255,255,255,0.4)",margin:"0 0 10px"}}>
            Selecciona productos para la rutina. Los más relevantes aparecen primero.
          </p>
          {/* Search bar */}
          <div style={{position:"relative",marginBottom:10}}>
            <svg style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",opacity:0.4}} width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.5" stroke="#fff" strokeWidth="1.5"/><path d="M11 11l3 3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>
            <input
              style={{width:"100%",padding:"10px 12px 10px 36px",borderRadius:12,border:"1px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.05)",color:"#fff",fontSize:13,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}
              placeholder="Buscar producto, marca, línea..."
              value={searchPersonal}
              onChange={e => setSearchPersonal(e.target.value)}
            />
            {searchPersonal && (
              <button style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:"rgba(255,255,255,0.4)",cursor:"pointer",fontSize:16,lineHeight:1,padding:0}}
                onClick={() => setSearchPersonal("")}>✕</button>
            )}
          </div>
          {/* Filter pills */}
          <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:8,marginBottom:12,scrollbarWidth:"none"}}>
            {["all",...ROUTINE_ORDER].map(r => (
              <button key={r} style={{padding:"6px 12px",borderRadius:16,border:"1px solid rgba(255,255,255,0.1)",background:"transparent",color: filterRoutine===r?"var(--accent)":"rgba(255,255,255,0.5)",fontSize:11,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0,
                ...(filterRoutine===r ? {background:"var(--accent-bg)",borderColor:"var(--accent-border)"} : {})}}
                onClick={() => setFilterRoutine(r)}>
                {r === "all" ? "Todos" : r}
              </button>
            ))}
          </div>

          {manualList.length > 0 && (
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:"var(--accent-bg)",border:"1px solid var(--accent-border)",borderRadius:12,padding:"10px 14px",marginBottom:12}}>
              <span style={{fontSize:13,color:"#fff"}}>{manualList.length} seleccionados</span>
              <button style={{padding:"6px 14px",borderRadius:8,border:"none",background:`linear-gradient(135deg,${accent},${accent2})`,color:"#0F0B1E",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}
                onClick={() => setShowPreview(true)}>Crear Rutina →</button>
            </div>
          )}

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {filteredProducts.map(p => {
              const relevant = getRelevance(p) > 0;
              const selected = !!manualSelected[p.code];
              return (
                <button key={p.code}
                  style={{background: selected?"var(--accent-bg)":"rgba(255,255,255,0.03)",border:`1.5px solid ${selected?"var(--accent-border)":"rgba(255,255,255,0.06)"}`,borderRadius:14,padding:0,cursor:"pointer",fontFamily:"inherit",textAlign:"left",overflow:"hidden",position:"relative"}}
                  onClick={() => toggleManual(p.code)}>
                  {/* Selected checkmark */}
                  {selected && (
                    <div style={{position:"absolute",top:8,right:8,width:22,height:22,borderRadius:"50%",background:"var(--accent)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:2}}>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="#0F0B1E" strokeWidth="2" strokeLinecap="round"/></svg>
                    </div>
                  )}
                  {/* Image area */}
                  <div style={{width:"100%",aspectRatio:"1/1",background:"rgba(255,255,255,0.04)",position:"relative",overflow:"hidden"}}>
                    <ProductImage src={p.image} size={160} />
                  </div>
                  {/* Info */}
                  <div style={{padding:"8px 10px 10px"}}>
                    <div style={{fontSize:12,fontWeight:600,color:"#fff",overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical"}}>{p.name}</div>
                    <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",marginTop:2}}>{p.brand}</div>
                    <div style={{display:"flex",gap:4,marginTop:4,flexWrap:"wrap"}}>
                      <span style={{fontSize:9,color:"rgba(255,255,255,0.4)",background:"rgba(255,255,255,0.06)",padding:"1px 6px",borderRadius:6}}>{p.routine}</span>
                      {relevant && <span style={{fontSize:9,color:"#FBBF24",background:"rgba(251,191,36,0.1)",padding:"1px 6px",borderRadius:6}}>★ Rec.</span>}
                    </div>
                    {selected && (() => {
                      const mode = getTimeMode(p.code, p.routine);
                      return (
                        <div style={{display:"flex",gap:2,background:"rgba(255,255,255,0.05)",borderRadius:8,padding:2,marginTop:6}} onClick={e => e.stopPropagation()}>
                          {[
                            { id:'m', label:'☀️', bg:`linear-gradient(135deg,${accent},${accent2})`, color:'#0F0B1E' },
                            { id:'both', label:'☀️🌙', bg:`linear-gradient(135deg,${accent},#818CF8)`, color:'#fff' },
                            { id:'n', label:'🌙', bg:`linear-gradient(135deg,#818CF8,#6366F1)`, color:'#fff' },
                          ].map(opt => (
                            <button key={opt.id}
                              onClick={e => { e.stopPropagation(); setProductTime(p.code, opt.id); }}
                              style={{flex:1,padding:"3px 2px",borderRadius:6,border:"none",fontSize:11,cursor:"pointer",fontFamily:"inherit",
                                background: mode===opt.id ? opt.bg : "transparent",
                                color: mode===opt.id ? opt.color : "rgba(255,255,255,0.3)"}}>
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const rt = {
  container: { minHeight:"100%", background:"#0F0B1E", padding:"0 16px 120px" },
  topBar: { display:"flex", alignItems:"center", justifyContent:"space-between", padding:"16px 0" },
  backBtn: { background:"none", border:"none", cursor:"pointer", padding:4 },
  topTitle: { margin:0, fontSize:17, fontWeight:600, color:"#fff" },
  previewCard: { background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:16, padding:"16px", marginBottom:14 },
  pdfBtn: { width:"100%", padding:"14px", borderRadius:12, border:"none", color:"#0F0B1E", fontSize:15, fontWeight:700, cursor:"pointer", fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center" },
  createBtn: { width:"100%", padding:"14px", borderRadius:12, border:"none", color:"#0F0B1E", fontSize:15, fontWeight:700, cursor:"pointer", fontFamily:"inherit", marginTop:8 }
};

window.RoutineCreator = RoutineCreator;
