#!/usr/bin/env node
/**
 * Sincroniza SOLO la rutina (cpzl) desde produc_linea.csv al catálogo remoto.
 * No modifica funciones/indicadores ni otros campos de negocio.
 *
 * Uso:
 *   node productos/sync_rutina_from_csv.js
 *   node productos/sync_rutina_from_csv.js --dry-run
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const CONFIG = {
  API_BASE: 'http://47.89.254.85:9344',
  BEARER_TOKEN: process.env.API_TOKEN || '',
  TENANT_ID: '0784565c-7337-43c8-9fdc-355d2ac51e72',
  USER_ID: '0784565c-7337-43c8-9fdc-355d2ac51e72',
};

const ROUTINE_MAP = {
  LIMPIEZA: 'LIMPIEZA',
  TONICO: 'TONICO',
  SERUM: 'SERUM',
  CONTORNO: 'CONTORNO',
  HIDRATACION: 'HIDRATACION',
  PROTECTOR: 'PROTECTOR',
  EXFOLIANTE: 'EXFOLIANTE',
  ADICIONAL: 'ADICIONAL',
};

const PRODUCT_NAME_ALIASES = {
  'KIT AMPOLLAS SKIN 10044 PIEZAS': 'KIT AMPOLLAS SKIN 1004 PIEZAS',
};

function parseCsvLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (ch === ';' && !inQuotes) {
      values.push(current);
      current = '';
      continue;
    }
    current += ch;
  }

  values.push(current);
  return values;
}

function normalizeName(name) {
  const trimmed = String(name || '').trim();
  const canonical = PRODUCT_NAME_ALIASES[trimmed] || trimmed;

  return canonical
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeRoutine(value) {
  const key = String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim();
  return ROUTINE_MAP[key] || '';
}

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
          try {
            resolve({ status: res.statusCode, data: JSON.parse(data) });
          } catch (e) {
            resolve({ status: res.statusCode, data, parseError: true });
          }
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
    PageSize: 2000,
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

function loadRoutineFromCsv() {
  const csvPath = path.join(__dirname, '..', 'produc_linea.csv');
  const content = fs.readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '');
  const lines = content.split(/\r?\n/);
  const routineByName = new Map();

  for (const line of lines.slice(1)) {
    const trimmed = line.trim().replace(/\r$/, '');
    if (!trimmed || trimmed.replace(/;/g, '').trim() === '') continue;

    const cols = parseCsvLine(trimmed);
    const name = (cols[1] || '').trim();
    const routine = normalizeRoutine(cols[4]);
    if (!name || !routine) continue;

    routineByName.set(normalizeName(name), {
      name,
      routine,
      rawRoutine: (cols[4] || '').trim(),
    });
  }

  return routineByName;
}

function buildSavePayload(current, cpzl) {
  return {
    cpxh: current.cpxh,
    jgbm: current.jgbm || CONFIG.TENANT_ID,
    rybm: current.rybm || CONFIG.TENANT_ID,
    gxlx: current.gxlx || '',
    gxlxMc: current.gxlxMc || '',
    gsbpslx: current.gsbpslx || '',
    gsbpslxMc: current.gsbpslxMc || null,
    gszb: current.gszb || '',
    gszbMc: current.gszbMc || '',
    sfty: current.sfty || '1',
    sftyMc: current.sftyMc ?? null,
    cpmc: current.cpmc || '',
    bz: current.bz || '',
    cpjg: current.cpjg || '0',
    cpgx: current.cpgx || '',
    cpzl,
    cpjb: current.cpjb || '1',
    cpjbMc: current.cpjbMc ?? null,
    syff: current.syff || '',
    hbdw: current.hbdw || 'bs',
    cphllx: current.cphllx || '1',
    xtyy: current.xtyy || 'Spanish',
    ProductImage: current.ProductImage || '',
    ProductImageSlt: current.ProductImageSlt || current.ProductImage || '',
    Cptps: Array.isArray(current.Cptps) ? current.Cptps : [],
  };
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const routineByName = loadRoutineFromCsv();
  const liveProducts = await getAllProducts();

  const foundCsvNames = new Set();
  const stats = {
    updated: 0,
    alreadyOk: 0,
    missingInCsv: 0,
    errors: 0,
  };
  const errors = [];

  console.log(`\nProductos CSV con rutina: ${routineByName.size}`);
  console.log(`Productos en servidor: ${liveProducts.length}`);

  for (let i = 0; i < liveProducts.length; i += 1) {
    const current = liveProducts[i];
    const name = String(current.cpmc || '').trim();
    const key = normalizeName(name);
    const csvInfo = routineByName.get(key);

    if (!csvInfo) {
      stats.missingInCsv += 1;
      continue;
    }

    foundCsvNames.add(key);

    const expected = csvInfo.routine;
    const actual = normalizeRoutine(current.cpzl);
    if (actual === expected) {
      stats.alreadyOk += 1;
      continue;
    }

    if (dryRun) {
      console.log(`[DRY] ${name}: ${current.cpzl || 'null'} -> ${expected}`);
      stats.updated += 1;
      continue;
    }

    process.stdout.write(`[${i + 1}/${liveProducts.length}] ${name}: ${current.cpzl || 'null'} -> ${expected} ... `);
    try {
      const payload = buildSavePayload(current, expected);
      const response = await request('POST', '/api/Mojing/SaveCpxxk', payload);
      const ok = response.status === 200 || response.status === 201
        || response.data?.success === true
        || response.data?.api_code === '1';

      if (ok) {
        process.stdout.write('OK\n');
        stats.updated += 1;
      } else {
        process.stdout.write(`ERROR ${response.status}\n`);
        stats.errors += 1;
        errors.push({ name, reason: `status ${response.status}`, response: response.data });
      }
    } catch (error) {
      process.stdout.write(`ERROR ${error.message}\n`);
      stats.errors += 1;
      errors.push({ name, reason: error.message });
    }

    await new Promise((resolve) => setTimeout(resolve, 120));
  }

  const notFoundOnServer = [];
  for (const [csvName, info] of routineByName.entries()) {
    if (!foundCsvNames.has(csvName)) notFoundOnServer.push(info.name);
  }

  console.log('\n─── Resumen Sync Rutina ─────────────────');
  console.log(`  Actualizados:     ${stats.updated}`);
  console.log(`  Ya correctos:     ${stats.alreadyOk}`);
  console.log(`  Sin match en CSV: ${stats.missingInCsv}`);
  console.log(`  Errores:          ${stats.errors}`);
  console.log(`  CSV no en server: ${notFoundOnServer.length}`);

  if (notFoundOnServer.length) {
    console.log('\nCSV no encontrados en servidor:');
    notFoundOnServer.forEach((name) => console.log(`  - ${name}`));
  }

  if (errors.length) {
    console.log('\nErrores:');
    errors.slice(0, 20).forEach((err) => console.log(`  - ${err.name}: ${err.reason}`));
  }
}

main().catch((error) => {
  console.error('Error fatal:', error);
  process.exit(1);
});
