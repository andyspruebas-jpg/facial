#!/usr/bin/env node
/**
 * fix_images.js
 * Para los productos cuya URL de imagen en el CSV es una página web (no imagen directa),
 * hace scraping del og:image y actualiza el registro en el servidor.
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

// ── Helpers ───────────────────────────────────────────────────────────────────

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function normKey(s) {
  return String(s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toUpperCase().replace(/\s+/g, ' ').trim();
}

function isDirectImage(url) {
  if (!url) return false;
  const u = url.trim();
  if (/\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/i.test(u)) return true;
  if (/cdn\.shopify\.com\//i.test(u)) return true;
  if (/scene7\.com\/is\/image\//i.test(u)) return true;   // Adobe Scene7
  if (/\/web\/image\//i.test(u)) return true;             // Odoo image endpoint
  if (/oss-accelerate\.aliyuncs\.com\//i.test(u)) return true;
  if (/cdn\.[a-z]+\./i.test(u) && /\/(image|img|media|files|cdn)\//i.test(u)) return true;
  return false;
}

// ── Fetch page HTML (with redirects) ─────────────────────────────────────────

function fetchHtml(url, redirects = 0) {
  return new Promise((resolve) => {
    if (!url || redirects > 4) { resolve(''); return; }

    let parsed;
    try { parsed = new URL(url); } catch { resolve(''); return; }

    const lib = parsed.protocol === 'https:' ? https : http;
    const req = lib.request({
      hostname: parsed.hostname,
      port:     parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
      path:     parsed.pathname + parsed.search,
      method:   'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AISIA-ImageBot/1.0)',
        'Accept':     'text/html,*/*',
      },
      timeout: 12000,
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
      res.on('data', c => { if (data.length < 150000) data += c; });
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
        if (isDirectImage(abs) || /^https?:\/\//.test(abs)) return abs;
      } catch { /* skip */ }
    }
  }
  return '';
}

// ── API calls ─────────────────────────────────────────────────────────────────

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
          catch { resolve({ status: res.statusCode, data: d }); }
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
  const d = res.data;
  if (d && typeof d === 'object' && d.api_code !== undefined && String(d.api_code) !== '1') return false;
  return true;
}

async function getServerProducts() {
  const jp = encodeURIComponent(JSON.stringify({
    Jgbm: CONFIG.TENANT_ID, Rybm: CONFIG.USER_ID,
    Language: 'Spanish', SearchInfo: '', cpjb: '', PageSize: 2000, CurrentPage: 1,
  }));
  const res = await apiRequest('GET', `/api/Mojing/GetProductList?json=${jp}&xtyy=Spanish`);
  const d = res.data?.api_data;
  if (Array.isArray(d)) return d;
  if (d && typeof d === 'object') {
    for (const k of Object.keys(d)) if (Array.isArray(d[k])) return d[k];
  }
  return [];
}

