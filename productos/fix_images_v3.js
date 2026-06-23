#!/usr/bin/env node
/**
 * fix_images_v3.js
 * Arregla los 18 productos que aún tienen URL de página en ProductImage.
 *
 * Estrategia: DELETE → RECREATE (nuevo cpxh) → CreateCpxxkTp (primera llamada → actualiza ProductImage)
 *
 * La causa raíz es que CreateCpxxkTp solo actualiza ProductImage en la primera llamada
 * para un cpxh. Los productos rotos ya tienen registros previos con page URLs,
 * así que se borran y recrean desde cero.
 */

const http  = require('http');
const https = require('https');
const fs    = require('fs');
const path  = require('path');

const CONFIG = {
  BEARER_TOKEN: '7ZKsYaT0pFHuI6J6I6o9H99WEiQuZubHQyY8GM5jmLnHUh156Pyvu5tZoqtZfAa9cDoWld7HLpKSdnY8W-V9g22XXR1ZUEQ2Wo-a5daKJVK3uH_eQFCXde5fCsKrKZAc_Tqo6wyq5Q4T9snukw6EqvUGXEl8FzdtKG5dUjFhDSLFyLgxmhffDOslLNwlonn3eD5LE35_U5EC47VpweAZfw',
  TENANT_ID: '0784565c-7337-43c8-9fdc-355d2ac51e72',
  USER_ID:   '0784565c-7337-43c8-9fdc-355d2ac51e72',
};

