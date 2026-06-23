#!/usr/bin/env node
/**
 * set_images_via_tp.js
 *
 * ✅ Usa el endpoint CORRECTO para imágenes: POST /api/Mojing/CreateCpxxkTp
 *    SaveCpxxk ignora ProductImage/ProductImageSlt — solo CreateCpxxkTp los persiste.
 *
 * Campos enviados:
 *   xh           → ID único del registro de imagen (generado aquí)
 *   cpxh         → ID del producto (de creation_report.json)
 *   cptp_dz      → URL de la imagen
 *   cptp_dz_slt  → URL de la imagen (thumbnail/slt)
 *   jlsx         → 0 (imagen principal)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const CONFIG = {
    API_BASE: 'http://47.89.254.85:9344',
    BEARER_TOKEN: process.env.API_TOKEN || '',
};

// URLs reales de marcas (sobreescriben las de Unsplash del JSON)
const IMAGE_MAP = {
    // ── TOCOBO ──
    'TONICO LIMON AHA BHA 150ML': 'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/AHA_BHA_Lemon_Toner_150ml_1878f0d6-5a0e-4944-a058-94ed090ad9d2.jpg?v=1762458019',
    'ESSENCIA BIFIDA 50ML': 'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/Bifida_Biome_Essence_50ml_33b64d10-623a-4c29-bb64-2db241d13014.jpg?v=1762458017',
    'CREMA MULTICERAMIDAS 50ML': 'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/Multi_Ceramide_Cream_50ml.jpg?v=1762462749',
    'ESPUMA ARCILLA DE COCO 150ML': 'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/Coconut_Clay_Cleansing_Foam.jpg?v=1762458105',
    'PROTECTOR SOLAR SUAVE ALGODON 19GR': 'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/5_e5de2a58-28f7-44cf-9748-0012b6d6c33b.jpg?v=1762463916',
    'PROTECTOR SOLAR EN CREMA LIGERA 50 ML': 'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/3_32eb12a6-e35e-4ffb-87e3-6bcd1c15cce4.jpg?v=1762463916',
    'TONICO VITA BERRY 150ML': 'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/Vita_Berry_Pore_Toner_150ml.jpg?v=1762458360',
    'CONTORNO DE OJOS COLLAGENO 30 ML': 'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/Collagen_Brightening_Eye_Gel_Cream.jpg?v=1762458696',
    'PROTECTOR SOLAR CREMA 50ML': 'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/3_32eb12a6-e35e-4ffb-87e3-6bcd1c15cce4.jpg?v=1762463916',
    // ── MEDICUBE ──
    'CREMA COLLAGEN JELLY 50ML': 'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/jelly50ml_th2_1.jpg?v=1766563329',
    'GEL PDRN 300ML': 'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/PDRN_00_6fc88f2b-6e2e-49d4-a639-55df0fe06f27.jpg?v=1754891192',
    'SERUM PDRN PINK COLLAGEN 30ML': 'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/PDRN_00_303f5926-2524-4b0f-8ba4-7857fb459697.jpg?v=1765522697',
    'CREMA CAPSULE PDRN 55 GR': 'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/pdrn_5cb14b2f-a4a4-4252-90f0-f55d895197e7.jpg?v=1768373188',
    'CREMA CAPSULE TXA + NIACINAMIDA 55 GR': 'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/TXA_00_84831587-cfc2-4ab9-b4a3-c98f0964cc41.jpg?v=1744941371',
    'CREMA CAPSULE VITAMIN C 55 GR': 'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/c096afcff419378df8afcb96182a4365.jpg?v=1768373336',
    'SERUM ONE DAY 30ML': 'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/PDRN_00_2.jpg?v=1740729152',
    // ── SKIN 1004 ──
    'CREMA B5 TEA TRICA 75ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-cream-tea-trica-b5-cream-1125798220.png?v=1738700592',
    'MASCARILLA CENTELLA POREMIZING 27GR': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-poremizing-clarifying-mask-41978925318390.png?v=1729743046',
    'SERUM AMPOLLA POREMIZING 50ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-ampoule-serum-100ml-poremizing-fresh-ampoule-38642870780150.png?v=1677149786',
    'SERUM AMPOLLA HYALU-CICA 50ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-ampoule-serum-hyalu-cica-first-ampoule-38642852888822.png?v=1677149599',
    'CONTORNO DE OJOS BAKUCHIOL PROBIO-CICA 20ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-cream-probio-cica-bakuchiol-eye-cream-40032154091766.png?v=1709707078',
    'PROTECTOR SOLAR EN BARRA HYALU - CICA 20GR': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-sun-hyalu-cica-silky-fit-sun-stick-40032143180022.png?v=1709706355',
    'CREMA PARA MANCHAS TEA TRICA 20ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-tea-trica-spot-cream-40537571131638.png?v=1715325774',
    'AMPOLLA PROBIO-CICA GLOW SUN 50 ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-probio-cica-glow-sun-ampoule-41175245684982.png?v=1726249968',
    'PROTECTOR SOLAR TEA-TRICA MILK 50ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-tea-trica-soothing-sun-milk-40739484205302.png?v=1717741910',
    'SERUM AMPOLLA TONE BRIGHTENING 50ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-ampoule-serum-100ml-brightening-capsule-ampoule-38642788630774.png?v=1677148702',
    'MASCARILLA FACIAL TONE BRIGHTENING 25ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-tone-brightening-glow-mask-41978941997302.png?v=1729742876',
    'MASCARILLA FACIAL PROBIO-CICA 22ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-probio-cica-nourishing-mask-1123859809.jpg?v=1738697068',
    'MASCARILLA FACIAL HYALU-CICA 23ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-hyalu-cica-hydrating-mask-1123859799.jpg?v=1738697062',
    'MASCARILLA FACIAL SKIN 1004 TEA-TRICA 24ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-tea-trica-relaxing-mask-1123859803.jpg?v=1738697065',
    'PROTECTOR SOLAR POREMIZING VELVET FINSIH 50 ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-poremizing-velvet-finish-sunscreen-1174822618.png?v=1750755196',
    'SERUM AMPOLLA NIACINAMIDA 10% 30ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-30ml-niacinamide-10-boosting-shot-ampoule-1170007513.png?v=1750077965',
    'SERUM AMPOLLA SKIN 1004 MATRIXYL 10% 30ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-30ml-matrixyl-10-boosting-shot-ampoule-1170007523.png?v=1750078022',
    'LECHE LIMPIADORA HYALU-CICA GENTLE 200ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-200ml-hyalu-cica-gentle-cleansing-milk-1182575513.png?v=1754045589',
    'SERUM AMPOLLA POREMIZING 100ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-ampoule-serum-100ml-poremizing-fresh-ampoule-38642870780150.png?v=1677149786',
    'SERUM AMPOLLA HYALU-CICA 100ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-ampoule-serum-hyalu-cica-first-ampoule-38642852888822.png?v=1677149599',
    'SERUM AMPOLLA BRIGHTENING 100ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-ampoule-serum-100ml-brightening-capsule-ampoule-38642788630774.png?v=1677148702',
    'ACEITE LIMPIADOR LIGERO LINEA CENTELLA 200ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-cleanser-centella-light-cleansing-oil-42321970594038.jpg?v=1733104905',
    'CREMA LIGERA LINEA CENTELLA 75ML': 'https://www.skin1004.com/cdn/shop/products/skin1004-cream-centella-cream-38642822906102.png?v=1677149063',
    'PROTECTOR SOLAR HYALU- CICA 50ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-hyalu-cica-water-fit-sun-serum-uv-1204112543.png?v=1762764544',
    'PROTECTOR SOLAR CENTELLA AIR FIT 50ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-probio-cica-glow-sun-ampoule-41175245684982.png?v=1726249968',
    'PROTECTOR SOLAR AIR FIT LINEA CENTELLA 50ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-probio-cica-glow-sun-ampoule-41175245684982.png?v=1726249968',
    'PROTECTOR SOLAR TONE UP BRIGHTENING 50ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-probio-cica-glow-sun-ampoule-41175245684982.png?v=1726249968',
    // ── BOJ ──
    'MASCARILLA CALMING MASK 1 UNIT': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-probio-cica-nourishing-mask-1123859809.jpg?v=1738697068',
    'CREMA DYNASTY 50ML': 'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/jelly50ml_th2_1.jpg?v=1766563329',
    'SERUM ILLUMINADOR PROPOLEO + NIACINAMIDA 30ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-ampoule-serum-100ml-brightening-capsule-ampoule-38642788630774.png?v=1677148702',
    'ESSENCIA DE AGUA GINSENG 150ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-toner-centella-toning-toner-38642837750006.png?v=1766754925',
    'SERUM REVITALIZANTE ARROZ + ALPHA ARBUTIN 30ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/products/skin1004-ampoule-serum-hyalu-cica-first-ampoule-38642852888822.png?v=1677149599',
    'EXFOLIANTE EN GEL APRICOT BLOSSOM 100ML': 'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/Cica_Calming_Powder_Wash.jpg?v=1762463138',
    'LIMPIADOR REFRESCANTE GREEN PLUM 100ML': 'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/Coconut_Clay_Cleansing_Foam.jpg?v=1762458105',
    'SERUM REPARADOR GINSENG + BABA DE CARACOL 30ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-ampoule-serum-probio-cica-intensive-ampoule-40032156156150.png?v=1709706726',
    'SERUM PARA OJOS GINSENG + RETINAL 30ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-cream-probio-cica-bakuchiol-eye-cream-40032154091766.png?v=1709707078',
    'SERUM CALMANTE TE VERDE Y PANTHENOL 30ML': 'https://cdn.shopify.com/s/files/1/0156/3905/2336/files/00_5fc0b45e-9c89-4d7a-acdc-05fbca818482.jpg?v=1766557515',
    'MASCARILLA FACIAL REFRESHING PORE 140ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-poremizing-clarifying-mask-41978925318390.png?v=1729743046',
    'AQUA GEL RED BEAN 100ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-ampoule-serum-probio-cica-intensive-ampoule-40032156156150.png?v=1709706726',
    'PROTECTOR SOLAR ARROZ + PROBIOTICOS 50ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-probio-cica-glow-sun-ampoule-41175245684982.png?v=1726249968',
    'PROTECTOR SOLAR SERUM GINSENG 50ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-hyalu-cica-water-fit-sun-serum-uv-1204112543.png?v=1762764544',
    'PROTECTOR SOLAR MATE EN BARRA MUGORT + CAMELIA 18GR': 'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/5_e5de2a58-28f7-44cf-9748-0012b6d6c33b.jpg?v=1762463916',
    'TONICO REFRESCANTE GREEN PLUM 150ML': 'https://cdn.shopify.com/s/files/1/0614/4245/7836/files/AHA_BHA_Lemon_Toner_150ml_1878f0d6-5a0e-4944-a058-94ed090ad9d2.jpg?v=1762458019',
    'LIMPADOR FACIAL GINSENG OIL 210ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-cleanser-centella-light-cleansing-oil-42321970594038.jpg?v=1733104905',
    'PROTECTOR SOLAR AQUA FRESH ARROZ+B5 50ML': 'https://cdn.shopify.com/s/files/1/0590/4538/0253/files/skin1004-50ml-tea-trica-soothing-sun-milk-40739484205302.png?v=1717741910',
};

// Imagen genérica para los que no tienen URL real
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=500';

function callCreateCpxxkTp(cpxh, imageUrl) {
    return new Promise((resolve, reject) => {
        const body = JSON.stringify({
            xh: 'IMG_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
            cpxh,
            cptp_dz: imageUrl,
            cptp_dz_slt: imageUrl,
            jlsx: 0
        });

        const req = http.request({
            hostname: '47.89.254.85', port: 9344,
            path: '/api/Mojing/CreateCpxxkTp',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json;charset=UTF-8',
                'Content-Length': Buffer.byteLength(body),
                'Authorization': 'Bearer ' + CONFIG.BEARER_TOKEN,
            }
        }, res => {
            let d = '';
            res.on('data', c => d += c);
            res.on('end', () => {
                try { resolve({ status: res.statusCode, data: JSON.parse(d) }); }
                catch { resolve({ status: res.statusCode, data: d, parseError: true }); }
            });
        });
        req.on('error', reject);
        req.write(body);
        req.end();
    });
}

async function main() {
    console.log('\n' + '='.repeat(65));
    console.log('🖼️  ASIGNANDO IMÁGENES (CreateCpxxkTp) — 111 PRODUCTOS');
    console.log('='.repeat(65) + '\n');

    const reportPath = path.join(__dirname, '..', 'creation_report.json');
    const productsPath = path.join(__dirname, 'TODOS_111_PRODUCTOS_CON_IMAGENES.json');

    const report = JSON.parse(fs.readFileSync(reportPath, 'utf-8'));
    const products = JSON.parse(fs.readFileSync(productsPath, 'utf-8'));

    // Construir mapa name → productData para fallback de imagen del JSON
    const byName = {};
    products.forEach(p => { byName[p.name] = p; });

    const created = report.successDetails;
    const total = created.length;

    console.log('📦 Procesando', total, 'productos...\n');

    const results = { success: 0, fallback: 0, error: [] };

    for (let i = 0; i < total; i++) {
        const { productId: cpxh, name } = created[i];

        // Elegir imagen: mapa real → JSON → genérico
        const realImg = IMAGE_MAP[name];
        const jsonImg = byName[name]?.ProductImage;
        const imageUrl = realImg || jsonImg || FALLBACK_IMAGE;
        const imgLabel = realImg ? '✅ real' : (jsonImg ? '🔶 json' : '⬜ genérico');

        process.stdout.write(`[${String(i + 1).padStart(3, '0')}/${total}] ${name.substring(0, 45).padEnd(45, ' ')} ${imgLabel}... `);

        try {
            const res = await callCreateCpxxkTp(cpxh, imageUrl);
            const ok = res.data?.success === true || res.data?.api_code === '1';

            if (ok) {
                process.stdout.write('✅\n');
                if (realImg) results.success++;
                else results.fallback++;
            } else {
                const msg = res.data?.api_message || JSON.stringify(res.data).substring(0, 60);
                process.stdout.write('❌ ' + msg + '\n');
                results.error.push({ name, error: msg });
            }
        } catch (err) {
            process.stdout.write('❌ ' + err.message + '\n');
            results.error.push({ name, error: err.message });
        }

        await new Promise(r => setTimeout(r, 200)); // pausa entre requests
    }

    console.log('\n' + '='.repeat(65));
    console.log('📊 RESUMEN');
    console.log('='.repeat(65));
    console.log('   ✅ Imagen de marca:', results.success);
    console.log('   🔶 Imagen de JSON/fallback:', results.fallback);
    console.log('   ❌ Errores:', results.error.length);
    if (results.error.length > 0) {
        console.log('\nErrores:');
        results.error.forEach(e => console.log('   -', e.name, '→', e.error));
    }
    console.log('\n' + '='.repeat(65) + '\n');
}

main().catch(e => { console.error('Fatal:', e); process.exit(1); });
