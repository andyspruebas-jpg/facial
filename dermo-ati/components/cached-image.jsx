// CachedImage — rutas locales se renderizan directo; URLs HTTP se cachean en IndexedDB
const CachedImage = ({ src, fallback, style, alt, ...rest }) => {
  const [resolved, setResolved] = React.useState(null);
  const [failed, setFailed] = React.useState(false);
  const prevSrc = React.useRef(null);

  // Si la URL es relativa (imagen local bundleada), renderizar directo sin IndexedDB
  const isLocal = src && !src.startsWith('http') && !src.startsWith('blob:') && !src.startsWith('data:');

  React.useEffect(() => {
    if (!src) { setFailed(true); return; }
    if (isLocal) return; // las locales se manejan en el render directo
    if (src === prevSrc.current) return;
    prevSrc.current = src;
    setResolved(null);
    setFailed(false);
    let cancelled = false;
    window.imageCache.get(src).then(objectUrl => {
      if (cancelled) return;
      if (objectUrl) setResolved(objectUrl);
      else setFailed(true);
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [src, isLocal]);

  if (!src) return fallback || null;

  // Imagen local: renderizar directamente (igual que ProductImage en el catálogo)
  if (isLocal) {
    if (failed) return fallback || null;
    return <img src={src} style={style} alt={alt || ''} {...rest} onError={() => setFailed(true)} />;
  }

  // Imagen remota: usar caché IndexedDB
  if (failed) return fallback || null;
  if (!resolved) return <div style={{ ...style, background: 'rgba(255,255,255,0.04)' }} />;
  return <img src={resolved} style={style} alt={alt || ''} {...rest} onError={() => setFailed(true)} />;
};

window.CachedImage = CachedImage;
