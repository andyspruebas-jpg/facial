#!/usr/bin/env node
/**
 * fix_images_v2.js
 * Finds products whose ProductImage is a page URL (not a direct image),
 * scrapes the og:image, and calls SaveCpxxk with a MINIMAL explicit payload
 * (matching the pattern that actually works, per update_skin1004_dermo_data.js).
 */

const http  = require('http');
const https = require('https');

const CONFIG = {
  BEARER_TOKEN: '7ZKsYaT0pFHuI6J6I6o9H99WEiQuZubHQyY8GM5jmLnHUh156Pyvu5tZoqtZfAa9cDoWld7HLpKSdnY8W-V9g22XXR1ZUEQ2Wo-a5daKJVK3uH_eQFCXde5fCsKrKZAc_Tqo6wyq5Q4T9snukw6EqvUGXEl8FzdtKG5dUjFhDSLFyLgxmhffDOslLNwlonn3eD5LE35_U5EC47VpweAZfw',
  TENANT_ID: '0784565c-7337-43c8-9fdc-355d2ac51e72',
  USER_ID:   '0784565c-7337-43c8-9fdc-355d2ac51e72',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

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
  if (/beautystore\.cl\/wp-content\//i.test(u)) return true;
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
      res.on('data', c => { if (data.length < 200000) data += c; });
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

/**
 * SaveCpxxk using a minimal but complete explicit payload.
 * This avoids the bug where spreading ...prod causes silent failure.
 */
async function saveProductImage(p, imageUrl) {
  const payload = {
    cpxh:        p.cpxh,
    jgbm:        CONFIG.TENANT_ID,
    rybm:        CONFIG.USER_ID,
    gxlx:        p.gxlx        || '1001',
    gxlxMc:      p.gxlxMc      || '',
    gsbpslx:     p.gsbpslx     || '',
    gsbpslxMc:   p.gsbpslxMc   || '',
    gszb:        p.gszb        || '1000',
    gszbMc:      p.gszbMc      || '',
    sfty:        p.sfty        || '1',
    cpmc:        p.cpmc,
    bz:          p.bz          || '',
    cpjg:        p.cpjg        || '0',
    cpgx:        p.cpgx        || '',
    cpjb:        p.cpjb        || '1',
    syff:        p.syff        || '',
    hbdw:        p.hbdw        || 'bs',
    cphllx:      p.cphllx      || '1',
    xtyy:        p.xtyy        || 'Spanish',
    cpzl:        p.cpzl        || null,
    ProductImage:    imageUrl,
    ProductImageSlt: imageUrl,
    Cptps: p.Cptps || [],
  };

  const r = await apiRequest('POST', '/api/Mojing/SaveCpxxk', payload);
  if (!isApiOk(r)) {
    console.log(`     [SaveCpxxk] status=${r.status} api_code=${r.data?.api_code} msg=${r.data?.api_message || r.data?.msg || ''}`);
  }
  return isApiOk(r);
}

/**
 * Also add an image record via CreateCpxxkTp (belt-and-suspenders approach).
 */
async function addImageRecord(cpxh, imageUrl) {
  const xh = `IMG_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  await sleep(60); // avoid timestamp collisions
  const r = await apiRequest('POST', '/api/Mojing/CreateCpxxkTp', {
    xh, cpxh,
    cptp_dz: imageUrl, cptp_dz_slt: imageUrl,
    jlsx: 0,
  });
  return isApiOk(r);
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n' + '═'.repeat(65));
  console.log('🖼️   FIX IMAGES v2 — SaveCpxxk minimal payload + og:image scrape');
  console.log('═'.repeat(65) + '\n');

  console.log('🌐 Obteniendo productos del servidor...');
  const serverProds = await getServerProducts();
  console.log(`   Total: ${serverProds.length} productos\n`);

  // Find products whose ProductImage is NOT a direct image URL
  const toFix = serverProds.filter(p => !isDirectImage(p.ProductImage));
  console.log(`📋 Productos sin imagen directa: ${toFix.length}\n`);

  if (toFix.length === 0) {
    console.log('✅ Todos los productos ya tienen imagen directa. Nada que hacer.\n');
    return;
  }

  // Show the list
  toFix.forEach((p, i) => {
    const img = p.ProductImage ? p.ProductImage.substring(0, 60) : '(vacío)';
    console.log(`  ${i + 1}. ${p.cpmc.substring(0, 50)}`);
    console.log(`     img: ${img}`);
  });
  console.log('');

  const stats = { ok: 0, noImage: 0, err: 0 };
  const failed = [];

  for (let i = 0; i < toFix.length; i++) {
    const p = toFix[i];
    const pageUrl = (p.ProductImage || '').trim();
    console.log(`[${i + 1}/${toFix.length}] ${p.cpmc.substring(0, 55)}`);

    if (!pageUrl) {
      console.log(`   ⚠️  Sin URL de imagen en el servidor`);
      stats.noImage++;
      failed.push({ name: p.cpmc, reason: 'no url in server' });
      continue;
    }

    console.log(`   🔍 ${pageUrl.substring(0, 70)}`);

    // Fetch og:image
    const html     = await fetchHtml(pageUrl);
    const imageUrl = extractOgImage(pageUrl, html);

    if (!imageUrl) {
      console.log(`   ⚠️  Sin og:image`);
      stats.noImage++;
      failed.push({ name: p.cpmc, pageUrl, reason: 'no og:image' });
      await sleep(400);
      continue;
    }

    console.log(`   🖼️  ${imageUrl.substring(0, 70)}`);

    // SaveCpxxk with minimal explicit payload
    let saveOk = false;
    try {
      saveOk = await saveProductImage(p, imageUrl);
      if (saveOk) console.log(`   ✅ SaveCpxxk OK`);
      else        console.log(`   ⚠️  SaveCpxxk FALLÓ — intentando solo CreateCpxxkTp`);
    } catch (e) {
      console.log(`   ❌ SaveCpxxk error: ${e.message}`);
    }

    // Always also add image record via CreateCpxxkTp
    let tpOk = false;
    try {
      tpOk = await addImageRecord(p.cpxh, imageUrl);
      if (tpOk) console.log(`   ✅ CreateCpxxkTp OK`);
      else      console.log(`   ❌ CreateCpxxkTp FALLÓ`);
    } catch (e) {
      console.log(`   ❌ CreateCpxxkTp error: ${e.message}`);
    }

    if (saveOk || tpOk) {
      stats.ok++;
    } else {
      stats.err++;
      failed.push({ name: p.cpmc, pageUrl, imageUrl, reason: 'both API calls failed' });
    }

    await sleep(700);
    console.log('');
  }

  // ── Summary ───────────────────────────────────────────────────────────────
  console.log('═'.repeat(65));
  console.log('📊  RESUMEN');
  console.log('═'.repeat(65));
  console.log(`   ✅ Actualizados:    ${stats.ok}`);
  console.log(`   ⚠️  Sin og:image:   ${stats.noImage}`);
  console.log(`   ❌ Errores API:     ${stats.err}`);

  if (failed.length) {
    console.log('\n📋 Fallidos:');
    failed.forEach(f => console.log(`   - ${f.name} → ${f.reason}`));
  }
  console.log('═'.repeat(65) + '\n');
}

main().catch(e => { console.error('Fatal:', e); process.exit(1); });
