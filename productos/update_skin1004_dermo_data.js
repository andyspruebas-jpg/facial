#!/usr/bin/env node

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

const PRODUCT_NAME_ALIASES = {
  'PROTECTOR SOLAR CENTELLA AIR FIT 50ML ULTRA LIGERO 30 FPS': 'PROTECTOR SOLAR CENTELLA AIR FIT 50ML',
  'PROTECTOR SOLAR AIR FIT LINEA CENTELLA 50ML  50 FPS': 'PROTECTOR SOLAR AIR FIT LINEA CENTELLA 50ML',
  'CREMA CALMANTE LINEA CENTELLA 75ML': 'CREMA GEL CALMANTE LINEA CENTELLA 75ML',
};

const FUNCTION_MAPPING = {
  'Limpieza': { id: '1001', name: 'Limpieza' },
  'Control de grasa': { id: '1002', name: 'Control de grasa' },
  'Control de sebo': { id: '1026', name: 'Control de sebo' },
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
};

const INDICATOR_MAPPING = {
  'Sebo T': { id: '1000', name: 'Sebo t' },
  'Subo U': { id: '1001', name: 'Sebo u' },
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
};

const LEVEL_MAPPING = {
  'Principiante': '1',
  'Intermedio': '2',
  'Avanzado': '3',
};

function parseSemicolonCsvLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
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

function splitCommaValues(value) {
  return (value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function uniqueByName(items) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    if (!item || seen.has(item.name)) continue;
    seen.add(item.name);
    out.push(item);
  }
  return out;
}

function buildFunctionData(rawValue) {
  const mapped = splitCommaValues(rawValue)
    .map((item) => FUNCTION_MAPPING[item] || null)
    .filter(Boolean);
  const unique = uniqueByName(mapped);
  return {
    ids: unique.map((item) => item.id).join('|') || '1001',
    names: unique.map((item) => item.name).join('|') || 'General',
    display: unique.map((item) => item.name).join(' • '),
    rawNames: splitCommaValues(rawValue),
  };
}

function buildIndicatorData(primaryValue) {
  const mapped = splitCommaValues(primaryValue)
    .map((item) => INDICATOR_MAPPING[item] || null)
    .filter(Boolean);
  const unique = uniqueByName(mapped);
  return {
    ids: unique.map((item) => item.id).join('|') || '1000',
    names: unique.map((item) => item.name).join('|') || 'General',
    rawNames: splitCommaValues(primaryValue),
  };
}

function normalizeName(name) {
  const trimmed = (name || '').trim();
  return PRODUCT_NAME_ALIASES[trimmed] || trimmed;
}

function normalizeOverrideKey(name) {
  return normalizeName(name)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .trim();
}

function isRenderableImageUrl(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return false;
  return /\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/i.test(trimmed)
    || trimmed.includes('cdn.shopify.com/')
    || trimmed.includes('oss-accelerate.aliyuncs.com/')
    || trimmed.includes('images.unsplash.com/');
}

function loadDirectImageMap() {
  const mapPath = path.join(__dirname, 'set_images_via_tp.js');
  if (!fs.existsSync(mapPath)) return new Map();

  const content = fs.readFileSync(mapPath, 'utf8');
  const entries = [...content.matchAll(/'([^']+)':\s*'([^']+)'/g)];
  return new Map(entries.map(([, name, url]) => [normalizeName(name), url]));
}

const DIRECT_IMAGE_MAP = loadDirectImageMap();

const REMOTE_IMAGE_CACHE = new Map();

function fetchTextUrl(url, redirectCount = 0) {
  return new Promise((resolve, reject) => {
    if (!url || redirectCount > 5) {
      resolve('');
      return;
    }

    const parsed = new URL(url);
    const client = parsed.protocol === 'https:' ? https : http;

    const req = client.request({
      hostname: parsed.hostname,
      port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
      path: `${parsed.pathname}${parsed.search}`,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AISIA Product Sync/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
    }, (res) => {
      const location = res.headers.location;
      if (location && res.statusCode >= 300 && res.statusCode < 400) {
        const nextUrl = new URL(location, url).toString();
        resolve(fetchTextUrl(nextUrl, redirectCount + 1));
        return;
      }

      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => resolve(data));
    });

    req.on('error', reject);
    req.end();
  });
}

