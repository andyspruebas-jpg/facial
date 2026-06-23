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

// Mapeo completo: nombre del producto → URL de imagen (obtenidas de tiendas oficiales)
const IMAGE_MAP = {
  // ─── TOCOBO (tocobo.us) ────────────────────────────────────────────────────
  'TONICO LIMON AHA BHA 150ML':
    'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/AHA_BHA_Lemon_Toner_150ml_1878f0d6-5a0e-4944-a058-94ed090ad9d2.jpg?v=1762458019',
  'ESSENCIA BIFIDA 50ML':
    'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/Bifida_Biome_Essence_50ml_33b64d10-623a-4c29-bb64-2db241d13014.jpg?v=1762458017',
  'CREMA MULTICERAMIDAS 50ML':
    'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/Multi_Ceramide_Cream_50ml.jpg?v=1762462749',
  'ESPUMA ARCILLA DE COCO 150ML':
    'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/Coconut_Clay_Cleansing_Foam.jpg?v=1762458105',
  'PROTECTOR SOLAR SUAVE ALGODON 19GR':
    'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/5_e5de2a58-28f7-44cf-9748-0012b6d6c33b.jpg?v=1762463916',
  'PROTECTOR SOLAR EN CREMA LIGERA 50ML':
    'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/3_32eb12a6-e35e-4ffb-87e3-6bcd1c15cce4.jpg?v=1762463916',
  'TONICO VITA BERRY 150ML':
    'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/Vita_Berry_Pore_Toner_150ml.jpg?v=1762458360',
  'BALSAMO DE LABIOS FLUSH CHERRY':
    'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/b5bd17f0c7bcbc20c47a39af4f2dacbe.jpg?v=1762464003',
  'CONTORNO DE OJOS COLLAGENO 30ML':
    'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/Collagen_Brightening_Eye_Gel_Cream.jpg?v=1762458696',
  'PROTECTOR SOLAR CREMA 50ML':
    'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/3_32eb12a6-e35e-4ffb-87e3-6bcd1c15cce4.jpg?v=1762463916',

  // ─── HATHERINE (parches – proxy visual: SKIN 1004 spot patch) ──────────────
  'PARCHE DE NARIZ TEATREE 1PZA':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-mask-pad-1-pack-22ea-tea-trica-spot-cover-patch-38642934939894.png?v=1677150674',
  'PARCHE SPOT CARE RED 40PZS':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-mask-pad-1-pack-22ea-tea-trica-spot-cover-patch-38642934939894.png?v=1677150674',
  'PARCHE SPOT CARE YELLOW 20PZS':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-mask-pad-1-pack-22ea-tea-trica-spot-cover-patch-38642934939894.png?v=1677150674',
  'KIT PARCHES SPOT CARE 76PZS':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-mask-pad-1-pack-22ea-tea-trica-spot-cover-patch-38642934939894.png?v=1677150674',

  // ─── BOJ (proxy visual por tipo de producto) ──────────────────────────────
  'MASCARILLA CALMING MASK 1UNIT':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-probio-cica-nourishing-mask-1123859809.jpg?v=1738697068',
  'CREMA DYNASTY 50ML':
    'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/jelly50ml_th2_1.jpg?v=1766563329',
  'SERUM ILLUMINADOR PROPOLEO + NIACINAMIDA 30ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-ampoule-serum-100ml-brightening-capsule-ampoule-38642788630774.png?v=1677148702',
  'ESSENCIA DE AGUA GINSENG 150ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-toner-centella-toning-toner-38642837750006.png?v=1766754925',
  'SERUM REVITALIZANTE ARROZ + ALPHA ARBUTIN 30ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-ampoule-serum-hyalu-cica-first-ampoule-38642852888822.png?v=1677149599',
  'EXFOLIANTE EN GEL APRICOT BLOSSOM 100ML':
    'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/Cica_Calming_Powder_Wash.jpg?v=1762463138',
  'LIMPIADOR REFRESCANTE GREEN PLUM 100ML':
    'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/Coconut_Clay_Cleansing_Foam.jpg?v=1762458105',
  'SERUM REPARADOR GINSENG + BABA DE CARACOL 30ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-ampoule-serum-probio-cica-intensive-ampoule-40032156156150.png?v=1709706726',
  'SERUM PARA OJOS GINSENG + RETINAL 30ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-cream-probio-cica-bakuchiol-eye-cream-40032154091766.png?v=1709707078',
  'SERUM CALMANTE TE VERDE Y PANTHENOL 30ML':
    'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/00_5fc0b45e-9c89-4d7a-acdc-05fbca818482.jpg?v=1766557515',
  'MASCARILLA FACIAL REFRESHING PORE 140ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-poremizing-clarifying-mask-41978925318390.png?v=1729743046',
  'AQUA GEL RED BEAN 100ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-ampoule-serum-probio-cica-intensive-ampoule-40032156156150.png?v=1709706726',
  'PROTECTOR SOLAR ARROZ + PROBIOTICOS 50ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-probio-cica-glow-sun-ampoule-41175245684982.png?v=1726249968',
  'PROTECTOR SOLAR SERUM GINSENG 50ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-hyalu-cica-water-fit-sun-serum-uv-1204112543.png?v=1762764544',
  'PROTECTOR SOLAR MATE EN BARRA MUGORT + CAMELIA 18GR':
    'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/5_e5de2a58-28f7-44cf-9748-0012b6d6c33b.jpg?v=1762463916',
  'TONICO REFRESCANTE GREEN PLUM 150ML':
    'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/AHA_BHA_Lemon_Toner_150ml_1878f0d6-5a0e-4944-a058-94ed090ad9d2.jpg?v=1762458019',
  'LIMPADOR FACIAL GINSENG OIL 210ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-cleanser-centella-light-cleansing-oil-42321970594038.jpg?v=1733104905',
  'PROTECTOR SOLAR AQUA FRESH ARROZ+B5 50ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-tea-trica-soothing-sun-milk-40739484205302.png?v=1717741910',

  // ─── MEDICUBE (medicube.us) ───────────────────────────────────────────────
  'SERUM PDRN PINK 30ML':
    'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/PDRN_01_afffce45-a253-43cc-a113-3bbb60bd4c32.jpg?v=1724649392',
  'CREMA COLLAGEN JELLY 50ML':
    'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/jelly50ml_th2_1.jpg?v=1766563329',
  'GEL PDRN 300ML':
    'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/PDRN_00_6fc88f2b-6e2e-49d4-a639-55df0fe06f27.jpg?v=1754891192',
  'SERUM PDRN PINK COLLAGEN 30ML':
    'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/PDRN_00_303f5926-2524-4b0f-8ba4-7857fb459697.jpg?v=1765522697',
  'CREMA CAPSULE PDRN 55GR':
    'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/pdrn_5cb14b2f-a4a4-4252-90f0-f55d895197e7.jpg?v=1768373188',
  'CREMA CAPSULE TXA + NIACINAMIDA 55GR':
    'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/TXA_00_84831587-cfc2-4ab9-b4a3-c98f0964cc41.jpg?v=1744941371',
  'CREMA CAPSULE VITAMIN C 55GR':
    'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/c096afcff419378df8afcb96182a4365.jpg?v=1768373336',
  'SERUM ONE DAY 30ML':
    'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/PDRN_00_2.jpg?v=1740729152',

  // ─── SKIN 1004 (skin1004.com) ─────────────────────────────────────────────
  'CREMA B5 TEA TRICA 75ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-cream-tea-trica-b5-cream-1125798220.png?v=1738700592',
  'MASCARILLA CENTELLA POREMIZING 27GR':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-poremizing-clarifying-mask-41978925318390.png?v=1729743046',
  'SERUM AMPOLLA POREMIZING 50ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-ampoule-serum-100ml-poremizing-fresh-ampoule-38642870780150.png?v=1677149786',
  'SERUM AMPOLLA HYALU-CICA 50ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-ampoule-serum-hyalu-cica-first-ampoule-38642852888822.png?v=1677149599',
  'CONTORNO DE OJOS BAKUCHIOL PROBIO-CICA 20ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-cream-probio-cica-bakuchiol-eye-cream-40032154091766.png?v=1709707078',
  'PROTECTOR SOLAR EN BARRA HYALU - CICA 20GR':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-sun-hyalu-cica-silky-fit-sun-stick-40032143180022.png?v=1709706355',
  'CREMA PARA MANCHAS TEA TRICA 20ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-tea-trica-spot-cream-40537571131638.png?v=1715325774',
  'AMPOLLA PROBIO-CICA GLOW SUN 50ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-probio-cica-glow-sun-ampoule-41175245684982.png?v=1726249968',
  'PROTECTOR SOLAR TEA-TRICA MILK 50ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-tea-trica-soothing-sun-milk-40739484205302.png?v=1717741910',
  'SERUM AMPOLLA TONE BRIGHTENING 50ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-ampoule-serum-100ml-brightening-capsule-ampoule-38642788630774.png?v=1677148702',
  'MASCARILLA FACIAL TONE BRIGHTENING 25ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-tone-brightening-glow-mask-41978941997302.png?v=1729742876',
  'MASCARILLA FACIAL PROBIO-CICA 22ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-probio-cica-nourishing-mask-1123859809.jpg?v=1738697068',
  'MASCARILLA FACIAL HYALU-CICA 23ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-hyalu-cica-hydrating-mask-1123859799.jpg?v=1738697062',
  'MASCARILLA FACIAL SKIN 1004 TEA-TRICA 24ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-tea-trica-relaxing-mask-1123859803.jpg?v=1738697065',
  'PROTECTOR SOLAR POREMIZING VELVET FINSIH 50ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-poremizing-velvet-finish-sunscreen-1174822618.png?v=1750755196',
  'SERUM AMPOLLA NIACINAMIDA 10% 30ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-30ml-niacinamide-10-boosting-shot-ampoule-1170007513.png?v=1750077965',
  'SERUM AMPOLLA SKIN 1004 MATRIXYL 10% 30ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-30ml-matrixyl-10-boosting-shot-ampoule-1170007523.png?v=1750078022',
  'LECHE LIMPIADORA HYALU-CICA GENTLE 200ML':
    'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-200ml-hyalu-cica-gentle-cleansing-milk-1182575513.png?v=1754045589',
};

