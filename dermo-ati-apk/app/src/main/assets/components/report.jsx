// Compute annotation zones using real landmark data when available,
// falling back to proportional estimates based on faceBox only.
// Zones are faceBox-relative % coords (fx, fy, fw, fh).
function getAnnotationZones(metricKey, analysis) {
  const lz = analysis?.landmarkZones;
  const surface = analysis?.surface || {};
  const deep    = analysis?.deep    || {};
  const score   = { ...surface, ...deep }[metricKey] || 0;

  // Helpers: landmark zone or anatomical estimate
  const fh = lz?.forehead       || { fx:8,  fy:16, fw:84, fh:14 };
  const lUE = lz?.leftUnderEye  || { fx:6,  fy:52, fw:30, fh:13 };
  const rUE = lz?.rightUnderEye || { fx:63, fy:52, fw:30, fh:13 };
  const lNL = lz?.leftNasolabial  || { fx:18, fy:58, fw:22, fh:26 };
  const rNL = lz?.rightNasolabial || { fx:60, fy:58, fw:22, fh:26 };

  // Cheeks: below under-eye zones (same x range, shifted down)
  const cheekFy  = lUE.fy + lUE.fh;
  const lCheek   = { fx: Math.max(2, lUE.fx - 3),  fy: cheekFy, fw: Math.max(24, lUE.fw + 6), fh: 22 };
  const rCheek   = { fx: Math.max(2, rUE.fx - 2),  fy: cheekFy, fw: Math.max(24, rUE.fw + 4), fh: 22 };

  const zones = [];

  switch (metricKey) {
    case 'arrugas': {
      // wrSc = real pixel gradient from forehead region (face-api landmark analysis)
      // Only draw wrinkle lines when the photo actually shows texture/gradient there
      const wrSc = lz?.forehead?.wrinkleScore ?? 0;
      const photoConfirmsWrinkles = wrSc > 22;
      if (photoConfirmsWrinkles && score > 25) {
        zones.push({ type:"wrinkle-lines", ...fh, count: wrSc > 55 ? 4 : wrSc > 35 ? 3 : 2 });
      }
      // Nasolabial folds — require strong photo gradient + high metric score
      if (photoConfirmsWrinkles && score > 48) {
        zones.push({ type:"nasolabial", ...lNL, side:"left"  });
        zones.push({ type:"nasolabial", ...rNL, side:"right" });
      }
      // Under-eye dark circles — only when pixel darkScore detects them
      const lDark = lz?.leftUnderEye?.darkScore ?? 0;
      const rDark = lz?.rightUnderEye?.darkScore ?? 0;
      if (lDark > 20) zones.push({ type:"under-eye", ...lUE });
      if (rDark > 20) zones.push({ type:"under-eye", ...rUE });
      break;
    }
    case 'textura': {
      // Only show texture blob if forehead gradient or metric score warrants it
      const wrSc = lz?.forehead?.wrinkleScore ?? 0;
      const midFy = fh.fy + fh.fh;
      if (wrSc > 18 || score > 35) {
        zones.push({ type:"blob", fx:8, fy: midFy, fw:84, fh: Math.min(50, lNL.fy - midFy + lNL.fh) });
      }
      if (wrSc > 30 || score > 45) {
        zones.push({ type:"blob", ...fh });
      }
      break;
    }
    case 'manchaColor': {
      // Gate on photo-detected dark circles and metric score
      const lDarkM = lz?.leftUnderEye?.darkScore ?? 0;
      const rDarkM = lz?.rightUnderEye?.darkScore ?? 0;
      if (score > 30) zones.push({ type:"blob", ...fh });
      if (score > 35) {
        zones.push({ type:"blob", ...lCheek });
        zones.push({ type:"blob", ...rCheek });
      }
      if (lDarkM > 15) zones.push({ type:"under-eye", ...lUE });
      if (rDarkM > 15) zones.push({ type:"under-eye", ...rUE });
      break;
    }
    case 'pigmento': {
      const lDarkP = lz?.leftUnderEye?.darkScore ?? 0;
      const rDarkP = lz?.rightUnderEye?.darkScore ?? 0;
      if (score > 28) {
        zones.push({ type:"blob", ...lCheek });
        zones.push({ type:"blob", ...rCheek });
      }
      if (lDarkP > 12) zones.push({ type:"under-eye", ...lUE });
      if (rDarkP > 12) zones.push({ type:"under-eye", ...rUE });
      break;
    }
    case 'sensibilidad': {
      // Whole face sensitivity zone
      zones.push({ type:"blob", fx:8, fy: fh.fy, fw:84, fh: Math.min(78, (lNL.fy + lNL.fh) - fh.fy + 5) });
      break;
    }
    case 'acne': {
      // T-zone: forehead + nose strip
      const tX = lNL.fx + lNL.fw, tW = rNL.fx - tX;
      const tFy = fh.fy + fh.fh;
      zones.push({ type:"dots", ...fh });
      if (tW > 2) zones.push({ type:"dots", fx: tX, fy: tFy, fw: tW, fh: (lNL.fy + lNL.fh) - tFy });
      if (score > 40) {
        zones.push({ type:"dots", ...lCheek });
        zones.push({ type:"dots", ...rCheek });
      }
      break;
    }
    case 'poros': {
      const tX = lNL.fx + lNL.fw, tW = rNL.fx - tX;
      const tFy = fh.fy + fh.fh;
      zones.push({ type:"dots", ...fh });
      if (tW > 2) zones.push({ type:"dots", fx: tX, fy: tFy, fw: tW, fh: (lNL.fy + lNL.fh) - tFy });
      break;
    }
    case 'puntosNegros': {
      const tX = lNL.fx + lNL.fw, tW = rNL.fx - tX;
      const tFy = fh.fy + fh.fh;
      if (tW > 2) zones.push({ type:"dots", fx: tX, fy: tFy, fw: tW, fh: (lNL.fy + lNL.fh * 1.2) - tFy });
      break;
    }
    case 'colorPiel': {
      zones.push({ type:"blob", fx:5, fy:5, fw:90, fh:88 });
      break;
    }
    default: break;
  }
  return zones;
}

