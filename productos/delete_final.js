#!/usr/bin/env node
const http = require('http');

const BEARER_TOKEN = '7ZKsYaT0pFHuI6J6I6o9H99WEiQuZubHQyY8GM5jmLnHUh156Pyvu5tZoqtZfAa9cDoWld7HLpKSdnY8W-V9g22XXR1ZUEQ2Wo-a5daKJVK3uH_eQFCXde5fCsKrKZAc_Tqo6wyq5Q4T9snukw6EqvUGXEl8FzdtKG5dUjFhDSLFyLgxmhffDOslLNwlonn3eD5LE35_U5EC47VpweAZfw';
const TENANT_ID = '0784565c-7337-43c8-9fdc-355d2ac51e72';

const KEEP_IDS = new Set([
  'PROD_1773328340817_f1no3xn6y','PROD_1773328341292_1m9y82wfg','PROD_1773328341674_fqmro9oxl',
  'PROD_1773328342056_xiq50htvk','PROD_1773328342436_kn40uc8ju','PROD_1773328342818_otib0yspb',
  'PROD_1773328343194_ac4lflkmt','PROD_1773328343576_dsfed47uw','PROD_1773328343955_awawx5s3k',
  'PROD_1773328344351_3jc76drte','PROD_1773328344736_3ipio9zio','PROD_1773328345123_1472d1bjd',
  'PROD_1773328345507_7leanwz4h','PROD_1773328345886_ag7ytvn49','PROD_1773328346268_to1uxrhjk',
  'PROD_1773328346653_xir1mvn5v','PROD_1773328347033_pl5gzbrx3','PROD_1773328347417_v88t1m0yi',
  'PROD_1773328347796_vep3wwa43','PROD_1773328348183_apnbz1dso','PROD_1773328348562_71unzl2bq',
  'PROD_1773328348939_qtekws0le','PROD_1773328349319_1rpxubf9y','PROD_1773328349697_gjljk4glv',
  'PROD_1773328350081_gsyqwm6c2','PROD_1773328350466_08k4ba7b8','PROD_1773328350917_wjymej0i9',
  'PROD_1773328351312_nntcs89ld','PROD_1773328351698_0dwi6kysd','PROD_1773328352080_k5a4ldjv4',
  'PROD_1773328352472_mja7b80mp','PROD_1773328352854_35gswhjcz','PROD_1773328353234_ko44issiq',
  'PROD_1773328353612_bnzwottwh','PROD_1773328353992_uxkxz4uhl','PROD_1773328354370_appa598sx',
  'PROD_1773328354755_uf8plwmkg','PROD_1773328355133_mtweu59rb','PROD_1773328355512_9cmzinlxb',
  'PROD_1773328355889_seotiz631','PROD_1773328356272_b0jl708kl','PROD_1773328356655_zikgtbdtv',
  'PROD_1773328357033_dzc5i8nc5','PROD_1773328357416_fy1doa3j6','PROD_1773328357794_zb7jjmis7',
  'PROD_1773328358177_3fryublj5','PROD_1773328358557_o2ut5wx6n','PROD_1773328358934_bdpn9kux4',
  'PROD_1773328359312_6q5rjd7su','PROD_1773328359689_om5xht9hf','PROD_1773328360082_b5wctuln6',
  'PROD_1773328360618_x1kq8tifb','PROD_1773328360997_uwa1jqmy0','PROD_1773328361379_1muyvtbvw',
  'PROD_1773328361755_e6gt3sb7x','PROD_1773328362134_xh0rija6y','PROD_1773328362514_bi0iy4pxt',
  'PROD_1773328362896_0lislt9dn','PROD_1773328363279_9bx6ufi3n','PROD_1773328363666_56esrcd9y',
  'PROD_1773328364044_n5j2jnciw','PROD_1773328364421_ig7yposw9','PROD_1773328364807_ko8574730',
  'PROD_1773328365184_y1915sbrq','PROD_1773328365612_x6daxqiyf','PROD_1773328365993_vyk6iykft',
  'PROD_1773328366379_p66dqaveb','PROD_1773328366766_c0b4blajw','PROD_1773328367143_hrxepyrf6',
  'PROD_1773328367525_gqdzlo3kh','PROD_1773328367907_cmzrc91dp','PROD_1773328368290_i3sxaoyhr',
  'PROD_1773328368672_bx9odvc4j','PROD_1773328369057_oraa3fumn','PROD_1773328369436_x49rsehnn',
  'PROD_1773328369817_myb71bcc6','PROD_1773328370195_lc8i4ky2d','PROD_1773328370576_z7tgrmx8e',
  'PROD_1773328370965_4thvgthri','PROD_1773328371341_vroolpdjl','PROD_1773328371718_2pzksmyew',
  'PROD_1773328372095_bx7mbjxz9','PROD_1773328372472_1b9rk4u6u','PROD_1773328372849_wv1gtp9hc',
  'PROD_1773328373226_jp4k1a1ys','PROD_1773328373607_h9w7grfo5','PROD_1773328373995_snv55jvo8',
  'PROD_1773328374373_1o2axyfcz','PROD_1773328374749_sec9sj3rx','PROD_1773328375128_r43m721cd',
  'PROD_1773328375518_gda2gqc4t','PROD_1773328375962_31dnepiog','PROD_1773328376339_984bhswck',
  'PROD_1773328376716_4oybnlttf','PROD_1773328377093_il0h3ec5o','PROD_1773328377472_na4hwtndp',
  'PROD_1773328377851_rdi0wtktg','PROD_1773328378231_f8dz7byas','PROD_1773328378610_s64b1ps8j',
  'PROD_1773328378989_qey18yeok','PROD_1773328379367_922895w4f','PROD_1773328379744_crx4lrhbo',
  'PROD_1773328380121_ojx770o74','PROD_1773328380502_f626ilzgb','PROD_1773328380879_aa5bkcix1',
  'PROD_1773328381262_v9vrbxg1q','PROD_1773328381639_7pxlsf7zg','PROD_1773328382017_52umfrfsw',
  'PROD_1773328382404_g43i0puea','PROD_1773328382781_oyrlqeghf','PROD_1773328383160_j2gzhlm93'
]);

