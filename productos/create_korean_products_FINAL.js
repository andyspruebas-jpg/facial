#!/usr/bin/env node

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// ============================================
// CONFIGURACIÓN - ACTUALIZAR ESTOS VALORES
// ============================================
const CONFIG = {
  API_BASE: 'http://47.89.254.85:9344',
  BEARER_TOKEN: process.env.API_TOKEN || '',
  TENANT_ID: '0784565c-7337-43c8-9fdc-355d2ac51e72',
  USER_ID: '0784565c-7337-43c8-9fdc-355d2ac51e72',
};

// Mapeo de atributos - NO MODIFICAR
const FUNCTION_MAPPING = {
  'Limpieza': '1001',
  'Control del aceite': '1002',
  'Encogimiento de Poros': '1003',
  'Rehidratación': '1004',
  'Hidratación': '1005',
  'Bloqueodeagua': '1006',
  'Blanqueamiento': '1007',
  'Protector solar': '1008',
  'Rejuvenecimiento de la piel': '1009',
  'Inyección de oxígeno': '1010',
  'Resistencia a las arrugas': '1011',
  'Anti - Envejecimiento': '1012',
  'Reparación': '1013',
  'Calmante': '1014',
  'Disparar acné': '1015',
  'Antioxidación': '1016',
  'Equilibrio agua - aceite': '1017',
};

const INDICATOR_MAPPING = {
  'Sebót': '1000',
  'Sebou': '1001',
  'Arrugas': '1002',
  'Textura': '1003',
  'Contraste': '1004',
  'Mancha de color': '1005',
  'Manchas UV': '1006',
  'Pigmento': '1007',
  'Poro': '1008',
  'Puntos Negros': '1009',
  'Acné': '1010',
  'Acné UV': '1011',
  'Color de la piel': '1012',
  'Sensibilidad': '1013',
  'Porfirína': '1014',
  'Humedad': '1015',
  'Sequedad': '1004',
  'Brillo': '1007',
  'Enrojecimiento': '1013',
  'Ojeras': '1002',
  'Flacidez': '1002',
  'Renovación': '1003',
  'Protección UV': '1006',
  'Vitalidad': '1007',
};

// ============================================
// FUNCIONES AUXILIARES
// ============================================

function validateConfig() {
  if (!CONFIG.BEARER_TOKEN || CONFIG.BEARER_TOKEN === '') {
    console.error('❌ ERROR: BEARER_TOKEN no está configurado');
    return false;
  }
  if (!CONFIG.TENANT_ID || CONFIG.TENANT_ID === '') {
    console.error('❌ ERROR: TENANT_ID no está configurado');
    return false;
  }
  if (!CONFIG.USER_ID || CONFIG.USER_ID === '') {
    console.error('❌ ERROR: USER_ID no está configurado');
    return false;
  }
  return true;
}