// Convert face-relative zone % to SVG viewBox coords (0-100 space)
function zoneToSvg(z, fb) {
  const xl = fb.x + z.fx * fb.w / 100;
  const yt = fb.y + z.fy * fb.h / 100;
  const pw = z.fw * fb.w / 100;
  const ph = z.fh * fb.h / 100;
  return { xl, yt, pw, ph, cx: xl + pw/2, cy: yt + ph/2 };
}

function renderSvgZone(z, fb, intensity, color, score, idx) {
  const { xl, yt, pw, ph, cx, cy } = zoneToSvg(z, fb);
  const alpha = 0.25 + intensity * 0.45;
  const fid = `f${idx}`;

  if (z.type === "wrinkle-lines") {
    const n = z.count || 3;
    const lines = [];
    for (let i = 0; i < n; i++) {
      const yy = yt + ph * (i + 0.5) / n;
      const curve = ph * 0.12 * (i % 2 === 0 ? 1 : -0.6);
      lines.push(
        <path key={i}
          d={`M${xl + pw*0.03},${yy} Q${cx},${yy - curve} ${xl + pw*0.97},${yy}`}
          stroke={color} strokeWidth={0.9 + intensity * 0.7}
          strokeOpacity={alpha * (i === 0 ? 1 : 0.65)} fill="none" strokeLinecap="round"
        />
      );
    }
    return lines;
  }

  if (z.type === "nasolabial") {
    const isR = z.side === "right";
    const sx = xl + (isR ? pw*0.75 : pw*0.25);
    const sy = yt + ph*0.08;
    const ex = xl + (isR ? pw*0.95 : pw*0.05);
    const ey = yt + ph*0.92;
    const qx = xl + (isR ? pw*1.1 : pw*-0.1);
    const qy = (sy + ey) / 2;
    return (
      <path
        d={`M${sx},${sy} Q${qx},${qy} ${ex},${ey}`}
        stroke={color} strokeWidth={1.3 + intensity}
        strokeOpacity={alpha} fill="none" strokeLinecap="round"
      />
    );
  }

  if (z.type === "blob") {
    const rx = pw * 0.45;
    const ry = ph * 0.45;
    const blur = Math.max(0.8, pw * 0.07);
    return (
      <g key={idx}>
        <defs>
          <filter id={fid}>
            <feGaussianBlur stdDeviation={blur} />
          </filter>
        </defs>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry}
          fill={color} fillOpacity={alpha * 0.5} filter={`url(#${fid})`} />
        <ellipse cx={cx} cy={cy} rx={rx * 0.55} ry={ry * 0.55}
          fill="none" stroke={color} strokeWidth={0.8} strokeOpacity={alpha * 0.8}
          strokeDasharray="2 1.5" filter={`url(#${fid})`} />
      </g>
    );
  }

  if (z.type === "dots") {
    const dots = [];
    const n = Math.ceil(5 + intensity * 7);
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const dx = ((Math.sin(t * 8.1 + idx * 2.3) + 1) / 2) * 0.8 + 0.1;
      const dy = ((Math.cos(t * 6.7 + idx * 1.7) + 1) / 2) * 0.8 + 0.1;
      dots.push(
        <circle key={i}
          cx={xl + dx * pw} cy={yt + dy * ph}
          r={0.5 + intensity * 1.2}
          fill={color} fillOpacity={alpha * 0.85}
        />
      );
    }
    return dots;
  }

  if (z.type === "under-eye") {
    const rx = pw * 0.46;
    const ry = ph * 0.38;
    const blur2 = Math.max(0.6, pw * 0.05);
    return (
      <g key={idx}>
        <defs>
          <filter id={fid}>
            <feGaussianBlur stdDeviation={blur2} />
          </filter>
        </defs>
        <path
          d={`M${cx - rx},${cy} A${rx},${ry} 0 0,1 ${cx + rx},${cy} A${rx*0.7},${ry*0.5} 0 0,0 ${cx - rx},${cy} Z`}
          fill={color} fillOpacity={alpha * 0.55} filter={`url(#${fid})`}
        />
      </g>
    );
  }

  // fallback: soft rect
  return (
    <rect x={xl} y={yt} width={pw} height={ph}
      rx={Math.min(pw * 0.12, 3)} ry={Math.min(ph * 0.12, 3)}
      fill={color} fillOpacity={alpha * 0.28}
      stroke={color} strokeWidth={0.8} strokeOpacity={alpha * 0.6}
    />
  );
}