function request(method, urlPath, body) {
  return new Promise((resolve, reject) => {
    const bodyStr = body ? JSON.stringify(body) : null;
    const headers = {
      'Authorization': 'Bearer ' + BEARER_TOKEN,
      'Content-Type': 'application/json;charset=UTF-8',
      'Origin': 'http://47.89.254.85:9330',
    };
    if (bodyStr) headers['Content-Length'] = Buffer.byteLength(bodyStr);
    const req = http.request({ hostname: '47.89.254.85', port: 9344, path: urlPath, method, headers }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => { try { resolve({ status: res.statusCode, data: JSON.parse(d) }); } catch(e) { resolve({ status: res.statusCode, data: d }); } });
    });
    req.on('error', reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

async function main() {
  const jsonParam = encodeURIComponent(JSON.stringify({ Jgbm: TENANT_ID, Rybm: TENANT_ID, Language: 'Spanish', SearchInfo: '', cpjb: '', PageSize: 1000, CurrentPage: 1 }));
  const res = await request('GET', '/api/Mojing/GetProductList?json=' + jsonParam + '&xtyy=Spanish');

  let all = [];
  const d = res.data;
  if (d && d.api_data) {
    if (Array.isArray(d.api_data)) all = d.api_data;
    else for (const k of Object.keys(d.api_data)) {
      if (Array.isArray(d.api_data[k]) && d.api_data[k].length) { all = d.api_data[k]; break; }
    }
  }

  console.log('Total productos:', all.length);
  const toDelete = all.filter(p => !KEEP_IDS.has(p.cpxh));
  console.log('A borrar:', toDelete.length);

  let ok = 0, err = 0;
  for (const p of toDelete) {
    const r = await request('POST', '/api/Mojing/DeleteCpxxk', { cpxh: p.cpxh });
    const success = r.data && r.data.success;
    if (success) { console.log('OK', p.cpmc); ok++; }
    else { console.log('ERR', p.cpmc, JSON.stringify(r.data)); err++; }
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  console.log('\nBorrados:', ok, '| Errores:', err);
}

main().catch(console.error);
