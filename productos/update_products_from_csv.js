#!/usr/bin/env node
/**
 * Actualiza todos los productos del catálogo usando produc_linea.csv.
 * Lee el CSV, busca cada producto en el sistema por nombre y lo actualiza.
 */

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const CONFIG = {
  API_BASE: 'http://47.89.254.85:9344',
  BEARER_TOKEN: process.env.API_TOKEN || '',
  TENANT_ID: '0784565c-7337-43c8-9fdc-355d2ac51e72',
  USER_ID: '0784565c-7337-43c8-9fdc-355d2ac51e72',
};

const LEVEL_WORDS = new Set(['Principiante', 'Intermedio', 'Avanzado']);

// CSV columns (0-indexed) for standard rows
// CÓDIGO;PRODUCTO;MARCA;LINEA;RUTINA;IMAGEN;INDICADOR;FUNCION;NIVEL;USO
// For rows where FUNCION is missing: col[7] = NIVEL, col[8] = USO

const FUNCTION_MAPPING = {
  'Limpieza': { id: '1001', name: 'Limpieza' },
  'Control de grasa': { id: '1002', name: 'Control de grasa' },
  'Control de sebo': { id: '1026', name: 'Control de sebo' },
  'Control de sebob': { id: '1026', name: 'Control de sebo' }, // typo variant
  'Minimizador de poros': { id: '1003', name: 'Minimizador de poros' },
  'Rehidratación': { id: '1004', name: 'Rehidratación' },
  'Preparador': { id: '1033', name: 'Preparador' },
  'Hidratación': { id: '1005', name: 'Hidratación' },
  'Profunda Hidratación': { id: '1031', name: 'Profunda hidratación' },
  'Iluminación': { id: '1007', name: 'Iluminación' },
  'Protector solar': { id: '1009', name: 'Protector solar' },
  'Tonificador': { id: '1028', name: 'Tonificador' },
  'Anti-edad': { id: '1014', name: 'Anti edad' },
  'Reparación': { id: '1015', name: 'Reparación' },
  'Calmante': { id: '1016', name: 'Calmante' },
  'Antiinflamatorio': { id: '1032', name: 'Antinflamatorio' },
  'Tratamiento contra el acné': { id: '1034', name: 'Tratamiento contra el acné' },
  'Disipar el acné': { id: '1017', name: 'Disipar el acné' },
  'Prevensión': { id: '1029', name: 'Prevención' },
  'Prevención': { id: '1029', name: 'Prevención' },
  'Corrector de manchas': { id: '1035', name: 'Corrector de manchas' },
  'Emparejamiento del tono': { id: '1030', name: 'Emparejamiento del tono' },
  'Corrección de tono': { id: '1027', name: 'Corrección de tono' },
  'Exfoliante': { id: '1036', name: 'Exfoliante' },
  'Antioxidación': { id: '1037', name: 'Antioxidación' },
  'Inyección de Oxígeno': { id: '1038', name: 'Inyección de oxígeno' },
  'Inyección de oxígeno': { id: '1038', name: 'Inyección de oxígeno' },
  'Nutrición': { id: '1039', name: 'Nutrición' },
  'Tratamiento': { id: '1040', name: 'Tratamiento' },
};

