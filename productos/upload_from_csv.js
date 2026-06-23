#!/usr/bin/env node
// =====================================================
// SCRIPT: Eliminar todos los productos y subir desde CSV
// Uso: node upload_from_csv.js
// =====================================================

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// ============================================================
// CONFIGURACIÓN - Actualiza TOKEN y TENANT si es necesario
// El token se leerá automáticamente de localStorage si corres
// en browser, pero aquí debes copiarlo manualmente.
// ============================================================
const CONFIG = {
  // API directa (sin proxy)
  API_BASE: 'http://47.89.254.85:9344',
  // Copia el Bearer token desde DevTools → Application → localStorage → aisia_token
  BEARER_TOKEN: process.env.AISIA_TOKEN || '7ZKsYaT0pFHuI6J6I6o9H99WEiQuZubHQyY8GM5jmLnHUh156Pyvu5tZoqtZfAa9cDoWld7HLpKSdnY8W-V9g22XXR1ZUEQ2Wo-a5daKJVK3uH_eQFCXde5fCsKrKZAc_Tqo6wyq5Q4T9snukw6EqvUGXEl8FzdtKG5dUjFhDSLFyLgxmhffDOslLNwlonn3eD5LE35_U5EC47VpweAZfw',
  TENANT_ID: '0784565c-7337-43c8-9fdc-355d2ac51e72',
  USER_ID:   '0784565c-7337-43c8-9fdc-355d2ac51e72',
};

// ============================================================
// MAPEO EXACTO DE FUNCIONES  (label → ID)
// ============================================================
const FUNCTION_MAP = {
  'limpieza':                    '1001',
  'control de grasa':            '1002',
  'minimizador de poros':        '1003',
  'rehidratacion':               '1004',
  'rehidratación':               '1004',
  'hidratacion':                 '1005',
  'hidratación':                 '1005',
  'iluminacion':                 '1007',
  'iluminación':                 '1007',
  'protector solar':             '1009',
  'rejuvenecimiento de la piel': '1010',
  'inyeccion de oxigeno':        '1011',
  'inyección de oxígeno':        '1011',
  'anti edad':                   '1014',
  'anti-edad':                   '1014',
  'antiedad':                    '1014',
  'reparacion':                  '1015',
  'reparación':                  '1015',
  'calmante':                    '1016',
  'disipar el acne':             '1017',
  'disipar el acné':             '1017',
  'antioxidacion':               '1021',
  'antioxidación':               '1021',
  'control de sebo':             '1026',
  'correccion de tono':          '1027',
  'corrección de tono':          '1027',
  'tonificador':                 '1028',
  'prevencion':                  '1029',
  'prevención':                  '1029',
  'prevension':                  '1029',
  'prevensión':                  '1029',
  'emparejamiento del tono':     '1030',
  'profunda hidratacion':        '1031',
  'profunda hidratación':        '1031',
  'antinflamatorio':             '1032',
  'antiinflamatorio':            '1032',
  'preparador':                  '1033',
  'tratamiento contra el acne':  '1034',
  'tratamiento contra el acné':  '1034',
  'corrector de manchas':        '1035',
  'exfoliante':                  '1036',
  // aliases extras que aparecen en el CSV
  'nutricion':                   '1005',
  'nutrición':                   '1005',
  'tratamiento':                 '1034',
  'control de sebob':            '1026', // typo en CSV
};

// ============================================================
// MAPEO EXACTO DE INDICADORES (label → ID)
// ============================================================
const INDICATOR_MAP = {
  'sebo t':            '1000',
  'sebo t/u':          '1000',
  'subo t':            '1000',
  'sebo u':            '1001',
  'subo u':            '1001',
  'arrugas':           '1003',
  'textura':           '1004',
  'contraste':         '1005',
  'mancha de color':   '1006',
  'manchas uv':        '1007',
  'pigmento':          '1008',
  'poros':             '1010',
  'puntos negros':     '1011',
  'acne':              '1012',
  'acné':              '1012',
  'acne uv':           '1013',
  'acné uv':           '1013',
  'color de la piel':  '1014',
  'sensibilidad':      '1015',
  'porfirina':         '1018',
  'humedad':           '1021',
  'proteccion solar':  '1025',
  'protección solar':  '1025',
  // aliases
  'anti-edad':         '1003',
  'reparacion':        '1003',
  'reparación':        '1003',
};

// ============================================================
// MAPEO DE MARCA CANÓNICA
// ============================================================
const BRAND_MAP = {
  'skin 1004': 'SKIN 1004',
  'skin1004':  'SKIN 1004',
  'medicube':  'MEDICUBE',
  'boj':       'BOJ',
  'beauty of joseon': 'BOJ',
  'hatherine': 'HATHERINE',
  'tocobo':    'TOCOBO',
};

// ============================================================
// MAPEO DE NIVEL
// ============================================================
const LEVEL_MAP = {
  'principiante': '1',
  'intermedio':   '2',
  'avanzado':     '3',
};

// ============================================================
// UTILIDADES
// ============================================================

