// Patient Registration + Camera + Analysis Questions
const SUCURSALES_CHAVEZ = ["F Chavez Montenegro", "F Chavez Camacho", "F Chavez Achumani"];
const SUCURSALES_NUBA = ["Cinebol", "Comercio", "Los Pinos", "Megacenter", "Multicine", "Prado", "Shopping Norte", "San Miguel", "Sopocachi", "Beni", "Equipetrol", "Velarde", "Ventura", "America", "San Martin", "25 Mayo"];
const ALL_SUCURSALES = [...SUCURSALES_NUBA, ...SUCURSALES_CHAVEZ];

const PatientForm = ({ onNext, onBack, userSala, theme }) => {
  const accent = theme?.accent || "#E879F9";
  const accent2 = theme?.accent2 || "#FBBF24";
  const sucursales = userSala === "chavez" ? SUCURSALES_CHAVEZ : userSala === "nuba" ? SUCURSALES_NUBA : ALL_SUCURSALES;

  // Use refs to avoid Android keyboard dismiss on re-render
  const nameRef = React.useRef(null);
  const ageRef = React.useRef(null);
  const phoneRef = React.useRef(null);

  const [skinColor, setSkinColor] = React.useState("Media");
  const [sucursal, setSucursal] = React.useState(sucursales[0]);
  const [errors, setErrors] = React.useState({});

  const handleSubmit = () => {
    const name = nameRef.current?.value?.trim() || "";
    const age = ageRef.current?.value || "";
    const phone = phoneRef.current?.value?.trim() || "";
    const e = {};
    if (!name) e.name = "Requerido";
    const ageNum = parseInt(age);
    if (!age || isNaN(ageNum) || ageNum < 1 || ageNum > 100) e.age = "Edad válida (1-100)";
    const phoneDigits = phone.replace(/\D/g, "");
    if (!phone || phoneDigits.length < 7 || phoneDigits.length > 8) e.phone = "Debe tener 7 u 8 dígitos";
    setErrors(e);
    if (Object.keys(e).length === 0) {
      onNext({ name, age, phone, skinColor, sucursal });
    }
  };

  return (
    <div style={formStyles.container}>
      <div style={formStyles.topBar}>
        <button style={formStyles.backBtn} onClick={onBack}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 4l-6 6 6 6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>
        </button>
        <h2 style={formStyles.title}>Nueva Paciente</h2>
        <div style={{width:36}}></div>
      </div>
      <div style={formStyles.step}>
        <div style={formStyles.stepDot}></div>
        <span style={formStyles.stepText}>Paso 1 de 3 · Datos de la paciente</span>
      </div>

      <div style={formStyles.field}>
        <label style={formStyles.label}>Nombre completo</label>
        <input
          ref={nameRef}
          style={{...formStyles.input, ...(errors.name ? {borderColor:"#F87171"} : {})}}
          type="text"
          placeholder="María López"
          defaultValue=""
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="words"
          spellCheck="false"
          onChange={() => setErrors(e => ({...e, name: null}))}
        />
        {errors.name && <span style={formStyles.err}>{errors.name}</span>}
      </div>

      <div style={formStyles.field}>
        <label style={formStyles.label}>Edad</label>
        <input
          ref={ageRef}
          style={{...formStyles.input, ...(errors.age ? {borderColor:"#F87171"} : {})}}
          type="number"
          placeholder="28"
          inputMode="numeric"
          defaultValue=""
          onChange={() => setErrors(e => ({...e, age: null}))}
        />
        {errors.age && <span style={formStyles.err}>{errors.age}</span>}
      </div>

      <div style={formStyles.field}>
        <label style={formStyles.label}>Número de celular</label>
        <input
          ref={phoneRef}
          style={{...formStyles.input, ...(errors.phone ? {borderColor:"#F87171"} : {})}}
          type="tel"
          placeholder="75213325"
          inputMode="tel"
          defaultValue=""
          autoComplete="tel"
          onChange={() => setErrors(e => ({...e, phone: null}))}
        />
        {errors.phone && <span style={formStyles.err}>{errors.phone}</span>}
      </div>

      <div style={formStyles.field}>
        <label style={formStyles.label}>Sucursal</label>
        <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
          {sucursales.map(s => (
            <button key={s} style={{...formStyles.colorBtn, flex:"none", padding:"10px 14px", ...(sucursal===s ? formStyles.colorActive : {})}} onClick={() => setSucursal(s)}>
              <span>{s}</span>
            </button>
          ))}
        </div>
      </div>

      <div style={formStyles.field}>
        <label style={formStyles.label}>Color de piel</label>
        <div style={formStyles.colorRow}>
          {window.SKIN_COLORS.map(c => (
            <button key={c} style={{...formStyles.colorBtn, ...(skinColor === c ? formStyles.colorActive : {})}} onClick={() => setSkinColor(c)}>
              <div style={{...formStyles.colorSwatch, background: c === "Clara" ? "#FDDEB5" : c === "Media" ? "#C4956A" : "#6B3E26"}}></div>
              <span>{c}</span>
            </button>
          ))}
        </div>
      </div>

      <button style={{...formStyles.nextBtn, background: `linear-gradient(135deg, ${accent}, ${accent2})`}} onClick={handleSubmit}>Continuar</button>
    </div>
  );
};

