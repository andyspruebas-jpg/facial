#!/usr/bin/env node
/**
 * fix_products.js
 * 1. Crea los 15 productos faltantes (SKIN 1004)
 * 2. Setea imágenes para TODOS los 138 productos via CreateCpxxkTp
 */

const http = require('http');
const fs   = require('fs');
const path = require('path');

const CONFIG = {
  API_BASE:     'http://47.89.254.85:9344',
  BEARER_TOKEN: '7ZKsYaT0pFHuI6J6I6o9H99WEiQuZubHQyY8GM5jmLnHUh156Pyvu5tZoqtZfAa9cDoWld7HLpKSdnY8W-V9g22XXR1ZUEQ2Wo-a5daKJVK3uH_eQFCXde5fCsKrKZAc_Tqo6wyq5Q4T9snukw6EqvUGXEl8FzdtKG5dUjFhDSLFyLgxmhffDOslLNwlonn3eD5LE35_U5EC47VpweAZfw',
  TENANT_ID:    '0784565c-7337-43c8-9fdc-355d2ac51e72',
  USER_ID:      '0784565c-7337-43c8-9fdc-355d2ac51e72',
};

// ── Mappings ────────────────────────────────────────────────────────────────

const FUNCTION_MAP = {
  'limpieza':                   '1001',
  'control de grasa':           '1002',
  'minimizador de poros':       '1003',
  'rehidratacion':              '1004', 'rehidratación':              '1004',
  'hidratacion':                '1005', 'hidratación':                '1005',
  'nutricion':                  '1005', 'nutrición':                  '1005',
  'iluminacion':                '1007', 'iluminación':                '1007',
  'protector solar':            '1009',
  'anti edad':                  '1014', 'anti-edad':                  '1014', 'antiedad': '1014',
  'reparacion':                 '1015', 'reparación':                 '1015',
  'calmante':                   '1016',
  'disipar el acne':            '1017', 'disipar el acné':            '1017',
  'antioxidacion':              '1021', 'antioxidación':              '1021',
  'control de sebo':            '1026', 'control de sebob':           '1026',
  'correccion de tono':         '1027', 'corrección de tono':         '1027',
  'tonificador':                '1028',
  'prevencion':                 '1029', 'prevención':                 '1029',
  'prevension':                 '1029', 'prevensión':                 '1029',
  'emparejamiento del tono':    '1030',
  'profunda hidratacion':       '1031', 'profunda hidratación':       '1031',
  'antinflamatorio':            '1032', 'antiinflamatorio':           '1032',
  'preparador':                 '1033',
  'tratamiento contra el acne': '1034', 'tratamiento contra el acné': '1034',
  'tratamiento':                '1034',
  'corrector de manchas':       '1035',
  'exfoliante':                 '1036',
  'inyeccion de oxigeno':       '1011', 'inyección de oxígeno':       '1011',
};

const INDICATOR_MAP = {
  'sebo t': '1000', 'sebo t/u': '1000', 'subo t': '1000',
  'sebo u': '1001', 'subo u':   '1001',
  'arrugas': '1003', 'textura': '1004', 'contraste': '1005',
  'mancha de color': '1006', 'manchas uv': '1007', 'pigmento': '1008',
  'poros': '1010', 'puntos negros': '1011',
  'acne': '1012', 'acné': '1012',
  'acne uv': '1013', 'acné uv': '1013',
  'color de la piel': '1014', 'sensibilidad': '1015',
  'porfirina': '1018', 'humedad': '1021',
  'proteccion solar': '1025', 'protección solar': '1025',
};

const LEVEL_WORDS = new Set(['principiante', 'intermedio', 'avanzado']);
const LEVEL_MAP   = { 'principiante': '1', 'intermedio': '2', 'avanzado': '3' };

// ── Utilities ────────────────────────────────────────────────────────────────

