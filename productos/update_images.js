#!/usr/bin/env node

const http = require('http');
const fs = require('fs');
const path = require('path');

const CONFIG = {
  API_BASE: 'http://47.89.254.85:9344',
  BEARER_TOKEN: '7ZKsYaT0pFHuI6J6I6o9H99WEiQuZubHQyY8GM5jmLnHUh156Pyvu5tZoqtZfAa9cDoWld7HLpKSdnY8W-V9g22XXR1ZUEQ2Wo-a5daKJVK3uH_eQFCXde5fCsKrKZAc_Tqo6wyq5Q4T9snukw6EqvUGXEl8FzdtKG5dUjFhDSLFyLgxmhffDOslLNwlonn3eD5LE35_U5EC47VpweAZfw',
  TENANT_ID: '0784565c-7337-43c8-9fdc-355d2ac51e72',
  USER_ID: '0784565c-7337-43c8-9fdc-355d2ac51e72',
};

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

function makeRequest(urlPath, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(CONFIG.API_BASE);
    const bodyStr = JSON.stringify(body);
    const options = {
      hostname: url.hostname,
      port: url.port || 80,
      path: urlPath,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(bodyStr),
        'Authorization': `Bearer ${CONFIG.BEARER_TOKEN}`,
      },
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: data ? JSON.parse(data) : null }); }
        catch (e) { resolve({ status: res.statusCode, data, error: 'Parse error' }); }
      });
    });
    req.on('error', reject);
    req.write(bodyStr);
    req.end();
  });
}

async function updateProduct(cpxh, productData) {
  const functionIds = (productData.functions || []).map(f => FUNCTION_MAPPING[f] || '1001').join('|');
  const functionNames = (productData.functions || []).join('|');
  const indicatorIds = (productData.indicators || []).map(i => INDICATOR_MAPPING[i] || '1000').join('|');
  const indicatorNames = (productData.indicators || []).join('|');

  const payload = {
    cpxh,
    jgbm: CONFIG.TENANT_ID,
    rybm: CONFIG.USER_ID,
    gxlx: functionIds || '1001',
    gxlxMc: functionNames || 'General',
    gszb: indicatorIds || '1000',
    gszbMc: indicatorNames || 'General',
    sfty: '1',
    cpmc: productData.name,
    cpjg: '0',
    cpgx: productData.efficacy || `Producto ${productData.brand} - ${productData.name}`,
    cpjb: (productData.level || 1).toString(),
    syff: productData.usage || 'Usar según las instrucciones del producto',
    hbdw: 'bs',
    cphllx: '1',
    xtyy: 'Spanish',
    ProductImage: productData.ProductImage || '',
    ProductImageSlt: productData.ProductImageSlt || productData.ProductImage || '',
    Cptps: [],
    cpzl: null,
    gsbpslx: null,
    gsbpslxMc: null,
  };

  const response = await makeRequest('/api/Mojing/SaveCpxxk', payload);
  return response;
}

async function main() {
  console.log('\n' + '='.repeat(60));
  console.log('🖼️  ACTUALIZANDO IMÁGENES DE LOS 111 PRODUCTOS');
  console.log('='.repeat(60) + '\n');

  // Cargar IDs del reporte de creación
  const reportPath = path.join(process.cwd(), 'creation_report.json');
  if (!fs.existsSync(reportPath)) {
    console.error('❌ No se encontró creation_report.json');
    process.exit(1);
  }
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf-8'));
  const ids = report.successDetails; // [{productId, name, brand}]

  // Cargar datos de productos con imágenes
  const todosPath = path.join(__dirname, 'TODOS_111_PRODUCTOS_CON_IMAGENES.json');
  if (!fs.existsSync(todosPath)) {
    console.error('❌ No se encontró TODOS_111_PRODUCTOS_CON_IMAGENES.json');
    process.exit(1);
  }
  const todos = JSON.parse(fs.readFileSync(todosPath, 'utf-8'));

  if (ids.length !== todos.length) {
    console.warn(`⚠️  Alerta: reporte tiene ${ids.length} items, JSON tiene ${todos.length}`);
  }

  console.log(`📦 Productos a actualizar: ${ids.length}\n`);

  let success = 0;
  let errors = 0;

  for (let i = 0; i < ids.length; i++) {
    const { productId, name } = ids[i];
    const productData = todos[i];
    const imageUrl = productData.ProductImage || '';

    process.stdout.write(`[${i + 1}/${ids.length}] ${name}... `);

    try {
      const res = await updateProduct(productId, productData);
      if (res.status === 200 || res.status === 201) {
        console.log(`✅ imagen: ${imageUrl.substring(0, 60)}...`);
        success++;
      } else {
        console.log(`❌ Status ${res.status}:`, JSON.stringify(res.data).substring(0, 100));
        errors++;
      }
    } catch (e) {
      console.log(`❌ ${e.message}`);
      errors++;
    }

    await new Promise(r => setTimeout(r, 200));
  }

  console.log('\n' + '='.repeat(60));
  console.log(`✅ Actualizados: ${success}`);
  console.log(`❌ Errores: ${errors}`);
  console.log('='.repeat(60) + '\n');
}

main().catch(e => { console.error('❌ Error fatal:', e); process.exit(1); });