const formStyles = {
  container: { minHeight: "100%", background: "#0F0B1E", padding: "0 16px 40px" },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0" },
  backBtn: { background: "none", border: "none", cursor: "pointer", padding: 4 },
  title: { margin: 0, fontSize: 17, fontWeight: 600, color: "#fff" },
  step: { display: "flex", alignItems: "center", gap: 8, marginBottom: 24 },
  stepDot: { width: 8, height: 8, borderRadius: "50%", background: "var(--accent)" },
  stepText: { fontSize: 12, color: "rgba(255,255,255,0.5)" },
  field: { marginBottom: 20 },
  label: { display: "block", fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 },
  input: { width: "100%", padding: "14px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: 15, outline: "none", boxSizing: "border-box", fontFamily: "inherit" },
  err: { fontSize: 11, color: "#F87171", marginTop: 4, display: "block" },
  colorRow: { display: "flex", gap: 10 },
  colorBtn: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "14px 8px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)", cursor: "pointer", color: "rgba(255,255,255,0.6)", fontSize: 13, fontFamily: "inherit" },
  colorActive: { borderColor: "var(--accent-border)", background: "var(--accent-bg)", color: "var(--accent)" },
  colorSwatch: { width: 32, height: 32, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.2)" },
  nextBtn: { width: "100%", padding: "14px", borderRadius: 12, border: "none", color: "#0F0B1E", fontSize: 16, fontWeight: 700, cursor: "pointer", marginTop: 12, fontFamily: "inherit" }
};

// ── FACE-API.JS MODULE-LEVEL INIT ─────────────────────────────────────────────
window._faceApiReady = false;
window._faceApiLandmarkReady = false;
let _faceApiLoading = false;
const _initFaceApi = () => {
  if (window._faceApiReady || _faceApiLoading || typeof faceapi === 'undefined') return;
  _faceApiLoading = true;
  const MODEL_URL = window.location.protocol === 'file:' ? 'models' : '/facedetect/facedetect/models';
  Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL),
  ]).then(() => {
    window._faceApiReady = true;
    window._faceApiLandmarkReady = true;
    _faceApiLoading = false;
  }).catch(() => {
    // Try loading without landmarks if landmark model fails
    Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL),
    ]).then(() => {
      window._faceApiReady = true;
      _faceApiLoading = false;
    }).catch(() => { _faceApiLoading = false; });
  });
};

// ── CAMERA SCREEN ─────────────────────────────────────────────────────────────
const PHOTO_STEPS = [
  { key: "front", label: "FRENTE",   hint: "Mira directo a la cámara, mantén el rostro recto" },
  { key: "left",  label: "IZQ 30°",  hint: "Gira la cabeza ~30° hacia la izquierda" },
  { key: "right", label: "DER 30°",  hint: "Gira la cabeza ~30° hacia la derecha" },
];