const INDICATOR_MAPPING = {
  'Sebo T': { id: '1000', name: 'Sebo t' },
  'Subo U': { id: '1001', name: 'Sebo u' },
  'Sebo U': { id: '1001', name: 'Sebo u' },
  'Arrugas': { id: '1003', name: 'Arrugas' },
  'Textura': { id: '1004', name: 'Textura' },
  'Contraste': { id: '1005', name: 'Contraste' },
  'Mancha de color': { id: '1006', name: 'Mancha de color' },
  'Manchas UV': { id: '1007', name: 'Manchas UV' },
  'Pigmento': { id: '1008', name: 'Pigmento' },
  'Poros': { id: '1010', name: 'Poros' },
  'Puntos Negros': { id: '1011', name: 'Puntos Negros' },
  'Acné': { id: '1012', name: 'Acné' },
  'Acné UV': { id: '1013', name: 'Acné UV' },
  'Color de la piel': { id: '1014', name: 'Color de la piel' },
  'Sensibilidad': { id: '1015', name: 'Sensibilidad' },
  'Porfirina': { id: '1018', name: 'Porfirina' },
  'Humedad': { id: '1021', name: 'Humedad' },
  'Protección solar': { id: '1025', name: 'Protección solar' },
  'Anti-edad': { id: '1022', name: 'Anti-edad' },
  'Reparación': { id: '1023', name: 'Reparación' },
  'Corrección de tono': { id: '1024', name: 'Corrección de tono' },
  'Iluminación': { id: '1026', name: 'Iluminación' },
  'Inyección de Oxígeno': { id: '1027', name: 'Inyección de oxígeno' },
  'Minimizador de poros': { id: '1028', name: 'Minimizador de poros' },
  'Antioxidación': { id: '1029', name: 'Antioxidación' },
  'Exfoliante': { id: '1030', name: 'Exfoliante' },
  'Sebo T/U': { id: '1000', name: 'Sebo t' }, // combined variant
};

const LEVEL_MAPPING = {
  'Principiante': '1',
  'Intermedio': '2',
  'Avanzado': '3',
};

const ROUTINE_MAPPING = {
  LIMPIEZA: 'LIMPIEZA',
  TONICO: 'TONICO',
  SERUM: 'SERUM',
  CONTORNO: 'CONTORNO',
  HIDRATACION: 'HIDRATACION',
  PROTECTOR: 'PROTECTOR',
  EXFOLIANTE: 'EXFOLIANTE',
  ADICIONAL: 'ADICIONAL',
};

// ─── CSV PARSING ─────────────────────────────────────────────────────────────

function parseCsvLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
      continue;
    }
    if (ch === ';' && !inQuotes) { values.push(current); current = ''; continue; }
    current += ch;
  }
  values.push(current);
  return values;
}

function splitComma(value) {
  return (value || '').split(',').map((s) => s.trim()).filter(Boolean);
}

function normalizeRoutine(value) {
  const key = String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim();
  return ROUTINE_MAPPING[key] || '';
}

function uniqueByName(items) {
  const seen = new Set();
  return items.filter((item) => {
    if (!item || seen.has(item.name)) return false;
    seen.add(item.name);
    return true;
  });
}

function buildFunctionData(rawValue) {
  const mapped = splitComma(rawValue).map((v) => FUNCTION_MAPPING[v] || null).filter(Boolean);
  const unique = uniqueByName(mapped);
  const unmapped = splitComma(rawValue).filter((v) => !FUNCTION_MAPPING[v]);
  if (unmapped.length) process.stdout.write(`  [warn] funciones sin mapear: ${unmapped.join(', ')}\n`);
  return {
    ids: unique.map((x) => x.id).join('|') || '',
    names: unique.map((x) => x.name).join('|') || '',
  };
}

function buildIndicatorData(rawValue) {
  const mapped = splitComma(rawValue).map((v) => INDICATOR_MAPPING[v] || null).filter(Boolean);
  const unique = uniqueByName(mapped);
  return {
    ids: unique.map((x) => x.id).join('|') || '',
    names: unique.map((x) => x.name).join('|') || '',
  };
}

