/**
 * ═══════════════════════════════════════════════════════════════════════════
 * SISTEMA DE RECOMENDACIONES MULTI-ATRIBUTO DOSP
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Sistema avanzado que recomienda productos basándose en TODOS los atributos
 * del tipo de piel DOSP (Dry, Oily, Sensitive, Pigmented, Wrinkles, Resistant, Tight, Normal)
 *
 * Ejemplo:
 * - Paciente POSN → Busca productos para: Pigmentada + Oleosa + Sensible + Normal
 * - Paciente PRSW → Busca productos para: Pigmentada + Resistente + Sensible + Wrinkles
 *
 * Resultado: 6-8 productos variados que cubren todos los atributos
 */

// ═══════════════════════════════════════════════════════════════════════════
// TIPOS
// ═══════════════════════════════════════════════════════════════════════════

interface DospAttribute {
  name: string;
  indicators: string[];     // ⭐ NUEVO: Nombres de indicadores (ej: "Arrugas", "Pigmento")
  functions: string[];      // ⭐ NUEVO: Nombres de funciones (ej: "Blanqueamiento", "Control del aceite")
  keywords: string[];       // Keywords para búsqueda en nombre/descripción
  metricNames: string[];    // Nombres de métricas relacionadas
}

interface ProductCandidate {
  product: any;
  score: number;
  matchedAttributes: string[]; // Qué atributos DOSP coinciden
  matchReasons: string[];      // Por qué fue seleccionado
}

// ═══════════════════════════════════════════════════════════════════════════
// CONFIGURACIÓN DE DEBUG
// ═══════════════════════════════════════════════════════════════════════════

const DEBUG_DOSP = true; // Cambiar a false en producción

