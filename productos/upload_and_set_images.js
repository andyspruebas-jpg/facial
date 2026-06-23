#!/usr/bin/env node

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const CONFIG = {
  API_BASE: 'http://47.89.254.85:9344',
  BEARER_TOKEN: '7ZKsYaT0pFHuI6J6I6o9H99WEiQuZubHQyY8GM5jmLnHUh156Pyvu5tZoqtZfAa9cDoWld7HLpKSdnY8W-V9g22XXR1ZUEQ2Wo-a5daKJVK3uH_eQFCXde5fCsKrKZAc_Tqo6wyq5Q4T9snukw6EqvUGXEl8FzdtKG5dUjFhDSLFyLgxmhffDOslLNwlonn3eD5LE35_U5EC47VpweAZfw',
  TENANT_ID: '0784565c-7337-43c8-9fdc-355d2ac51e72',
  USER_ID: '0784565c-7337-43c8-9fdc-355d2ac51e72',
};

const FUNCTION_MAPPING = {
  'Limpieza':'1001','Control del aceite':'1002','Encogimiento de Poros':'1003',
  'Rehidratación':'1004','Hidratación':'1005','Bloqueodeagua':'1006',
  'Blanqueamiento':'1007','Protector solar':'1008','Rejuvenecimiento de la piel':'1009',
  'Inyección de oxígeno':'1010','Resistencia a las arrugas':'1011',
  'Anti - Envejecimiento':'1012','Reparación':'1013','Calmante':'1014',
  'Disparar acné':'1015','Antioxidación':'1016','Equilibrio agua - aceite':'1017',
};
const INDICATOR_MAPPING = {
  'Sebót':'1000','Sebou':'1001','Arrugas':'1002','Textura':'1003',
  'Contraste':'1004','Mancha de color':'1005','Manchas UV':'1006',
  'Pigmento':'1007','Poro':'1008','Puntos Negros':'1009','Acné':'1010',
  'Acné UV':'1011','Color de la piel':'1012','Sensibilidad':'1013',
  'Porfirína':'1014','Humedad':'1015','Sequedad':'1004','Brillo':'1007',
  'Enrojecimiento':'1013','Ojeras':'1002','Flacidez':'1002',
  'Renovación':'1003','Protección UV':'1006','Vitalidad':'1007',
};

function downloadImage(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    lib.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return downloadImage(res.headers.location).then(resolve).catch(reject);
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
}

function uploadOss(imageBuffer, filename) {
  return new Promise((resolve, reject) => {
    const boundary = '----FormBoundary' + Date.now();
    const key = 'products/' + Date.now() + '_' + filename;
    const part1 = Buffer.from('--' + boundary + '\r\nContent-Disposition: form-data; name="key"\r\n\r\n' + key + '\r\n');
    const part2 = Buffer.from('--' + boundary + '\r\nContent-Disposition: form-data; name="file"; filename="' + filename + '"\r\nContent-Type: image/jpeg\r\n\r\n');
    const part3 = Buffer.from('\r\n--' + boundary + '--\r\n');
    const body = Buffer.concat([part1, part2, imageBuffer, part3]);

    const req = http.request({
      hostname: '47.89.254.85', port: 9344,
      path: '/api/mojing/UploadOss', method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + CONFIG.BEARER_TOKEN,
        'Content-Type': 'multipart/form-data; boundary=' + boundary,
        'Content-Length': body.length,
        'Origin': 'http://47.89.254.85:9330',
      }
    }, res => {
      let d = ''; res.on('data', c => d += c);
      res.on('end', () => {
        try {
          const j = JSON.parse(d);
          if (j.success && j.api_data) resolve(j.api_data);
          else reject(new Error('UploadOss failed: ' + d));
        } catch(e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function saveProduct(cpxh, productData, imageUrl) {
  return new Promise((resolve, reject) => {
    const functionIds = (productData.functions || []).map(f => FUNCTION_MAPPING[f] || '1001').join('|');
    const functionNames = (productData.functions || []).join('|');
    const indicatorIds = (productData.indicators || []).map(i => INDICATOR_MAPPING[i] || '1000').join('|');
    const indicatorNames = (productData.indicators || []).join('|');

    const payload = JSON.stringify({
      cpxh, jgbm: CONFIG.TENANT_ID, rybm: CONFIG.USER_ID,
      gxlx: functionIds || '1001', gxlxMc: functionNames || 'General',
      gszb: indicatorIds || '1000', gszbMc: indicatorNames || 'General',
      sfty: '1', cpmc: productData.name, cpjg: '0',
      cpgx: productData.efficacy || productData.name,
      cpjb: (productData.level || 1).toString(),
      syff: productData.usage || 'Usar según las instrucciones del producto',
      hbdw: 'bs', cphllx: '1', xtyy: 'Spanish',
      ProductImage: imageUrl, ProductImageSlt: imageUrl,
      Cptps: [], cpzl: null, gsbpslx: null, gsbpslxMc: null,
    });

    const req = http.request({
      hostname: '47.89.254.85', port: 9344,
      path: '/api/Mojing/SaveCpxxk', method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + CONFIG.BEARER_TOKEN,
        'Content-Type': 'application/json;charset=UTF-8',
        'Content-Length': Buffer.byteLength(payload),
        'Origin': 'http://47.89.254.85:9330',
      }
    }, res => {
      let d = ''; res.on('data', c => d += c);
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch(e) { resolve({ raw: d }); } });
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function main() {
  console.log('\n' + '='.repeat(60));
  console.log('🖼️  SUBIENDO IMÁGENES AL OSS Y ACTUALIZANDO PRODUCTOS');
  console.log('='.repeat(60) + '\n');

  const report = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'creation_report.json'), 'utf-8'));
  const todos = JSON.parse(fs.readFileSync(path.join(__dirname, 'TODOS_111_PRODUCTOS_CON_IMAGENES.json'), 'utf-8'));

  let success = 0, errors = 0;

  for (let i = 0; i < report.successDetails.length; i++) {
    const { productId, name } = report.successDetails[i];
    const productData = todos[i];
    const imageUrl = productData.ProductImage;

    process.stdout.write(`[${i+1}/111] ${name}... `);

    try {
      // 1. Descargar imagen
      const imgBuffer = await downloadImage(imageUrl);
      // 2. Subir a OSS
      const ossUrl = await uploadOss(imgBuffer, `prod_${i}.jpg`);
      // 3. Guardar en producto
      const res = await saveProduct(productId, productData, ossUrl);
      if (res.success) {
        console.log('✅ ' + ossUrl.split('/').pop());
        success++;
      } else {
        console.log('❌ SaveCpxxk:', JSON.stringify(res).substring(0, 80));
        errors++;
      }
    } catch(e) {
      console.log('❌ ' + e.message);
      errors++;
    }

    await new Promise(r => setTimeout(r, 400));
  }

  console.log('\n' + '='.repeat(60));
  console.log(`✅ Actualizados: ${success} | ❌ Errores: ${errors}`);
  console.log('='.repeat(60) + '\n');
}

main().catch(e => { console.error('Fatal:', e); process.exit(1); });