function extractMetaImage(pageUrl, html) {
  if (!html) return '';

  const patterns = [
    /<meta[^>]+property=["']og:image:secure_url["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image:secure_url["']/i,
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i,
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    const candidate = match && match[1] ? new URL(match[1], pageUrl).toString() : '';
    if (isRenderableImageUrl(candidate)) return candidate;
  }

  return '';
}

async function resolveImageUrl(row, current) {
  const directImage = DIRECT_IMAGE_MAP.get(row.productName) || DIRECT_IMAGE_MAP.get(row.sourceName) || '';
  const currentImage = current.ProductImageSlt || current.ProductImage || '';
  const csvImage = isRenderableImageUrl(row.imageUrl) ? row.imageUrl : '';
  const pageUrl = !csvImage && row.imageUrl ? row.imageUrl : '';

  if (directImage) return directImage;
  if (csvImage) return csvImage;

  if (pageUrl) {
    if (!REMOTE_IMAGE_CACHE.has(pageUrl)) {
      try {
        const html = await fetchTextUrl(pageUrl);
        REMOTE_IMAGE_CACHE.set(pageUrl, extractMetaImage(pageUrl, html));
      } catch (error) {
        REMOTE_IMAGE_CACHE.set(pageUrl, '');
      }
    }

    const resolvedFromPage = REMOTE_IMAGE_CACHE.get(pageUrl) || '';
    if (resolvedFromPage) return resolvedFromPage;
  }

  if (isRenderableImageUrl(currentImage)) return currentImage;

  return '';
}

function loadCsvRows() {
  const csvPath = path.join(__dirname, '..', 'productos_dermoanalizador.csv');
  const content = fs.readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '');
  const lines = content.split(/\r?\n/).filter(Boolean);
  const rows = lines
    .slice(1)
    .map(parseSemicolonCsvLine)
    .filter((row) => (row[1] || '').trim().toUpperCase() === 'SKIN 1004');

  return rows.map((row) => ({
    sourceName: (row[0] || '').trim(),
    productName: normalizeName(row[0]),
    imageUrl: (row[2] || '').trim(),
    indicatorsPrimary: (row[3] || '').trim(),
    commercialName: (row[4] || '').trim(),
    functionsValue: (row[5] || '').trim(),
    indicatorsSecondary: (row[6] || '').trim(),
    levelLabel: (row[7] || '').trim(),
    usage: (row[8] || '').trim(),
    skinType: (row[9] || '').trim(),
  }));
}

function readCreationReport() {
  const reportPath = path.join(__dirname, '..', 'creation_report.json');
  return JSON.parse(fs.readFileSync(reportPath, 'utf8')).successDetails || [];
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
      {
        hostname: '47.89.254.85',
        port: 9344,
        path: urlPath,
        method,
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(data) });
          } catch (error) {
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
  const jsonParam = encodeURIComponent(
    JSON.stringify({
      Jgbm: CONFIG.TENANT_ID,
      Rybm: CONFIG.USER_ID,
      Language: 'Spanish',
      SearchInfo: '',
      cpjb: '',
      PageSize: 1000,
      CurrentPage: 1,
    })
  );

  const response = await request('GET', `/api/Mojing/GetProductList?json=${jsonParam}&xtyy=Spanish`);
  const apiData = response.data && response.data.api_data;

  if (!apiData) return [];
  if (Array.isArray(apiData)) return apiData;

  for (const key of Object.keys(apiData)) {
    if (Array.isArray(apiData[key])) return apiData[key];
  }

  return [];
}

function buildDescription(row, functionData, indicatorData) {
  const parts = [];

  if (row.commercialName) parts.push(row.commercialName);
  if (functionData.display) parts.push(functionData.display);
  if (row.skinType) parts.push(`Skin type: ${row.skinType}`);
  if (indicatorData.rawNames.length) parts.push(`Indicador: ${indicatorData.rawNames.join(', ')}`);

  return parts.join(' | ');
}