// URL hardcodeada para LECHE LIMPIADORA (beautystore.cl no devuelve og:image)
const HARDCODED_IMAGES = {
  'LECHE LIMPIADORA SKIN 1004 HYALU-CICA GENTLE 200ML':
    'https://www.beautystore.cl/wp-content/uploads/2025/09/skin1004-200ml-hyalu-cica-gentle-cleansing-milk-1182575513_1440x-510x510.webp',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function generateId() {
  return `PROD_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function isDirectImage(url) {
  if (!url) return false;
  const u = url.trim();
  if (/\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/i.test(u)) return true;
  if (/cdn\.shopify\.com\//i.test(u)) return true;
  if (/scene7\.com\/is\/image\//i.test(u)) return true;
  if (/\/web\/image\//i.test(u)) return true;
  if (/oss-accelerate\.aliyuncs\.com\//i.test(u)) return true;
  if (/cdn\.[a-z]+\./i.test(u) && /\/(image|img|media|files|cdn)\//i.test(u)) return true;
  if (/yohohongkong\.com.*mkp_image/i.test(u)) return true;
  if (/wp-content\//i.test(u)) return true;
  if (/jumpseller\.com\//i.test(u)) return true;
  if (/norimakeup\.com\/cdn\//i.test(u)) return true;
  return false;
}

// ── og:image scraping ─────────────────────────────────────────────────────────

function fetchHtml(url, redirects = 0) {
  return new Promise((resolve) => {
    if (!url || redirects > 4) { resolve(''); return; }
    let parsed;
    try { parsed = new URL(url); } catch { resolve(''); return; }
    const lib = parsed.protocol === 'https:' ? https : http;
    const req = lib.request({
      hostname: parsed.hostname,
      port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
      path: parsed.pathname + parsed.search,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AISIA-ImageBot/2.0)',
        'Accept': 'text/html,*/*',
      },
      timeout: 14000,
      rejectUnauthorized: false,
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        try {
          const next = new URL(res.headers.location, url).toString();
          res.destroy();
          resolve(fetchHtml(next, redirects + 1));
        } catch { resolve(''); }
        return;
      }
      let data = '';
      res.on('data', c => { if (data.length < 300000) data += c; });
      res.on('end', () => resolve(data));
      res.on('error', () => resolve(''));
    });
    req.on('error', () => resolve(''));
    req.on('timeout', () => { req.destroy(); resolve(''); });
    req.end();
  });
}

function extractOgImage(pageUrl, html) {
  if (!html) return '';
  const patterns = [
    /<meta[^>]+property=["']og:image:secure_url["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image:secure_url["']/i,
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i,
  ];
  for (const p of patterns) {
    const m = html.match(p);
    if (m && m[1]) {
      try {
        const abs = new URL(m[1], pageUrl).toString();
        if (/^https?:\/\//.test(abs)) return abs;
      } catch { /* skip */ }
    }
  }
  return '';
}

// ── API ───────────────────────────────────────────────────────────────────────

function apiRequest(method, urlPath, body) {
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
      { hostname: '47.89.254.85', port: 9344, path: urlPath, method, headers, timeout: 15000 },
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
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
    if (payload) req.write(payload);
    req.end();
  });
}

function isApiOk(res) {
  if (res.status !== 200 && res.status !== 201) return false;
  if (res.parseError) return true;
  const d = res.data;
  if (!d || typeof d !== 'object') return true;
  if (d.api_code !== undefined && String(d.api_code) !== '1') return false;
  if (d.success === false) return false;
  return true;
}

async function getServerProducts() {
  const jp = encodeURIComponent(JSON.stringify({
    Jgbm: CONFIG.TENANT_ID, Rybm: CONFIG.USER_ID,
    Language: 'Spanish', SearchInfo: '', cpjb: '', PageSize: 2000, CurrentPage: 1,
  }));
  const res = await apiRequest('GET', `/api/Mojing/GetProductList?json=${jp}&xtyy=Spanish`);
  if (res.status !== 200) throw new Error(`GetProductList status ${res.status}`);
  const d = res.data?.api_data;
  if (Array.isArray(d)) return d;
  if (d && typeof d === 'object') {
    for (const k of Object.keys(d)) if (Array.isArray(d[k])) return d[k];
  }
  return [];
}

// ── CSV ───────────────────────────────────────────────────────────────────────

const LEVEL_WORDS = new Set(['principiante', 'intermedio', 'avanzado']);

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

function loadCSV() {
  const csvPath = path.join(__dirname, '..', 'productos_actuales.csv');
  const lines = fs.readFileSync(csvPath, 'utf-8').replace(/^\uFEFF/, '').split(/\r?\n/);
  const byName = new Map();
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.replace(/;/g, '').trim() === '') continue;
    const cols = splitCSVLine(line);
    const name = (cols[1] || '').trim();
    if (!name) continue;
    const col6 = norm(cols[6] || '');
    const missingFuncion = LEVEL_WORDS.has(col6);
    const uso = missingFuncion ? (cols[7] || '').trim() : (cols[8] || '').trim();
    byName.set(normKey(name), { uso, image: (cols[4] || '').trim() });
  }
  return byName;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n' + '═'.repeat(65));
  console.log('🔄  FIX IMAGES v3 — Delete → Recreate → CreateCpxxkTp');
  console.log('═'.repeat(65) + '\n');

  // 1. Load CSV and server data
  console.log('📄 Cargando CSV...');
  const csvByName = loadCSV();
  console.log(`   ${csvByName.size} filas en CSV\n`);

  console.log('🌐 Obteniendo productos del servidor...');
  const serverProds = await getServerProducts();
  console.log(`   ${serverProds.length} productos\n`);

  // 2. Find broken products
  const toFix = serverProds.filter(p => !isDirectImage(p.ProductImage));
  console.log(`📋 Productos sin imagen directa: ${toFix.length}`);
  toFix.forEach((p, i) => console.log(`   ${i + 1}. ${p.cpmc.substring(0, 60)}`));
  console.log('');

  if (toFix.length === 0) {
    console.log('✅ Todos los productos tienen imagen directa. Nada que hacer.\n');
    return;
  }

  const stats = { ok: 0, noImg: 0, err: 0 };
  const failed = [];

  for (let i = 0; i < toFix.length; i++) {
    const p = toFix[i];
    console.log(`\n${'─'.repeat(65)}`);
    console.log(`[${i + 1}/${toFix.length}] ${p.cpmc}`);
    console.log(`   cpxh actual: ${p.cpxh}`);

    // 3. Get direct image URL
    let imageUrl = HARDCODED_IMAGES[p.cpmc] || '';

    if (!imageUrl) {
      const pageUrl = (p.ProductImage || '').trim();
      console.log(`   🔍 Scraping: ${pageUrl.substring(0, 70)}`);
      const html = await fetchHtml(pageUrl);
      imageUrl = extractOgImage(pageUrl, html);
    } else {
      console.log(`   🔑 URL hardcodeada para LECHE LIMPIADORA`);
    }

    if (!imageUrl) {
      console.log(`   ⚠️  Sin og:image — saltando`);
      stats.noImg++;
      failed.push({ name: p.cpmc, reason: 'no og:image' });
      continue;
    }
    console.log(`   🖼️  ${imageUrl.substring(0, 75)}`);

    // 4a. DELETE product
    let deleteOk = false;
    try {
      const rDel = await apiRequest('POST', '/api/Mojing/DeleteCpxxk', { cpxh: p.cpxh });
      deleteOk = isApiOk(rDel) || (rDel.data && rDel.data.success);
      console.log(`   🗑️  DeleteCpxxk: ${deleteOk ? 'OK' : 'FALLÓ'} (${rDel.status}, api_code=${rDel.data?.api_code})`);
    } catch (e) {
      console.log(`   ❌ DeleteCpxxk error: ${e.message}`);
    }
    await sleep(600);

    // 4b. RECREATE product — use ALL server-side field values
    const newCpxh = generateId();
    const csvRow = csvByName.get(normKey(p.cpmc)) || {};

    const createPayload = {
      cpxh:      newCpxh,
      jgbm:      CONFIG.TENANT_ID,
      rybm:      CONFIG.USER_ID,
      cpmc:      p.cpmc,
      bz:        p.bz        || '',
      gxlx:      p.gxlx      || '',
      gxlxMc:    p.gxlxMc    || '',
      gsbpslx:   p.gsbpslx   || '',
      gsbpslxMc: p.gsbpslxMc || '',
      gszb:      p.gszb      || '',
      gszbMc:    p.gszbMc    || '',
      cpjb:      p.cpjb      || '1',
      syff:      p.syff      || csvRow.uso || '',
      hbdw:      p.hbdw      || 'bs',
      cphllx:    p.cphllx    || '1',
      xtyy:      'Spanish',
      cpgx:      p.cpgx      || '',
      sfty:      p.sfty      || '1',
      cpjg:      p.cpjg      || '0',
    };

    let createOk = false;
    try {
      const rCreate = await apiRequest('POST', '/api/Mojing/CreateCpxxk', createPayload);
      createOk = isApiOk(rCreate);
      console.log(`   ✨ CreateCpxxk: ${createOk ? 'OK' : 'FALLÓ'} (${rCreate.status}, api_code=${rCreate.data?.api_code}) cpxh=${newCpxh}`);
      if (!createOk) {
        console.log(`      msg: ${rCreate.data?.api_message || JSON.stringify(rCreate.data).substring(0, 100)}`);
      }
    } catch (e) {
      console.log(`   ❌ CreateCpxxk error: ${e.message}`);
    }

    if (!createOk) {
      stats.err++;
      failed.push({ name: p.cpmc, reason: 'CreateCpxxk failed' });
      continue;
    }
    await sleep(600);

    // 4c. CREATE image record (first call for new cpxh → sets ProductImage)
    const xh = `IMG_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    let tpOk = false;
    try {
      const rTp = await apiRequest('POST', '/api/Mojing/CreateCpxxkTp', {
        xh, cpxh: newCpxh,
        cptp_dz: imageUrl, cptp_dz_slt: imageUrl,
        jlsx: 0,
      });
      tpOk = isApiOk(rTp);
      console.log(`   🖼️  CreateCpxxkTp: ${tpOk ? 'OK' : 'FALLÓ'} (${rTp.status}, api_code=${rTp.data?.api_code})`);
    } catch (e) {
      console.log(`   ❌ CreateCpxxkTp error: ${e.message}`);
    }

    if (!tpOk) {
      stats.err++;
      failed.push({ name: p.cpmc, reason: 'CreateCpxxkTp failed' });
      continue;
    }

    // 4d. VERIFY — re-fetch and check ProductImage
    await sleep(2500);
    try {
      const fresh = await getServerProducts();
      const updated = fresh.find(q => normKey(q.cpmc) === normKey(p.cpmc));
      if (!updated) {
        console.log(`   ❓ Producto no encontrado en re-fetch`);
        stats.err++;
        failed.push({ name: p.cpmc, reason: 'not found after recreate' });
      } else if (isDirectImage(updated.ProductImage)) {
        console.log(`   ✅ VERIFICADO: ProductImage = ${updated.ProductImage.substring(0, 70)}`);
        stats.ok++;
      } else {
        console.log(`   ❌ ProductImage NO se actualizó: ${(updated.ProductImage || '(vacío)').substring(0, 70)}`);
        stats.err++;
        failed.push({ name: p.cpmc, reason: 'ProductImage not updated after recreate', current: updated.ProductImage });
      }
    } catch (e) {
      console.log(`   ❌ Error en verificación: ${e.message}`);
      stats.err++;
      failed.push({ name: p.cpmc, reason: `verify error: ${e.message}` });
    }

    await sleep(400);
  }

  // ── Summary ───────────────────────────────────────────────────────────────
  console.log('\n' + '═'.repeat(65));
  console.log('📊  RESUMEN FINAL');
  console.log('═'.repeat(65));
  console.log(`   ✅ Arreglados (verificados): ${stats.ok}`);
  console.log(`   ⚠️  Sin og:image:            ${stats.noImg}`);
  console.log(`   ❌ Errores:                  ${stats.err}`);

  if (failed.length) {
    console.log('\n📋 Fallidos:');
    failed.forEach(f => console.log(`   - ${f.name} → ${f.reason}${f.current ? ' | url=' + f.current.substring(0, 60) : ''}`));
  }
  console.log('═'.repeat(65) + '\n');
}

main().catch(e => { console.error('Fatal:', e); process.exit(1); });
