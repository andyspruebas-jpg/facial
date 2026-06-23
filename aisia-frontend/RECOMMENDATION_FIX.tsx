/**
 * ═══════════════════════════════════════════════════════════════════════════
 * SOLUCIÓN COMPLETA PARA EL SISTEMA DE RECOMENDACIÓN DE PRODUCTOS
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * PROBLEMA: Todos los pacientes ven los MISMOS 4 productos sin importar la métrica
 * SOLUCIÓN: Sistema dinámico que busca por INDICADOR y rankea por RELEVANCIA
 *
 * CAMBIOS PRINCIPALES:
 * 1. Nueva función findProductsByIndicator() - Busca productos por campo gszb
 * 2. scoreProductForMetric() mejorado - Scoring mucho más agresivo para indicador
 * 3. getMetricRecommendationHints() expandido - Keywords específicas por métrica
 * 4. selectRecommendedProductsForMetric() refactorizado - Cantidad variable (2-8)
 * 5. Sistema de debugging completo - Logs detallados activables
 */

// ═══════════════════════════════════════════════════════════════════════════
// CONFIGURACIÓN DE DEBUG
// ═══════════════════════════════════════════════════════════════════════════

const DEBUG_RECOMMENDATIONS = true; // Cambiar a false para desactivar logs

