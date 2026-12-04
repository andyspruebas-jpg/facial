// Canonical jclx metric codes expected in a complete GetReportResultItemNew response.
// Empirically derived from live upstream calls (2026-07-21), not a documented upstream spec —
// re-verify against a real report if the upstream ever changes its metric set.
//
//   sc.ScoresSc: 1003 Arrugas, 1004 Textura, 1006 Mancha de color, 1007 Manchas UV,
//                1008 Pigmento, 1015 Sensibilidad
//   bc.ScoresBc: 1000 Sebo t, 1001 Sebo u, 1010 Poro, 1011 Puntos Negros,
//                1012 Acné, 1013 Acné UV, 1014 Color de piel, 1018 Porfirina
export const CANONICAL_JCLX_CODES = [
  '1003', '1004', '1006', '1007', '1008', '1015',
  '1000', '1001', '1010', '1011', '1012', '1013', '1014', '1018',
]