function loadCsvRows() {
  const csvPath = path.join(__dirname, '..', 'produc_linea.csv');
  const content = fs.readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '');
  const lines = content.split(/\r?\n/);

  const rows = [];
  for (const line of lines.slice(1)) {
    const trimmed = line.trim().replace(/\r$/, '');
    if (!trimmed || trimmed.replace(/;/g, '').trim() === '') continue;

    const cols = parseCsvLine(trimmed);

    const codigo = (cols[0] || '').trim();
    const nombre = (cols[1] || '').trim();
    const marca = (cols[2] || '').trim();
    const linea = (cols[3] || '').trim();
    const rutina = normalizeRoutine(cols[4]);
    const imagen = (cols[5] || '').trim();

    if (!nombre) continue;

    // Detect rows where FUNCION column is missing:
    // col[7] contains a level word instead of function names
    const col7 = (cols[7] || '').trim();
    const isMissingFuncion = LEVEL_WORDS.has(col7);

    let indicador, funcion, nivel, uso;

    if (isMissingFuncion) {
      indicador = (cols[6] || '').trim();
      funcion = '';
      nivel = col7;
      uso = (cols[8] || '').trim();
    } else {
      indicador = (cols[6] || '').trim();
      funcion = col7;
      nivel = (cols[8] || '').trim();
      uso = (cols[9] || '').trim();
    }

    rows.push({ codigo, nombre, marca, linea, rutina, imagen, indicador, funcion, nivel, uso });
  }

  return rows;
}

// ─── API HELPERS ─────────────────────────────────────────────────────────────