function debugLog(category: string, ...args: any[]) {
  if (DEBUG_DOSP) {
    console.log(`[RECOMENDACIONES:${category}]`, ...args);
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// MAPEO DOSP → ATRIBUTOS
// ═══════════════════════════════════════════════════════════════════════════

const DOSP_MAPPING: Record<string, DospAttribute> = {
  // ─────────────────────────────────────────────────────────────────────────
  // P - PIGMENTADA (Manchas, pigmentación)
  // ⭐ BUSCA POR: Nombres de indicadores y funciones REALES
  // ─────────────────────────────────────────────────────────────────────────
  P: {
    name: 'Pigmentada',
    indicators: [
      'Pigmento',
      'Color de la piel',
      'Mancha de color',
      'Manchas UV',
      'Contraste'
    ],
    functions: [
      'Blanqueamiento',
      'Realzar el color de la piel',
      'Protector solar'
    ],
    keywords: [
      'pigmento',
      'mancha',
      'manchas',
      'color',
      'vitamina c',
      'manchas oscuras',
      'despigmentante',
      'blanqueamiento',
      'iluminador',
      'luminosidad',
      'tono',
      'protector solar',
      'spf',
      'uniformidad',
      'acido kojico',
      'arbutina',
      'niacinamida',
      'txa',
      'tranexamico'
    ],
    metricNames: ['Pigmento', 'Mancha de color', 'Manchas UV', 'Color de la piel']
  },

  // ─────────────────────────────────────────────────────────────────────────
  // O - OLEOSA (Sebo, acné, grasa)
  // ⭐ BUSCA POR: Nombres de indicadores y funciones REALES
  // ─────────────────────────────────────────────────────────────────────────
  O: {
    name: 'Oleosa',
    indicators: [
      'Sebo t',
      'Sebo u',
      'Poro',
      'Acné',
      'Acné UV',
      'Textura'
    ],
    functions: [
      'Control del aceite',
      'Encogimiento de Poros',
      'Limpieza',
      'Equilibrio agua - aceite',
      'Disipar el acné'
    ],
    keywords: [
      'sebo',
      'oleosa',
      'acne',
      'acné',
      'limpiador',
      'control sebáceo',
      'control del aceite',
      'matificante',
      'purificante',
      'astringente',
      'equilibrio',
      'grasa',
      'poros',
      'acido salicilico',
      'salicilico',
      'limpieza profunda',
      'gel limpiador',
      'espuma',
      'seboregulador'
    ],
    metricNames: ['Sebo t', 'Sebo u', 'Acné', 'Textura', 'Poros']
  },

  // ─────────────────────────────────────────────────────────────────────────
  // S - SENSIBLE (Sensibilidad, irritación)
  // ⭐ BUSCA POR: Nombres de indicadores y funciones REALES
  // ─────────────────────────────────────────────────────────────────────────
  S: {
    name: 'Sensible',
    indicators: [
      'Sensibilidad'
    ],
    functions: [
      'Calmante',
      'Reparación'
    ],
    keywords: [
      'sensible',
      'calmante',
      'reparador',
      'reparacion',
      'suave',
      'delicado',
      'anti irritacion',
      'barrera',
      'protector',
      'centella',
      'aloe',
      'avena',
      'ceramidas',
      'te verde',
      'camomila',
      'hipoalergenico',
      'sin fragancia',
      'pdrn'
    ],
    metricNames: ['Sensibilidad']
  },

  // ─────────────────────────────────────────────────────────────────────────
  // N - NORMAL (Hidratación, mantenimiento)
  // ⭐ BUSCA POR: Nombres de indicadores y funciones REALES
  // ─────────────────────────────────────────────────────────────────────────
  N: {
    name: 'Normal',
    indicators: [
      'Humedad',
      'Textura'
    ],
    functions: [
      'Rehidratación',
      'Hidratación',
      'Equilibrio agua - aceite'
    ],
    keywords: [
      'hidratacion',
      'hidratación',
      'humedad',
      'mantenimiento',
      'balance',
      'equilibrio',
      'tonico',
      'tónico',
      'humectante',
      'agua',
      'rosas',
      'algas marinas',
      'rehidratacion',
      'nutritiva',
      'hidratante'
    ],
    metricNames: ['Textura', 'Humedad']
  },

  // ─────────────────────────────────────────────────────────────────────────
  // W - WRINKLES (Arrugas, envejecimiento)
  // ⭐ BUSCA POR: Nombres de indicadores y funciones REALES
  // ─────────────────────────────────────────────────────────────────────────
  W: {
    name: 'Arrugas',
    indicators: [
      'Arrugas',
      'Textura'
    ],
    functions: [
      'Resistencia a las arrugas',
      'Anti - Envejecimiento',
      'Rejuvenecimiento de la piel'
    ],
    keywords: [
      'arrugas',
      'arruga',
      'antienvejecimiento',
      'anti envejecimiento',
      'anti - envejecimiento',
      'bioretinol',
      'retinol',
      'rejuvenecimiento',
      'antiedad',
      'anti edad',
      'peptidos',
      'colageno',
      'colágeno',
      'firmeza',
      'lifting',
      'tensor',
      'reafirmante',
      'contorno de ojos',
      'acido hialuronico',
      'hialuronico',
      'pdrn'
    ],
    metricNames: ['Arrugas', 'Textura']
  },

  // ─────────────────────────────────────────────────────────────────────────
  // R - RESISTENTE (Firmeza, lifting, elasticidad)
  // ⭐ BUSCA POR: Nombres de indicadores y funciones REALES
  // ─────────────────────────────────────────────────────────────────────────
  R: {
    name: 'Resistente',
    indicators: [
      'Arrugas',
      'Textura'
    ],
    functions: [
      'Resistencia a las arrugas',
      'Rejuvenecimiento de la piel'
    ],
    keywords: [
      'firmeza',
      'lifting',
      'tensor',
      'elasticidad',
      'reafirmante',
      'tonificante',
      'resistente',
      'flacidez',
      'anti flacidez',
      'contorno',
      'reafirmar',
      'tensar'
    ],
    metricNames: ['Textura', 'Arrugas']
  },

  // ─────────────────────────────────────────────────────────────────────────
  // T - TIGHT (Firme, tensión)
  // ⭐ BUSCA POR: Nombres de indicadores y funciones REALES
  // ─────────────────────────────────────────────────────────────────────────
  T: {
    name: 'Firme',
    indicators: [
      'Textura'
    ],
    functions: [
      'Resistencia a las arrugas'
    ],
    keywords: [
      'firme',
      'tension',
      'tensión',
      'tensor',
      'anti flacidez',
      'tonificante',
      'reafirmante',
      'lifting',
      'firming'
    ],
    metricNames: ['Textura']
  },

  // ─────────────────────────────────────────────────────────────────────────
  // D - DRY (Seca, deshidratada)
  // ⭐ BUSCA POR: Nombres de indicadores y funciones REALES
  // ─────────────────────────────────────────────────────────────────────────
  D: {
    name: 'Seca',
    indicators: [
      'Humedad',
      'Textura'
    ],
    functions: [
      'Hidratación',
      'Rehidratación'
    ],
    keywords: [
      'seca',
      'seco',
      'deshidratada',
      'hidratacion',
      'hidratación',
      'nutritiva',
      'nutritivo',
      'reparacion',
      'reparación',
      'acido hialuronico',
      'hialuronico',
      'humectante',
      'bloqueo de agua',
      'rehidratacion',
      'algas marinas',
      'ceramidas',
      'profunda'
    ],
    metricNames: ['Humedad', 'Textura']
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// FUNCIONES AUXILIARES
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Normaliza texto para búsqueda (lowercase, sin acentos)
 */
function normalizeText(text: string): string {
  if (!text || typeof text !== 'string') return '';
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Extrae los atributos individuales del tipo DOSP
 * Ejemplo: "POSN" → ['P', 'O', 'S', 'N']
 */
function parseDospType(dospType: string): string[] {
  if (!dospType || typeof dospType !== 'string') return [];

  return dospType
    .toUpperCase()
    .split('')
    .filter(char => char in DOSP_MAPPING);
}

/**
 * Calcula el score de un producto basándose en múltiples atributos DOSP
 * ⭐ ACTUALIZADO: Usa nombres de atributos (strings) en lugar de códigos
 */
function calculateScore(
  product: any,
  dospAttributes: string[],
  relevantIndicators: Set<string>,   // ⭐ Nombres de indicadores
  relevantKeywords: Set<string>,
  relevantFunctions: Set<string>,    // ⭐ Nombres de funciones
  metricsScores: any[],
  isSensitive: boolean
): number {
  let score = 0;
  const reasons: string[] = [];

  const productName = normalizeText(product.cpmc || '');
  const productDesc = normalizeText(product.cpgx || '');
  const productIndicatorName = normalizeText(product.gszbMc || ''); // ⭐ Nombre del indicador

  // ─────────────────────────────────────────────────────────────────────────
  // PUNTOS BASE
  // ─────────────────────────────────────────────────────────────────────────
  score += 10; // Punto base por ser producto válido
  reasons.push('base +10');

  // ─────────────────────────────────────────────────────────────────────────
  // ⭐ PUNTOS POR INDICADOR (gszbMc - nombre del indicador) - MÁS IMPORTANTE
  // ─────────────────────────────────────────────────────────────────────────
  let indicatorMatched = false;
  relevantIndicators.forEach(indicator => {
    if (productIndicatorName.includes(indicator)) {
      score += 70;
      reasons.push(`indicador exacto +70 ("${indicator}")`);
      indicatorMatched = true;
    }
  });

  // También buscar match con nombres de métricas
  if (!indicatorMatched) {
    dospAttributes.forEach(attr => {
      const attrInfo = DOSP_MAPPING[attr];
      if (attrInfo.metricNames.some(metricName =>
        productIndicatorName.includes(normalizeText(metricName))
      )) {
        score += 60;
        reasons.push(`indicador parcial +60 (${attr})`);
      }
    });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // ⭐ PUNTOS POR FUNCIÓN (en cpmc o cpgx)
  // ─────────────────────────────────────────────────────────────────────────
  let functionMatches = 0;
  relevantFunctions.forEach(func => {
    if (productName.includes(func) || productDesc.includes(func)) {
      score += 50;
      functionMatches++;
      if (functionMatches <= 2) { // Mostrar solo primeros 2 matches
        reasons.push(`función exacta +50 ("${func}")`);
      }
    }
  });

  // ─────────────────────────────────────────────────────────────────────────
  // PUNTOS POR KEYWORDS EN NOMBRE
  // ─────────────────────────────────────────────────────────────────────────
  let keywordMatches = 0;
  relevantKeywords.forEach(keyword => {
    if (productName.includes(keyword)) {
      score += 20;
      keywordMatches++;
      if (keywordMatches <= 3) { // Mostrar solo primeros 3 matches
        reasons.push(`keyword nombre +20 ("${keyword}")`);
      }
    }
  });

  // ─────────────────────────────────────────────────────────────────────────
  // PUNTOS POR KEYWORDS EN DESCRIPCIÓN
  // ─────────────────────────────────────────────────────────────────────────
  let descMatches = 0;
  relevantKeywords.forEach(keyword => {
    if (productDesc.includes(keyword)) {
      score += 15;
      descMatches++;
      if (descMatches <= 2) { // Mostrar solo primeros 2 matches
        reasons.push(`keyword desc +15 ("${keyword}")`);
      }
    }
  });

  // ─────────────────────────────────────────────────────────────────────────
  // AJUSTES PARA PIEL SENSIBLE
  // ─────────────────────────────────────────────────────────────────────────
  if (isSensitive) {
    // Penalizar productos con ingredientes agresivos
    const aggressiveIngredients = /retinol|acido|aha|bha|lha|exfol|peeling/;
    if (aggressiveIngredients.test(productName) || aggressiveIngredients.test(productDesc)) {
      score -= 20;
      reasons.push('NO apto piel sensible -20');
    }

    // Premiar productos suaves
    const gentleIngredients = /calmante|suave|delicado|te verde|aloe|centella|reparador/;
    if (gentleIngredients.test(productName) || gentleIngredients.test(productDesc)) {
      score += 12;
      reasons.push('apto piel sensible +12');
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // PUNTOS POR RELEVANCIA CON MÉTRICAS ALTAS
  // ─────────────────────────────────────────────────────────────────────────
  if (metricsScores && metricsScores.length > 0) {
    metricsScores.forEach(metric => {
      const metricValue = parseFloat(metric.jcz) || 0;
      const metricName = normalizeText(metric.jcmc || '');

      if (metricValue >= 70) {
        // Verificar si el producto es relevante para esta métrica alta
        dospAttributes.forEach(attr => {
          const attrInfo = DOSP_MAPPING[attr];
          if (attrInfo.metricNames.some(mn => normalizeText(mn) === metricName)) {
            score += 25;
            reasons.push(`métrica alta (${metric.jcmc}:${metricValue}) +25`);
          }
        });
      }
    });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // PUNTOS POR CALIDAD DEL PRODUCTO
  // ─────────────────────────────────────────────────────────────────────────
  if (product.cptp && product.cptp.trim()) {
    score += 5;
    reasons.push('tiene imagen +5');
  }

  if (product.cpgx && product.cpgx.trim() && product.cpgx.length > 20) {
    score += 5;
    reasons.push('tiene descripción +5');
  }

  // Guardar razones en el producto (para debugging)
  (product as any)._scoreReasons = reasons;
  (product as any)._score = score;

  return score;
}

/**
 * Identifica qué atributos DOSP coinciden con el producto
 * ⭐ ACTUALIZADO: Usa nombres de atributos (strings) en lugar de códigos
 */
function getMatchedAttributes(product: any, dospAttributes: string[]): string[] {
  const matched: string[] = [];
  const productName = normalizeText(product.cpmc || '');
  const productDesc = normalizeText(product.cpgx || '');
  const productIndicatorName = normalizeText(product.gszbMc || ''); // ⭐ Nombre del indicador

  dospAttributes.forEach(attr => {
    const attrInfo = DOSP_MAPPING[attr];

    // ⭐ Verificar si el NOMBRE del indicador coincide
    const indicatorMatch = attrInfo.indicators.some(indicator =>
      productIndicatorName.includes(normalizeText(indicator))
    );

    if (indicatorMatch) {
      matched.push(attr);
      return;
    }

    // ⭐ Verificar si alguna FUNCIÓN coincide
    const functionMatch = attrInfo.functions.some(func =>
      productName.includes(normalizeText(func)) ||
      productDesc.includes(normalizeText(func))
    );

    if (functionMatch) {
      matched.push(attr);
      return;
    }

    // Verificar si algún keyword coincide
    const keywordMatch = attrInfo.keywords.some(kw =>
      productName.includes(normalizeText(kw)) || productDesc.includes(normalizeText(kw))
    );

    if (keywordMatch) {
      matched.push(attr);
    }
  });

  return matched;
}

// ═══════════════════════════════════════════════════════════════════════════
// FUNCIÓN PRINCIPAL
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Obtiene recomendaciones de productos basándose en TODOS los atributos DOSP
 *
 * @param dospType - Tipo de piel DOSP (ej: "POSN", "PRSW")
 * @param metricsScores - Scores de métricas del análisis
 * @param productCatalog - Catálogo completo de productos
 * @param selectedMetricName - Métrica seleccionada (opcional, para dar prioridad)
 * @returns Array de productos recomendados (6-8 productos)
 */
export function getRecommendationsByDospType(
  dospType: string,
  metricsScores: any[],
  productCatalog: any[],
  selectedMetricName?: string
): any[] {
  debugLog('MAIN', '════════════════════════════════════════════════════════');
  debugLog('MAIN', '🎯 INICIANDO RECOMENDACIÓN MULTI-ATRIBUTO DOSP');
  debugLog('MAIN', `   DOSP Type: ${dospType}`);
  debugLog('MAIN', `   Catálogo: ${productCatalog.length} productos`);
  debugLog('MAIN', `   Métrica seleccionada: ${selectedMetricName || 'ninguna'}`);
  debugLog('MAIN', '════════════════════════════════════════════════════════');

  // ─────────────────────────────────────────────────────────────────────────
  // PASO 1: PARSE DOSP TYPE
  // ─────────────────────────────────────────────────────────────────────────
  const dospAttributes = parseDospType(dospType);

  if (dospAttributes.length === 0) {
    debugLog('MAIN', '⚠️  DOSP type inválido o vacío, usando fallback POSN');
    return [];
  }

  const attributeNames = dospAttributes.map(attr => DOSP_MAPPING[attr].name).join(', ');
  debugLog('MAIN', `   Atributos: ${attributeNames}`);

  // ─────────────────────────────────────────────────────────────────────────
  // PASO 2: RECOPILAR ATRIBUTOS REALES (indicators, functions, keywords)
  // ⭐ NUEVO: Usa NOMBRES de atributos, no códigos numéricos
  // ─────────────────────────────────────────────────────────────────────────
  const relevantIndicators = new Set<string>();   // ⭐ Nombres de indicadores (ej: "Arrugas", "Pigmento")
  const relevantFunctions = new Set<string>();    // ⭐ Nombres de funciones (ej: "Blanqueamiento")
  const relevantKeywords = new Set<string>();
  const isSensitive = dospAttributes.includes('S');

  dospAttributes.forEach(attr => {
    const attrInfo = DOSP_MAPPING[attr];

    // Agregar indicadores REALES (nombres, no códigos)
    attrInfo.indicators.forEach(indicator => relevantIndicators.add(normalizeText(indicator)));

    // Agregar funciones REALES (nombres, no códigos)
    attrInfo.functions.forEach(func => relevantFunctions.add(normalizeText(func)));

    // Agregar keywords
    attrInfo.keywords.forEach(kw => relevantKeywords.add(normalizeText(kw)));
  });

  debugLog('SEARCH', 'Búsqueda multi-atributo iniciada (por ATRIBUTOS REALES)');
  debugLog('SEARCH', `  Indicadores buscados (${relevantIndicators.size}):`, Array.from(relevantIndicators).join(', '));
  debugLog('SEARCH', `  Funciones buscadas (${relevantFunctions.size}):`, Array.from(relevantFunctions).join(', '));
  debugLog('SEARCH', `  Keywords buscadas (${relevantKeywords.size}):`, Array.from(relevantKeywords).slice(0, 10).join(', '), '...');
  debugLog('SEARCH', `  Piel sensible: ${isSensitive ? 'SÍ' : 'NO'}`);

  // ─────────────────────────────────────────────────────────────────────────
  // PASO 3: FILTRAR PRODUCTOS POR ATRIBUTOS REALES
  // ⭐ NUEVO: Busca por nombres de atributos (strings), no códigos
  // ─────────────────────────────────────────────────────────────────────────
  const candidates: ProductCandidate[] = productCatalog
    .filter(p => {
      const productName = normalizeText(p.cpmc || '');
      const productDesc = normalizeText(p.cpgx || '');
      const productIndicatorName = normalizeText(p.gszbMc || ''); // ⭐ Nombre del indicador

      // Match por INDICADOR (gszbMc - nombre del indicador)
      const indicatorMatch = Array.from(relevantIndicators).some(indicator =>
        productIndicatorName.includes(indicator)
      );

      // Match por FUNCIÓN (en cpmc o cpgx)
      const functionMatch = Array.from(relevantFunctions).some(func =>
        productName.includes(func) || productDesc.includes(func)
      );

      // Match por KEYWORDS (en nombre o descripción)
      const keywordMatch = Array.from(relevantKeywords).some(kw =>
        productName.includes(kw) || productDesc.includes(kw)
      );

      return indicatorMatch || functionMatch || keywordMatch;
    })
    .map(product => {
      const score = calculateScore(
        product,
        dospAttributes,
        relevantIndicators,
        relevantKeywords,
        relevantFunctions,
        metricsScores,
        isSensitive
      );

      return {
        product,
        score,
        matchedAttributes: getMatchedAttributes(product, dospAttributes),
        matchReasons: (product as any)._scoreReasons || []
      };
    })
    .filter(c => c.score >= 20) // Threshold mínimo
    .sort((a, b) => b.score - a.score);

  debugLog('SEARCH', `✅ ${candidates.length} productos candidatos encontrados`);

  // ─────────────────────────────────────────────────────────────────────────
  // PASO 4: LOGGING DE SCORES
  // ─────────────────────────────────────────────────────────────────────────
  candidates.slice(0, 15).forEach((c) => {
    debugLog('SCORE', `"${c.product.cpmc}" → ${c.score} puntos`);
    debugLog('SCORE', `  Atributos: [${c.matchedAttributes.join(', ')}]`);
    debugLog('SCORE', `  Razones: ${c.matchReasons.slice(0, 5).join(', ')}`);
  });

  // ─────────────────────────────────────────────────────────────────────────
  // PASO 5: DIVERSIFICAR PRODUCTOS (asegurar cobertura de todos los atributos)
  // ─────────────────────────────────────────────────────────────────────────
  const selectedProducts: any[] = [];
  const usedProductIds = new Set<string>();

  // Primero, tomar al menos 2 productos por cada atributo DOSP para asegurar variedad si se filtra por marca
  dospAttributes.forEach(attr => {
    const attrProducts = candidates.filter(c =>
      c.matchedAttributes.includes(attr) &&
      !usedProductIds.has(c.product.cpxh || c.product.cpmc)
    ).slice(0, 2);

    attrProducts.forEach(attrProduct => {
      selectedProducts.push(attrProduct.product);
      usedProductIds.add(attrProduct.product.cpxh || attrProduct.product.cpmc);
      debugLog('DIVERSITY', `✓ Atributo ${attr} cubierto con: "${attrProduct.product.cpmc}"`);
    });
  });

  // Luego, completar con los productos mejor rankeados (hasta 15 total)
  const targetCount = 15;
  for (const candidate of candidates) {
    if (selectedProducts.length >= targetCount) break;

    const productId = candidate.product.cpxh || candidate.product.cpmc;
    if (!usedProductIds.has(productId)) {
      selectedProducts.push(candidate.product);
      usedProductIds.add(productId);
    }
  }

  debugLog('MAIN', `✅ Candidatos finales: ${selectedProducts.length}`);
  selectedProducts.forEach((p, i) => {
    const candidate = candidates.find(c => c.product === p);
    const attrs = candidate ? `[${candidate.matchedAttributes.join(', ')}]` : '';
    debugLog('MAIN', `   ${i + 1}. "${p.cpmc}" ${attrs}`);
  });
  debugLog('MAIN', '════════════════════════════════════════════════════════\n');

  return selectedProducts;
}

/**
 * Extrae el tipo DOSP de un reporte de análisis
 *
 * @param report - Reporte de análisis de piel
 * @returns Tipo DOSP (ej: "POSN", "PRSW") o null si no se puede determinar
 */
export function extractDospTypeFromReport(report: any): string | null {
  // Buscar en diferentes ubicaciones posibles
  const candidates = [
    report?.pfzlx,
    report?.PfZlx,
    report?.dospType,
    report?.DospType,
    report?.skinType,
    report?.SkinType,
    report?.sc?.pfzlx,
    report?.sc?.PfZlx,
    report?.bc?.pfzlx,
    report?.bc?.PfZlx,
  ];

  for (const candidate of candidates) {
    if (candidate && typeof candidate === 'string' && candidate.length >= 4) {
      debugLog('DOSP', `✅ Tipo DOSP extraído: "${candidate}"`);
      return candidate.toUpperCase();
    }
  }

  debugLog('DOSP', '⚠️  No se pudo extraer tipo DOSP del reporte');
  debugLog('DOSP', '   Estructura del reporte:', Object.keys(report || {}));

  return null;
}