function norm(s) {
  return String(s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().trim();
}

function normKey(s) {
  return String(s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toUpperCase().replace(/\s+/g, ' ').trim();
}

function resolveIds(raw, mapping) {
  const ids = [], names = [];
  for (const label of String(raw || '').split(/[,|•]/).map(s => norm(s)).filter(Boolean)) {
    if (mapping[label]) { ids.push(mapping[label]); names.push(label); }
  }
  // deduplicate by ID
  const seen = new Set();
  const uIds = [], uNames = [];
  ids.forEach((id, i) => { if (!seen.has(id)) { seen.add(id); uIds.push(id); uNames.push(names[i]); } });
  return { ids: uIds.join('|') || '', names: uNames.join('|') || '' };
}

function generateId() {
  return `PROD_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ── HTTP ─────────────────────────────────────────────────────────────────────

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
        let d = '';
        res.on('data', c => d += c);
        res.on('end', () => {
          try { resolve({ status: res.statusCode, data: JSON.parse(d) }); }
          catch { resolve({ status: res.statusCode, data: d, parseError: true }); }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function isApiOk(res) {
  if (res.status !== 200 && res.status !== 201) return false;
  if (res.parseError) return true; // no JSON body = likely OK
  const d = res.data;
  if (!d || typeof d !== 'object') return true;
  // Reject if explicit failure
  if (d.api_code !== undefined && String(d.api_code) !== '1') return false;
  if (d.success === false) return false;
  return true;
}

// ── CSV parsing ───────────────────────────────────────────────────────────────

function splitCSVLine(line) {
  const result = [];
  let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { inQ = !inQ; }
    else if (ch === ';' && !inQ) { result.push(cur.trim()); cur = ''; }
    else cur += ch;
  }
  result.push(cur.trim());
  return result;
}

function canonicalizeBrand(raw) {
  const map = {
    'skin 1004': 'SKIN 1004', 'skin1004': 'SKIN 1004',
    'medicube': 'MEDICUBE', 'boj': 'BOJ',
    'beauty of joseon': 'BOJ', 'hatherine': 'HATHERINE', 'tocobo': 'TOCOBO',
  };
  return map[norm(raw)] || String(raw).trim();
}

function loadCSV() {
  const csvPath = path.join(__dirname, '..', 'productos_actuales.csv');
  const lines = fs.readFileSync(csvPath, 'utf-8').replace(/^\uFEFF/, '').split(/\r?\n/);
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.replace(/;/g, '').trim() === '') continue;
    const cols = splitCSVLine(line);
    const name = (cols[1] || '').trim();
    if (!name) continue;

    // Detect MEDICUBE-style: col[6] is a level word (FUNCION column missing)
    const col6 = norm(cols[6] || '');
    const missingFuncion = LEVEL_WORDS.has(col6);

    let indicador, funcion, nivel, uso;
    if (missingFuncion) {
      // col[5]=INDICADOR, col[6]=NIVEL, col[7]=USO
      indicador = (cols[5] || '').trim();
      funcion   = (cols[5] || '').trim(); // use same values for functions (best effort)
      nivel     = (cols[6] || '').trim();
      uso       = (cols[7] || '').trim();
    } else {
      indicador = (cols[5] || '').trim();
      funcion   = (cols[6] || '').trim();
      nivel     = (cols[7] || '').trim();
      uso       = (cols[8] || '').trim();
    }

    rows.push({
      nombre:    name,
      brand:     canonicalizeBrand(cols[2] || ''),
      linea:     (cols[3] || '').trim(),
      image:     (cols[4] || '').trim(),
      indicador, funcion, nivel, uso,
    });
  }
  return rows;
}

// ── API calls ─────────────────────────────────────────────────────────────────

async function getServerProducts() {
  const jp = encodeURIComponent(JSON.stringify({
    Jgbm: CONFIG.TENANT_ID, Rybm: CONFIG.USER_ID,
    Language: 'Spanish', SearchInfo: '', cpjb: '', PageSize: 2000, CurrentPage: 1,
  }));
  const res = await request('GET', `/api/Mojing/GetProductList?json=${jp}&xtyy=Spanish`);
  if (res.status !== 200) throw new Error(`GetProductList status ${res.status}`);
  const d = res.data?.api_data;
  if (Array.isArray(d)) return d;
  if (d && typeof d === 'object') {
    for (const k of Object.keys(d)) if (Array.isArray(d[k])) return d[k];
  }
  return [];
}

async function createProduct(row) {
  const funcRes = resolveIds(row.funcion, FUNCTION_MAP);
  const indRes  = resolveIds(row.indicador, INDICATOR_MAP);
  const cpjb    = LEVEL_MAP[norm(row.nivel)] || '1';
  const cpxh    = generateId();

  const payload = {
    cpxh,
    jgbm:         CONFIG.TENANT_ID,
    rybm:         CONFIG.USER_ID,
    gxlx:         funcRes.ids  || '1001',
    gxlxMc:       row.funcion,
    gsbpslx:      '',
    gszb:         indRes.ids   || '1000',
    gszbMc:       row.indicador,
    sfty:         '1',
    cpmc:         row.nombre,
    bz:           row.brand,
    cpjg:         '0',
    cpgx:         row.linea || row.funcion,
    cpjb,
    syff:         row.uso || '',
    hbdw:         'bs',
    cphllx:       '1',
    xtyy:         'Spanish',
    ProductImage:    row.image || '',
    ProductImageSlt: row.image || '',
    Cptps: [],
  };

  const res = await request('POST', '/api/Mojing/CreateCpxxk', payload);
  return { ok: isApiOk(res), cpxh, res };
}

async function setImage(cpxh, imageUrl) {
  const xh = `IMG_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const res = await request('POST', '/api/Mojing/CreateCpxxkTp', {
    xh, cpxh,
    cptp_dz:     imageUrl,
    cptp_dz_slt: imageUrl,
    jlsx: 0,
  });
  return isApiOk(res);
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n' + '═'.repeat(60));
  console.log('🔧  FIX PRODUCTS — Faltantes + Imágenes');
  console.log('═'.repeat(60) + '\n');

  // 1. Read CSV
  const csvRows = loadCSV();
  console.log(`📄 CSV: ${csvRows.length} productos\n`);

  // 2. Get server products
  console.log('🌐 Obteniendo productos del servidor...');
  const serverProds = await getServerProducts();
  console.log(`   Servidor: ${serverProds.length} productos\n`);

  // Build server index by normalized name
  const serverByName = new Map();
  for (const p of serverProds) {
    if (p.cpmc) serverByName.set(normKey(p.cpmc), p);
  }

  // 3. Classify CSV rows
  const toCreate = [];
  const toImage  = []; // { cpxh, imageUrl, nombre }

  for (const row of csvRows) {
    const key = normKey(row.nombre);
    const serverProd = serverByName.get(key);
    if (serverProd) {
      // Exists → only needs image
      toImage.push({ cpxh: serverProd.cpxh, imageUrl: row.image, nombre: row.nombre });
    } else {
      // Missing → needs create + image
      toCreate.push(row);
    }
  }

  console.log(`📋 Productos faltantes a crear: ${toCreate.length}`);
  console.log(`🖼️  Productos con imagen a setear: ${csvRows.length}\n`);

  const results = { created: 0, createErr: 0, imgOk: 0, imgErr: 0 };

  // 4. Create missing products
  if (toCreate.length > 0) {
    console.log('─── CREANDO PRODUCTOS FALTANTES ───────────────────────\n');
    for (let i = 0; i < toCreate.length; i++) {
      const row = toCreate[i];
      process.stdout.write(`[${i + 1}/${toCreate.length}] ${row.nombre.substring(0, 55)}... `);
      try {
        const { ok, cpxh, res } = await createProduct(row);
        if (ok) {
          process.stdout.write('✅\n');
          results.created++;
          // Queue for image set
          toImage.push({ cpxh, imageUrl: row.image, nombre: row.nombre });
        } else {
          const msg = res.data?.api_message || res.data?.msg || `code=${res.data?.api_code}`;
          process.stdout.write(`❌ ${msg}\n`);
          results.createErr++;
        }
      } catch (e) {
        process.stdout.write(`❌ ${e.message}\n`);
        results.createErr++;
      }
      await sleep(300);
    }
    console.log('');
  }

  // 5. Set images for ALL products
  console.log('─── SETEANDO IMÁGENES ─────────────────────────────────\n');
  for (let i = 0; i < toImage.length; i++) {
    const { cpxh, imageUrl, nombre } = toImage[i];
    process.stdout.write(`[${i + 1}/${toImage.length}] ${nombre.substring(0, 50)}... `);
    if (!imageUrl) {
      process.stdout.write('⚠️  Sin imagen\n');
      results.imgErr++;
      continue;
    }
    try {
      await sleep(50); // small gap to avoid duplicates in xh timestamp
      const ok = await setImage(cpxh, imageUrl);
      if (ok) { process.stdout.write('🖼️  OK\n'); results.imgOk++; }
      else     { process.stdout.write('❌ Error API\n'); results.imgErr++; }
    } catch (e) {
      process.stdout.write(`❌ ${e.message}\n`);
      results.imgErr++;
    }
    await sleep(150);
  }

  // 6. Summary
  console.log('\n' + '═'.repeat(60));
  console.log('📊  RESUMEN');
  console.log('═'.repeat(60));
  console.log(`   Productos creados:    ${results.created} / ${toCreate.length}`);
  console.log(`   Errores al crear:     ${results.createErr}`);
  console.log(`   Imágenes seteadas:    ${results.imgOk} / ${toImage.length}`);
  console.log(`   Errores de imagen:    ${results.imgErr}`);
  console.log(`   Total en servidor:    ${serverProds.length + results.created}`);
  console.log('═'.repeat(60) + '\n');
}

main().catch(e => { console.error('❌ Error fatal:', e); process.exit(1); });