// Mismo mapeo que en el script de creación
const FUNCTION_MAPPING = {
  'Limpieza': '1001', 'Control del aceite': '1002', 'Encogimiento de Poros': '1003',
  'Rehidratación': '1004', 'Hidratación': '1005', 'Bloqueodeagua': '1006',
  'Blanqueamiento': '1007', 'Protector solar': '1008', 'Rejuvenecimiento de la piel': '1009',
  'Inyección de oxígeno': '1010', 'Resistencia a las arrugas': '1011',
  'Anti - Envejecimiento': '1012', 'Reparación': '1013', 'Calmante': '1014',
  'Disparar acné': '1015', 'Antioxidación': '1016', 'Equilibrio agua - aceite': '1017',
};
const INDICATOR_MAPPING = {
  'Sebót': '1000', 'Sebou': '1001', 'Arrugas': '1002', 'Textura': '1003',
  'Contraste': '1004', 'Mancha de color': '1005', 'Manchas UV': '1006',
  'Pigmento': '1007', 'Poro': '1008', 'Puntos Negros': '1009', 'Acné': '1010',
  'Acné UV': '1011', 'Color de la piel': '1012', 'Sensibilidad': '1013',
  'Porfirína': '1014', 'Humedad': '1015', 'Sequedad': '1004', 'Brillo': '1007',
  'Enrojecimiento': '1013', 'Ojeras': '1002', 'Flacidez': '1002',
  'Renovación': '1003', 'Protección UV': '1006', 'Vitalidad': '1007',
};