const CameraScreen = ({ onCapture, onBack }) => {
  const videoRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const streamRef = React.useRef(null);
  const nativeInputRef = React.useRef(null);
  const nativeInputFrontRef = React.useRef(null);

  const [photoStep, setPhotoStep] = React.useState(0);
  const [collectedPhotos, setCollectedPhotos] = React.useState([]);
  const [collectedFeatures, setCollectedFeatures] = React.useState([]);
  const [captured, setCaptured] = React.useState(null);
  const [mode, setMode] = React.useState("loading");
  const [facingMode, setFacingMode] = React.useState("environment");
  const [faceStatus, setFaceStatus] = React.useState("centering");
  const [faceInfo, setFaceInfo] = React.useState(null);
  const [verifyError, setVerifyError] = React.useState(null);
  const detectIntervalRef = React.useRef(null);
  const skinToneCanvas = React.useRef(document.createElement('canvas'));

  const step = PHOTO_STEPS[photoStep];

  const stopStream = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    if (detectIntervalRef.current) { clearInterval(detectIntervalRef.current); detectIntervalRef.current = null; }
  };

  const detectSkinTone = () => {
    const v = videoRef.current;
    if (!v || v.readyState < 2 || v.videoWidth === 0) return;
    const W = 80, H = 100;
    const c = skinToneCanvas.current;
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const vw = v.videoWidth, vh = v.videoHeight;
    const cx = vw * 0.2, cy = vh * 0.1, cw = vw * 0.6, ch = vh * 0.8;
    ctx.drawImage(v, cx, cy, cw, ch, 0, 0, W, H);
    const px = ctx.getImageData(0, 0, W, H).data;
    let skin = 0;
    for (let i = 0; i < px.length; i += 4) {
      const r = px[i], g = px[i+1], b = px[i+2];
      if (r > 60 && g > 35 && b > 15 &&
          r > b && r > g - 20 &&
          r - b > 20 && r - b < 180 &&
          Math.abs(r - g) < 90) skin++;
    }
    // Raised threshold 0.18→0.25 to reduce false positives
    setFaceStatus(skin / (W * H) > 0.25 ? "detected" : "no_face");
  };

  const startFaceDetection = () => {
    if (typeof FaceDetector !== "undefined") {
      try {
        const detector = new FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
        detectIntervalRef.current = setInterval(async () => {
          if (!videoRef.current || videoRef.current.readyState < 2) return;
          try {
            const faces = await detector.detect(videoRef.current);
            setFaceStatus(faces.length > 0 ? "detected" : "no_face");
            if (faces.length === 0) setFaceInfo(null);
          } catch(e) { detectSkinTone(); }
        }, 600);
        return;
      } catch(e) {}
    }
    if (window._faceApiReady) {
      detectIntervalRef.current = setInterval(async () => {
        if (!videoRef.current || videoRef.current.readyState < 2) return;
        try {
          const result = await faceapi
            .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }))
            .withAgeAndGender();
          if (result) {
            setFaceStatus("detected");
            setFaceInfo({ age: Math.round(result.age), gender: result.gender });
          } else {
            setFaceStatus("no_face");
            setFaceInfo(null);
          }
        } catch(e) { detectSkinTone(); }
      }, 800);
      return;
    }
    // face-api not ready yet — wait and retry, use skin-tone fallback meanwhile
    detectIntervalRef.current = setInterval(() => {
      if (window._faceApiReady) {
        clearInterval(detectIntervalRef.current);
        startFaceDetection();
        return;
      }
      detectSkinTone();
    }, 600);
  };

  const enableTorch = (stream) => {
    try {
      const track = stream.getVideoTracks()[0];
      if (!track) return;
      const caps = track.getCapabilities ? track.getCapabilities() : {};
      if (caps.torch) track.applyConstraints({ advanced: [{ torch: true }] }).catch(() => {});
    } catch(e) {}
  };

  const startStream = (facing) => {
    const fm = facing || facingMode;
    setFaceStatus("centering");
    setFaceInfo(null);
    if (!navigator.mediaDevices?.getUserMedia) { setMode("native"); return; }
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: fm }, width: { ideal: 1280 }, height: { ideal: 720 } }
    }).then(stream => {
      streamRef.current = stream;
      enableTorch(stream);
      setMode("stream");
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        startFaceDetection();
      }, 200);
    }).catch(() => {
      setMode("native");
      setTimeout(() => nativeInputRef.current?.click(), 100);
    });
  };

  React.useEffect(() => {
    _initFaceApi();
    startStream("environment");
    return () => stopStream();
  }, []);

  const takePhoto = () => {
    if (faceStatus !== "detected") return;
    const v = videoRef.current, c = canvasRef.current;
    if (!v || !c) return;
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0);
    setCaptured(c.toDataURL("image/jpeg", 0.85));
    stopStream();
  };

  const handleNativeFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = ev => setCaptured(ev.target.result);
    r.readAsDataURL(f);
    e.target.value = "";
  };

  const retake = () => {
    setCaptured(null);
    setVerifyError(null);
    if (mode === "native") setTimeout(() => nativeInputRef.current?.click(), 100);
    else startStream(facingMode);
  };

  const confirmPhoto = async () => {
    if (!captured) return;
    setMode("verifying");
    setVerifyError(null);
    const features = await window.extractPhotoFeaturesForML(captured);
    if (features && features.noFace) {
      setVerifyError("No se detectó un rostro. Asegúrate de que tu cara esté visible y bien iluminada.");
      setMode("stream");
      startStream(facingMode);
      return;
    }
    const newPhotos = [...collectedPhotos, captured];
    const newFeatures = [...collectedFeatures, features];
    if (photoStep < PHOTO_STEPS.length - 1) {
      setCollectedPhotos(newPhotos);
      setCollectedFeatures(newFeatures);
      setPhotoStep(photoStep + 1);
      setCaptured(null);
      setVerifyError(null);
      startStream(facingMode);
    } else {
      onCapture(newPhotos, newFeatures);
    }
  };

  const handleBack = () => {
    stopStream();
    if (photoStep > 0) {
      const prev = photoStep - 1;
      setPhotoStep(prev);
      setCollectedPhotos(p => p.slice(0, prev));
      setCollectedFeatures(p => p.slice(0, prev));
      setCaptured(null);
      setVerifyError(null);
      startStream(facingMode);
    } else {
      onBack();
    }
  };

  const flipCamera = () => {
    if (mode === "native") {
      const next = facingMode === "environment" ? "user" : "environment";
      setFacingMode(next);
      setTimeout(() => (next === "user" ? nativeInputFrontRef : nativeInputRef).current?.click(), 100);
      return;
    }
    stopStream();
    const next = facingMode === "environment" ? "user" : "environment";
    setFacingMode(next);
    startStream(next);
  };

  const guideColor = faceStatus === "detected" ? "#34D399" : faceStatus === "no_face" ? "#F87171" : "rgba(232,121,249,0.7)";
  const hint = captured ? "¿La foto es clara?"
    : mode === "native" ? "Toca para abrir la cámara"
    : faceStatus === "detected" ? "✓ Rostro detectado — toca para capturar"
    : faceStatus === "no_face" ? "No se detecta rostro — ajusta tu posición"
    : "Iniciando cámara...";

  const GuideOverlay = () => {
    if (step.key === "front") {
      return <div style={{...camStyles.faceGuide, borderColor: guideColor}}></div>;
    }
    const isLeft = step.key === "left";
    return (
      <div style={{position:"relative",width:"60%",height:"75%",display:"flex",alignItems:"center",justifyContent:"center"}}>
        <div style={{
          width:"100%", height:"100%", borderRadius:"50%",
          border: `2.5px solid ${guideColor}`,
          boxShadow: "0 0 0 9999px rgba(0,0,0,0.45)",
          transform: isLeft ? "translateX(-10%)" : "translateX(10%)",
          transition: "border-color 0.3s"
        }} />
        <div style={{
          position:"absolute", bottom:-32, left:"50%", transform:"translateX(-50%)",
          color: guideColor, fontSize:20, fontWeight:700, whiteSpace:"nowrap",
          textShadow:"0 1px 4px rgba(0,0,0,0.8)"
        }}>
          {isLeft ? "← Izquierda" : "Derecha →"}
        </div>
      </div>
    );
  };

  return (
    <div style={camStyles.container}>
      <input ref={nativeInputRef} type="file" accept="image/*" capture="environment" style={{display:"none"}} onChange={handleNativeFile} />
      <input ref={nativeInputFrontRef} type="file" accept="image/*" capture="user" style={{display:"none"}} onChange={handleNativeFile} />

      <div style={camStyles.topBar}>
        <button style={camStyles.backBtn} onClick={handleBack}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 4l-6 6 6 6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>
        </button>
        <h2 style={camStyles.title}>Captura Facial</h2>
        {!captured ? (
          <button style={camStyles.flipBtn} onClick={flipCamera}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M3 8a8 8 0 0114.5-2.5M19 14a8 8 0 01-14.5 2.5" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M19 8l1.5-2.5L18 7M3 14l-1.5 2.5L4 15" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="11" cy="11" r="2.5" fill="rgba(255,255,255,0.7)"/>
            </svg>
          </button>
        ) : <div style={{width:36}}></div>}
      </div>

      {/* Step progress */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:8,height:8,borderRadius:"50%",background:"#FBBF24"}}></div>
          <span style={{fontSize:12,color:"rgba(255,255,255,0.5)"}}>Foto {photoStep+1} de 3 · <span style={{color:"var(--accent)",fontWeight:600}}>{step.label}</span></span>
        </div>
        <div style={{display:"flex",gap:5}}>
          {PHOTO_STEPS.map((s, i) => (
            <div key={i} style={{
              width: i === photoStep ? 22 : 8, height:8, borderRadius:4,
              background: i < photoStep ? "#34D399" : i === photoStep ? "var(--accent)" : "rgba(255,255,255,0.15)",
              transition:"all 0.3s"
            }} />
          ))}
        </div>
      </div>

      {/* Angle instruction */}
      <div style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:10,padding:"7px 12px",marginBottom:10,fontSize:12,color:"rgba(255,255,255,0.65)",textAlign:"center"}}>
        {step.hint}
      </div>

      {/* Thumbnails of already-captured photos */}
      {collectedPhotos.length > 0 && (
        <div style={{display:"flex",gap:8,marginBottom:8,alignItems:"center"}}>
          {collectedPhotos.map((p, i) => (
            <div key={i} style={{position:"relative",flexShrink:0}}>
              <img src={p} style={{width:44,height:44,borderRadius:8,objectFit:"cover",border:"2px solid #34D399"}} alt="" />
              <div style={{position:"absolute",top:-5,right:-5,width:16,height:16,borderRadius:"50%",background:"#34D399",display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,color:"#000",fontWeight:700}}>✓</div>
            </div>
          ))}
          <div style={{width:44,height:44,borderRadius:8,border:`2px dashed ${guideColor}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,color:guideColor,fontWeight:700,flexShrink:0}}>
            {photoStep+1}
          </div>
          <span style={{fontSize:11,color:"rgba(255,255,255,0.4)",flex:1}}>{photoStep+1 < 3 ? `${3-photoStep-1} foto${3-photoStep-1!==1?"s":""} más` : "Última foto"}</span>
        </div>
      )}

      <div style={camStyles.viewfinder}>
        {captured ? (
          <img src={captured} style={camStyles.preview} alt="Captura" />
        ) : mode === "stream" ? (
          <>
            <video ref={videoRef} style={{...camStyles.video, transform: facingMode === "user" ? "scaleX(-1)" : "none"}} autoPlay playsInline muted></video>
            <div style={camStyles.overlay}>
              <GuideOverlay />
              {faceStatus === "detected" && (
                <div style={{position:"absolute",bottom:20,left:"50%",transform:"translateX(-50%)",display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
                  {faceInfo && (
                    <div style={{background:"rgba(0,0,0,0.65)",border:"1px solid rgba(52,211,153,0.4)",borderRadius:16,padding:"3px 12px",fontSize:11,color:"#34D399",fontWeight:600,whiteSpace:"nowrap"}}>
                      {faceInfo.age} años · {faceInfo.gender === "male" ? "Hombre" : "Mujer"}
                    </div>
                  )}
                  <div style={{background:"rgba(52,211,153,0.2)",border:"1px solid #34D399",borderRadius:20,padding:"4px 14px",fontSize:12,color:"#34D399",fontWeight:600,whiteSpace:"nowrap"}}>
                    ✓ Rostro detectado
                  </div>
                </div>
              )}
              {faceStatus === "no_face" && (
                <div style={{position:"absolute",bottom:20,left:"50%",transform:"translateX(-50%)",background:"rgba(248,113,113,0.2)",border:"1px solid #F87171",borderRadius:20,padding:"4px 14px",fontSize:12,color:"#F87171",fontWeight:600,whiteSpace:"nowrap"}}>
                  ✗ Sin rostro detectado
                </div>
              )}
            </div>
          </>
        ) : mode === "native" ? (
          <div style={camStyles.nativeBox}>
            <div style={{fontSize:48,marginBottom:12}}>📷</div>
            <p style={{color:"rgba(255,255,255,0.7)",fontSize:14,textAlign:"center",fontWeight:600}}>{step.label}</p>
            <p style={{color:"rgba(255,255,255,0.4)",fontSize:12,textAlign:"center",marginTop:4}}>{step.hint}</p>
          </div>
        ) : (
          <div style={{...camStyles.nativeBox}}>
            <div style={{width:32,height:32,borderRadius:"50%",border:"3px solid var(--accent)",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}></div>
          </div>
        )}
        <canvas ref={canvasRef} style={{display:"none"}}></canvas>
      </div>

      <p style={camStyles.hint}>{verifyError || hint}</p>

      {mode === "verifying" ? (
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,padding:"14px 0"}}>
          <div style={{width:22,height:22,borderRadius:"50%",border:"3px solid var(--accent)",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}></div>
          <span style={{color:"rgba(255,255,255,0.7)",fontSize:14,fontWeight:500}}>Verificando rostro...</span>
        </div>
      ) : captured ? (
        <div style={camStyles.btnRow}>
          <button style={camStyles.retakeBtn} onClick={retake}>Repetir</button>
          <button style={camStyles.confirmBtn} onClick={confirmPhoto}>
            {photoStep < PHOTO_STEPS.length - 1 ? "Siguiente →" : "Confirmar"}
          </button>
        </div>
      ) : mode === "stream" ? (
        <button
          style={{...camStyles.captureBtn, opacity: faceStatus === "detected" ? 1 : 0.4}}
          onClick={() => { if (faceStatus === "detected") takePhoto(); }}
        >
          <div style={{...camStyles.captureBtnInner, background: faceStatus === "detected" ? "linear-gradient(135deg,var(--accent),var(--accent2))" : "rgba(255,255,255,0.3)"}}></div>
        </button>
      ) : mode === "native" ? (
        <button style={camStyles.nativeBtn} onClick={() => nativeInputRef.current?.click()}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{marginRight:8}}><circle cx="10" cy="11" r="4" stroke="currentColor" strokeWidth="1.5"/><path d="M2 8c0-1.1.9-2 2-2h1.5l1-2h7l1 2H16a2 2 0 012 2v7a2 2 0 01-2 2H4a2 2 0 01-2-2V8z" stroke="currentColor" strokeWidth="1.5"/></svg>
          Abrir cámara — {step.label}
        </button>
      ) : null}
    </div>
  );
};

const camStyles = {
  container: { minHeight: "100%", background: "#0F0B1E", padding: "0 16px 40px", display: "flex", flexDirection: "column" },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0" },
  backBtn: { background: "none", border: "none", cursor: "pointer", padding: 4 },
  title: { margin: 0, fontSize: 17, fontWeight: 600, color: "#fff" },
  step: { display: "flex", alignItems: "center", gap: 8, marginBottom: 16 },
  stepDot: { width: 8, height: 8, borderRadius: "50%", background: "#FBBF24" },
  stepText: { fontSize: 12, color: "rgba(255,255,255,0.5)" },
  viewfinder: { position: "relative", width: "100%", aspectRatio: "3/4", borderRadius: 20, overflow: "hidden", background: "#000", marginBottom: 16, flex: "0 0 auto" },
  video: { width: "100%", height: "100%", objectFit: "cover" },
  flipBtn: { background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 10, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0 },
  preview: { width: "100%", height: "100%", objectFit: "cover" },
  overlay: { position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" },
  faceGuide: { width: "60%", height: "75%", borderRadius: "50%", border: "2.5px solid rgba(232,121,249,0.7)", boxShadow: "0 0 0 9999px rgba(0,0,0,0.45)", transition: "border-color 0.3s" },
  hint: { textAlign: "center", color: "rgba(255,255,255,0.6)", fontSize: 13, marginBottom: 16 },
  captureBtn: { width: 72, height: 72, borderRadius: "50%", border: "3px solid rgba(255,255,255,0.8)", background: "transparent", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "opacity 0.3s" },
  captureBtnInner: { width: 58, height: 58, borderRadius: "50%" },
  btnRow: { display: "flex", gap: 12 },
  retakeBtn: { flex: 1, padding: "14px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.2)", background: "transparent", color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
  confirmBtn: { flex: 1, padding: "14px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,var(--accent),var(--accent2))", color: "#0F0B1E", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" },
  nativeBox: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", padding: 24 },
  nativeBtn: { width: "100%", padding: "16px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,var(--accent),var(--accent2))", color: "#0F0B1E", fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center" }
};

// ── QUESTIONS SCREEN ──────────────────────────────────────────────────────────
// Shows questions while dermo API fetches in background
const QuestionsScreen = ({ onComplete, onBack, dermoFetchPromise }) => {
  const questions = window.ANALYSIS_QUESTIONS;
  const [currentQ, setCurrentQ] = React.useState(0);
  const [answers, setAnswers] = React.useState({});
  const [animating, setAnimating] = React.useState(false);

  const q = questions[currentQ];
  const progress = ((currentQ + 1) / questions.length) * 100;

  const answer = (val) => {
    setAnimating(true);
    const newAnswers = {...answers, [q.id]: val};
    setAnswers(newAnswers);
    setTimeout(() => {
      if (currentQ < questions.length - 1) {
        setCurrentQ(currentQ + 1);
      } else {
        onComplete(newAnswers);
      }
      setAnimating(false);
    }, 300);
  };

  return (
    <div style={qStyles.container}>
      <div style={qStyles.topBar}>
        <button style={qStyles.backBtn} onClick={() => currentQ > 0 ? setCurrentQ(currentQ - 1) : onBack()}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 4l-6 6 6 6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>
        </button>
        <h2 style={qStyles.title}>Análisis</h2>
        <span style={qStyles.counter}>{currentQ + 1}/{questions.length}</span>
      </div>
      <div style={qStyles.step}>
        <div style={{...qStyles.stepDot, background: "#34D399"}}></div>
        <span style={qStyles.stepText}>Paso 3 de 3 · Preguntas de diagnóstico</span>
      </div>

      <div style={qStyles.progressBar}>
        <div style={{...qStyles.progressFill, width: `${progress}%`}}></div>
      </div>

      <div style={{...qStyles.card, opacity: animating ? 0 : 1, transform: animating ? "translateX(20px)" : "none", transition: "all 0.25s ease"}}>
        <p style={qStyles.question}>{q.text}</p>
        {q.type === "yesno" ? (
          <div style={qStyles.optionRow}>
            <button style={{...qStyles.optionBtn, ...(answers[q.id] === true ? qStyles.optionActive : {})}} onClick={() => answer(true)}>Sí</button>
            <button style={{...qStyles.optionBtn, ...(answers[q.id] === false ? qStyles.optionActive : {})}} onClick={() => answer(false)}>No</button>
          </div>
        ) : (
          <div style={qStyles.choiceCol}>
            {q.options.map((opt, i) => (
              <button key={i} style={{...qStyles.choiceBtn, ...(answers[q.id] === opt ? qStyles.optionActive : {})}} onClick={() => answer(opt)}>{opt}</button>
            ))}
          </div>
        )}
      </div>

      <div style={qStyles.dotsRow}>
        {questions.map((_, i) => (
          <div key={i} style={{...qStyles.dot, background: i < currentQ ? "var(--accent)" : i === currentQ ? "var(--accent2)" : "rgba(255,255,255,0.15)"}}></div>
        ))}
      </div>
    </div>
  );
};

const qStyles = {
  container: { minHeight: "100%", background: "#0F0B1E", padding: "0 16px 40px" },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0" },
  backBtn: { background: "none", border: "none", cursor: "pointer", padding: 4 },
  title: { margin: 0, fontSize: 17, fontWeight: 600, color: "#fff" },
  counter: { fontSize: 13, color: "rgba(255,255,255,0.4)", fontWeight: 600 },
  step: { display: "flex", alignItems: "center", gap: 8, marginBottom: 16 },
  stepDot: { width: 8, height: 8, borderRadius: "50%" },
  stepText: { fontSize: 12, color: "rgba(255,255,255,0.5)" },
  progressBar: { height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 2, marginBottom: 32, overflow: "hidden" },
  progressFill: { height: "100%", background: "linear-gradient(90deg,var(--accent),var(--accent2))", borderRadius: 2, transition: "width 0.3s ease" },
  card: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "28px 20px" },
  question: { fontSize: 18, fontWeight: 500, color: "#fff", marginTop: 0, marginBottom: 24, lineHeight: 1.4 },
  optionRow: { display: "flex", gap: 12 },
  optionBtn: { flex: 1, padding: "16px", borderRadius: 14, border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.04)", color: "#fff", fontSize: 16, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" },
  optionActive: { borderColor: "var(--accent-border)", background: "var(--accent-bg)", color: "var(--accent)" },
  choiceCol: { display: "flex", flexDirection: "column", gap: 10 },
  choiceBtn: { padding: "16px", borderRadius: 14, border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.04)", color: "#fff", fontSize: 15, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", textAlign: "left", transition: "all 0.2s" },
  dotsRow: { display: "flex", gap: 6, justifyContent: "center", marginTop: 28 },
  dot: { width: 6, height: 6, borderRadius: "50%", transition: "background 0.3s" }
};

// ── ANALYZING SCREEN ──────────────────────────────────────────────────────────
const AnalyzingScreen = ({ photos, photo, answers, age, skinColor, photoFeatures, onComplete, onBack, dermoFetchPromise }) => {
  const [displayPct, setDisplayPct] = React.useState(0);
  const [phase, setPhase] = React.useState("Iniciando análisis...");
  const [error, setError] = React.useState(null);
  const targetRef = React.useRef(0);
  const doneRef = React.useRef(false);
  const completedRef = React.useRef(false);

  // Smooth animation: moves toward target, minimum 0.25%/tick so bar always moves
  React.useEffect(() => {
    if (error) return;
    const id = setInterval(() => {
      setDisplayPct(prev => {
        const target = targetRef.current;
        if (prev >= target) return prev;
        const diff = target - prev;
        const step = Math.max(0.25, diff * 0.07);
        return Math.min(prev + step, target);
      });
    }, 50);
    return () => clearInterval(id);
  }, [error]);

  const finish = React.useCallback((result) => {
    if (completedRef.current) return;
    completedRef.current = true;
    targetRef.current = 100;
    setDisplayPct(100);
    setTimeout(() => onComplete(result), 350);
  }, [onComplete]);

  // If a real per-patient ML report (fetched from the moment the patient form was
  // submitted) resolved in time, it wins over the local kNN estimate — real
  // measured metrics beat "closest match in a static dataset". Bounded by a short
  // grace period so a slow/unreachable upstream never blocks the result the user
  // already waited ~20-35s (the kNN pipeline's own duration) for.
  const withDermoReport = React.useCallback(async (baseResult) => {
    if (!dermoFetchPromise) return baseResult;
    try {
      const dermoData = await Promise.race([
        dermoFetchPromise,
        new Promise(resolve => setTimeout(() => resolve(null), 4000)),
      ]);
      if (dermoData && dermoData.report) {
        const dermoParsed = window.parseDermoReport(dermoData.report, answers || {}, age || 25);
        return { ...baseResult, ...dermoParsed };
      }
    } catch (e) {
      console.warn('[AnalyzingScreen] dermoFetchPromise error:', e);
    }
    return baseResult;
  }, [dermoFetchPromise, answers, age]);

  React.useEffect(() => {
    if (doneRef.current) return;
    doneRef.current = true;

    // Safety: force complete after 65s in case of hang
    const safety = setTimeout(async () => {
      if (!completedRef.current && !error) {
        const fallback = window.generateAnalysis(answers || {}, skinColor || "Media", age || 25);
        finish(await withDermoReport(fallback));
      }
    }, 65000);

    const photosArr = photos || (photo ? [photo] : []);
    window.runMLAnalysis(
      photosArr,
      answers || {},
      age || 25,
      skinColor || "Media",
      ({ label, pct }) => {
        setPhase(label);
        targetRef.current = pct;
      },
      photoFeatures
    ).then(async result => {
      clearTimeout(safety);
      finish(await withDermoReport(result));
    }).catch(async err => {
      clearTimeout(safety);
      if (err.message === 'NO_FACE_DETECTED') {
        setError("No se detectó un rostro en la fotografía. Por favor, vuelve a tomar la foto asegurándote de que tu rostro esté centrado y bien iluminado.");
      } else {
        console.error('[AnalyzingScreen] runMLAnalysis error:', err);
        const fallback = window.generateAnalysis(answers || {}, skinColor || "Media", age || 25);
        finish(await withDermoReport(fallback));
      }
    });

    return () => clearTimeout(safety);
  }, []);

  // Error state — no face detected
  if (error) {
    return (
      <div style={analyzingStyles.container}>
        <div style={analyzingStyles.inner}>
          <div style={{width:80,height:80,borderRadius:"50%",background:"rgba(248,113,113,0.15)",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:8}}>
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <circle cx="20" cy="20" r="16" stroke="#F87171" strokeWidth="2" strokeDasharray="4 3"/>
              <line x1="14" y1="14" x2="26" y2="26" stroke="#F87171" strokeWidth="2" strokeLinecap="round"/>
              <line x1="26" y1="14" x2="14" y2="26" stroke="#F87171" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <h3 style={{color:"#F87171",fontSize:18,fontWeight:700,textAlign:"center",margin:"8px 0"}}>Rostro no detectado</h3>
          <p style={{color:"rgba(255,255,255,0.6)",fontSize:13,textAlign:"center",lineHeight:1.5,margin:"0 0 24px"}}>{error}</p>
          <button
            style={{width:"100%",padding:"14px",borderRadius:12,border:"none",background:"linear-gradient(135deg,var(--accent),var(--accent2))",color:"#0F0B1E",fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}
            onClick={() => {
              // Navigate back to camera
              if (onBack) onBack();
              else window.history.back();
            }}
          >Volver a tomar foto</button>
        </div>
      </div>
    );
  }

  const pct = Math.round(displayPct);
  const circumference = 2 * Math.PI * 54;
  const dashOffset = circumference * (1 - displayPct / 100);

  return (
    <div style={analyzingStyles.container}>
      <div style={analyzingStyles.inner}>
        {/* Circular progress ring */}
        <div style={analyzingStyles.ringWrap}>
          <svg width="128" height="128" viewBox="0 0 128 128" style={{transform:"rotate(-90deg)"}}>
            <circle cx="64" cy="64" r="54" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="8"/>
            <circle
              cx="64" cy="64" r="54" fill="none"
              stroke="url(#analyzeGrad)" strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{transition:"stroke-dashoffset 0.1s linear"}}
            />
            <defs>
              <linearGradient id="analyzeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--accent)"/>
                <stop offset="100%" stopColor="var(--accent2)"/>
              </linearGradient>
            </defs>
          </svg>
          <div style={analyzingStyles.pctLabel}>{pct}<span style={{fontSize:20,fontWeight:500}}>%</span></div>
        </div>

        {/* Phase label */}
        <p style={analyzingStyles.phaseLabel}>{phase}</p>

        {/* Linear progress bar */}
        <div style={analyzingStyles.barWrap}>
          <div style={{...analyzingStyles.barFill, width: `${displayPct}%`}}></div>
        </div>

        {/* Footer note */}
        <p style={analyzingStyles.footer}>Analizando con {(window.DERMO_ML_DATA||[]).length || 164} casos clínicos reales · análisis de imagen pixel a pixel</p>
      </div>
    </div>
  );
};

const analyzingStyles = {
  container: {
    minHeight: "100%",
    background: "#0F0B1E",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0 32px"
  },
  inner: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 24,
    width: "100%",
    maxWidth: 360
  },
  ringWrap: {
    position: "relative",
    width: 128,
    height: 128,
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  pctLabel: {
    position: "absolute",
    fontSize: 28,
    fontWeight: 700,
    color: "#fff",
    letterSpacing: -1,
    display: "flex",
    alignItems: "flex-end",
    gap: 1
  },
  phaseLabel: {
    fontSize: 17,
    fontWeight: 600,
    color: "#fff",
    textAlign: "center",
    lineHeight: 1.4,
    minHeight: 48
  },
  barWrap: {
    width: "100%",
    height: 6,
    background: "rgba(255,255,255,0.08)",
    borderRadius: 3,
    overflow: "hidden"
  },
  barFill: {
    height: "100%",
    background: "linear-gradient(90deg, var(--accent), var(--accent2))",
    borderRadius: 3,
    transition: "width 0.1s linear"
  },
  footer: {
    fontSize: 12,
    color: "rgba(255,255,255,0.35)",
    textAlign: "center",
    letterSpacing: 0.2
  }
};

window.PatientForm = PatientForm;
window.CameraScreen = CameraScreen;
window.QuestionsScreen = QuestionsScreen;
window.AnalyzingScreen = AnalyzingScreen;
