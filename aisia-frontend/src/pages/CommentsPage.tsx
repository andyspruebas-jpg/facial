import React, { useState } from 'react';
import { submitComment } from '../api/comments';
import { getStoredJgbm, getStoredRybm } from '../utils/auth';

// --- Constants ---
const COMMENT_TYPES = [
  { key: 'system_mgmt', label: 'Gestión del sistema!' },
  { key: 'analysis_failed', label: 'El análisis falló.' },
  { key: 'problem_skin_mismatch', label: "'La piel del problema' no encaja." },
  { key: 'scan_error', label: 'Error de barrido' },
  { key: 'report_summary', label: 'Informe de síntesis' },
  { key: 'basic_analysis_inaccurate', label: 'Análisis básico inexacto' },
  { key: 'others', label: 'Otros (sírvase describirlos en el recuadro de texto)' },
];

const MAX_COMMENT_LENGTH = 1000;

// --- Styles ---
const s = {
  container: {
    padding: '24px',
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    color: '#E0E0E0',
    backgroundColor: 'transparent',
    minHeight: '100vh',
  } as React.CSSProperties,

  header: { marginBottom: '32px' } as React.CSSProperties,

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

  card: {
    backgroundColor: 'rgba(30, 30, 45, 0.6)',
    borderRadius: '16px',
    padding: '32px',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(10px)',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
    maxWidth: '900px',
  } as React.CSSProperties,

  section: {
    marginBottom: '32px',
  } as React.CSSProperties,

  label: {
    display: 'block',
    fontSize: '15px',
    fontWeight: 600,
    color: '#818CF8',
    marginBottom: '16px',
  } as React.CSSProperties,

  chipContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px',
  } as React.CSSProperties,

  chip: (selected: boolean) => ({
    padding: '10px 18px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    backgroundColor: selected ? 'rgba(129, 140, 248, 0.2)' : 'rgba(255, 255, 255, 0.05)',
    color: selected ? '#818CF8' : '#A0A0A0',
    border: `1.5px solid ${selected ? '#818CF8' : 'rgba(255, 255, 255, 0.1)'}`,
    boxShadow: selected ? '0 4px 12px rgba(129, 140, 248, 0.2)' : 'none',
    userSelect: 'none',
  } as React.CSSProperties),

  textarea: {
    width: '100%',
    minHeight: '200px',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    padding: '16px',
    color: '#FFF',
    fontSize: '15px',
    fontFamily: 'inherit',
    lineHeight: '1.6',
    outline: 'none',
    resize: 'vertical',
    transition: 'border-color 0.2s',
  } as React.CSSProperties,

  charCount: (limit: boolean) => ({
    textAlign: 'right',
    fontSize: '12px',
    color: limit ? '#EF4444' : '#666',
    marginTop: '8px',
  } as React.CSSProperties),

  footer: {
    display: 'flex',
    gap: '16px',
    marginTop: '40px',
  } as React.CSSProperties,

  btn: (type: 'primary' | 'secondary', disabled: boolean): React.CSSProperties => {
    const isPrimary = type === 'primary';
    return {
      padding: '12px 32px',
      borderRadius: '12px',
      fontSize: '15px',
      fontWeight: 600,
      cursor: disabled ? 'not-allowed' : 'pointer',
      transition: 'all 0.2s',
      backgroundColor: isPrimary
        ? (disabled ? 'rgba(129, 140, 248, 0.3)' : '#818CF8')
        : 'rgba(255, 255, 255, 0.08)',
      color: isPrimary ? '#FFF' : '#A0A0A0',
      border: isPrimary ? 'none' : '1px solid rgba(255, 255, 255, 0.1)',
      opacity: disabled ? 0.6 : 1,
      boxShadow: isPrimary && !disabled ? '0 4px 14px rgba(129, 140, 248, 0.4)' : 'none',
    };
  },
};

export default function CommentsPage() {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(false);

  const jgbm: string = getStoredJgbm();
  const rybm: string = getStoredRybm();

  const handleTypeClick = (key: string) => {
    setSelectedType(key);
  };

  const handleReset = () => {
    setSelectedType(null);
    setCommentText('');
  };

  const isOthers = selectedType === 'others';
  const isValid = selectedType !== null && (!isOthers || commentText.trim().length > 0);

  const handleConfirm = async () => {
    if (!isValid) return;

    setLoading(true);
    const typeObj = COMMENT_TYPES.find(t => t.key === selectedType);
    const now = new Date();
    const formattedDate = now.toISOString().replace('T', ' ').substring(0, 19);

    const payload = {
      jgbm,
      rybm,
      xtyy: 'Spanish',
      typeKey: selectedType!,
      typeLabel: typeObj?.label || '',
      content: commentText.trim(),
      createdAt: formattedDate,
    };

    try {
      await submitComment(payload);
      alert('¡Gracias por su comentario! Su feedback ha sido enviado correctamente.');
      handleReset();
    } catch (err: any) {
      alert(err.message || 'Error al enviar el comentario.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.container}>
      <header style={s.header}>
        <h1 style={s.title}>Comentarios</h1>
        <p style={s.subtitle}>Gestión de comentarios y feedback de usuarios para la mejora del sistema.</p>
      </header>

      <div style={s.card}>
        {/* Section: Type of Comment */}
        <div style={s.section}>
          <label style={s.label}>* Tipo de comentario</label>
          <div style={s.chipContainer}>
            {COMMENT_TYPES.map((type) => (
              <div
                key={type.key}
                style={s.chip(selectedType === type.key)}
                onClick={() => handleTypeClick(type.key)}
              >
                {type.label}
              </div>
            ))}
          </div>
        </div>

        {/* Section: Text Area */}
        <div style={s.section}>
          <label style={s.label}>
            Comentarios {isOthers && <span style={{ color: '#EF4444' }}>(Requerido)</span>}
          </label>
          <textarea
            style={{
              ...s.textarea,
              borderColor: isOthers && commentText.trim() === '' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(255, 255, 255, 0.1)'
            }}
            placeholder="Siéntase libre de describir su experiencia o informar sobre problemas específicos..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value.slice(0, MAX_COMMENT_LENGTH))}
          />
          <div style={s.charCount(commentText.length >= MAX_COMMENT_LENGTH)}>
            {commentText.length} / {MAX_COMMENT_LENGTH} caracteres
          </div>
        </div>

        {/* Action Buttons */}
        <div style={s.footer}>
          <button
            style={s.btn('primary', !isValid || loading)}
            onClick={handleConfirm}
            disabled={!isValid || loading}
          >
            {loading ? 'Enviando...' : 'Confirmar'}
          </button>
          <button
            style={s.btn('secondary', loading)}
            onClick={handleReset}
            disabled={loading}
          >
            Restablecer
          </button>
        </div>
      </div>
    </div>
  );
}