const FaceAnnotatedPhoto = ({ photo, metricKey, score, color, faceBox, analysis, onZoom }) => {
  const zones = getAnnotationZones(metricKey, analysis);
  const intensity = Math.min(1, score / 80);
  const fb = (faceBox && faceBox.w > 10 && faceBox.h > 10)
    ? faceBox
    : { x: 14, y: 12, w: 72, h: 76 };
  const clipId = `fc-${metricKey}`;

  return (
    <div style={{ position:"relative", width:"100%", height:"100%", borderRadius:12, overflow:"hidden", cursor:"zoom-in" }}
      onClick={() => onZoom && onZoom()}>
      <img src={photo} style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }} alt="" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"
        style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none" }}>
        <defs>
          <clipPath id={clipId}>
            <ellipse cx={fb.x + fb.w / 2} cy={fb.y + fb.h / 2} rx={fb.w * 0.5} ry={fb.h * 0.52} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          {zones.flatMap((z, i) => {
            try { return [].concat(renderSvgZone(z, fb, intensity, color, score, i)); }
            catch(_) { return []; }
          })}
        </g>
      </svg>
      <div style={{
        position:"absolute", bottom:5, left:5, right:5,
        background:"rgba(0,0,0,0.75)", borderRadius:6,
        padding:"2px 6px", textAlign:"center",
        fontSize:8, color, fontWeight:700, letterSpacing:0.3,
        pointerEvents:"none",
      }}>
        {score > 60 ? "⚠ Zona afectada" : score > 35 ? "• Nivel moderado" : "✓ Nivel óptimo"} · 🔍 toca para ampliar
      </div>
    </div>
  );
};

