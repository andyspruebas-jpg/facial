// Login Screen
const LoginScreen = ({ onLogin }) => {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const handleLogin = () => {
    setError("");
    setLoading(true);
    setTimeout(() => {
      const user = window.USERS[email.toLowerCase().trim()];
      if (user && user.password === password) {
        onLogin({ email: email.toLowerCase().trim(), ...user });
      } else {
        setError("Credenciales incorrectas");
      }
      setLoading(false);
    }, 800);
  };

  return (
    <div style={loginStyles.container}>
      <div style={loginStyles.bgGlow}></div>
      <div style={loginStyles.logoArea}>
        <div style={loginStyles.logoCircle}>
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <path d="M24 4C13 4 6 14 6 24s7 20 18 20 18-10 18-20S35 4 24 4z" stroke="url(#lg)" strokeWidth="2" fill="none"/>
            <ellipse cx="24" cy="20" rx="10" ry="12" stroke="url(#lg)" strokeWidth="1.5" fill="none"/>
            <line x1="14" y1="22" x2="34" y2="22" stroke="url(#lg)" strokeWidth="0.8" opacity="0.5"/>
            <line x1="16" y1="18" x2="32" y2="18" stroke="url(#lg)" strokeWidth="0.8" opacity="0.5"/>
            <line x1="18" y1="26" x2="30" y2="26" stroke="url(#lg)" strokeWidth="0.8" opacity="0.5"/>
            <defs><linearGradient id="lg" x1="0" y1="0" x2="48" y2="48"><stop stopColor="#E879F9"/><stop offset="1" stopColor="#FBBF24"/></linearGradient></defs>
          </svg>
        </div>
        <h1 style={loginStyles.title}>Dermo ATI</h1>
        <p style={loginStyles.subtitle}>Análisis Facial Inteligente</p>
      </div>

      <div style={loginStyles.form}>
        <div style={loginStyles.inputGroup}>
          <label style={loginStyles.label}>Correo electrónico</label>
          <input
            style={loginStyles.input}
            type="email"
            placeholder="correo@ati.com.bo"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleLogin()}
          />
        </div>
        <div style={loginStyles.inputGroup}>
          <label style={loginStyles.label}>Contraseña</label>
          <input
            style={loginStyles.input}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleLogin()}
          />
        </div>
        {error && <p style={loginStyles.error}>{error}</p>}
        <button style={{...loginStyles.btn, opacity: loading ? 0.6 : 1}} onClick={handleLogin} disabled={loading}>
          {loading ? "Ingresando..." : "Ingresar"}
        </button>
      </div>
      <p style={loginStyles.footer}>Sistema DOSPWNRT · v1.0</p>
    </div>
  );
};

const loginStyles = {
  container: { minHeight: "100%", background: "linear-gradient(180deg, #0F0B1E 0%, #1A1035 50%, #0F0B1E 100%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", position: "relative", overflow: "hidden" },
  bgGlow: { position: "absolute", top: "-50%", left: "-50%", width: "200%", height: "200%", background: "radial-gradient(circle at 50% 30%, rgba(232,121,249,0.08) 0%, transparent 50%), radial-gradient(circle at 30% 70%, rgba(251,191,36,0.06) 0%, transparent 40%)", pointerEvents: "none" },
  logoArea: { textAlign: "center", marginBottom: 40, position: "relative", zIndex: 1 },
  logoCircle: { width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg, rgba(232,121,249,0.15), rgba(251,191,36,0.15))", border: "1px solid rgba(232,121,249,0.3)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" },
  title: { fontSize: 28, fontWeight: 700, background: "linear-gradient(135deg, #E879F9, #FBBF24)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", margin: 0, letterSpacing: 1 },
  subtitle: { fontSize: 13, color: "rgba(255,255,255,0.5)", marginTop: 4 },
  form: { width: "100%", maxWidth: 320, position: "relative", zIndex: 1 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 6, display: "block", textTransform: "uppercase", letterSpacing: 0.5 },
  input: { width: "100%", padding: "14px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: 15, outline: "none", boxSizing: "border-box", transition: "border 0.2s", fontFamily: "inherit" },
  btn: { width: "100%", padding: "14px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #E879F9, #FBBF24)", color: "#0F0B1E", fontSize: 16, fontWeight: 700, cursor: "pointer", marginTop: 8, fontFamily: "inherit", letterSpacing: 0.5 },
  error: { color: "#F87171", fontSize: 13, margin: "0 0 8px", textAlign: "center" },
  footer: { position: "absolute", bottom: 20, color: "rgba(255,255,255,0.25)", fontSize: 11, zIndex: 1 }
};

window.LoginScreen = LoginScreen;