function debugLog(category: string, ...args: any[]) {
  if (DEBUG_RECOMMENDATIONS) {
    console.log(`[RECOMMENDATIONS:${category}]`, ...args);
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// TIPOS (copiar del archivo original si no existen)
// ═══════════════════════════════════════════════════════════════════════════

interface NormalizedRecommendedProduct {
  id: string;
  name: string;
  description: string;
  rating: number;
  image: string;
  efficacy: string;
  efficacyCodes: string;
  indicators: string; // gszbMc - Nombre legible del indicador
  indicatorCodes: string; // gszb - Códigos del indicador (separados por |)
  level: string;
  raw: any;
}

interface PatientRecommendationContext {
  topMetricNames: string[];
  sensitivity: number | null;
  sebum: number | null;
  pigment: number | null;
  acne: number | null;
}

interface RecommendationEfficacyRule {
  jcmc: string; // Nombre de la métrica
  cjcpgx: string; // Códigos de eficacia nivel primario
  zjcpgx: string; // Códigos de eficacia nivel medio
  gjcpgx: string; // Códigos de eficacia nivel avanzado
}

interface ProductMatchScore {
  product: NormalizedRecommendedProduct;
  score: number;
  matchReason: string; // Para debugging
}

// ═══════════════════════════════════════════════════════════════════════════
// 1. NUEVA FUNCIÓN: Buscar productos por INDICADOR
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Busca productos cuyo campo "indicador" (gszb) contenga la métrica especificada
 *
 * @param catalog - Catálogo normalizado de productos
 * @param metricName - Nombre de la métrica (ej: "Arrugas", "Acné")
 * @param threshold - Umbral de similitud (0-1), default 0.5
 * @returns Array de productos que coinciden con la métrica
 */
function findProductsByIndicator(
  catalog: NormalizedRecommendedProduct[],
  metricName: string,
  threshold: number = 0.5
): NormalizedRecommendedProduct[] {
  const normalizedMetricName = normalizeSearchText(metricName);

  debugLog('FILTER', '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  debugLog('FILTER', `Buscando productos para métrica: "${metricName}"`);
  debugLog('FILTER', `Normalizado: "${normalizedMetricName}"`);
  debugLog('FILTER', `Total productos en catálogo: ${catalog.length}`);

  const matched: Array<{ product: NormalizedRecommendedProduct; similarity: number }> = [];

  catalog.forEach((product, index) => {
    // Textos donde buscar el indicador
    const indicatorText = normalizeSearchText(product.indicators); // gszbMc
    const indicatorCodes = normalizeSearchText(product.indicatorCodes); // gszb
    const productName = normalizeSearchText(product.name);
    const efficacyText = normalizeSearchText(product.efficacy);

    // Verificar coincidencias
    let similarity = 0;
    let matchReasons: string[] = [];

    // Match EXACTO en indicador (texto): +1.0
    if (indicatorText === normalizedMetricName) {
      similarity += 1.0;
      matchReasons.push('indicador exacto');
    }
    // Match PARCIAL en indicador (texto): +0.8
    else if (indicatorText.includes(normalizedMetricName)) {
      similarity += 0.8;
      matchReasons.push('indicador contiene métrica');
    }
    // Match en la métrica dentro del indicador: +0.7
    else if (normalizedMetricName && indicatorText.includes(normalizedMetricName.split(' ')[0])) {
      similarity += 0.7;
      matchReasons.push('indicador contiene palabra clave');
    }

    // Match en códigos de indicador (gszb): +0.6
    if (indicatorCodes.includes(normalizedMetricName)) {
      similarity += 0.6;
      matchReasons.push('código indicador coincide');
    }

    // Match en nombre del producto: +0.5
    if (productName.includes(normalizedMetricName)) {
      similarity += 0.5;
      matchReasons.push('nombre contiene métrica');
    }

    // Match en eficacia: +0.3
    if (efficacyText.includes(normalizedMetricName)) {
      similarity += 0.3;
      matchReasons.push('eficacia relacionada');
    }

    // Si supera el threshold, incluir
    if (similarity >= threshold) {
      matched.push({ product, similarity });

      debugLog('FILTER', `  ✓ [${index}] "${product.name}"`);
      debugLog('FILTER', `     Indicador: "${product.indicators}"`);
      debugLog('FILTER', `     Similitud: ${similarity.toFixed(2)} - ${matchReasons.join(', ')}`);
    }
  });

  // Ordenar por similitud (mayor primero)
  matched.sort((a, b) => b.similarity - a.similarity);

  debugLog('FILTER', `✅ Encontrados ${matched.length} productos relevantes`);
  debugLog('FILTER', '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  return matched.map(m => m.product);
}

// ═══════════════════════════════════════════════════════════════════════════
// 2. FUNCIÓN MEJORADA: getMetricRecommendationHints
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Genera hints (palabras clave) específicas para cada métrica
 * Ahora con MUCHAS más keywords y sinónimos
 */
function getMetricRecommendationHints(metricName: string) {
  const normalizedMetric = normalizeSearchText(metricName);

  // Indicador hints: nombre + variaciones
  const indicatorHints: string[] = [metricName];
  const efficacyHints: string[] = [];

  // ────────────────────────────────────────────────────────────────────────
  // ARRUGAS
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('arruga')) {
    indicatorHints.push('arrugas', 'textura', 'envejecimiento');
    efficacyHints.push(
      'resistencia a las arrugas',
      'anti envejecimiento',
      'anti - envejecimiento',
      'rejuvenecimiento',
      'rejuvenecimiento de la piel',
      'antiedad',
      'anti edad',
      'bioretinol',
      'retinol',
      'peptidos',
      'colageno',
      'firmeza',
      'lifting',
      'tensor',
      'reafirmante'
    );
  }

  // ────────────────────────────────────────────────────────────────────────
  // TEXTURA
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('textura')) {
    indicatorHints.push('textura', 'humedad', 'arrugas');
    efficacyHints.push(
      'rehidratacion',
      'rehidratación',
      'hidratacion',
      'hidratación',
      'reparacion',
      'reparación',
      'suavizante',
      'acido hialuronico',
      'ácido hialurónico',
      'hialuronico',
      'hialurónico',
      'humectante',
      'nutritiva'
    );
  }

  // ────────────────────────────────────────────────────────────────────────
  // SENSIBILIDAD
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('sensibil')) {
    indicatorHints.push('sensibilidad', 'rojez', 'irritacion');
    efficacyHints.push(
      'calmante',
      'reparacion',
      'reparación',
      'anti irritacion',
      'anti - irritación',
      'barrera cutanea',
      'barrera cutánea',
      'centella',
      'ceramidas',
      'niacinamida',
      'aloe',
      'avena',
      'proteccion',
      'protección',
      'suave'
    );
  }

  // ────────────────────────────────────────────────────────────────────────
  // MANCHAS / PIGMENTACIÓN
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('pigment') || normalizedMetric.includes('mancha')) {
    indicatorHints.push('manchas', 'pigmentacion', 'pigmentación', 'color de la piel');
    efficacyHints.push(
      'blanqueamiento',
      'realzar el color de la piel',
      'protector solar',
      'despigmentante',
      'anti manchas',
      'anti - manchas',
      'vitamina c',
      'vitamina C',
      'acido kojico',
      'ácido kójico',
      'niacinamida',
      'arbutina',
      'luminosidad',
      'iluminador',
      'uniformidad',
      'spf',
      'proteccion uv',
      'protección UV'
    );
  }

  // ────────────────────────────────────────────────────────────────────────
  // ACNÉ
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('acne') || normalizedMetric.includes('acné')) {
    indicatorHints.push('acne', 'acné', 'sebo', 'poros', 'granos');
    efficacyHints.push(
      'disipar el acne',
      'disipar el acné',
      'control del aceite',
      'limpieza',
      'acido salicilico',
      'ácido salicílico',
      'salicilico',
      'salicílico',
      'anti acne',
      'anti - acné',
      'purificante',
      'astringente',
      'seboregulador',
      'encogimiento de poros',
      'antibacteriano',
      'niacinamida',
      'tea tree',
      'arbol de te',
      'árbol de té'
    );
  }

  // ────────────────────────────────────────────────────────────────────────
  // POROS / PUNTOS NEGROS
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('poro') || normalizedMetric.includes('puntos negros')) {
    indicatorHints.push('poros', 'textura', 'sebo', 'acne');
    efficacyHints.push(
      'encogimiento de poros',
      'limpieza',
      'control del aceite',
      'refinador',
      'astringente',
      'purificante',
      'exfoliante',
      'limpiador profundo',
      'minimizador de poros',
      'matificante',
      'acido salicilico',
      'ácido salicílico',
      'niacinamida'
    );
  }

  // ────────────────────────────────────────────────────────────────────────
  // SEBO / GRASA
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('sebo') || normalizedMetric.includes('grasa')) {
    indicatorHints.push('sebo', 'grasa', 'aceite', 'poros');
    efficacyHints.push(
      'control del aceite',
      'equilibrio agua - aceite',
      'equilibrio agua aceite',
      'limpieza',
      'matificante',
      'seboregulador',
      'purificante',
      'astringente',
      'control de brillo',
      'anti grasa',
      'encogimiento de poros',
      'niacinamida',
      'acido salicilico',
      'ácido salicílico'
    );
  }

  // ────────────────────────────────────────────────────────────────────────
  // PORFIRINA (Acné bacteriano)
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('porfirina')) {
    indicatorHints.push('porfirina', 'acne', 'acné', 'bacteria');
    efficacyHints.push(
      'limpieza',
      'disipar el acne',
      'disipar el acné',
      'control del aceite',
      'antibacteriano',
      'purificante',
      'acido salicilico',
      'ácido salicílico',
      'tea tree',
      'anti bacterias'
    );
  }

  // ────────────────────────────────────────────────────────────────────────
  // HUMEDAD
  // ────────────────────────────────────────────────────────────────────────
  if (normalizedMetric.includes('humedad') || normalizedMetric.includes('hidratacion')) {
    indicatorHints.push('humedad', 'hidratacion', 'hidratación', 'textura');
    efficacyHints.push(
      'rehidratacion',
      'rehidratación',
      'hidratacion',
      'hidratación',
      'bloqueo de agua',
      'reparacion',
      'reparación',
      'acido hialuronico',
      'ácido hialurónico',
      'hialuronico',
      'hialurónico',
      'humectante',
      'nutritiva',
      'algas marinas',
      'ceramidas',
      'glicerina'
    );
  }

  debugLog('HINTS', `Métrica: "${metricName}"`);
  debugLog('HINTS', `  Indicador hints (${indicatorHints.length}):`, indicatorHints);
  debugLog('HINTS', `  Eficacia hints (${efficacyHints.length}):`, efficacyHints.slice(0, 10), '...');

  return { indicatorHints, efficacyHints };
}