function normalize(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function resolveIds(rawStr, mapping) {
  const labels = String(rawStr || '')
    .split(/[,|•]/)
    .map(s => normalize(s))
    .filter(Boolean);

  const ids = [];
  const names = [];

  for (const label of labels) {
    const id = mapping[label];
    if (id) {
      ids.push(id);
      names.push(label);
    } else {
      console.warn(`    ⚠️  Sin mapeo para: "${label}"`);
    }
  }
  return { ids: ids.join('|'), names: names.join('|') };
}

function canonicalizeBrand(raw) {
  const key = normalize(raw);
  return BRAND_MAP[key] || raw.trim();
}

function generateId() {
  return `PROD_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// ============================================================
// HTTP REQUEST WRAPPER
// ============================================================
function makeRequest(method, urlPath, body = null) {
  return new Promise((resolve, reject) => {
    const baseUrl = new URL(CONFIG.API_BASE);
    const isHttps = baseUrl.protocol === 'https:';

    const options = {
      hostname: baseUrl.hostname,
      port: parseInt(baseUrl.port) || (isHttps ? 443 : 80),
      path: baseUrl.pathname.replace(/\/$/, '') + urlPath,
      method,
      rejectUnauthorized: false,
      headers: {
        'Content-Type': 'application/json;charset=UTF-8',
        'Authorization': `Bearer ${CONFIG.BEARER_TOKEN}`,
      },
    };

    const lib = isHttps ? https : http;
    const req = lib.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: data ? JSON.parse(data) : null });
        } catch {
          resolve({ status: res.statusCode, data, parseError: true });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// ============================================================
// PARSE CSV  (separador ;  ,  campos entre "")
// ============================================================
function parseCSV(filePath) {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const lines = raw.split(/\r?\n/);
  
  // Cabecera: CÓDIGO;PRODUCTO;MARCA;LINEA;IMAGEN;INDICADOR;FUNCION;NIVEL;USO
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Split respetando campos entre comillas
    const cols = splitCSVLine(line);
    if (cols.length < 7) continue;

    const name = (cols[1] || '').trim();
    if (!name) continue;

    rows.push({
      codigo:    (cols[0] || '').trim(),
      name,
      brand:     canonicalizeBrand(cols[2] || ''),
      linea:     (cols[3] || '').trim(),
      image:     (cols[4] || '').trim(),
      indicator: (cols[5] || '').trim(),
      func:      (cols[6] || '').trim(),
      level:     (cols[7] || '').trim(),
      usage:     (cols[8] || '').trim(),
    });
  }
  return rows;
}

function splitCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ';' && !inQuotes) {
      result.push(current.trim().replace(/^"|"$/g, ''));
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim().replace(/^"|"$/g, ''));
  return result;
}

// ============================================================
// OBTENER LISTA COMPLETA DE PRODUCTOS
// ============================================================
async function getAllProducts() {
  const payload = {
    Jgbm: CONFIG.TENANT_ID,
    Rybm: CONFIG.USER_ID,
    Language: 'Spanish',
    SearchInfo: '',
    cpjb: '',
    PageSize: 2000,
    CurrentPage: 1,
  };

  const jsonEnc = encodeURIComponent(JSON.stringify(payload));
  const res = await makeRequest('GET', `/api/Mojing/GetProductList?json=${jsonEnc}&xtyy=Spanish`);

  if (res.status !== 200) throw new Error(`GetProductList status ${res.status}`);

  const d = res.data;
  // Buscar el array
  const candidates = [
    d?.api_data?.Cpxxks, d?.api_data?.cpxxks, d?.api_data,
    d?.data, d?.result, d?.rows, d?.list,
  ];
  for (const c of candidates) {
    if (Array.isArray(c) && c.length > 0) return c;
  }

  // Buscar iterando keys
  if (d && typeof d === 'object') {
    for (const k of Object.keys(d?.api_data || d)) {
      const val = (d.api_data || d)[k];
      if (Array.isArray(val)) return val;
    }
  }
  return [];
}

// ============================================================
// ELIMINAR PRODUCTO
// ============================================================
async function deleteProduct(cpxh) {
  const res = await makeRequest('POST', '/api/Mojing/DeleteCpxxk', { cpxh });
  return res.status === 200;
}

// ============================================================
// CREAR PRODUCTO
// ============================================================
async function createProduct(row) {
  const funcResult = resolveIds(row.func, FUNCTION_MAP);
  const indResult  = resolveIds(row.indicator, INDICATOR_MAP);

  const levelKey = normalize(row.level);
  const cpjb = LEVEL_MAP[levelKey] || '1';

  const cpxh = generateId();

  const payload = {
    cpxh,
    jgbm:         CONFIG.TENANT_ID,
    rybm:         CONFIG.USER_ID,
    gxlx:         funcResult.ids   || '1001',
    gxlxMc:       row.func,
    gsbpslx:      '',
    gszb:         indResult.ids    || '1000',
    gszbMc:       row.indicator,
    sfty:         '1',
    sftyMc:       null,
    cpmc:         row.name,
    bz:           row.brand,
    cpjg:         '0',
    cpgx:         row.func,           // eficacia = funciones (texto)
    cpjb,
    cpjbMc:       null,
    syff:         row.usage || '',
    hbdw:         'bs',
    cphllx:       '1',
    xtyy:         'Spanish',
    ProductImage:    row.image || '',
    ProductImageSlt: row.image || '',
    Cptps: [],
  };

  const res = await makeRequest('POST', '/api/Mojing/CreateCpxxk', payload);

  const ok = res.status === 200 || res.status === 201;
  return { ok, cpxh, res };
}

// ============================================================
// MAIN
// ============================================================
async function main() {
  console.log('\n' + '='.repeat(60));
  console.log('📦 SUBIDA DE PRODUCTOS DESDE CSV');
  console.log('='.repeat(60) + '\n');

  if (CONFIG.BEARER_TOKEN === 'PEGA_TU_TOKEN_AQUI') {
    console.error('❌ ERROR: Debes pegar tu Bearer token en CONFIG.BEARER_TOKEN');
    console.error('   Obtenerlo desde DevTools → Application → Local Storage → aisia_token');
    process.exit(1);
  }

  // 1. Leer CSV
  const csvPath = path.join(__dirname, '..', 'productos_actuales.csv');
  if (!fs.existsSync(csvPath)) {
    console.error(`❌ No se encontró el CSV en: ${csvPath}`);
    process.exit(1);
  }

  const products = parseCSV(csvPath);
  console.log(`✅ CSV leído: ${products.length} productos\n`);

  // 2. Obtener productos actuales en el servidor
  console.log('📋 Obteniendo lista de productos del servidor...');
  let existingProducts = [];
  try {
    existingProducts = await getAllProducts();
    console.log(`   Encontrados: ${existingProducts.length} productos\n`);
  } catch (e) {
    console.error(`❌ Error al obtener productos: ${e.message}`);
    process.exit(1);
  }

  // 3. Eliminar todos los productos existentes
  if (existingProducts.length > 0) {
    console.log(`🗑️  Eliminando ${existingProducts.length} productos existentes...`);
    let deleted = 0;
    let deleteErrors = 0;

    for (let i = 0; i < existingProducts.length; i++) {
      const p = existingProducts[i];
      const id = p.cpxh || p.xh || p.id;
      process.stdout.write(`   [${i+1}/${existingProducts.length}] Eliminando ${id}... `);
      try {
        const ok = await deleteProduct(id);
        if (ok) { process.stdout.write('✅\n'); deleted++; }
        else     { process.stdout.write('❌\n'); deleteErrors++; }
      } catch (e) {
        process.stdout.write(`❌ ${e.message}\n`);
        deleteErrors++;
      }
      await sleep(150);
    }
    console.log(`\n   ✅ Eliminados: ${deleted}  ❌ Errores: ${deleteErrors}\n`);
  } else {
    console.log('   (No hay productos existentes)\n');
  }

  // 4. Crear productos del CSV
  console.log(`🚀 Creando ${products.length} productos desde CSV...\n`);

  const results = { ok: [], error: [] };
  const createdIds = [];

  for (let i = 0; i < products.length; i++) {
    const row = products[i];
    process.stdout.write(`[${i+1}/${products.length}] ${row.brand} — ${row.name.substring(0, 50)}... `);

    try {
      const { ok, cpxh, res } = await createProduct(row);
      if (ok) {
        process.stdout.write('✅\n');
        results.ok.push({ cpxh, name: row.name, brand: row.brand });
        createdIds.push(cpxh);
      } else {
        const msg = res.data?.api_message || res.data?.msg || `Status ${res.status}`;
        process.stdout.write(`❌ ${msg}\n`);
        results.error.push({ name: row.name, brand: row.brand, error: msg });
      }
    } catch (e) {
      process.stdout.write(`❌ ${e.message}\n`);
      results.error.push({ name: row.name, brand: row.brand, error: e.message });
    }

    await sleep(250);
  }

  // 5. Resumen
  console.log('\n' + '='.repeat(60));
  console.log('📊 RESUMEN');
  console.log('='.repeat(60));
  console.log(`   ✅ Creados:  ${results.ok.length}`);
  console.log(`   ❌ Errores: ${results.error.length}`);
  console.log(`   📦 Total:   ${products.length}`);

  if (results.error.length > 0) {
    console.log('\n❌ Productos con error:');
    results.error.forEach(e => console.log(`   - [${e.brand}] ${e.name} → ${e.error}`));
  }

  // Guardar IDs creados para referencia futura
  const report = {
    timestamp: new Date().toISOString(),
    total: products.length,
    created: results.ok.length,
    errors: results.error.length,
    createdIds,
    errorDetails: results.error,
  };

  const reportPath = path.join(__dirname, 'upload_report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(`\n📄 Reporte guardado en: ${reportPath}`);
  console.log('='.repeat(60) + '\n');

  process.exit(results.error.length > 0 ? 1 : 0);
}

main().catch(e => {
  console.error('❌ Error fatal:', e);
  process.exit(1);
});