function makeRequest(method, urlPath, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(CONFIG.API_BASE);
    const isHttps = url.protocol === 'https:';
    const options = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: urlPath,
      method: method,
      rejectUnauthorized: false,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CONFIG.BEARER_TOKEN}`,
      },
    };

    const lib = isHttps ? https : http;
    const req = lib.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : null;
          resolve({
            status: res.statusCode,
            data: parsed,
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: data,
            error: 'Parse error',
          });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

async function createProduct(productData) {
  // Mapear funciones
  const functionIds = (productData.functions || [])
    .map((f) => FUNCTION_MAPPING[f] || '1001')
    .filter(Boolean)
    .join('|');
  const functionNames = (productData.functions || []).join('|');

  // Mapear indicadores
  const indicatorIds = (productData.indicators || [])
    .map((i) => INDICATOR_MAPPING[i] || '1000')
    .filter(Boolean)
    .join('|');
  const indicatorNames = (productData.indicators || []).join('|');

  // Generar ID único
  const productId = `PROD_${Date.now()}_${Math.random()
    .toString(36)
    .substr(2, 9)}`;

  const payload = {
    cpxh: productId,
    jgbm: CONFIG.TENANT_ID,
    rybm: CONFIG.USER_ID,
    gxlx: functionIds || '1001',
    gxlxMc: functionNames || 'General',
    gszb: indicatorIds || '1000',
    gszbMc: indicatorNames || 'General',
    sfty: '1',
    cpmc: productData.name || 'Producto sin nombre',
    cpjg: (productData.price || 0).toString(),
    cpgx: productData.efficacy || 'Producto skincare coreano',
    cpjb: (productData.level || 1).toString(),
    syff: productData.usage || 'Usar según las instrucciones',
    hbdw: 'bs',
    cphllx: '1',
    xtyy: 'Spanish',
    ProductImage: '',
    ProductImageSlt: '',
    Cptps: [],
  };

  try {
    const response = await makeRequest('POST', '/api/Mojing/CreateCpxxk', payload);

    if (response.status === 200 || response.status === 201) {
      return {
        success: true,
        productId,
        name: productData.name,
        brand: productData.brand,
      };
    } else {
      return {
        success: false,
        error: `Status ${response.status}`,
        name: productData.name,
        brand: productData.brand,
        details: response.data,
      };
    }
  } catch (error) {
    return {
      success: false,
      error: error.message,
      name: productData.name,
      brand: productData.brand,
    };
  }
}

// ============================================
// MAIN
// ============================================

async function main() {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 CREADOR DE PRODUCTOS COREANOS PARA AISIA');
  console.log('='.repeat(60) + '\n');

  // Validar configuración
  if (!validateConfig()) {
    console.log(
      '\n📝 Por favor configura los siguientes valores en el script:\n'
    );
    console.log('const CONFIG = {');
    console.log("  API_BASE: 'https://tu-api.com',");
    console.log("  BEARER_TOKEN: 'tu_token_aqui',");
    console.log("  TENANT_ID: 'tu_tenant_id',");
    console.log("  USER_ID: 'tu_user_id',");
    console.log('};\n');
    process.exit(1);
  }

  console.log('📍 Configuración:');
  console.log(`   API Base: ${CONFIG.API_BASE}`);
  console.log(`   Tenant ID: ${CONFIG.TENANT_ID}`);
  console.log(`   User ID: ${CONFIG.USER_ID}\n`);

  // Cargar productos - buscar en el directorio actual o relativo
  const posiblePaths = [
    path.join(__dirname, 'productos_completos.json'),
    path.join(__dirname, '../productos_completos.json'),
    path.join(process.cwd(), 'productos_completos.json'),
    path.join(process.cwd(), 'productos/productos_completos.json'),
  ];

  let productsPath = null;
  for (const p of posiblePaths) {
    if (fs.existsSync(p)) {
      productsPath = p;
      break;
    }
  }

  if (!productsPath) {
    console.error(`❌ No se encontró productos_completos.json en:`);
    posiblePaths.forEach((p) => console.error(`   - ${p}`));
    process.exit(1);
  }

  console.log(`✅ Usando: ${productsPath}\n`);

  let products;
  try {
    const data = fs.readFileSync(productsPath, 'utf-8');
    products = JSON.parse(data);
  } catch (error) {
    console.error(`❌ Error al leer productos: ${error.message}`);
    process.exit(1);
  }

  console.log(`📦 Productos a crear: ${products.length}\n`);

  const results = {
    success: [],
    error: [],
  };

  // Procesar productos
  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    process.stdout.write(
      `[${i + 1}/${products.length}] ${product.brand} - ${product.name}... `
    );

    try {
      const result = await createProduct(product);

      if (result.success) {
        console.log('✅');
        results.success.push(result);
      } else {
        console.log(`❌ ${result.error}`);
        results.error.push(result);
      }

      // Delay entre requests
      await new Promise((r) => setTimeout(r, 300));
    } catch (error) {
      console.log(`❌ ${error.message}`);
      results.error.push({
        name: product.name,
        brand: product.brand,
        error: error.message,
      });
    }
  }

  // Resumen
  console.log('\n' + '='.repeat(60));
  console.log('📊 RESUMEN');
  console.log('='.repeat(60));
  console.log(`   ✅ Exitosos: ${results.success.length}`);
  console.log(`   ❌ Errores: ${results.error.length}`);
  console.log(`   📦 Total: ${products.length}`);

  if (results.error.length > 0) {
    console.log('\n❌ Productos con error:');
    results.error.slice(0, 10).forEach((item) => {
      console.log(`   - ${item.brand} | ${item.name}`);
      if (item.error) {
        console.log(`     Error: ${item.error}`);
      }
    });
    if (results.error.length > 10) {
      console.log(`   ... y ${results.error.length - 10} más`);
    }
  }

  console.log('\n' + '='.repeat(60) + '\n');

  // Guardar reporte
  const report = {
    timestamp: new Date().toISOString(),
    totalProducts: products.length,
    successful: results.success.length,
    failed: results.error.length,
    successDetails: results.success,
    errorDetails: results.error,
  };

  fs.writeFileSync(
    path.join(process.cwd(), 'creation_report.json'),
    JSON.stringify(report, null, 2)
  );
  console.log('📄 Reporte guardado en: creation_report.json\n');

  process.exit(results.error.length > 0 ? 1 : 0);
}

main().catch((error) => {
  console.error('❌ Error fatal:', error);
  process.exit(1);
});