// ═══════════════════════════════════════════════════════════════════════════
// 3. FUNCIÓN MEJORADA: scoreProductForMetric
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Calcula un score de relevancia para un producto dado una métrica
 * AHORA con scoring MUCHO más agresivo para el indicador
 */
function scoreProductForMetric(
  product: NormalizedRecommendedProduct,
  metric: any,
  indicatorHints: string[],
  efficacyHints: string[],
  referencedIdKeys: Set<string>,
  referencedNameKeys: Set<string>,
  targetEfficacyCodes: Set<string>,
  secondaryEfficacyCodes: Set<string>,
  patientContext: PatientRecommendationContext
): number {
  let score = 0;
  const reasons: string[] = [];

  const metricNameKey = normalizeSearchText(metric?.jcmc || '');
  const productIdKey = normalizeLookupKey(product.id);
  const productNameKey = normalizeLookupKey(product.name);
  const metricCode = normalizeLookupKey(metric?.jclx);

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR REFERENCIA EN RecommandProjects (API)
  // ────────────────────────────────────────────────────────────────────────
  if (referencedIdKeys.has(productIdKey)) {
    score += 80; // INCREMENTADO de 40 a 80
    reasons.push('+80 referenciado por ID');
  }
  if (referencedNameKeys.has(productNameKey)) {
    score += 50; // INCREMENTADO de 20 a 50
    reasons.push('+50 referenciado por nombre');
  }

  // ────────────────────────────────────────────────────────────────────────
  // TEXTOS BUSCABLES
  // ────────────────────────────────────────────────────────────────────────
  const searchableIndicatorText = normalizeSearchText(
    `${product.indicators} ${product.indicatorCodes} ${product.name}`
  );
  const searchableEfficacyText = normalizeSearchText(
    `${product.efficacy} ${product.efficacyCodes} ${product.description} ${product.name}`
  );
  const productEfficacyCodes = normalizeCodeSet(splitPipeValues(product.efficacyCodes));
  const productIndicatorCodes = normalizeCodeSet(splitPipeValues(product.indicatorCodes));

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR CÓDIGOS DE EFICACIA (de recommendationRules)
  // ────────────────────────────────────────────────────────────────────────
  const hasTargetEfficacy = Array.from(productEfficacyCodes).some((code) =>
    targetEfficacyCodes.has(code)
  );
  const hasSecondaryEfficacy = Array.from(productEfficacyCodes).some((code) =>
    secondaryEfficacyCodes.has(code)
  );

  if (hasTargetEfficacy) {
    score += 60; // INCREMENTADO de 45 a 60
    reasons.push('+60 eficacia objetivo');
  }
  if (hasSecondaryEfficacy) {
    score += 30; // INCREMENTADO de 20 a 30
    reasons.push('+30 eficacia secundaria');
  }

  // ────────────────────────────────────────────────────────────────────────
  // ⭐ PUNTOS POR INDICADOR (GSZB) - CRÍTICO ⭐
  // ────────────────────────────────────────────────────────────────────────
  if (metricCode && productIndicatorCodes.has(metricCode)) {
    score += 150; // ⬆️ MASIVO INCREMENTO de 28 a 150
    reasons.push('+150 código indicador EXACTO');
  }

  // Match EXACTO en nombre de indicador
  const normalizedProductIndicator = normalizeSearchText(product.indicators);
  if (normalizedProductIndicator === metricNameKey) {
    score += 120; // ⬆️ NUEVO: Match exacto en nombre
    reasons.push('+120 indicador EXACTO');
  }

  // Match PARCIAL en indicador (contiene)
  if (metricNameKey && normalizedProductIndicator.includes(metricNameKey)) {
    score += 80; // ⬆️ NUEVO: Match parcial
    reasons.push('+80 indicador CONTIENE métrica');
  }

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR HINTS DE INDICADOR
  // ────────────────────────────────────────────────────────────────────────
  indicatorHints.forEach((hint) => {
    const hintKey = normalizeSearchText(hint);
    if (!hintKey) return;
    if (searchableIndicatorText.includes(hintKey)) {
      score += 25; // INCREMENTADO de 12 a 25
      reasons.push(`+25 hint indicador: "${hint}"`);
    }
  });

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR HINTS DE EFICACIA
  // ────────────────────────────────────────────────────────────────────────
  efficacyHints.forEach((hint) => {
    const hintKey = normalizeSearchText(hint);
    if (!hintKey) return;
    if (searchableEfficacyText.includes(hintKey)) {
      score += 15; // INCREMENTADO de 8 a 15
      reasons.push(`+15 hint eficacia: "${hint}"`);
    }
  });

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR NOMBRE DE PRODUCTO
  // ────────────────────────────────────────────────────────────────────────
  if (metricNameKey && normalizeSearchText(product.name).includes(metricNameKey)) {
    score += 20; // INCREMENTADO de 10 a 20
    reasons.push('+20 nombre contiene métrica');
  }

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS BÁSICOS (imagen, nombre)
  // ────────────────────────────────────────────────────────────────────────
  if (product.image) {
    score += 5; // INCREMENTADO de 2 a 5
    reasons.push('+5 tiene imagen');
  }
  if (product.name) {
    score += 5; // INCREMENTADO de 2 a 5
    reasons.push('+5 tiene nombre');
  }

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR NIVEL vs SEVERIDAD
  // ────────────────────────────────────────────────────────────────────────
  const metricValue = toNumberOrNull(metric?.jcz) || 0;
  const levelText = normalizeSearchText(product.level);

  if (metricValue >= 75 && (levelText.includes('avanz') || levelText === '3')) {
    score += 10; // INCREMENTADO de 4 a 10
    reasons.push('+10 nivel avanzado para severidad alta');
  }
  if (metricValue >= 45 && metricValue < 75 && (levelText.includes('inter') || levelText === '2')) {
    score += 8; // INCREMENTADO de 3 a 8
    reasons.push('+8 nivel intermedio para severidad media');
  }
  if (metricValue < 45 && (levelText.includes('prim') || levelText === '1')) {
    score += 6; // INCREMENTADO de 2 a 6
    reasons.push('+6 nivel primario para severidad baja');
  }

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR CONTEXTO DEL PACIENTE
  // ────────────────────────────────────────────────────────────────────────
  const sensitiveSkin = patientContext.sensitivity !== null && patientContext.sensitivity >= 55;
  const oilySkin = patientContext.sebum !== null && patientContext.sebum >= 55;
  const drySkin = patientContext.sebum !== null && patientContext.sebum <= 35;
  const highPigment = patientContext.pigment !== null && patientContext.pigment >= 55;
  const highAcne = patientContext.acne !== null && patientContext.acne >= 55;

  if (sensitiveSkin) {
    if (/(calmante|reparacion|hidratacion|barrera)/.test(searchableEfficacyText)) {
      score += 12;
      reasons.push('+12 apto para piel sensible');
    }
    if (/(retinol|acido|aha|bha|lha|exfol)/.test(searchableEfficacyText)) {
      score -= 20; // INCREMENTADO penalización de -10 a -20
      reasons.push('-20 NO apto para piel sensible');
    }
  }

  if (oilySkin && /(control del aceite|limpieza|encogimiento de poros|equilibrio agua - aceite)/.test(searchableEfficacyText)) {
    score += 12;
    reasons.push('+12 apto para piel grasa');
  }
  if (oilySkin && /(bloqueo de agua|aceite facial|muy nutritiva)/.test(searchableEfficacyText)) {
    score -= 8;
    reasons.push('-8 NO apto para piel grasa');
  }

  if (drySkin && /(rehidratacion|hidratacion|bloqueo de agua|reparacion)/.test(searchableEfficacyText)) {
    score += 12;
    reasons.push('+12 apto para piel seca');
  }
  if (drySkin && /(control del aceite|matificante|encogimiento de poros)/.test(searchableEfficacyText)) {
    score -= 8;
    reasons.push('-8 NO apto para piel seca');
  }

  if (highPigment && /(blanqueamiento|realzar el color de la piel|protector solar)/.test(searchableEfficacyText)) {
    score += 12;
    reasons.push('+12 apto para pigmentación alta');
  }

  if (highAcne && /(disipar el acne|control del aceite|limpieza)/.test(searchableEfficacyText)) {
    score += 12;
    reasons.push('+12 apto para acné alto');
  }

  // ────────────────────────────────────────────────────────────────────────
  // PUNTOS POR OTRAS MÉTRICAS CRÍTICAS DEL PACIENTE
  // ────────────────────────────────────────────────────────────────────────
  patientContext.topMetricNames.forEach((metricName) => {
    const metricHint = normalizeSearchText(metricName);
    if (metricHint && searchableIndicatorText.includes(metricHint)) {
      score += 8;
      reasons.push(`+8 relevante para "${metricName}"`);
    }
  });

  // ────────────────────────────────────────────────────────────────────────
  // DEBUG LOG
  // ────────────────────────────────────────────────────────────────────────
  if (score > 0) {
    debugLog('SCORE', `"${product.name}" → ${score} puntos`);
    debugLog('SCORE', `  Indicador: "${product.indicators}"`);
    debugLog('SCORE', `  Razones: ${reasons.join(', ')}`);
  }

  return score;
}