function request(method, urlPath, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const headers = {
      Authorization: `Bearer ${CONFIG.BEARER_TOKEN}`,
      Origin: 'http://47.89.254.85:9330',
    };
    if (payload) {
      headers['Content-Type'] = 'application/json;charset=UTF-8';
      headers['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request(
      { hostname: '47.89.254.85', port: 9344, path: urlPath, method, headers },
      (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          try { resolve({ status: res.statusCode, data: JSON.parse(data) }); }
          catch (e) { resolve({ status: res.statusCode, data, parseError: true }); }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function getAllProducts() {
  const jsonParam = encodeURIComponent(JSON.stringify({
    Jgbm: CONFIG.TENANT_ID,
    Rybm: CONFIG.USER_ID,
    Language: 'Spanish',
    SearchInfo: '',
    cpjb: '',
    PageSize: 1000,
    CurrentPage: 1,
  }));

  const response = await request('GET', `/api/Mojing/GetProductList?json=${jsonParam}&xtyy=Spanish`);
  const apiData = response.data && response.data.api_data;
  if (!apiData) return [];
  if (Array.isArray(apiData)) return apiData;
  for (const key of Object.keys(apiData)) {
    if (Array.isArray(apiData[key])) return apiData[key];
  }
  return [];
}

// ─── MATCHING ────────────────────────────────────────────────────────────────

function normalizeName(name) {
  return (name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function buildLiveIndex(products) {
  const byId = new Map();
  const byName = new Map();

  for (const p of products) {
    if (p.cpxh) byId.set(p.cpxh, p);
    if (p.cpmc) byName.set(normalizeName(p.cpmc), p);
  }

  return { byId, byName };
}

function buildReportIndex() {
  const reportPath = path.join(__dirname, '..', 'creation_report.json');
  if (!fs.existsSync(reportPath)) return new Map();
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  const details = report.successDetails || [];
  const map = new Map();
  for (const d of details) {
    map.set(normalizeName(d.name), d.productId);
  }
  return map;
}

function findProduct(csvRow, reportIndex, liveIndex) {
  const key = normalizeName(csvRow.nombre);

  // 1. Try creation_report ID → live product
  const reportId = reportIndex.get(key);
  if (reportId && liveIndex.byId.has(reportId)) {
    return liveIndex.byId.get(reportId);
  }

  // 2. Try live product by exact normalized name
  if (liveIndex.byName.has(key)) {
    return liveIndex.byName.get(key);
  }

  return null;
}

// ─── UPDATE ──────────────────────────────────────────────────────────────────

async function updateProduct(csvRow, current) {
  const funcData = buildFunctionData(csvRow.funcion);
  const indData = buildIndicatorData(csvRow.indicador);

  // For rows where FUNCION was missing (MEDICUBE style), try to map INDICADOR values as functions too
  let finalFuncIds = funcData.ids;
  let finalFuncNames = funcData.names;
  if (!csvRow.funcion && csvRow.indicador) {
    const funcFromInd = buildFunctionData(csvRow.indicador);
    if (funcFromInd.ids) {
      finalFuncIds = funcFromInd.ids;
      finalFuncNames = funcFromInd.names;
    }
  }

  const imageUrl = csvRow.imagen || current.ProductImageSlt || current.ProductImage || '';

  const payload = {
    cpxh: current.cpxh,
    jgbm: current.jgbm || CONFIG.TENANT_ID,
    rybm: current.rybm || CONFIG.TENANT_ID,
    gxlx: finalFuncIds,
    gxlxMc: finalFuncNames,
    gsbpslx: current.gsbpslx || '',
    gszb: indData.ids,
    gszbMc: indData.names,
    sfty: current.sfty || '1',
    cpmc: csvRow.nombre,
    bz: csvRow.marca || current.bz || '',
    cpjg: current.cpjg || '0',
    cpgx: csvRow.linea || current.cpgx || '',
    cpzl: csvRow.rutina || current.cpzl || null,
    cpjb: LEVEL_MAPPING[csvRow.nivel] || current.cpjb || '1',
    syff: csvRow.uso || current.syff || '',
    hbdw: current.hbdw || 'bs',
    cphllx: current.cphllx || '1',
    xtyy: current.xtyy || 'Spanish',
    ProductImage: imageUrl,
    ProductImageSlt: imageUrl,
    Cptps: current.Cptps || [],
    gsbpslxMc: current.gsbpslxMc || null,
  };

  return request('POST', '/api/Mojing/SaveCpxxk', payload);
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const onlyArg = process.argv.indexOf('--only');
  const onlyName = onlyArg >= 0 ? normalizeName(process.argv[onlyArg + 1] || '') : '';

  const csvRows = loadCsvRows();
  console.log(`\nProductos en CSV: ${csvRows.length}`);

  console.log('Obteniendo catálogo del servidor...');
  const liveProducts = await getAllProducts();
  console.log(`Productos en servidor: ${liveProducts.length}`);

  const reportIndex = buildReportIndex();
  const liveIndex = buildLiveIndex(liveProducts);

  const targetRows = onlyName
    ? csvRows.filter((r) => normalizeName(r.nombre) === onlyName)
    : csvRows;

  const results = { success: 0, error: 0, skipped: 0 };
  const notFound = [];

  for (let i = 0; i < targetRows.length; i++) {
    const row = targetRows[i];
    const prefix = `[${i + 1}/${targetRows.length}] ${row.nombre}`;

    const current = findProduct(row, reportIndex, liveIndex);

    if (!current) {
      console.log(`${prefix} -> NO ENCONTRADO`);
      notFound.push(row.nombre);
      results.skipped++;
      continue;
    }

    if (dryRun) {
      console.log(`${prefix} -> DRY RUN (id=${current.cpxh})`);
      results.skipped++;
      continue;
    }

    process.stdout.write(`${prefix}... `);

    try {
      const response = await updateProduct(row, current);
      const ok = response.status === 200 || response.status === 201
        || response.data?.success === true
        || response.data?.api_code === '1';

      if (ok) {
        process.stdout.write('OK\n');
        results.success++;
      } else {
        process.stdout.write(`ERROR ${response.status}\n`);
        console.log('  Respuesta:', JSON.stringify(response.data).slice(0, 200));
        results.error++;
      }
    } catch (err) {
      process.stdout.write(`ERROR ${err.message}\n`);
      results.error++;
    }

    await new Promise((r) => setTimeout(r, 150));
  }

  console.log('\n─── Resumen ─────────────────────────────');
  console.log(`  OK:       ${results.success}`);
  console.log(`  Error:    ${results.error}`);
  console.log(`  Omitidos: ${results.skipped}`);

  if (notFound.length) {
    console.log('\nNo encontrados en servidor:');
    notFound.forEach((n) => console.log(`  - ${n}`));
  }
}

main().catch((err) => {
  console.error('Error fatal:', err);
  process.exit(1);
});