async function updateProductImage(prod, imageUrl) {
  // 1. SaveCpxxk (update main ProductImage field)
  const payload = {
    ...prod,
    ProductImage:    imageUrl,
    ProductImageSlt: imageUrl,
    Cptps: prod.Cptps || [],
  };
  delete payload.undefined;
  const r1 = await apiRequest('POST', '/api/Mojing/SaveCpxxk', payload);

  // 2. CreateCpxxkTp (add image record)
  const xh = `IMG_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  await sleep(60);
  const r2 = await apiRequest('POST', '/api/Mojing/CreateCpxxkTp', {
    xh, cpxh: prod.cpxh,
    cptp_dz: imageUrl, cptp_dz_slt: imageUrl,
    jlsx: 0,
  });

  return isApiOk(r1) || isApiOk(r2);
}

// ── CSV ───────────────────────────────────────────────────────────────────────

function loadCsvImageMap() {
  const lines = fs.readFileSync(
    path.join(__dirname, '..', 'productos_actuales.csv'), 'utf-8'
  ).replace(/^\uFEFF/, '').split(/\r?\n/);

  const map = new Map(); // normKey(name) → imageUrl
  for (const line of lines.slice(1)) {
    const t = line.trim().replace(/\r$/, '');
    if (!t || t.replace(/;/g,'').trim() === '') continue;
    const cols = t.split(';');
    const name = (cols[1] || '').trim();
    const img  = (cols[4] || '').trim();
    if (name) map.set(normKey(name), img);
  }
  return map;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n' + '═'.repeat(62));
  console.log('🖼️   FIX IMAGES — Extracción og:image y actualización');
  console.log('═'.repeat(62) + '\n');

  // Load data
  const csvImageMap   = loadCsvImageMap();
  console.log('🌐 Obteniendo productos del servidor...');
  const serverProds   = await getServerProducts();
  console.log(`   Servidor: ${serverProds.length} productos\n`);

  // Index server products by normalized name
  const serverByName = new Map();
  for (const p of serverProds) {
    if (p.cpmc) serverByName.set(normKey(p.cpmc), p);
  }

  // Find products with non-image URLs
  const toFix = [];
  for (const [key, imgUrl] of csvImageMap) {
    if (!isDirectImage(imgUrl)) {
      const prod = serverByName.get(key);
      if (prod) toFix.push({ prod, pageUrl: imgUrl });
    }
  }

  console.log(`📋 Productos con URL de página (no imagen directa): ${toFix.length}\n`);

  const stats = { ok: 0, noImage: 0, err: 0 };
  const failed = [];

  for (let i = 0; i < toFix.length; i++) {
    const { prod, pageUrl } = toFix[i];
    const name = prod.cpmc.substring(0, 50);
    process.stdout.write(`[${i + 1}/${toFix.length}] ${name}\n`);
    process.stdout.write(`   🔍 Fetch: ${pageUrl.substring(0, 70)}...\n`);

    // Fetch page
    const html     = await fetchHtml(pageUrl);
    const imageUrl = extractOgImage(pageUrl, html);

    if (!imageUrl) {
      process.stdout.write(`   ⚠️  Sin og:image encontrado\n`);
      stats.noImage++;
      failed.push({ name: prod.cpmc, pageUrl, reason: 'no og:image' });
      await sleep(500);
      continue;
    }

    process.stdout.write(`   🖼️  Imagen: ${imageUrl.substring(0, 70)}\n`);

    // Update product
    try {
      const ok = await updateProductImage(prod, imageUrl);
      if (ok) {
        process.stdout.write(`   ✅ Actualizado\n`);
        stats.ok++;
      } else {
        process.stdout.write(`   ❌ Error API\n`);
        stats.err++;
        failed.push({ name: prod.cpmc, pageUrl, imageUrl, reason: 'api error' });
      }
    } catch (e) {
      process.stdout.write(`   ❌ ${e.message}\n`);
      stats.err++;
      failed.push({ name: prod.cpmc, pageUrl, reason: e.message });
    }

    await sleep(600); // polite delay between page fetches
    console.log('');
  }

  // Summary
  console.log('═'.repeat(62));
  console.log('📊  RESUMEN');
  console.log('═'.repeat(62));
  console.log(`   ✅ Imágenes actualizadas: ${stats.ok}`);
  console.log(`   ⚠️  Sin og:image:         ${stats.noImage}`);
  console.log(`   ❌ Errores API:           ${stats.err}`);

  if (failed.length) {
    // Save failed list
    const outPath = path.join(__dirname, 'fix_images_failed.json');
    fs.writeFileSync(outPath, JSON.stringify(failed, null, 2));
    console.log(`\n📄 Fallidos guardados en: ${outPath}`);
    failed.forEach(f => console.log(`   - ${f.name} → ${f.reason}`));
  }
  console.log('═'.repeat(62) + '\n');
}

main().catch(e => { console.error('Fatal:', e); process.exit(1); });