// ═══════════════════════════════════════════════════════════════════════════
// 4. FUNCIÓN REFACTORIZADA: selectRecommendedProductsForMetric
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Selecciona productos recomendados para una métrica específica
 * NUEVA LÓGICA:
 * 1. Filtra productos por indicador (gszb)
 * 2. Rankea por score
 * 3. Retorna cantidad VARIABLE (2-8 productos)
 * 4. Si no encuentra, usa fallback ESPECÍFICO
 */
function selectRecommendedProductsForMetric(
  metric: any,
  productCatalog: any[],
  recommendationRules: RecommendationEfficacyRule[],
  allScores: any[],
  fallbackProducts: any[]
): any[] {
  const metricName = metric?.jcmc || 'Desconocido';
  const metricValue = metric?.jcz || 0;
  const metricSeverity = metric?.dlcfgjz || 1;

  debugLog('MAIN', '════════════════════════════════════════════════════════');
  debugLog('MAIN', `🎯 INICIANDO RECOMENDACIÓN`);
  debugLog('MAIN', `   Métrica: "${metricName}"`);
  debugLog('MAIN', `   Valor: ${metricValue}`);
  debugLog('MAIN', `   Severidad: ${metricSeverity}/5`);
  debugLog('MAIN', `   Catálogo: ${productCatalog.length} productos`);
  debugLog('MAIN', '════════════════════════════════════════════════════════');

  // ────────────────────────────────────────────────────────────────────────
  // PASO 1: Normalizar catálogo
  // ────────────────────────────────────────────────────────────────────────
  const normalizedCatalog = productCatalog
    .map((item, index) => normalizeProductRecord(item, index))
    .filter((product): product is NormalizedRecommendedProduct => product !== null);

  debugLog('MAIN', `📦 Catálogo normalizado: ${normalizedCatalog.length} productos`);

  const catalogById = new Map<string, NormalizedRecommendedProduct>();
  const catalogByName = new Map<string, NormalizedRecommendedProduct>();

  normalizedCatalog.forEach((product) => {
    const idKey = normalizeLookupKey(product.id);
    const nameKey = normalizeLookupKey(product.name);
    if (idKey && !catalogById.has(idKey)) catalogById.set(idKey, product);
    if (nameKey && !catalogByName.has(nameKey)) catalogByName.set(nameKey, product);
  });

  // ────────────────────────────────────────────────────────────────────────
  // PASO 2: Extraer productos referenciados por la API (RecommandProjects)
  // ────────────────────────────────────────────────────────────────────────
  const rawReferences = [
    ...toArrayValue(metric?.RecommandProjects),
    ...toArrayValue(metric?.ProductAll),
    ...toArrayValue(metric?.ProductOne),
    ...toArrayValue(metric?.ProductTwo),
    ...toArrayValue(metric?.ProductThree),
  ];

  const referencedProducts = dedupeProducts(
    rawReferences
      .map((item, index) => {
        const normalized = normalizeProductRecord(item, index);
        if (!normalized) return null;

        const fromCatalogById = catalogById.get(normalizeLookupKey(normalized.id)) || null;
        const fromCatalogByName = catalogByName.get(normalizeLookupKey(normalized.name)) || null;
        return mergeProductInfo(normalized, fromCatalogById || fromCatalogByName);
      })
      .filter((product): product is NormalizedRecommendedProduct => product !== null)
  );

  debugLog('MAIN', `📌 Productos API (RecommandProjects): ${referencedProducts.length}`);
  if (referencedProducts.length > 0) {
    referencedProducts.forEach((p, i) => {
      debugLog('MAIN', `   ${i + 1}. "${p.name}"`);
    });
  }

  const referencedIdKeys = new Set(
    referencedProducts.map((product) => normalizeLookupKey(product.id)).filter((key) => Boolean(key))
  );
  const referencedNameKeys = new Set(
    referencedProducts.map((product) => normalizeLookupKey(product.name)).filter((key) => Boolean(key))
  );

  // ────────────────────────────────────────────────────────────────────────
  // PASO 3: Obtener reglas y códigos de eficacia
  // ────────────────────────────────────────────────────────────────────────
  const metricSeverityLevel = getMetricSeverityLevel(metric);
  const patientContext = buildPatientRecommendationContext(allScores);
  const matchedRule = findBestRuleForMetric(metric?.jcmc || '', recommendationRules);
  const { targetCodes, secondaryCodes } = getRuleCodesForSeverity(matchedRule, metricSeverityLevel);

  debugLog('MAIN', `📋 Regla encontrada: ${matchedRule ? matchedRule.jcmc : 'ninguna'}`);
  debugLog('MAIN', `   Target codes: ${Array.from(targetCodes).join(', ') || 'ninguno'}`);
  debugLog('MAIN', `   Secondary codes: ${Array.from(secondaryCodes).join(', ') || 'ninguno'}`);

  // ────────────────────────────────────────────────────────────────────────
  // PASO 4: FILTRAR por indicador (NUEVO)
  // ────────────────────────────────────────────────────────────────────────
  const filteredByIndicator = findProductsByIndicator(normalizedCatalog, metricName, 0.5);

  debugLog('MAIN', `🔍 Filtrados por indicador: ${filteredByIndicator.length} productos`);

  // ────────────────────────────────────────────────────────────────────────
  // PASO 5: RANKEAR productos filtrados
  // ────────────────────────────────────────────────────────────────────────
  const hints = getMetricRecommendationHints(metricName);

  const rankedProducts = filteredByIndicator
    .map((product) => ({
      product,
      score: scoreProductForMetric(
        product,
        metric,
        hints.indicatorHints,
        hints.efficacyHints,
        referencedIdKeys,
        referencedNameKeys,
        targetCodes,
        secondaryCodes,
        patientContext
      ),
    }))
    .filter((item) => item.score >= 20) // ⬆️ NUEVO: Threshold mínimo de 20 puntos
    .sort((a, b) => b.score - a.score);

  debugLog('MAIN', `📊 Rankeados (score >= 20): ${rankedProducts.length} productos`);
  rankedProducts.slice(0, 10).forEach((item, i) => {
    debugLog('MAIN', `   ${i + 1}. [${item.score}pts] "${item.product.name}"`);
  });

  // ────────────────────────────────────────────────────────────────────────
  // PASO 6: Combinar productos API + rankeados
  // ────────────────────────────────────────────────────────────────────────
  const finalCandidates = dedupeProducts([
    ...referencedProducts,
    ...rankedProducts.map((item) => item.product),
  ]);

  debugLog('MAIN', `✅ Candidatos finales (sin duplicados): ${finalCandidates.length}`);

  // ────────────────────────────────────────────────────────────────────────
  // PASO 7: Determinar CANTIDAD VARIABLE
  // ────────────────────────────────────────────────────────────────────────
  let targetCount = 4; // Default

  if (finalCandidates.length >= 8) {
    targetCount = 8; // Muchos productos: mostrar 8
  } else if (finalCandidates.length >= 6) {
    targetCount = 6; // Bastantes: mostrar 6
  } else if (finalCandidates.length >= 3) {
    targetCount = finalCandidates.length; // 3-5: mostrar todos
  } else if (finalCandidates.length >= 1) {
    targetCount = Math.max(2, finalCandidates.length); // 1-2: intentar al menos 2
  }

  debugLog('MAIN', `🎯 Objetivo de productos: ${targetCount}`);

  // ────────────────────────────────────────────────────────────────────────
  // PASO 8: Mapear a formato final
  // ────────────────────────────────────────────────────────────────────────
  const mappedCandidates = finalCandidates
    .filter((product) => product.name || product.image || product.description)
    .slice(0, targetCount)
    .map((product, index) => ({
      id: product.id || index + 1,
      name: product.name || `Producto recomendado ${index + 1}`,
      description: product.description || product.efficacy || 'Producto recomendado para este análisis',
      rating: product.rating || 4.5,
      image: product.image,
    }));

  // ────────────────────────────────────────────────────────────────────────
  // PASO 9: Fallback si no hay productos
  // ────────────────────────────────────────────────────────────────────────
  if (mappedCandidates.length === 0) {
    debugLog('MAIN', '⚠️  No se encontraron productos, usando fallback');
    debugLog('MAIN', `   Fallback disponibles: ${fallbackProducts.length}`);

    // Usar fallback, limitado a targetCount
    const fallback = fallbackProducts.slice(0, Math.min(targetCount, fallbackProducts.length));

    debugLog('MAIN', `✅ RESULTADO FINAL: ${fallback.length} productos (fallback)`);
    debugLog('MAIN', '════════════════════════════════════════════════════════\n');

    return fallback;
  }

  // ────────────────────────────────────────────────────────────────────────
  // RESULTADO FINAL
  // ────────────────────────────────────────────────────────────────────────
  debugLog('MAIN', `✅ RESULTADO FINAL: ${mappedCandidates.length} productos`);
  mappedCandidates.forEach((p, i) => {
    debugLog('MAIN', `   ${i + 1}. "${p.name}"`);
  });
  debugLog('MAIN', '════════════════════════════════════════════════════════\n');

  return mappedCandidates;
}