// Full Analysis / Report Screen
const AnalysisReport = ({ patient, analysis, photo, onBack, onRoutine, theme }) => {
  const accent = theme?.accent || "#E879F9";
  const accent2 = theme?.accent2 || "#FBBF24";
  const [tab, setTab] = React.useState("superficie");
  const [selectedMetric, setSelectedMetric] = React.useState(null);
  const [zoomedPhoto, setZoomedPhoto] = React.useState(false);

  const metrics = tab === "superficie" ? window.SURFACE_METRICS : window.DEEP_METRICS;
  const scores = tab === "superficie" ? analysis.surface : analysis.deep;
  const active = selectedMetric || metrics[0].key;
  const activeMetric = metrics.find(m => m.key === active);
  const activeScore = scores[active] || 0;
  const sev = window.SEVERITY_LEVELS.find(s => activeScore >= s.min && activeScore <= s.max);

  const letterNames = { D: "Seca", O: "Oleosa", S: "Sensible", P: "Pigmentada", W: "Arrugada", N: "Normal", R: "Resistente", T: "Firme" };
  const fullType = analysis.type.split("").map(l => letterNames[l]).join(" | ");

  // Generate description based on metric and score
  const getDescription = (key, score) => {
    const svl = window.SEVERITY_LEVELS.find(s => score >= s.min && score <= s.max);
    const descs = {
      arrugas: `Tu piel presenta un nivel ${svl.label.toLowerCase()} en Arrugas (${svl.label}). ${score < 40 ? "Se observan signos menores de alteración que responden favorablemente a la prevención activa." : "Se detectan líneas visibles que requieren tratamiento con retinoides y protección solar estricta."}`,
      textura: `La textura cutánea muestra un nivel ${svl.label.toLowerCase()}. ${score < 40 ? "La superficie es relativamente uniforme con mínimas irregularidades." : "Se observan irregularidades que se beneficiarían de exfoliación regular y tratamientos renovadores."}`,
      manchaColor: `Las manchas de color presentan un nivel ${svl.label.toLowerCase()}. ${score < 40 ? "Pigmentación uniforme con mínimas variaciones." : "Se detectan áreas de hiperpigmentación que requieren ingredientes despigmentantes como niacinamida o vitamina C."}`,
      pigmento: `El pigmento presenta un nivel ${svl.label.toLowerCase()}. ${score < 40 ? "Distribución de melanina equilibrada." : "Distribución irregular de melanina que requiere tratamiento despigmentante."}`,
      sensibilidad: `La sensibilidad muestra un nivel ${svl.label.toLowerCase()}. ${score < 40 ? "Barrera cutánea en buen estado." : "Barrera cutánea comprometida. Se recomienda centella asiática y ceramidas."}`,
      acne: `El acné muestra nivel ${svl.label.toLowerCase()}. ${score < 40 ? "Piel mayormente libre de lesiones activas." : "Se detectan lesiones activas que requieren tratamiento con ácido succínico o BHA."}`,
      poros: `Los poros presentan nivel ${svl.label.toLowerCase()}. ${score < 40 ? "Poros de tamaño normal." : "Poros dilatados visibles. Se recomienda niacinamida y BHA."}`,
      puntosNegros: `Los puntos negros muestran nivel ${svl.label.toLowerCase()}. ${score < 40 ? "Mínima obstrucción." : "Se detectan comedones abiertos. Se recomienda limpieza profunda y BHA."}`,
      colorPiel: `El tono de piel presenta nivel ${svl.label.toLowerCase()}. ${score < 40 ? "Tono uniforme y equilibrado." : "Irregularidades en el tono. Se recomienda vitamina C y protección solar."}`
    };
    return descs[key] || `Nivel ${svl.label.toLowerCase()} detectado.`;
  };

  return (
    <div style={rptStyles.container}>
      {/* Header with patient info */}
      <div style={rptStyles.topBar}>
        <button style={rptStyles.backBtn} onClick={onBack}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 4l-6 6 6 6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>
        </button>
        <h2 style={rptStyles.topTitle}>Informe</h2>
        <div style={{width:36}}></div>
      </div>

      {/* Patient card */}
      <div style={rptStyles.patientCard}>
        <div style={rptStyles.patientPhoto}>
          {photo ? <img src={photo} style={{width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%"}} alt="" /> : <span style={{fontSize:24}}>{patient.name.charAt(0)}</span>}
        </div>
        <div>
          <h3 style={rptStyles.patientName}>{patient.name}</h3>
          <div style={rptStyles.patientTags}>
            <span style={rptStyles.tag}>{patient.age} años</span>
            <span style={rptStyles.tag}>{patient.phone}</span>
            <span style={rptStyles.tag}>{new Date().toISOString().split("T")[0]}</span>
          </div>
        </div>
      </div>

      {/* Skin Age */}
      <div style={rptStyles.ageCard}>
        <h4 style={rptStyles.sectionTitle}>Edad de la Piel</h4>
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:24,marginBottom:12}}>
          <div style={rptStyles.ageCol}>
            <span style={rptStyles.ageLabel}>Edad Real</span>
            <span style={rptStyles.ageNum}>{patient.age}</span>
          </div>
          <span style={rptStyles.vs}>vs</span>
          <div style={rptStyles.ageCol}>
            <span style={rptStyles.ageLabel}>Edad de Piel</span>
            <span style={{...rptStyles.ageNum, color: analysis.skinAge <= patient.age ? "#34D399" : "#F87171"}}>{analysis.skinAge}</span>
          </div>
        </div>
        <div style={rptStyles.ageBar}>
          <div style={{...rptStyles.ageBarFill, width: `${Math.min(100, (analysis.skinAge / (patient.age * 1.5)) * 100)}%`}}></div>
          <div style={{...rptStyles.ageBarDot, left: `${Math.min(100, (patient.age / (patient.age * 1.5)) * 100)}%`}}></div>
        </div>
        <span style={rptStyles.ageBadge}>{analysis.skinAge <= patient.age ? "✅ Igual o menor a tu edad real" : "⚠️ Mayor a tu edad real"}</span>
      </div>

      {/* Skin type summary */}
      <div style={rptStyles.summaryCard}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <h4 style={rptStyles.sectionTitle}>Resumen de Piel</h4>
          <span style={{...rptStyles.ratingBadge, background: analysis.overallRating === "Bueno" ? "rgba(52,211,153,0.15)" : "rgba(251,191,36,0.15)", color: analysis.overallRating === "Bueno" ? "#34D399" : "#FBBF24"}}>{analysis.overallRating}</span>
        </div>
        <div style={rptStyles.typeRow}>
          <div>
            <span style={{fontSize:10,color:"rgba(255,255,255,0.4)"}}>Tipo de Piel</span>
            <div style={{fontSize:24,fontWeight:800,color:"#fff",letterSpacing:4}}>{analysis.type}</div>
            <div style={{fontSize:11,color:"rgba(255,255,255,0.5)"}}>{fullType}</div>
          </div>
          <div style={rptStyles.attrBox}>
            <span style={{fontSize:10,color:"rgba(255,255,255,0.4)"}}>Atributos</span>
            <div style={{display:"flex",flexWrap:"wrap",gap:4,marginTop:4}}>
              {analysis.type.split("").map((l,i) => (
                <span key={i} style={{...rptStyles.attrTag, borderColor: window.SKIN_TYPES[l]?.color}}>{l} · {letterNames[l]}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tab selector */}
      <div style={rptStyles.tabRow}>
        <button style={{...rptStyles.tabBtn, ...(tab === "superficie" ? rptStyles.tabActive : {})}} onClick={() => { setTab("superficie"); setSelectedMetric(null); }}>SUPERFICIE</button>
        <button style={{...rptStyles.tabBtn, ...(tab === "profundas" ? rptStyles.tabActive : {})}} onClick={() => { setTab("profundas"); setSelectedMetric(null); }}>PROFUNDAS</button>
      </div>

      {/* Metric pills */}
      <div style={rptStyles.pillRow}>
        {metrics.map(m => (
          <button key={m.key} style={{...rptStyles.pill, ...(active === m.key ? {background: `${m.color}25`, borderColor: m.color, color: m.color} : {})}} onClick={() => setSelectedMetric(m.key)}>{m.label}</button>
        ))}
      </div>

      {/* Active metric detail */}
      <div style={rptStyles.metricCard}>
        <h4 style={rptStyles.metricTitle}>{activeMetric.label} — Indicadores cuantitativos</h4>
        <div style={{display:"flex", gap: 14, alignItems:"flex-start"}}>
          {photo && (
            <div style={rptStyles.metricPhoto}>
              <FaceAnnotatedPhoto photo={photo} metricKey={active} score={activeScore} color={activeMetric.color} faceBox={analysis.faceBox} analysis={analysis} onZoom={() => setZoomedPhoto(true)} />
            </div>
          )}
          <div style={{flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:6, paddingTop:4}}>
            <ScoreGauge value={activeScore} label={activeMetric.label} color={activeMetric.color} size={118} />
            <div style={{fontSize:10,color:"rgba(255,255,255,0.35)",textAlign:"center",lineHeight:1.3}}>
              Toca las métricas para<br/>ver las zonas afectadas
            </div>
          </div>
        </div>
        <p style={rptStyles.metricDesc}>{getDescription(active, activeScore)}</p>
      </div>

      {/* All metrics grid */}
      <h4 style={{...rptStyles.sectionTitle, marginTop: 20}}>Métricas de informes integrados</h4>
      <div style={rptStyles.metricsGrid}>
        {[...window.SURFACE_METRICS, ...window.DEEP_METRICS].map(m => {
          const sc = {...analysis.surface, ...analysis.deep}[m.key] || 0;
          const sv = window.SEVERITY_LEVELS.find(s => sc >= s.min && sc <= s.max);
          return (
            <div key={m.key} style={rptStyles.miniCard}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                <span style={{fontSize:11,fontWeight:600,color:"#fff"}}>{m.label}</span>
                <span style={{fontSize:9,fontWeight:700,color:"#0F0B1E",background:sv.color,padding:"2px 6px",borderRadius:8}}>{sv.level}</span>
              </div>
              <div style={{height:3,background:"rgba(255,255,255,0.08)",borderRadius:2,overflow:"hidden",marginBottom:4}}>
                <div style={{height:"100%",width:`${sc}%`,background:sv.color,borderRadius:2}}></div>
              </div>
              <span style={{fontSize:9,color:"rgba(255,255,255,0.4)"}}>{sc}/100 · {sv.label}</span>
            </div>
          );
        })}
      </div>

      {/* Create Routine button */}
      <button style={{...rptStyles.routineBtn, background: `linear-gradient(135deg, ${accent}, ${accent2})`}} onClick={onRoutine}>
        Crear Rutina Personalizada
      </button>

      {/* Zoom modal */}
      {zoomedPhoto && photo && (
        <div style={{position:"fixed",inset:0,zIndex:9900,background:"rgba(0,0,0,0.93)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:16}}
          onClick={() => setZoomedPhoto(false)}>
          {/* Mismo aspect-ratio y renderizado que el thumbnail para que los marcadores no se muevan */}
          <div style={{position:"relative",width:"100%",maxWidth:420,aspectRatio:"5/6",borderRadius:16,overflow:"hidden",boxShadow:"0 0 48px rgba(0,0,0,0.8)"}}>
            <img src={photo} style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}} alt="" />
            {(() => {
              const fb = (analysis.faceBox && analysis.faceBox.w > 10) ? analysis.faceBox : { x:14, y:12, w:72, h:76 };
              const intensity = Math.min(1, activeScore / 80);
              return (
                <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"
                  style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none"}}>
                  <defs>
                    <clipPath id="fc-zoom">
                      <ellipse cx={fb.x + fb.w / 2} cy={fb.y + fb.h / 2} rx={fb.w * 0.5} ry={fb.h * 0.52} />
                    </clipPath>
                  </defs>
                  <g clipPath="url(#fc-zoom)">
                    {getAnnotationZones(active, analysis).flatMap((z, i) => {
                      try { return [].concat(renderSvgZone(z, fb, intensity, activeMetric.color, activeScore, i)); }
                      catch(_) { return []; }
                    })}
                  </g>
                </svg>
              );
            })()}
          </div>
          <p style={{color:"rgba(255,255,255,0.5)",fontSize:12,marginTop:14,textAlign:"center"}}>
            {activeMetric.label} · {activeScore}/100 · Toca para cerrar
          </p>
        </div>
      )}
    </div>
  );
};

const rptStyles = {
  container: { minHeight: "100%", background: "#0F0B1E", padding: "0 16px 40px" },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0" },
  backBtn: { background: "none", border: "none", cursor: "pointer", padding: 4 },
  topTitle: { margin: 0, fontSize: 17, fontWeight: 600, color: "#fff" },
  patientCard: { display: "flex", alignItems: "center", gap: 14, padding: "14px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, marginBottom: 16 },
  patientPhoto: { width: 52, height: 52, borderRadius: "50%", background: "var(--accent-bg)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent)", fontWeight: 700, flexShrink: 0, overflow: "hidden" },
  patientName: { margin: 0, fontSize: 16, fontWeight: 600, color: "#fff" },
  patientTags: { display: "flex", gap: 6, marginTop: 4, flexWrap: "wrap" },
  tag: { fontSize: 10, color: "rgba(255,255,255,0.5)", background: "rgba(255,255,255,0.06)", padding: "2px 8px", borderRadius: 10 },
  ageCard: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "16px", marginBottom: 12 },
  sectionTitle: { margin: "0 0 12px", fontSize: 14, fontWeight: 600, color: "#fff" },
  ageRow: { display: "flex", alignItems: "center", justifyContent: "center", gap: 20, marginBottom: 12 },
  ageCol: { textAlign: "center" },
  ageLabel: { fontSize: 11, color: "rgba(255,255,255,0.4)", display: "block" },
  ageNum: { fontSize: 32, fontWeight: 700, color: "#fff" },
  vs: { fontSize: 12, color: "rgba(255,255,255,0.3)", fontWeight: 600 },
  ageBar: { height: 4, background: "linear-gradient(90deg, #34D399, #FBBF24, #F87171)", borderRadius: 2, position: "relative", marginBottom: 10 },
  ageBarFill: { height: "100%", borderRadius: 2 },
  ageBarDot: { position: "absolute", top: -4, width: 12, height: 12, borderRadius: "50%", background: "#60A5FA", border: "2px solid #0F0B1E", transform: "translateX(-50%)" },
  ageBadge: { fontSize: 12, color: "rgba(255,255,255,0.6)", display: "block", textAlign: "center" },
  summaryCard: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "16px", marginBottom: 12 },
  ratingBadge: { fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 20 },
  typeRow: { display: "flex", gap: 16, alignItems: "flex-start" },
  attrBox: { flex: 1 },
  attrTag: { fontSize: 10, color: "rgba(255,255,255,0.6)", border: "1px solid", borderRadius: 8, padding: "3px 8px", display: "inline-block" },
  tabRow: { display: "flex", marginBottom: 12, background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: 3, marginTop: 8 },
  tabBtn: { flex: 1, padding: "10px", borderRadius: 10, border: "none", background: "transparent", color: "rgba(255,255,255,0.4)", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", letterSpacing: 0.5 },
  tabActive: { background: "linear-gradient(135deg, color-mix(in srgb, var(--accent) 30%, transparent), color-mix(in srgb, var(--accent2) 30%, transparent))", color: "#fff" },
  pillRow: { display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 },
  pill: { padding: "6px 12px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.1)", background: "transparent", color: "rgba(255,255,255,0.5)", fontSize: 11, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" },
  metricCard: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "16px", marginBottom: 4 },
  metricTitle: { margin: "0 0 14px", fontSize: 14, fontWeight: 600, color: "#fff" },
  metricPhoto: { width: 148, height: 176, borderRadius: 12, overflow: "hidden", flexShrink: 0, border: "2px solid rgba(255,255,255,0.12)" },
  metricDesc: { fontSize: 12, color: "rgba(255,255,255,0.6)", lineHeight: 1.6, margin: "14px 0 0", textWrap: "pretty" },
  metricsGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 20 },
  miniCard: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 10, padding: "10px" },
  routineBtn: { width: "100%", padding: "14px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, var(--accent), var(--accent2))", color: "#0F0B1E", fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }
};

window.AnalysisReport = AnalysisReport;