function createProductImageRecord(cpxh, imageUrl) {
  return request('POST', '/api/Mojing/CreateCpxxkTp', {
    xh: `IMG_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    cpxh,
    cptp_dz: imageUrl,
    cptp_dz_slt: imageUrl,
    jlsx: 0,
  });
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const inspectIndex = process.argv.indexOf('--inspect');
  const inspectName = inspectIndex >= 0 ? process.argv[inspectIndex + 1] : '';
  const onlyIndex = process.argv.indexOf('--only');
  const onlyName = onlyIndex >= 0 ? normalizeName(process.argv[onlyIndex + 1]) : '';
  const rewriteOverrides = process.argv.includes('--rewrite-overrides');
  const csvRows = loadCsvRows();
  const createdProducts = readCreationReport().filter((item) => item.brand === 'SKIN 1004');
  const createdByName = new Map(createdProducts.map((item) => [item.name.trim(), item]));
  const liveProducts = await getAllProducts();
  const liveById = new Map(liveProducts.map((item) => [item.cpxh, item]));

  if (inspectName) {
    const normalizedInspectName = normalizeName(inspectName);
    const created = createdByName.get(normalizedInspectName);
    const row = csvRows.find((item) => item.productName === normalizedInspectName);
    const current = created ? liveById.get(created.productId) || null : null;
    const resolvedImageUrl = row && current ? await resolveImageUrl(row, current) : '';

    console.log(JSON.stringify({
      inspectName,
      normalizedInspectName,
      created,
      csvRow: row,
      liveProduct: current,
      resolvedImageUrl,
    }, null, 2));
    return;
  }

  if (rewriteOverrides) {
    const outputPath = path.join(__dirname, '..', 'aisia-frontend', 'src', 'data', 'skin1004DermoOverrides.json');
    const overrides = {};

    for (const row of csvRows) {
      const created = createdByName.get(row.productName);
      const current = created ? liveById.get(created.productId) || {} : {};
      const imageUrl = await resolveImageUrl(row, current);

      overrides[normalizeOverrideKey(row.productName)] = {
        productName: row.productName,
        imageUrl: imageUrl || row.imageUrl || '',
        indicators: splitCommaValues(row.indicatorsPrimary),
        commercialName: row.commercialName,
        functions: splitCommaValues(row.functionsValue),
        level: row.levelLabel,
        usage: row.usage,
        skinType: row.skinType,
      };
    }

    fs.writeFileSync(outputPath, `${JSON.stringify(overrides, null, 2)}\n`, 'utf8');
    console.log(`Overrides actualizados: ${Object.keys(overrides).length}`);
    console.log(`Archivo: ${outputPath}`);
    return;
  }

  const targetRows = onlyName ? csvRows.filter((row) => row.productName === onlyName) : csvRows;

  console.log(`\nSKIN 1004 en CSV: ${csvRows.length}`);
  console.log(`SKIN 1004 en creation_report: ${createdProducts.length}`);
  console.log(`SKIN 1004 en catálogo remoto: ${liveProducts.filter((item) => item.jgbm === CONFIG.TENANT_ID).length}\n`);

  const unmatched = [];
  const results = { success: 0, error: 0, skipped: 0 };

  for (let i = 0; i < targetRows.length; i += 1) {
    const row = targetRows[i];
    const created = createdByName.get(row.productName);

    if (!created) {
      unmatched.push(row.sourceName);
      console.log(`[${i + 1}/${targetRows.length}] ${row.sourceName} -> sin match en creation_report`);
      results.skipped += 1;
      continue;
    }

    const current = liveById.get(created.productId) || {};
    const functionData = buildFunctionData(row.functionsValue);
    const indicatorData = buildIndicatorData(row.indicatorsPrimary);
    const imageUrl = await resolveImageUrl(row, current);
    const payload = {
      cpxh: created.productId,
      jgbm: current.jgbm || CONFIG.TENANT_ID,
      rybm: current.rybm || CONFIG.TENANT_ID,
      gxlx: functionData.ids,
      gxlxMc: functionData.names,
      gsbpslx: current.gsbpslx || '',
      gszb: indicatorData.ids,
      gszbMc: indicatorData.names,
      sfty: current.sfty || '1',
      cpmc: created.name,
      bz: 'SKIN 1004',
      cpjg: current.cpjg || '0',
      cpgx: buildDescription(row, functionData, indicatorData),
      cpjb: LEVEL_MAPPING[row.levelLabel] || current.cpjb || '1',
      syff: row.usage || current.syff || 'Usar según las instrucciones',
      hbdw: current.hbdw || 'bs',
      cphllx: current.cphllx || '1',
      xtyy: current.xtyy || 'Spanish',
      ProductImage: imageUrl,
      ProductImageSlt: imageUrl,
      Cptps: current.Cptps || [],
      cpzl: current.cpzl || null,
      gsbpslxMc: current.gsbpslxMc || null,
    };

    process.stdout.write(`[${i + 1}/${targetRows.length}] ${created.name}... `);

    if (dryRun) {
      process.stdout.write('DRY RUN\n');
      results.skipped += 1;
      continue;
    }

    try {
      const response = await request('POST', '/api/Mojing/SaveCpxxk', payload);
      const ok = response.status === 200 || response.status === 201 || response.data?.success === true || response.data?.api_code === '1';
      if (ok) {
        if (imageUrl) {
          await createProductImageRecord(created.productId, imageUrl);
        }
        process.stdout.write('OK\n');
        results.success += 1;
      } else {
        process.stdout.write(`ERROR ${response.status}\n`);
        results.error += 1;
      }
    } catch (error) {
      process.stdout.write(`ERROR ${error.message}\n`);
      results.error += 1;
    }

    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  console.log('\nResumen');
  console.log(`  OK: ${results.success}`);
  console.log(`  Error: ${results.error}`);
  console.log(`  Omitidos: ${results.skipped}`);

  if (unmatched.length > 0) {
    console.log('\nSin match:');
    unmatched.forEach((name) => console.log(`  - ${name}`));
  }
}

main().catch((error) => {
  console.error('Error fatal:', error);
  process.exit(1);
});