// ═══════════════════════════════════════════════════════════════════════════
// FUNCIONES AUXILIARES (copiar del archivo original si no existen)
// ═══════════════════════════════════════════════════════════════════════════

// Estas funciones deben estar en el archivo original, las copio aquí por completitud

function normalizeSearchText(text: string): string {
  if (!text || typeof text !== 'string') return '';
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function normalizeLookupKey(value: unknown): string {
  if (!value) return '';
  const str = String(value).trim();
  if (!str) return '';
  return normalizeSearchText(str);
}

function toNumberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return !isNaN(num) ? num : null;
}

function splitPipeValues(value: unknown): string[] {
  if (!value || typeof value !== 'string') return [];
  return value.split('|').map((v) => v.trim()).filter((v) => v !== '');
}

function normalizeCodeSet(values: string[]): Set<string> {
  const normalized = values.map((value) => normalizeLookupKey(value)).filter((value) => Boolean(value));
  return new Set(normalized);
}

function toArrayValue(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (value === null || value === undefined || value === '') return [];
  return [value];
}

function getMetricSeverityLevel(metric: any): number {
  const dlcfgjz = toNumberOrNull(metric?.dlcfgjz);
  if (dlcfgjz !== null && dlcfgjz >= 1 && dlcfgjz <= 5) return dlcfgjz;

  const jcz = toNumberOrNull(metric?.jcz);
  if (jcz === null) return 1;

  if (jcz >= 75) return 5;
  if (jcz >= 55) return 4;
  if (jcz >= 35) return 3;
  if (jcz >= 15) return 2;
  return 1;
}

