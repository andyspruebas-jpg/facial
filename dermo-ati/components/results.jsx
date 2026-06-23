// Results Screens (AnalyzingScreen is defined in analysis-flow.jsx)

// Gauge component for scores
const ScoreGauge = ({ value, label, color, size }) => {
  const sz = size || 100;
  const r = (sz - 12) / 2;
  const circ = 2 * Math.PI * r;
  const sev = window.SEVERITY_LEVELS.find(s => value >= s.min && value <= s.max);
  const offset = circ - (value / 100) * circ * 0.75;

  return (
    <div style={{ textAlign: "center", width: sz }}>
      <svg width={sz} height={sz} viewBox={`0 0 ${sz} ${sz}`}>
        <circle cx={sz/2} cy={sz/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" strokeDasharray={`${circ * 0.75} ${circ * 0.25}`} strokeLinecap="round" transform={`rotate(135 ${sz/2} ${sz/2})`}/>
        <circle cx={sz/2} cy={sz/2} r={r} fill="none" stroke={color} strokeWidth="6" strokeDasharray={`${circ * 0.75 * value / 100} ${circ}`} strokeLinecap="round" transform={`rotate(135 ${sz/2} ${sz/2})`} style={{transition: "stroke-dasharray 0.8s ease"}}/>
        <text x={sz/2} y={sz/2 - 4} textAnchor="middle" fill="#fff" fontSize={sz > 80 ? 24 : 16} fontWeight="700">{value}</text>
        <text x={sz/2} y={sz/2 + 12} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize={sz > 80 ? 11 : 9}>/100</text>
      </svg>
      {label && <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", marginTop: -4 }}>{label}</div>}
      {sev && <div style={{ fontSize: 10, color: sev.color, fontWeight: 600, marginTop: 2 }}>{sev.label} · Nivel {sev.level}</div>}
    </div>
  );
};

// Skin Type Classification Screen
const SkinTypeScreen = ({ analysis, onContinue, theme }) => {
  const accent = theme?.accent || "#E879F9";
  const accent2 = theme?.accent2 || "#FBBF24";
  const [selectedLetter, setSelectedLetter] = React.useState(analysis.type[0]);
  const typeInfo = window.SKIN_TYPES[selectedLetter];
  const typeLetters = analysis.type.split("");

  const letterNames = { D: "Seca", O: "Oleosa", S: "Sensible", P: "Pigmentada", W: "Arrugada", N: "Normal", R: "Resistente", T: "Firme" };
  const fullDesc = typeLetters.map(l => letterNames[l] || l).join(" | ");

  return (
    <div style={stStyles.container}>
      <div style={stStyles.topBar}>
        <h2 style={stStyles.title}>Clasificación del Tipo de Piel</h2>
        <p style={stStyles.sub}>Sistema DOSPWNRT · 8 Tipos de Piel</p>
      </div>

      <div style={stStyles.typeBox}>
        <span style={stStyles.typeLabel}>TU TIPO DE PIEL:</span>
        <h1 style={stStyles.typeCode}>{analysis.type}</h1>
        <p style={stStyles.typeDesc}>{fullDesc}</p>
      </div>

      <div style={stStyles.lettersRow}>
        {typeLetters.map((l, i) => {
          const info = window.SKIN_TYPES[l];
          return (
            <button key={i} style={{...stStyles.letterCard, ...(selectedLetter === l ? {borderColor: info.color, background: `${info.color}15`} : {})}} onClick={() => setSelectedLetter(l)}>
              <span style={{fontSize: 12}}>{info.icon}</span>
              <span style={{fontSize: 20, fontWeight: 700, color: info.color}}>{l}</span>
              <span style={{fontSize: 10, color: "rgba(255,255,255,0.5)"}}>{info.name.split(" ")[0]}</span>
            </button>
          );
        })}
      </div>

      {typeInfo && (
        <div style={stStyles.detailCard}>
          <span style={{fontSize: 20}}>{typeInfo.icon}</span>
          <h3 style={stStyles.detailName}>{typeInfo.name}</h3>
          <p style={stStyles.detailType}>Tipo {typeInfo.letter}</p>
          <p style={stStyles.detailDesc}>{typeInfo.desc}</p>
        </div>
      )}

      <button style={{...stStyles.continueBtn, background: `linear-gradient(135deg, ${accent}, ${accent2})`}} onClick={onContinue}>Ver Análisis Completo</button>
    </div>
  );
};

const stStyles = {
  container: { minHeight: "100%", background: "#0F0B1E", padding: "20px 16px 40px" },
  topBar: { textAlign: "center", marginBottom: 20 },
  title: { fontSize: 17, fontWeight: 600, color: "#fff", margin: 0 },
  sub: { fontSize: 11, color: "rgba(255,255,255,0.4)", margin: "4px 0 0" },
  typeBox: { textAlign: "center", border: "1px solid rgba(232,121,249,0.3)", borderRadius: 16, padding: "16px", marginBottom: 20, background: "rgba(232,121,249,0.05)" },
  typeLabel: { fontSize: 10, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: 1 },
  typeCode: { fontSize: 36, fontWeight: 800, color: "#fff", margin: "4px 0", letterSpacing: 6 },
  typeDesc: { fontSize: 12, color: "rgba(255,255,255,0.5)", margin: 0 },
  lettersRow: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 20 },
  letterCard: { display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "12px 4px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.03)", cursor: "pointer", fontFamily: "inherit" },
  detailCard: { textAlign: "center", border: "1px solid rgba(251,191,36,0.2)", borderRadius: 16, padding: "20px 16px", marginBottom: 20, background: "rgba(251,191,36,0.03)" },
  detailName: { fontSize: 18, fontWeight: 600, color: "#fff", margin: "8px 0 2px" },
  detailType: { fontSize: 12, color: "rgba(255,255,255,0.4)", margin: "0 0 12px" },
  detailDesc: { fontSize: 13, color: "rgba(255,255,255,0.6)", margin: 0, lineHeight: 1.5, textWrap: "pretty" },
  continueBtn: { width: "100%", padding: "14px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, var(--accent), var(--accent2))", color: "#0F0B1E", fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }
};

// AnalyzingScreen is exported from analysis-flow.jsx — do NOT re-export here
window.ScoreGauge = ScoreGauge;
window.SkinTypeScreen = SkinTypeScreen;