// ─── HTTP helper ──────────────────────────────────────────────────────────────

function makeRequest(method, urlPath, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(CONFIG.API_BASE);
    const isHttps = url.protocol === 'https:';
    const options = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: urlPath,
      method,
      rejectUnauthorized: false,
      headers: {
        'Content-Type': 'application/json;charset=UTF-8',
        Authorization: `Bearer ${CONFIG.BEARER_TOKEN}`,
      },
    };
    const lib = isHttps ? https : http;
    const req = lib.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: data ? JSON.parse(data) : null });
        } catch {
          resolve({ status: res.statusCode, data, error: 'Parse error' });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n' + '='.repeat(60));
  console.log('🖼️  ACTUALIZADOR: IMÁGENES + PRECIO 0');
  console.log('='.repeat(60) + '\n');

  // Leer reporte de creación (cpxh IDs) y datos completos de productos
  const reportPath = path.join(process.cwd(), 'creation_report.json');
  const productsJsonPath = path.join(__dirname, 'productos_completos.json');
  if (!fs.existsSync(reportPath)) { console.error('❌ No se encontró creation_report.json'); process.exit(1); }
  if (!fs.existsSync(productsJsonPath)) { console.error('❌ No se encontró productos_completos.json'); process.exit(1); }

  const report = JSON.parse(fs.readFileSync(reportPath, 'utf-8'));
  const productsData = JSON.parse(fs.readFileSync(productsJsonPath, 'utf-8'));

  // Crear índice por nombre para acceso rápido
  const productDataByName = {};
  for (const p of productsData) productDataByName[p.name] = p;

  const created = report.successDetails;
  console.log(`📦 Productos a actualizar: ${created.length}\n`);

  const results = { success: [], error: [], noImage: [] };

  for (let i = 0; i < created.length; i++) {
    const p = created[i];
    const imageUrl = IMAGE_MAP[p.name];
    const orig = productDataByName[p.name] || {};

    process.stdout.write(`[${i + 1}/${created.length}] ${p.brand} - ${p.name}... `);

    if (!imageUrl) {
      console.log('⚠️  Sin imagen mapeada');
      results.noImage.push(p.name);
      continue;
    }

    const functionIds = (orig.functions || []).map((f) => FUNCTION_MAPPING[f] || '1001').join('|') || '1001';
    const functionNames = (orig.functions || []).join('|') || 'General';
    const indicatorIds = (orig.indicators || []).map((ind) => INDICATOR_MAPPING[ind] || '1000').join('|') || '1000';
    const indicatorNames = (orig.indicators || []).join('|') || 'General';

    const payload = {
      cpxh: p.productId,
      jgbm: CONFIG.TENANT_ID,
      rybm: CONFIG.USER_ID,
      gxlx: functionIds,
      gxlxMc: functionNames,
      gszb: indicatorIds,
      gszbMc: indicatorNames,
      sfty: '1',
      cpmc: orig.name || p.name,
      cpjg: '0',
      cpgx: orig.efficacy || 'Producto skincare coreano',
      cpjb: String(orig.level || 1),
      syff: orig.usage || 'Usar según las instrucciones',
      hbdw: 'bs',
      cphllx: '1',
      xtyy: 'Spanish',
      ProductImage: imageUrl,
      ProductImageSlt: imageUrl,
      Cptps: [],
    };

    try {
      const res = await makeRequest('POST', '/api/Mojing/SaveCpxxk', payload);
      if (res.status === 200 || res.status === 201) {
        console.log('✅');
        results.success.push(p.name);
      } else {
        console.log(`❌ Status ${res.status}`);
        results.error.push({ name: p.name, error: `Status ${res.status}`, details: res.data });
      }
    } catch (err) {
      console.log(`❌ ${err.message}`);
      results.error.push({ name: p.name, error: err.message });
    }

    await new Promise((r) => setTimeout(r, 300));
  }

  console.log('\n' + '='.repeat(60));
  console.log('📊 RESUMEN');
  console.log('='.repeat(60));
  console.log(`   ✅ Actualizados: ${results.success.length}`);
  console.log(`   ❌ Errores:      ${results.error.length}`);
  console.log(`   ⚠️  Sin imagen:  ${results.noImage.length}`);

  if (results.error.length > 0) {
    console.log('\n❌ Errores:');
    results.error.forEach((e) => console.log(`   - ${e.name}: ${e.error}`));
  }
  if (results.noImage.length > 0) {
    console.log('\n⚠️  Sin imagen:');
    results.noImage.forEach((n) => console.log(`   - ${n}`));
  }
  console.log('\n' + '='.repeat(60) + '\n');
}

main().catch((err) => {
  console.error('❌ Error fatal:', err);
  process.exit(1);
});