// Estas funciones ya están en el archivo original, aquí se declaran como placeholder
declare function normalizeProductRecord(value: unknown, index: number): NormalizedRecommendedProduct | null;
declare function dedupeProducts(products: NormalizedRecommendedProduct[]): NormalizedRecommendedProduct[];
declare function mergeProductInfo(preferred: NormalizedRecommendedProduct, fallback: NormalizedRecommendedProduct | null): NormalizedRecommendedProduct;
declare function buildPatientRecommendationContext(allScores: any[]): PatientRecommendationContext;
declare function findBestRuleForMetric(metricName: string, recommendationRules: RecommendationEfficacyRule[]): RecommendationEfficacyRule | null;
declare function getRuleCodesForSeverity(rule: RecommendationEfficacyRule | null, severityLevel: number): { targetCodes: Set<string>; secondaryCodes: Set<string> };

// ═══════════════════════════════════════════════════════════════════════════
// INSTRUCCIONES DE INSTALACIÓN
// ═══════════════════════════════════════════════════════════════════════════

/*
PASOS PARA APLICAR ESTA SOLUCIÓN:

1. BACKUP del archivo original:
   cp src/pages/SkinAnalysisPage.tsx src/pages/SkinAnalysisPage.tsx.backup

2. REEMPLAZAR las siguientes funciones en SkinAnalysisPage.tsx:
   - getMetricRecommendationHints (línea ~1178)
   - scoreProductForMetric (línea ~1211)
   - selectRecommendedProductsForMetric (línea ~1305)

3. AGREGAR la nueva función:
   - findProductsByIndicator (insertar ANTES de getMetricRecommendationHints)

4. AGREGAR las constantes de debug:
   - DEBUG_RECOMMENDATIONS
   - debugLog
   (insertar al inicio del archivo, después de los imports)

5. VERIFICAR que las funciones auxiliares existen:
   - normalizeSearchText
   - normalizeLookupKey
   - toNumberOrNull
   - splitPipeValues
   - normalizeCodeSet
   - toArrayValue
   - getMetricSeverityLevel
   - normalizeProductRecord
   - dedupeProducts
   - mergeProductInfo
   - buildPatientRecommendationContext
   - findBestRuleForMetric
   - getRuleCodesForSeverity

6. TESTING:
   - Abrir la app y seleccionar un paciente
   - Ir a la pestaña de análisis
   - Verificar que cada métrica muestra productos DIFERENTES
   - Revisar la consola del navegador para ver los logs de debug
   - Ejemplo de métricas a probar:
     * Arrugas → debería mostrar productos con "Arrugas" en indicador
     * Acné → debería mostrar productos con "Acné" en indicador
     * Humedad → debería mostrar productos con "Humedad" en indicador

7. DESACTIVAR DEBUG en producción:
   - Cambiar DEBUG_RECOMMENDATIONS = false

═══════════════════════════════════════════════════════════════════════════
*/

export {
  findProductsByIndicator,
  getMetricRecommendationHints,
  scoreProductForMetric,
  selectRecommendedProductsForMetric,
  debugLog,
};
