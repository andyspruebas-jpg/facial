// Rutina Rápida — pantalla de selección de productos, con el mismo formato
// visual del modal "Crear Rutina Personalizada" de NUBA (mediciones.ati.com.bo):
// chips de marca, tarjetas checkbox+imagen+tags agrupadas por preocupación,
// y barra inferior Cancelar / Limpiar selección / Crear Rutina (n).
const QR_PINK = "#D4548A";
const QR_PINK_STRONG = "#A8326E";
const QR_BG = "#150D14";
const QR_CARD = "rgba(255,255,255,0.04)";
const QR_CARD_BORDER = "rgba(212,84,138,0.28)";

const QR_BRANDS = ["SKIN 1004", "MEDICUBE", "BOJ", "TOCOBO", "HATHERINE"];
const QR_ROUTINE_ORDER = ["LIMPIEZA", "TONICO", "SERUM", "CONTORNO", "HIDRATACIÓN", "PROTECTOR", "ADICIONAL"];
const QR_SERVER_BASE = (typeof window !== 'undefined' && window.location.protocol === 'file:') ? 'https://dermo.ati.com.bo' : '';

const QuickRoutineCreator = ({ patient, problems, onBack, theme }) => {
  const allProducts = window.PRODUCTS_DB || [];
  const levels = window.SEVERITY_LEVELS || [
    { label: "Óptimo", level: "I", color: "#34D399" },
    { label: "Leve", level: "II", color: "#FBBF24" },
    { label: "Moderado", level: "III", color: "#FB923C" },
    { label: "Alto", level: "IV", color: "#F87171" },
    { label: "Crítico", level: "V", color: "#EF4444" }
  ];
  // problems: [{ label, level (1-5) }], ordenados del más grave al más leve.
  const concerns = React.useMemo(() =>
    ((problems && problems.length) ? [...problems] : []).sort((a, b) => b.level - a.level),
  [problems]);

  const matchesConcern = (product, concernLabel) => (product.indicators || []).some(
    ind => ind.toLowerCase() === concernLabel.toLowerCase()
  );

  // Una recomendación por etapa. Cada producto puntúa por las preocupaciones
  // que cubre, ponderadas por severidad (nivel 1-5). Sin preocupaciones marcadas
  // (o sin coincidencias) se cae al primer producto de la etapa, salvo ADICIONAL,
  // que solo se sugiere si hay un problema alto/crítico o varios moderados.
  // Niveles 1 (óptimo) y 2 (leve) no requieren producto: no puntúan.
  const treatable = concerns.filter(c => c.level >= 3);
  const needsExtra = treatable.some(c => c.level >= 4) || treatable.length >= 3;
  const scoreOf = (p) => treatable.reduce((sum, c) => sum + (matchesConcern(p, c.label) ? c.level : 0), 0);
  const coveredBy = (p) => treatable.filter(c => matchesConcern(p, c.label));

  // Rutina armada a medias: se restaura tras una recarga si es de la misma clienta
  // y los mismos indicadores (si cambiaron, la recomendación parte de cero).
  const sig = patient.name + "|" + patient.age + "|" + concerns.map(c => c.label + c.level).join(",");
  const savedRoutine = React.useMemo(() => {
    const r = window.quickDraft?.load().routine;
    return r && r.sig === sig ? r : null;
  }, []);
  const doneRef = React.useRef(false);
  const [brandFilter, setBrandFilter] = React.useState(() => new Set(savedRoutine?.brands || QR_BRANDS));
  // overrides: { [etapa]: código elegido por la vendedora | false = sin producto }
  const [overrides, setOverrides] = React.useState(savedRoutine?.overrides || {});
  const [extras, setExtras] = React.useState(savedRoutine?.extras || {});
  React.useEffect(() => {
    if (doneRef.current || patient.id) return; // registros ya guardados no son borrador
    window.quickDraft?.save({ screen: "routine", routine: { sig, brands: [...brandFilter], overrides, extras } });
  }, [brandFilter, overrides, extras]);
  const [pickStage, setPickStage] = React.useState(null); // etapa cuyo selector de reemplazo está abierto
  const [pickSearch, setPickSearch] = React.useState('');
  const [inlineSearch, setInlineSearch] = React.useState({}); // { [etapa]: texto } buscador bajo cada producto

  const stages = QR_ROUTINE_ORDER.map(stage => {
    const candidates = allProducts
      .filter(p => p.routine === stage && brandFilter.has(p.brand))
      .map(p => ({ p, score: scoreOf(p) }))
      .sort((x, y) => y.score - x.score);
    const best = candidates[0];
    const recommended = best && (stage !== "ADICIONAL" ? best.p : (needsExtra && best.score > 0 ? best.p : null));
    const ov = overrides[stage];
    const chosen = ov === false ? null : ov !== undefined ? (candidates.find(c => c.p.code === ov)?.p || null) : recommended;
    return { stage, candidates, recommended, chosen };
  });

  const toggleExtra = (code) => setExtras(prev => { const n = { ...prev }; if (n[code]) delete n[code]; else n[code] = true; return n; });
  const chooseForStage = (stage, code) => setOverrides(prev => ({ ...prev, [stage]: code }));

  const [showAddModal, setShowAddModal] = React.useState(false);
  const [modalSearch, setModalSearch] = React.useState("");
  const [showPreview, setShowPreview] = React.useState(false);
  const [savedUrl, setSavedUrl] = React.useState(null);
  const [qrImg, setQrImg] = React.useState(null);
  const [exporting, setExporting] = React.useState(false);

  const toggleBrand = (b) => setBrandFilter(prev => { const n = new Set(prev); if (n.has(b)) n.delete(b); else n.add(b); return n; });

  const selectedProducts = (() => {
    const seen = new Set();
    return [...stages.map(s => s.chosen).filter(Boolean), ...allProducts.filter(p => extras[p.code])]
      .filter(p => !seen.has(p.code) && seen.add(p.code));
  })();
  const selectedCount = selectedProducts.length;
  const extraProducts = allProducts.filter(p => {
    const q = modalSearch.trim().toLowerCase();
    return !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
  });

  const clearSelection = () => {
    const o = {}; QR_ROUTINE_ORDER.forEach(st => { o[st] = false; });
    setOverrides(o); setExtras({});
  };
  const resetRecommendation = () => { setOverrides({}); setExtras({}); };

  // ── QR + guardado (misma mecánica que el resto de la app: guarda un
  // placeholder para fijar la URL pública, genera el QR sobre esa URL, y
  // vuelve a guardar el HTML final con el QR ya incrustado) ─────────────────
  const buildSimpleHtml = (qrDataUrl, pubUrl) => {
    const grouped = {};
    selectedProducts.forEach(p => { (grouped[p.routine] = grouped[p.routine] || []).push(p); });
    const rows = QR_ROUTINE_ORDER.filter(c => grouped[c]).map(cat => `
      <div style="font-size:10px;color:${QR_PINK_STRONG};font-weight:700;text-transform:uppercase;letter-spacing:0.6px;margin:14px 0 6px">${cat}</div>
      ${grouped[cat].map(p => {
        const imgSrc = (p.image && !p.image.startsWith('http')) ? `${QR_SERVER_BASE}/dermo-ati/${p.image}` : p.image;
        return `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid rgba(212,84,138,0.15)">
          <img src="${imgSrc}" style="width:48px;height:48px;object-fit:cover;border-radius:8px;border:1px solid #f0d6e2" onerror="this.style.display='none'">
          <div><div style="font-size:13px;font-weight:600;color:#1f1220">${p.name}</div><div style="font-size:11px;color:#6b7280">${p.brand}</div></div>
        </div>`;
      }).join("")}`).join("");
    const date = new Date().toLocaleDateString("es-BO", { day: "2-digit", month: "long", year: "numeric" });
    const problemsHtml = concerns.length
      ? concerns.map(c => {
          const sv = levels[c.level - 1];
          return `<span style="background:${sv.color}22;border:1px solid ${sv.color}80;color:${sv.color};padding:3px 10px;border-radius:20px;font-size:11px;font-weight:700">${c.label} · ${sv.level} (${sv.label})</span>`;
        }).join("")
      : `<span style="background:#fdf0f6;border:1px solid #f3d3e4;color:${QR_PINK_STRONG};padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600">Rutina esencial</span>`;
    const qrSection = qrDataUrl ? `
      <div style="text-align:center;margin-top:20px;padding:16px;background:#fdf0f6;border-radius:12px;border:1px solid #f3d3e4">
        <img src="${qrDataUrl}" style="width:110px;height:110px">
        <p style="margin:8px 0 0;font-size:11px;color:${QR_PINK_STRONG};font-weight:700">Escanea para ver tu rutina digital</p>
      </div>` : "";
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Rutina ${patient.name} — NUBA</title>
<style>body{font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;margin:0;padding:24px;color:#1f2937;font-size:13px;max-width:640px;margin:0 auto}</style></head>
<body>
<div style="border-bottom:3px solid ${QR_PINK};padding-bottom:12px;margin-bottom:16px">
  <h1 style="font-size:22px;margin:0;color:${QR_PINK_STRONG}">NUBA</h1>
  <p style="margin:2px 0 0;font-size:11px;color:#6b7280">Rutina de skincare personalizada · ${date}</p>
</div>
<div style="background:#fdf0f6;border-radius:14px;padding:14px 16px;margin-bottom:14px;border:1px solid #f3d3e4">
  <h2 style="margin:0;font-size:17px;color:#1f1220">${patient.name}</h2>
  <p style="margin:3px 0 8px;color:#6b7280;font-size:12px">${patient.age} años${patient.phone ? ` · ${patient.phone}` : ""}${patient.sucursal ? ` · ${patient.sucursal}` : ""}</p>
  <div style="display:flex;flex-wrap:wrap;gap:6px">${problemsHtml}</div>
</div>
${rows}
${qrSection}
<div style="background:#fef9c3;border-radius:10px;padding:10px 14px;margin-top:18px;font-size:11px;color:#854d0e;border:1px solid #fde68a">
  ⚠️ Recomendación general según lo registrado por la vendedora. Consulta con un especialista dermatológico para diagnóstico y tratamiento personalizados.
</div>
</body></html>`;
  };

  const generateQR = (url) => new Promise((resolve) => {
    const div = document.createElement("div");
    div.style.cssText = "position:fixed;left:-9999px;top:-9999px";
    document.body.appendChild(div);
    try {
      new QRCode(div, { text: url, width: 200, height: 200, correctLevel: QRCode.CorrectLevel.M });
      setTimeout(() => {
        const img = div.querySelector("img"); const canvas = div.querySelector("canvas");
        const dataUrl = img?.src || canvas?.toDataURL("image/png") || null;
        document.body.removeChild(div);
        resolve(dataUrl);
      }, 400);
    } catch (e) { try { document.body.removeChild(div); } catch (_) {} resolve(null); }
  });

  const saveToServer = async (html, filename) => {
    try {
      const res = await fetch(QR_SERVER_BASE + "/api/rutinas/guardar-html", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ htmlContent: html, filename, patientData: patient })
      });
      const data = await res.json();
      return data.success ? data.url : null;
    } catch (e) { return null; }
  };

  const handleCrearRutina = async () => {
    setShowPreview(true);
    setExporting(true);
    try {
      const uuid = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random().toString(16).slice(2);
      const filename = `rutina_${uuid}.html`;
      const origin = QR_SERVER_BASE || window.location.origin;
      const publicUrl = `${origin}/rutinas/${filename}`;
      setSavedUrl(publicUrl);
      await saveToServer(buildSimpleHtml(null, null), filename);
      const qrData = await generateQR(publicUrl);
      setQrImg(qrData);
      const ok = await saveToServer(buildSimpleHtml(qrData, publicUrl), filename);
      if (ok) { doneRef.current = true; window.quickDraft?.clear(); }
    } finally { setExporting(false); }
  };

  const S = qrStyles;

  if (showPreview) {
    return (
      <div style={S.container}>
        <div style={S.topBar}>
          <button style={S.iconBtn} onClick={() => setShowPreview(false)}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 4l-6 6 6 6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" /></svg>
          </button>
          <h2 style={S.title}>Rutina de {patient.name}</h2>
          <div style={{ width: 36 }}></div>
        </div>
        {exporting ? (
          <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 13 }}>Generando QR y guardando la rutina…</p>
        ) : qrImg && savedUrl ? (
          <div style={{ background: QR_CARD, border: `1px solid ${QR_CARD_BORDER}`, borderRadius: 18, padding: "20px 16px", textAlign: "center" }}>
            <div style={{ fontSize: 12, color: "#34D399", fontWeight: 700, marginBottom: 14 }}>✓ QR generado — la clienta puede escanear</div>
            <div style={{ background: "#fff", borderRadius: 14, padding: 12, display: "inline-block", marginBottom: 12 }}>
              <img src={qrImg} style={{ width: 160, height: 160, display: "block" }} alt="QR rutina" />
            </div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", marginBottom: 16, wordBreak: "break-all" }}>{savedUrl}</div>
            <a href={savedUrl} target="_blank" style={{ ...S.primaryBtn, display: "block", textDecoration: "none", boxSizing: "border-box" }}>Abrir rutina</a>
          </div>
        ) : (
          <p style={{ color: "#F87171", fontSize: 13 }}>No se pudo generar la rutina. Vuelve e intenta de nuevo.</p>
        )}
      </div>
    );
  }

  return (
    <div style={S.container}>
      <div style={S.topBar}>
        <button style={S.iconBtn} onClick={onBack}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 4l-6 6 6 6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" /></svg>
        </button>
        <h2 style={S.title}>✏️+ Crear Rutina Rápida</h2>
        <div style={{ width: 36 }}></div>
      </div>

      <div style={{ background: QR_CARD, border: `1px solid ${QR_CARD_BORDER}`, borderRadius: 14, padding: 14, marginBottom: 18 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: concerns.length ? 12 : 0 }}>
          <div style={{ ...S.thumb, width: 56, height: 56, borderRadius: "50%", color: QR_PINK, fontWeight: 700, fontSize: 20 }}>
            {patient.photo ? <img src={patient.photo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : (patient.name || "?").charAt(0)}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>{patient.name}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>{patient.age} años{patient.phone ? ` · ${patient.phone}` : ""}{patient.sucursal ? ` · ${patient.sucursal}` : ""}</div>
          </div>
        </div>
        {concerns.length > 0 ? (
          <>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.45)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>Diagnóstico registrado</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {concerns.map(c => {
                const sv = levels[c.level - 1];
                return <span key={c.label} style={{ ...S.sevBadge, fontSize: 11, padding: "3px 10px", background: `${sv.color}25`, color: sv.color, border: `1px solid ${sv.color}60` }}>{c.label} · {sv.level} {sv.label}</span>;
              })}
            </div>
          </>
        ) : (
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", marginTop: 10 }}>Sin indicadores marcados: se sugiere una rutina base.</div>
        )}
      </div>

      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>Marcas para mostrar en la rutina</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
        {QR_BRANDS.map(b => (
          <button key={b} onClick={() => toggleBrand(b)}
            style={{ ...S.brandChip, ...(brandFilter.has(b) ? S.brandChipActive : {}) }}>{b}</button>
        ))}
      </div>

      <div style={{ background: QR_CARD, border: `1px solid ${QR_CARD_BORDER}`, borderRadius: 14, padding: 14, marginBottom: 20 }}>
        <div style={{ fontSize: 13, color: "#fff", fontWeight: 600, marginBottom: 4 }}>Agregar productos extra</div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", marginBottom: 10 }}>Si falta algún producto en la recomendación (un producto por etapa), agrégalo aquí.</div>
        <button style={S.outlineBtn} onClick={() => { setModalSearch(""); setShowAddModal(true); }}>+ AGREGAR PRODUCTO</button>
      </div>

      {stages.map(({ stage, candidates, recommended, chosen }) => {
        const covered = chosen ? coveredBy(chosen) : [];
        return (
          <div key={stage} style={{ marginBottom: 14 }}>
            <div style={S.groupHeader}>
              <span style={{ color: QR_PINK, fontWeight: 700, fontSize: 12, letterSpacing: 0.5 }}>{stage}</span>
              {chosen && chosen.code === recommended?.code && <span style={S.sevBadge2}>Recomendado</span>}
              {stage === "ADICIONAL" && !recommended && overrides[stage] === undefined && <span style={S.countBadge}>No necesario</span>}
              <span style={{ marginLeft: "auto" }}></span>
              {chosen && <button style={S.linkBtn} onClick={() => chooseForStage(stage, false)}>Quitar</button>}
              <button style={S.replaceBtn} onClick={() => { setPickSearch(""); setPickStage(stage); }}>{chosen ? "↻ Reemplazar" : "+ Elegir"}</button>
            </div>
            {chosen ? (
              <div style={{ ...S.productCard, ...S.productCardActive, cursor: "default" }}>
                <div style={S.thumb}><ProductImage src={chosen.image} size={72} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>{chosen.name}</div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", margin: "2px 0 6px" }}>MARCA: {chosen.brand}</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                    {covered.length > 0
                      ? covered.map(c => {
                          const sv = levels[c.level - 1];
                          return <span key={c.label} style={{ ...S.pillIndicator, color: sv.color, background: `${sv.color}20` }}>{c.label} · {sv.level}</span>;
                        })
                      : (chosen.indicators || []).slice(0, 3).map(ind => <span key={ind} style={S.pillIndicator}>{ind}</span>)}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ ...S.productCard, cursor: "default", color: "rgba(255,255,255,0.4)", fontSize: 12 }}>Sin producto en esta etapa.</div>
            )}
            {(() => {
              const text = inlineSearch[stage] || "";
              const q = text.trim().toLowerCase();
              const results = q ? allProducts
                .filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.routine.toLowerCase().includes(q))
                .map(p => ({ p, score: scoreOf(p) }))
                .sort((x, y) => ((y.p.routine === stage) - (x.p.routine === stage)) || y.score - x.score)
                .slice(0, 20) : [];
              return (
                <div style={{ marginTop: 4 }}>
                  <input style={{ ...S.input, padding: "10px 14px", fontSize: 13 }} placeholder={`Buscar otro producto para ${stage.toLowerCase()}…`}
                    value={text} onChange={e => setInlineSearch(prev => ({ ...prev, [stage]: e.target.value }))} />
                  {q && (
                    <div style={{ maxHeight: 280, overflowY: "auto", marginTop: 8 }}>
                      {results.length === 0 && <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 12, margin: "4px 0" }}>Sin resultados.</p>}
                      {results.map(({ p }) => (
                        <div key={p.code} style={{ ...S.productCard, marginBottom: 6 }}
                          onClick={() => { chooseForStage(p.routine, p.code); setInlineSearch(prev => ({ ...prev, [stage]: "" })); }}>
                          <div style={S.thumb}><ProductImage src={p.image} size={56} /></div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>{p.name}</div>
                            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.45)" }}>{p.brand} · {p.routine}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        );
      })}

      {pickStage && (() => {
        const st = stages.find(x => x.stage === pickStage);
        const q = pickSearch.trim().toLowerCase();
        // Sin texto: alternativas de la etapa. Con texto: busca en todo el catálogo
        // y el producto elegido se coloca en su propia etapa.
        const list = allProducts.filter(p => q || p.routine === pickStage)
          .map(p => ({ p, score: scoreOf(p) }))
          .filter(({ p }) => !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.routine.toLowerCase().includes(q))
          .sort((x, y) => (q && (x.p.routine === pickStage) !== (y.p.routine === pickStage)) ? (x.p.routine === pickStage ? -1 : 1) : y.score - x.score);
        return (
          <div style={{ position: "fixed", inset: 0, zIndex: 9000, background: QR_BG, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderBottom: `1px solid ${QR_CARD_BORDER}` }}>
              <button onClick={() => setPickStage(null)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}>✕</button>
              <span style={{ flex: 1, color: "#fff", fontWeight: 700, fontSize: 14 }}>Reemplazar · {pickStage}</span>
            </div>
            <div style={{ padding: 12 }}>
              <input style={S.input} placeholder="Buscar en todo el catálogo (nombre, marca, etapa)…" value={pickSearch} onChange={e => setPickSearch(e.target.value)} />
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "0 12px 12px" }}>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: 0.5, margin: "0 0 8px" }}>{q ? `Resultados (${list.length})` : `Alternativas para ${pickStage} (${list.length})`}</div>
              {list.length === 0 && <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 13 }}>Sin resultados.</p>}
              {list.map(({ p, score }) => {
                const isCurrent = stages.some(x => x.chosen?.code === p.code);
                const cov = coveredBy(p);
                return (
                  <div key={p.code} style={{ ...S.productCard, ...(isCurrent ? S.productCardActive : {}) }} onClick={() => { chooseForStage(p.routine, p.code); setPickStage(null); }}>
                    <div style={S.thumb}><ProductImage src={p.image} size={56} /></div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>{p.name}{isCurrent ? "  ✓" : ""}</div>
                      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.45)" }}>{p.brand}{q ? ` · ${p.routine}` : ""}{score > 0 ? ` · cubre ${cov.map(c => c.label).join(", ")}` : ""}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {showAddModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 9000, background: QR_BG, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderBottom: `1px solid ${QR_CARD_BORDER}` }}>
            <button onClick={() => setShowAddModal(false)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}>✕</button>
            <span style={{ flex: 1, color: "#fff", fontWeight: 700, fontSize: 14 }}>Agregar producto</span>
          </div>
          <div style={{ padding: 12 }}>
            <input style={S.input} placeholder="Buscar producto o marca…" value={modalSearch} onChange={e => setModalSearch(e.target.value)} />
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "0 12px 12px" }}>
            {extraProducts.map(p => (
              <div key={p.code} style={{ ...S.productCard, ...(extras[p.code] ? S.productCardActive : {}) }} onClick={() => toggleExtra(p.code)}>
                <div style={{ ...S.checkbox, ...(extras[p.code] ? S.checkboxActive : {}) }}>{extras[p.code] ? "✓" : ""}</div>
                <div style={S.thumb}><ProductImage src={p.image} size={56} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>{p.name}</div>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.45)" }}>{p.brand} · {p.routine}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ padding: 12 }}>
            <button style={S.primaryBtn} onClick={() => setShowAddModal(false)}>Listo</button>
          </div>
        </div>
      )}

      <div style={{ height: 90 }}></div>
      <div style={S.bottomBar}>
        <button style={S.textBtn} onClick={onBack}>CANCELAR</button>
        <button style={S.outlineBtnSm} onClick={clearSelection}>LIMPIAR</button>
        <button style={S.outlineBtnSm} onClick={resetRecommendation}>RECOMENDAR</button>
        <button style={S.primaryBtnSm} onClick={handleCrearRutina} disabled={selectedCount === 0}>CREAR RUTINA ({selectedCount})</button>
      </div>
    </div>
  );
};

const qrStyles = {
  container: { minHeight: "100%", background: QR_BG, padding: "0 16px 16px" },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0" },
  iconBtn: { background: "none", border: "none", cursor: "pointer", padding: 4 },
  title: { margin: 0, fontSize: 16, fontWeight: 700, color: "#fff" },
  brandChip: { padding: "7px 14px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.55)", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
  brandChipActive: { border: `1px solid ${QR_PINK}`, background: "rgba(212,84,138,0.18)", color: "#fff" },
  outlineBtn: { padding: "10px 16px", borderRadius: 10, border: `1.5px solid ${QR_PINK}`, background: "transparent", color: QR_PINK, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" },
  groupHeader: { width: "100%", boxSizing: "border-box", display: "flex", alignItems: "center", gap: 10, background: "rgba(212,84,138,0.1)", border: `1px solid ${QR_CARD_BORDER}`, borderRadius: 12, padding: "10px 14px", marginBottom: 8, cursor: "pointer", fontFamily: "inherit" },
  sevBadge2: { fontSize: 10, fontWeight: 700, borderRadius: 10, padding: "2px 8px", background: "rgba(52,211,153,0.15)", color: "#34D399", border: "1px solid rgba(52,211,153,0.4)" },
  replaceBtn: { background: "rgba(212,84,138,0.15)", border: `1px solid ${QR_PINK}`, borderRadius: 8, color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", padding: "4px 10px" },
  linkBtn: { background: "none", border: "none", color: QR_PINK, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", padding: "2px 4px" },
  countBadge: { fontSize: 10, color: "#fff", background: "rgba(212,84,138,0.35)", borderRadius: 10, padding: "2px 8px" },
  sevBadge: { fontSize: 10, fontWeight: 700, borderRadius: 10, padding: "2px 8px" },
  productCard: { display: "flex", alignItems: "flex-start", gap: 12, background: QR_CARD, border: `1px solid rgba(255,255,255,0.08)`, borderRadius: 14, padding: 12, marginBottom: 8, cursor: "pointer" },
  productCardActive: { border: `1.5px solid ${QR_PINK}`, background: "rgba(212,84,138,0.1)" },
  checkbox: { width: 20, height: 20, borderRadius: 6, border: "1.5px solid rgba(255,255,255,0.3)", flexShrink: 0, marginTop: 2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#fff" },
  checkboxActive: { background: QR_PINK, border: `1.5px solid ${QR_PINK}` },
  thumb: { width: 56, height: 56, borderRadius: 10, overflow: "hidden", background: "rgba(255,255,255,0.05)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" },
  pillRoutine: { fontSize: 10, fontWeight: 700, color: "#38BDF8", background: "rgba(56,189,248,0.12)", borderRadius: 8, padding: "2px 8px" },
  pillIndicator: { fontSize: 10, color: "#c084fc", background: "rgba(192,132,252,0.12)", borderRadius: 8, padding: "2px 8px" },
  input: { width: "100%", padding: "12px 14px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit" },
  bottomBar: { position: "fixed", left: 0, right: 0, bottom: 0, display: "flex", gap: 8, alignItems: "center", padding: "12px 16px", background: "#1c1118", borderTop: `1px solid ${QR_CARD_BORDER}` },
  textBtn: { background: "none", border: "none", color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", padding: "10px 6px" },
  outlineBtnSm: { padding: "10px 12px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.2)", background: "transparent", color: "rgba(255,255,255,0.7)", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" },
  primaryBtnSm: { flex: 1, padding: "12px", borderRadius: 10, border: "none", background: `linear-gradient(135deg,${QR_PINK},${QR_PINK_STRONG})`, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" },
  primaryBtn: { width: "100%", padding: "14px", borderRadius: 12, border: "none", background: `linear-gradient(135deg,${QR_PINK},${QR_PINK_STRONG})`, color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", textAlign: "center" }
};

window.QuickRoutineCreator = QuickRoutineCreator;
