import{r as e,t}from"./rolldown-runtime-Dw2cE7zH.js";import{$t as n,A as r,At as i,Bt as a,D as o,Dt as s,E as c,Et as l,G as u,Gt as d,Ht as f,Jt as p,Kt as m,Nt as h,Ot as g,Qt as _,Rt as v,St as y,Vt as b,Xt as x,Yt as S,Zt as C,_ as ee,a as w,an as te,at as ne,b as T,bt as re,c as E,cn as ie,d as D,en as O,f as ae,gn as oe,gt as k,ht as A,in as j,it as se,j as ce,k as le,l as ue,ln as M,m as de,n as fe,nn as N,on as pe,ot as me,p as he,pn as ge,qt as _e,rn as ve,s as ye,sn as be,t as xe,u as Se,vn as Ce,w as we,yt as Te,zt as Ee}from"./vendor-mui-DGnB0ih5.js";import{c as De,l as Oe,s as ke}from"./vendor-react-oVJ1X537.js";import{n as Ae,t as je}from"./vendor-pdf-CdLYfAYb.js";import{r as Me}from"./index-DWrLSxup.js";import{a as Ne,o as Pe,t as Fe}from"./aisia-BcAaZGAb.js";import{a as Ie,i as Le,r as Re,t as ze}from"./skin1004DermoOverrides-MWWu64Sv.js";import{t as Be}from"./recommendedEfficacy-C19lFMx8.js";var P=e(Ce(),1),Ve=window.location.hostname!==`localhost`&&window.location.hostname!==`127.0.0.1`,He=`http://208.87.133.212:9345`;const Ue={GENERAR_RUTINA:`/api/rutinas/generar`,PROXY_IMAGE:`/api/rutinas/proxy-image`,LISTAR_RUTINAS:`/api/rutinas/listar`,ELIMINAR_RUTINA:e=>`/api/rutinas/${e}`,RUTINAS_PUBLIC:`/rutinas/`,HEALTH:Ve?`/api/rutinas/health`:`/api/health`,EXTRACT_PRODUCTS:Ve?`/api/rutinas/extract-recommended-products`:`/aisia-backend/extract-recommended-products`,EXTRACT_LEGACY:Ve?`/api/rutinas/extract-from-legacy-page`:`/aisia-backend/extract-from-legacy-page`,SKIN_PREDICTION_RENDER:`/api/rutinas/skin-prediction/render`,SKIN_PREDICTION_AGE_RENDER:`/api/rutinas/skin-prediction/age-render`};Ve?(console.log(`[API Config] Running in PRODUCTION mode`),console.log(`[API Config] Backend URL:`,He)):(console.log(`[API Config] Running in DEVELOPMENT mode`),console.log(`[API Config] Backend URL:`,He)),typeof window<`u`&&window.location.hostname!==`localhost`&&window.location.hostname;var We=`/skin-api`;async function Ge(e){let t=`${We}/api/MoJing/GetSkinMeasurement?cfxh=${encodeURIComponent(e)}`;console.log(`[SkinAnalysis] GetSkinMeasurement URL:`,t);let n=await fetch(t,{headers:Fe()});if(!n.ok){let e=await n.text();throw console.error(`[SkinAnalysis] GetSkinMeasurement Error:`,e),Error(`Error ${n.status}: ${e.slice(0,200)}`)}let r=await n.json();return console.log(`[SkinAnalysis] GetSkinMeasurement Response:`,r),r}async function F(e,t=`Spanish`){let n=`${We}/api/MoJing/GetFacePhotosNew?cfxh=${encodeURIComponent(e)}&xtyy=${encodeURIComponent(t)}`;console.log(`[SkinAnalysis] GetFacePhotos URL:`,n);let r=await fetch(n,{headers:Fe()});if(!r.ok){let e=await r.text();throw console.error(`[SkinAnalysis] GetFacePhotos Error:`,e),Error(`Error ${r.status}: ${e.slice(0,200)}`)}let i=await r.json();return console.log(`[SkinAnalysis] GetFacePhotos Response:`,i),i}async function Ke(e){let t=`${We}/api/MoJing/GetCfxxkByCffz?cffz=${encodeURIComponent(e)}`;console.log(`[SkinAnalysis] GetClientInfo URL:`,t);let n=await fetch(t,{headers:Fe()});if(!n.ok){let e=await n.text();throw console.error(`[SkinAnalysis] GetClientInfo Error:`,e),Error(`Error ${n.status}: ${e.slice(0,200)}`)}let r=await n.json();return console.log(`[SkinAnalysis] GetClientInfo Response:`,r),r}async function qe(e,t=`Spanish`){let n=`${We}/api/MoJing/GetReportResultItemNew?cfxh=${encodeURIComponent(e)}&xtyy=${encodeURIComponent(t)}`;console.log(`[SkinAnalysis] GetSkinReport URL:`,n);let r=await fetch(n,{headers:Fe()});if(!r.ok){let e=await r.text();throw console.error(`[SkinAnalysis] GetSkinReport Error:`,e),Error(`Error ${r.status}: ${e.slice(0,200)}`)}let i=await r.json();return console.log(`[SkinAnalysis] GetSkinReport Response:`,i),i}async function Je(e,t,n=`Spanish`){try{let[r,i,a,o]=await Promise.all([Ge(e),F(e,n),Ke(t),qe(e,n)]),s=r.api_data||r.data||null,c=i.api_data||i.data||null,l=o.api_data||o.data||null,u=null;return Array.isArray(l)&&(l={items:l},console.log(`[SkinAnalysis] Report was array, wrapped in items:`,l)),l&&l.Hyxx?(u=l.Hyxx,console.log(`[SkinAnalysis] Client info extracted from report.Hyxx:`,u)):console.warn(`[SkinAnalysis] No Hyxx found in report, clientInfo will be null`),console.log(`[SkinAnalysis] Processed data:`,{measurement:s,photos:c,clientInfo:u,report:l}),{measurement:s,photos:c,clientInfo:u,report:l,error:null}}catch(e){throw console.error(`[SkinAnalysis] Error fetching all data:`,e),e}}function I(e,...t){console.log(`[RECOMENDACIONES:${e}]`,...t)}var Ye={P:{name:`Pigmentada`,indicators:[`Pigmento`,`Color de la piel`,`Mancha de color`,`Manchas UV`,`Contraste`],functions:[`Blanqueamiento`,`Realzar el color de la piel`,`Protector solar`],keywords:[`pigmento`,`mancha`,`manchas`,`color`,`vitamina c`,`manchas oscuras`,`despigmentante`,`blanqueamiento`,`iluminador`,`luminosidad`,`tono`,`protector solar`,`spf`,`uniformidad`,`acido kojico`,`arbutina`,`niacinamida`,`txa`,`tranexamico`],metricNames:[`Pigmento`,`Mancha de color`,`Manchas UV`,`Color de la piel`]},O:{name:`Oleosa`,indicators:[`Sebo t`,`Sebo u`,`Poro`,`Acné`,`Acné UV`,`Textura`],functions:[`Control del aceite`,`Encogimiento de Poros`,`Limpieza`,`Equilibrio agua - aceite`,`Disipar el acné`],keywords:[`sebo`,`oleosa`,`acne`,`acné`,`limpiador`,`control sebáceo`,`control del aceite`,`matificante`,`purificante`,`astringente`,`equilibrio`,`grasa`,`poros`,`acido salicilico`,`salicilico`,`limpieza profunda`,`gel limpiador`,`espuma`,`seboregulador`],metricNames:[`Sebo t`,`Sebo u`,`Acné`,`Textura`,`Poros`]},S:{name:`Sensible`,indicators:[`Sensibilidad`],functions:[`Calmante`,`Reparación`],keywords:[`sensible`,`calmante`,`reparador`,`reparacion`,`suave`,`delicado`,`anti irritacion`,`barrera`,`protector`,`centella`,`aloe`,`avena`,`ceramidas`,`te verde`,`camomila`,`hipoalergenico`,`sin fragancia`,`pdrn`],metricNames:[`Sensibilidad`]},N:{name:`Normal`,indicators:[`Humedad`,`Textura`],functions:[`Rehidratación`,`Hidratación`,`Equilibrio agua - aceite`],keywords:[`hidratacion`,`hidratación`,`humedad`,`mantenimiento`,`balance`,`equilibrio`,`tonico`,`tónico`,`humectante`,`agua`,`rosas`,`algas marinas`,`rehidratacion`,`nutritiva`,`hidratante`],metricNames:[`Textura`,`Humedad`]},W:{name:`Arrugas`,indicators:[`Arrugas`,`Textura`],functions:[`Resistencia a las arrugas`,`Anti - Envejecimiento`,`Rejuvenecimiento de la piel`],keywords:[`arrugas`,`arruga`,`antienvejecimiento`,`anti envejecimiento`,`anti - envejecimiento`,`bioretinol`,`retinol`,`rejuvenecimiento`,`antiedad`,`anti edad`,`peptidos`,`colageno`,`colágeno`,`firmeza`,`lifting`,`tensor`,`reafirmante`,`contorno de ojos`,`acido hialuronico`,`hialuronico`,`pdrn`],metricNames:[`Arrugas`,`Textura`]},R:{name:`Resistente`,indicators:[`Arrugas`,`Textura`],functions:[`Resistencia a las arrugas`,`Rejuvenecimiento de la piel`],keywords:[`firmeza`,`lifting`,`tensor`,`elasticidad`,`reafirmante`,`tonificante`,`resistente`,`flacidez`,`anti flacidez`,`contorno`,`reafirmar`,`tensar`],metricNames:[`Textura`,`Arrugas`]},T:{name:`Firme`,indicators:[`Textura`],functions:[`Resistencia a las arrugas`],keywords:[`firme`,`tension`,`tensión`,`tensor`,`anti flacidez`,`tonificante`,`reafirmante`,`lifting`,`firming`],metricNames:[`Textura`]},D:{name:`Seca`,indicators:[`Humedad`,`Textura`],functions:[`Hidratación`,`Rehidratación`],keywords:[`seca`,`seco`,`deshidratada`,`hidratacion`,`hidratación`,`nutritiva`,`nutritivo`,`reparacion`,`reparación`,`acido hialuronico`,`hialuronico`,`humectante`,`bloqueo de agua`,`rehidratacion`,`algas marinas`,`ceramidas`,`profunda`],metricNames:[`Humedad`,`Textura`]}};function L(e){return!e||typeof e!=`string`?``:e.toLowerCase().normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).trim()}function Xe(e){return!e||typeof e!=`string`?[]:e.toUpperCase().split(``).filter(e=>e in Ye)}function Ze(e,t,n,r,i,a,o){let s=0,c=[],l=L(e.cpmc||``),u=L(e.cpgx||``),d=L(e.gszbMc||``);s+=10,c.push(`base +10`);let f=!1;n.forEach(e=>{d.includes(e)&&(s+=70,c.push(`indicador exacto +70 ("${e}")`),f=!0)}),f||t.forEach(e=>{Ye[e].metricNames.some(e=>d.includes(L(e)))&&(s+=60,c.push(`indicador parcial +60 (${e})`))});let p=0;i.forEach(e=>{(l.includes(e)||u.includes(e))&&(s+=50,p++,p<=2&&c.push(`función exacta +50 ("${e}")`))});let m=0;r.forEach(e=>{l.includes(e)&&(s+=20,m++,m<=3&&c.push(`keyword nombre +20 ("${e}")`))});let h=0;if(r.forEach(e=>{u.includes(e)&&(s+=15,h++,h<=2&&c.push(`keyword desc +15 ("${e}")`))}),o){let e=/retinol|acido|aha|bha|lha|exfol|peeling/;(e.test(l)||e.test(u))&&(s-=20,c.push(`NO apto piel sensible -20`));let t=/calmante|suave|delicado|te verde|aloe|centella|reparador/;(t.test(l)||t.test(u))&&(s+=12,c.push(`apto piel sensible +12`))}return a&&a.length>0&&a.forEach(e=>{let n=parseFloat(e.jcz)||0,r=L(e.jcmc||``);n>=70&&t.forEach(t=>{Ye[t].metricNames.some(e=>L(e)===r)&&(s+=25,c.push(`métrica alta (${e.jcmc}:${n}) +25`))})}),e.cptp&&e.cptp.trim()&&(s+=5,c.push(`tiene imagen +5`)),e.cpgx&&e.cpgx.trim()&&e.cpgx.length>20&&(s+=5,c.push(`tiene descripción +5`)),e._scoreReasons=c,e._score=s,s}function R(e,t){let n=[],r=L(e.cpmc||``),i=L(e.cpgx||``),a=L(e.gszbMc||``);return t.forEach(e=>{let t=Ye[e];if(t.indicators.some(e=>a.includes(L(e)))){n.push(e);return}if(t.functions.some(e=>r.includes(L(e))||i.includes(L(e)))){n.push(e);return}t.keywords.some(e=>r.includes(L(e))||i.includes(L(e)))&&n.push(e)}),n}function Qe(e,t,n,r){I(`MAIN`,`════════════════════════════════════════════════════════`),I(`MAIN`,`🎯 INICIANDO RECOMENDACIÓN MULTI-ATRIBUTO DOSP`),I(`MAIN`,`   DOSP Type: ${e}`),I(`MAIN`,`   Catálogo: ${n.length} productos`),I(`MAIN`,`   Métrica seleccionada: ${r||`ninguna`}`),I(`MAIN`,`════════════════════════════════════════════════════════`);let i=Xe(e);if(i.length===0)return I(`MAIN`,`⚠️  DOSP type inválido o vacío, usando fallback POSN`),[];I(`MAIN`,`   Atributos: ${i.map(e=>Ye[e].name).join(`, `)}`);let a=new Set,o=new Set,s=new Set,c=i.includes(`S`);i.forEach(e=>{let t=Ye[e];t.indicators.forEach(e=>a.add(L(e))),t.functions.forEach(e=>o.add(L(e))),t.keywords.forEach(e=>s.add(L(e)))}),I(`SEARCH`,`Búsqueda multi-atributo iniciada (por ATRIBUTOS REALES)`),I(`SEARCH`,`  Indicadores buscados (${a.size}):`,Array.from(a).join(`, `)),I(`SEARCH`,`  Funciones buscadas (${o.size}):`,Array.from(o).join(`, `)),I(`SEARCH`,`  Keywords buscadas (${s.size}):`,Array.from(s).slice(0,10).join(`, `),`...`),I(`SEARCH`,`  Piel sensible: ${c?`SÍ`:`NO`}`);let l=n.filter(e=>{let t=L(e.cpmc||``),n=L(e.cpgx||``),r=L(e.gszbMc||``),i=Array.from(a).some(e=>r.includes(e)),c=Array.from(o).some(e=>t.includes(e)||n.includes(e)),l=Array.from(s).some(e=>t.includes(e)||n.includes(e));return i||c||l}).map(e=>({product:e,score:Ze(e,i,a,s,o,t,c),matchedAttributes:R(e,i),matchReasons:e._scoreReasons||[]})).filter(e=>e.score>=20).sort((e,t)=>t.score-e.score);I(`SEARCH`,`✅ ${l.length} productos candidatos encontrados`),l.slice(0,15).forEach(e=>{I(`SCORE`,`"${e.product.cpmc}" → ${e.score} puntos`),I(`SCORE`,`  Atributos: [${e.matchedAttributes.join(`, `)}]`),I(`SCORE`,`  Razones: ${e.matchReasons.slice(0,5).join(`, `)}`)});let u=[],d=new Set;i.forEach(e=>{l.filter(t=>t.matchedAttributes.includes(e)&&!d.has(t.product.cpxh||t.product.cpmc)).slice(0,2).forEach(t=>{u.push(t.product),d.add(t.product.cpxh||t.product.cpmc),I(`DIVERSITY`,`✓ Atributo ${e} cubierto con: "${t.product.cpmc}"`)})});for(let e of l){if(u.length>=15)break;let t=e.product.cpxh||e.product.cpmc;d.has(t)||(u.push(e.product),d.add(t))}return I(`MAIN`,`✅ Candidatos finales: ${u.length}`),u.forEach((e,t)=>{let n=l.find(t=>t.product===e),r=n?`[${n.matchedAttributes.join(`, `)}]`:``;I(`MAIN`,`   ${t+1}. "${e.cpmc}" ${r}`)}),I(`MAIN`,`════════════════════════════════════════════════════════
`),u}function $e(e){var t,n,r,i;let a=[e==null?void 0:e.pfzlx,e==null?void 0:e.PfZlx,e==null?void 0:e.dospType,e==null?void 0:e.DospType,e==null?void 0:e.skinType,e==null?void 0:e.SkinType,e==null||(t=e.sc)==null?void 0:t.pfzlx,e==null||(n=e.sc)==null?void 0:n.PfZlx,e==null||(r=e.bc)==null?void 0:r.pfzlx,e==null||(i=e.bc)==null?void 0:i.PfZlx];for(let e of a)if(e&&typeof e==`string`&&e.length>=4)return I(`DOSP`,`✅ Tipo DOSP extraído: "${e}"`),e.toUpperCase();return I(`DOSP`,`⚠️  No se pudo extraer tipo DOSP del reporte`),I(`DOSP`,`   Estructura del reporte:`,Object.keys(e||{})),null}var et=`﻿CÓDIGO;PRODUCTO;MARCA;LINEA;IMAGEN;INDICADOR;FUNCION;NIVEL;USO\r
8809576261110;ACEITE LIMPIADOR LIGERO SKIN 1004 LINEA CENTELLA 200ML;SKIN 1004;CENTELLA;https://www.skin1004.com/products/skin1004-madagascar-centella-light-cleansing-oil;Sebo T, Subo U, Poros;Limpieza, Control de grasa, Calmante;Principiante;Aplica 2 o 3 pulsaciones sobre las palmas de las manos secas y masajea suavemente sobre el rostro seco con movimientos circulares. Una vez disuelto el maquillaje, añade un poco de agua tibia para emulsionar el aceite (se volverá de color lechoso) y continúa masajeando. Finalmente, enjuaga con abundante agua tibia. Es el primer paso ideal para tu rutina de doble limpieza nocturna.\r
8.80991E+12;CONTORNO DE OJOS BAKUCHIOL SKIN 1004 PROBIO-CICA 20ML;SKIN 1004;PROBIO CICA;https://www.skin1004.com/products/probio-cica-bakuchiol-eye-cream;Arrugas, Contraste;Calmante, Anti-edad, Hidratación, Tonificador;Intermedio;"Aplica una pequeña cantidad del tamaño de un grano de arroz alrededor del hueso orbital de los ojos. Da ligeros toques con el dedo anular desde el interior hacia el exterior hasta que se absorba por completo; puedes usarlo tanto en tu rutina de día como de noche."\r
8809913830047;CREMA B5 SKIN 1004 TEA TRICA 75ML;SKIN 1004;TEA TRICA;https://www.skin1004.com/products/skin1004-madagascar-centella-tea-trica-b5-cream;Acné, Acné UV;Calmante, Disipar el acné, Hidratación;Intermedio;Aplica una cantidad adecuada sobre el rostro limpio como último paso de tu rutina de cuidado de la piel. Extiende uniformemente y da ligeros golpecitos con las yemas de los dedos para facilitar su absorción.\r
8809576261769;CREMA ENRIQUECIDA SKIN 1004 PROBIO-CICA;SKIN 1004;PROBIO CICA;https://www.skin1004.com/products/probio-cica-enrich-cream;Arrugas, Sensibilidad;Hidratación, Anti-edad, Calmante;Avanzado;Utilice una cantidad equivalente al tamaño de una moneda de 20 ctvs y extiéndala uniformemente sobre la piel.\r
8809576261493;CREMA FACIAL SKIN 1004 HYALU-CICA 75ML;SKIN 1004;HYALU CICA;https://www.skin1004.com/products/madagascar-centella-hyalu-cica-moisture-cream-75ml;Humedad;Profunda Hidratación, Calmante, Anti-edad, Corrección de tono, Iluminación, Tonificador;Principiante;Vierte el producto en la palma de tu mano en tamaño de una moneda de 20 ctvs y extiende el producto masajeando el rostro en forma circular.\r
8809576260441;CREMA GEL CALMANTE SKIN 1004 LINEA CENTELLA 75ML;SKIN 1004;CENTELLA;https://www.skin1004.com/products/skin1004-madagascar-centella-soothing-cream?variant=40788189839517;Sensibilidad, Humedad;Calmante, Hidratación;Principiante;Como último paso de tu rutina de cuidado de la piel, aplica una cantidad adecuada sobre el rostro y el cuello. Extiende suavemente y da pequeños toques con las palmas de las manos para facilitar su absorción. Gracias a su acabado mate y ligero, es una excelente base para aplicar antes del protector solar o el maquillaje.\r
8809576261646;CREMA GEL LIGERA SKIN 1004 POREMIZING 75ML;SKIN 1004;POREMIZING;https://www.skin1004.com/products/poremizing-light-gel-cream;Sebo T, Subo U, Humedad;Control de sebo, Hidratación, Minimizador de poros;Intermedio;Vierte el producto en la palma de tu mano en tamaño de una moneda de 20 ctvs y extiende el producto masajeando el rostro en forma circular.\r
8809576261134;CREMA LIGERA SKIN 1004 LINEA CENTELLA 75ML;SKIN 1004;CENTELLA;https://unniebeauty.cl/madagascar-centella-cream?srsltid=AfmBOooQ5KPfurHaFl2e1Agc4zzYpPFAol_zn6AdiqG8vGFeQg6DCYAa;Sensibilidad, Humedad;Hidratación, Calmante;Principiante;Aplica una cantidad adecuada sobre el rostro y el cuello como último paso de tu rutina de cuidado de la piel (antes del protector solar en el día o como paso final en la noche). Extiéndela con movimientos suaves hacia afuera y presiona ligeramente con las palmas de las manos para mejorar su absorción. Es perfecta para todo tipo de piel, incluyendo pieles mixtas o sensibles.\r
8809913830337;CREMA PARA MANCHAS SKIN 1004 TEA TRICA 20ML;SKIN 1004;TEA TRICA;https://best.com.bo/product/crema-para-manchas-tea-trica-20ml-skin1004/;Acné, Acné UV;Corrector de manchas, Hidratación, Reparación;Intermedio;Aplica una pequeña cantidad directamente sobre la imperfección o mancha específica después de tu rutina de limpieza. Se recomienda usar preferiblemente por la noche para permitir que los activos actúen durante el descanso, aunque también puede aplicarse en el día sobre áreas puntuales.\r
8809576261615;CREMA SKIN 1004 TONE BRIGHTENING 75 ML;SKIN 1004;TONE BRIGHTING;https://www.skin1004.com/products/madagascar-centella-tone-brightening-capsule-cream-75m;Mancha de color, Pigmento;Hidratación, Emparejamiento del tono;Intermedio;Vierte el producto en la palma de tu mano en tamaño de una moneda de 20 ctvs y extiende el producto masajeando el rostro en forma circular.\r
8809576261714;ESPUMA DE LIMPIEZA BHA SKIN 1004 TEA TRICA 125ML;SKIN 1004;TEA TRICA;https://www.skin1004.com/products/tea-trica-bha-foam;Sebo T, Subo U, Porfirina;Exfoliante, Limpieza, Minimizador de poros;Intermedio;Aplicar una cantidad suficiente para generar espuma y aplicar a la cara con agua tibia para después masajear por 15 a 30 segundos\r
8809576261189;ESPUMA GEL DE LIMPIEZA SKIN 1004 BRIGHT BRIGHTENING 125ML;SKIN 1004;TONE BRIGHTING;https://www.skin1004.com/products/skin1004-madagascar-centella-tone-brightening-cleansing-gel-foam;Color de la piel , Manchas UV;Limpieza, Exfoliante, Control de sebo, Emparejamiento del tono;Intermedio;"Aplica una pequeña cantidad sobre las manos húmedas, frota hasta crear espuma y masajéala sobre el rostro húmedo; finalmente, enjuaga con abundante agua tibia."\r
8809576261127;ESPUMA LIMPIADORA SKIN 1004 LINEA CENTELLA 125ML;SKIN 1004;CENTELLA;https://www.skin1004.com/products/skin1004-madagascar-centella-ampoule-foam?variant=40788189511837;Sebo T, Subo U, Poros;Limpieza, Control de sebo, Hidratación, Calmante;Principiante;Aplica una pequeña cantidad sobre las palmas de las manos húmedas y frota hasta crear una espuma rica. Masajea suavemente sobre el rostro húmedo con movimientos circulares. Enjuaga con abundante agua tibia. Es perfecto para el uso diario, tanto en la mañana como en la noche, siendo el segundo paso ideal en una rutina de doble limpieza.\r
8809576261653;ESPUMA LIMPIADORA SKIN 1004 POREMIZING 125ML;SKIN 1004;POREMIZING;https://www.skin1004.com/products/poremizing-deep-cleansing-foam;Poros, Puntos Negros;Limpieza, Control de sebo, Exfoliante;Intermedio;Aplicar una cantidad suficiente para generar espuma y aplicar a la cara con agua tibia para después masajear por 15 a 30 segundos\r
8809913832867;GEL EXFOLIANTE SKIN 1004 TEA-TRICA 125 ML;SKIN 1004;TEA TRICA;https://youngmi.mx/products/skin1004-madagascar-centella-tea-trica-mild-peeling-gel?srsltid=AfmBOoqvQyAriNpVCZsT6scF0KE0Tf1Is0D3bSdLvznRIiLDKCEmZfCz;Sebo T, Subo U, Porfirina;Exfoliante, Calmante, Control de sebo, Limpieza, Disipar el acné;Intermedio;Aplica una cantidad adecuada sobre las palmas de las manos húmedas y frota hasta crear espuma. Masajea suavemente sobre el rostro húmedo, insistiendo en las zonas con puntos negros o grasa (zona T). Enjuaga con abundante agua tibia. Al contener exfoliantes químicos, se recomienda su uso de 2 a 3 veces por semana o según la tolerancia de tu piel.\r
8809576261868;KIT AMPOLLAS SKIN 10044 PIEZAS;SKIN 1004;KIT;https://www.skin1004.com/products/centella-ampoule-kit;Sebo T, Subo U, Arrugas, Textura, Contraste, Mancha de color, Manchas UV, Pigmento, Poros, Puntos Negros, Color de la piel , Sensibilidad, Porfirina, Humedad;Calmante, Corrector de manchas, Tratamiento contra el acné, Minimizador de poros;Principiante;Usar los goteros sacando 3 a 5 gotas y aplicar dando unos toques suves sobre la piel.\r
8809913832850;LECHE LIMPIADORA SKIN 1004 HYALU-CICA GENTLE 200ML;SKIN 1004;HYALU CICA;https://www.beautystore.cl/producto/skin1004-hyalu-cica-gentle-cleansing-milk-200ml/;Humedad, Sensibilidad;Limpieza, Hidratación;Principiante;Aplica una cantidad adecuada sobre el rostro seco o ligeramente húmedo. Masajea suavemente con movimientos circulares para disolver la suciedad y el exceso de grasa. Enjuaga con abundante agua tibia. Es ideal como primer paso de la rutina para pieles sensibles o secas, o como limpiador único por las mañanas.\r
8809576261004;MASCARILLA FACIAL GEL SKIN 1004 HYALU-CICA 30ML;SKIN 1004;HYALU CICA;https://www.skin1004.com/products/hyalu-cica-hydrating-mask;Humedad;Hidratación, Calmante;Principiante;"Como paso final de tu rutina nocturna (después de la crema hidratante o sustituyéndola), aplica una capa uniforme sobre el rostro y el cuello. No es necesario enjuagar; deja que actúe durante toda la noche mientras duermes. A la mañana siguiente, lava tu rostro de forma habitual para retirar cualquier excedente."\r
8809913832034;MASCARILLA FACIAL SKIN 1004 HYALU-CICA 23ML;SKIN 1004;HYALU CICA;https://www.skin1004.com/products/hyalu-cica-hydrating-mask;Humedad;Profunda Hidratación, Calmante;Principiante;"Coloca la mascarilla sobre el rostro limpio y tonificado, ajustándola a la forma de tu cara. Deja actuar durante 10 a 20 minutos. Retira el velo y masajea suavemente la esencia restante hasta que se absorba por completo; no es necesario enjuagar."\r
8809913832003;MASCARILLA FACIAL SKIN 1004 PROBIO-CICA 22ML;SKIN 1004;PROBIO CICA;https://www.skin1004.com/products/probio-cica-nourishing-mask;Arrugas, Sensibilidad;Calmante, Profunda Hidratación;Intermedio;Aplica la mascarilla sobre el rostro limpio y tras el uso del tónico. Deja actuar de 10 a 20 minutos para que la esencia cremosa penetre en la piel. Retira el velo y realiza suaves toques con las yemas de los dedos para absorber el exceso de producto. No requiere enjuague.\r
8809913832058;MASCARILLA FACIAL SKIN 1004 TEA-TRICA 24ML;SKIN 1004;TEA TRICA;https://www.skin1004.com/products/tea-trica-relaxing-mask;Acné, Porfirina, Sensibilidad;Calmante, Hidratación, Antiinflamatorio;Intermedio;Aplica la mascarilla sobre el rostro limpio y tonificado. Deja actuar de 10 a 20 minutos. Retira el velo y realiza suaves toques con las yemas de los dedos para que la esencia calmante se absorba por completo. Ideal para usar cuando la piel presenta brotes o sensibilidad extrema.\r
8809913830931;MASCARILLA FACIAL SKIN 1004 TONE BRIGHTENING 25ML;SKIN 1004;TONE BRIGHTING;https://www.skin1004.com/products/tone-brightening-glow-mask;Mancha de color, Pigmento;Calmante, Hidratación, Emparejamiento del tono;Intermedio;Aplica la mascarilla sobre el rostro limpio y tonificado. Déjala actuar durante 10 a 20 minutos. Retira el velo y masajea suavemente el excedente de esencia sobre el rostro y cuello hasta que se absorba por completo. Es el tratamiento ideal antes de un evento especial para lucir una piel luminosa.\r
8809913830085;MASCARILLA SKIN 1004 CENTELLA POREMIZING 27GR;SKIN 1004;POREMIZING;https://www.skin1004.com/products/poremizing-quick-clay-stick-mask;Poros, Textura;Calmante, Minimizador de poros, Hidratación;Intermedio;Aplica la mascarilla sobre el rostro limpio y tonificado. Deja actuar de 10 a 20 minutos. Retira el velo y realiza suaves toques con las yemas de los dedos para que la esencia restante se absorba por completo en la piel.\r
8809576260496;MASCARILLA SKIN 1004 LINEA CENTELLA 25ML;SKIN 1004;CENTELLA;https://www.skin1004.com/products/skin1004-madagascar-centella-watergel-sheet-ampoule-mask;Sensibilidad, Textura;Hidratación, Calmante, Antiinflamatorio;Principiante;Coloca la mascarilla sobre el rostro limpio y tonificado, ajustándola a los contornos de la cara. Deja actuar durante 10 a 20 minutos. Al retirar el velo, da suaves toques con las yemas de los dedos sobre la esencia restante hasta que se absorba por completo. No requiere enjuague y es ideal para usar después de un día de exposición solar o estrés ambiental.\r
8809576261387;PADS CALMANTES SKIN 1004 LINEA CENTELLA 70UN;SKIN 1004;CENTELLA;https://www.skin1004.com/products/skin1004-madagascar-centella-quick-calming-pad;Sensibilidad;Profunda Hidratación, Calmante, Antiinflamatorio;Principiante;"Con ayuda de las pinzas incluidas, coloque un disco sobre la frente y las mejillas, o en aquellas zonas que requieran cuidado intensivo. Deje actuar de 5 a 10 minutos; tras retirar los pads, realice ligeros toques con la yema de los dedos para favorecer la absorción del exceso de producto."\r
8809576261691;PARCHES PARA MANCHAS SKIN 1004 TEA TRICA 22PZS;SKIN 1004;TEA TRICA;https://www.skin1004.com/products/tea-trica-spot-cover-patch;Acné, Acné UV;Reparación, Prevensión;Principiante;Aplicar un parche en la zona del granito y dejarlo por 6 a 8 hrs\r
8809576261301;PROTECTOR SOLAR AIR FIT SKIN 1004 LINEA CENTELLA 50ML;SKIN 1004;CENTELLA;https://farmacorp.com/products/8809576261301?srsltid=AfmBOoqBtldq2kcEB-xxqbc-KSWy6uImAf0O6stQUAINhmTJU8EZclFB;Protección solar, Sensibilidad;Corrector de manchas, Anti-edad, Protector solar;Principiante;Como último paso de tu rutina de cuidado matutina, aplica una cantidad generosa sobre el rostro, cuello y orejas (aproximadamente la medida de dos dedos). Extiende uniformemente hasta su completa absorción. Reaplica cada 2 a 3 horas, especialmente si hay exposición solar directa, sudoración o contacto con el agua.\r
8809913830214;PROTECTOR SOLAR EN BARRA SKIN 1004 HYALU - CICA 20GR;SKIN 1004;HYALU CICA;https://farmacorp.com/products/8809913830214?srsltid=AfmBOopczu1tENv2bxTDl_6xaC6G_Cx65qH4eiwbcRFEry3KkH-j4OKu;Humedad, Protección solar;Protector solar, Hidratación, Reparación;Principiante;Gira el dial en la parte inferior para elevar la barra y desliza uniformemente sobre el rostro y el cuello. Su diseño práctico es ideal para llevar en el bolso y reaplicar cada 2 a 3 horas, incluso sobre el maquillaje, para asegurar una protección continua.\r
8809576261608;PROTECTOR SOLAR SKIN 1004 CENTELLA AIR FIT ULTRALIGERO 50ML;SKIN 1004;CENTELLA;https://www.skin1004.com/products/skin1004-madagascar-centella-air-fit-suncream-plus?country=BE&variant=40788190101661&srsltid=AfmBOoqaujSStT9wU_CKxrw8LnqOMHfFbp8sPaUSxc4as-NLvliw1lqZ;Protección solar, Sensibilidad;Protector solar, Corrección de tono, Iluminación, Calmante;Principiante;Agita el producto, después utilice una cantidad equivalente al tamaño de una moneda de 20 ctvs y extiende el producto masajeando en forma circular.\r
8809576261592;PROTECTOR SOLAR SKIN 1004 HYALU- CICA 50ML;SKIN 1004;HYALU CICA;https://www.skin1004.com/products/hyalu-cica-water-fit-sun-serum-uv;Humedad, Protección solar;Hidratación, Iluminación, Anti-edad, Calmante;Principiante;Vierte el producto en la palma de tu mano en tamaño de una moneda de 20 ctvs y extiende el producto masajeando el rostro en forma circular.\r
8809913832485;PROTECTOR SOLAR SKIN 1004 POREMIZING VELVET FINSIH 50 ML;SKIN 1004;POREMIZING;https://unniebeauty.cl/madagascar-centella-poremizing-velvet-finish-sunscreen-skin1004-50ml-protector-solar-efecto-terciopelo?srsltid=AfmBOooRVnrrdsOsfkPjU42DcANQFaIu2B1JwfzcwkznRSmU_oD9mByu;Protección solar, Textura;Minimizador de poros, Hidratación, Protector solar;Intermedio;Aplica una cantidad generosa de manera uniforme sobre el rostro y el cuello como último paso de tu rutina de mañana. Su textura ligera se absorbe rápidamente sin dejar residuos blancos. Reaplica cada 2 a 3 horas para mantener la protección y el control de brillo durante el día.\r
8809913830573;PROTECTOR SOLAR SKIN 1004 PROBIO-CICA GLOW SUN 50 ML;SKIN 1004;PROBIO CICA;https://co.nice-cdn.com/upload/image/product/large/default/94072_17472084956824492fdbdc1.1024x1024.jpg;Protección solar, Sensibilidad;Protector solar, Reparación;Principiante;Aplica una cantidad generosa de manera uniforme sobre el rostro y el cuello como último paso de tu rutina de mañana. Su textura ligera se absorbe rápidamente sin dejar residuos blancos. Reaplica cada 2 a 3 horas para mantener la protección y el control de brillo durante el día.\r
8809913830610;PROTECTOR SOLAR SKIN 1004 TEA-TRICA MILK 50ML;SKIN 1004;TEA TRICA;https://amarket.com.bo/products/8809913830610;Sebo T, Protección solar;Calmante, Protector solar, Emparejamiento del tono, Reparación;Intermedio;Agita bien el envase antes de usar. Aplica una cantidad generosa de manera uniforme sobre el rostro y el cuello como último paso de tu rutina matutina. Reaplica cada 2 a 3 horas, especialmente si hay exposición solar directa o sudoración.\r
8809576261622;PROTECTOR SOLAR TONE UP SKIN 1004 BRIGHTENING 50ML;SKIN 1004;TONE BRIGHTING;https://farmacorp.com/products/8809576261622?srsltid=AfmBOorGQsLKigifydYp9Yt4h0OHnf_4GTq915G3I3xRR6jKPkx1dVML;Protección solar, Color de la piel;Emparejamiento del tono, Protector solar;Principiante;Vierte el producto en la palma de tu mano en tamaño de una moneda de 20 ctvs (si es necesario más) y extiende el producto masajeando el rostro en forma circular y pasa al cuello para extender el productos uniformemente.\r
8809576261172;SERUM AMPOLLA SKIN 1004 BRIGHTENING 100ML;SKIN 1004;TONE BRIGHTING;https://www.skin1004.com/products/skin1004-madagascar-centella-tone-brightening-capsule-ampoule?variant=40788191314077;Mancha de color, Pigmento;Iluminación, Corrección de tono, Calmante, Hidratación;Intermedio;Utiliza el gotero y vierte 2 a 3 gotas en el rostro y masajea el rostro en forma circular hasta que el producto sea absorvido. Utilizarlo en el día y en la noche diariamente\r
8809576260618;SERUM AMPOLLA SKIN 1004 CENTELLA 30ML;SKIN 1004;CENTELLA;https://www.skin1004.com/products/skin1004-madagascar-centella-ampoule?variant=40788189708445;Sensibilidad;Calmante, Hidratación, Tonificador;Principiante;Después de la limpieza y el tónico, utiliza el gotero para aplicar una cantidad adecuada sobre el rostro. Extiende el producto suavemente y presiona con las palmas de las manos para favorecer su absorción. Gracias a su textura ligera y acuosa, puede aplicarse en múltiples capas si la piel se siente extremadamente seca o irritada.\r
8809576260601;SERUM AMPOLLA SKIN 1004 CENTELLA 55ML;SKIN 1004;CENTELLA;https://www.skin1004.com/products/skin1004-madagascar-centella-ampoule?variant=40788189741213;Sensibilidad;Calmante, Hidratación, Tonificador;Principiante;Después de limpiar y tonificar el rostro, aplica una cantidad adecuada con el gotero directamente sobre la piel o en la palma de la mano. Extiende suavemente por todo el rostro y cuello, dando ligeros toques hasta que se absorba por completo. Al ser una fórmula pura, es ideal para utilizar diariamente en la rutina de mañana y noche.\r
8809576261486;SERUM AMPOLLA SKIN 1004 HYALU - CICA 100ML;SKIN 1004;HYALU CICA;https://www.skin1004.com/products/skin1004-madagascar-centella-hyalu-cica-first-ampoule;Humedad;Hidratación, Calmante, Prevensión;Principiante;Utiliza el gotero y vierte 2 a 3 gotas en el rostro y esparselo dando toquecitos gentiles en el rostro hasta que el producto sea absorvido. Utilizarlo en el día y en la noche diariamente\r
8809913830139;SERUM AMPOLLA SKIN 1004 HYALU-CICA 50ML;SKIN 1004;HYALU CICA;https://www.skin1004.com/products/skin1004-madagascar-centella-hyalu-cica-first-ampoule?variant=45493248491766;Humedad;Profunda Hidratación, Calmante;Principiante;Utiliza el gotero para aplicar una cantidad adecuada sobre el rostro limpio y tonificado. Extiende suavemente sobre la piel y presiona ligeramente con las palmas de las manos para asegurar que el producto se absorba por completo antes de aplicar tu crema hidratante.\r
8809913832508;SERUM AMPOLLA SKIN 1004 MATRIXYL 10% 30ML;SKIN 1004;LAB IN NATURE;https://www.skin1004.com/products/matrixyl-10-boosting-shot-ampoule;Arrugas;Hidratación, Tonificador, Anti-edad;Avanzado;Aplica unas gotas sobre el rostro limpio y tonificado, evitando el área directa de los ojos. Masajea suavemente hasta su total absorción. Puede utilizarse tanto en la rutina de mañana como de noche. Se recomienda aplicar posteriormente una crema hidratante para sellar los beneficios de los péptidos.\r
8809913832492;SERUM AMPOLLA SKIN 1004 NIACINAMIDA 10% 30ML;SKIN 1004;LAB IN NATURE;https://www.skin1004.com/products/niacinamide-10-boosting-shot-ampoule;Mancha de color, Sebo T;Tonificador, Iluminación, Control de sebo;Avanzado;Aplica 2 o 3 gotas sobre el rostro limpio y seco, después del tónico. Extiende uniformemente con movimientos suaves hasta que se absorba por completo. Puede utilizarse diariamente en la rutina de mañana y noche. Si tienes piel muy sensible, comienza aplicándolo en noches alternas hasta que tu piel se adapte.\r
8809576261462;SERUM AMPOLLA SKIN 1004 POREMIZING 100ML;SKIN 1004;POREMIZING;https://www.skin1004.com/products/poremizing-fresh-ampoule;Poros, Textura;Control de sebo, Minimizador de poros, Calmante, Tonificador;Intermedio;Utiliza el gotero y vierte 2 a 3 gotas en el rostro y esparselo dando toquecitos gentiles en el rostro hasta que el producto sea absorvido. Utilizarlo en el día y en la noche diariamente\r
8809913830115;SERUM AMPOLLA SKIN 1004 POREMIZING 50ML;SKIN 1004;POREMIZING;https://www.skin1004.com/products/poremizing-fresh-ampoule?variant=45493099364598;Poros, Textura;Minimizador de poros, Control de sebo, Calmante;Intermedio;Utiliza el gotero para aplicar una cantidad adecuada sobre el rostro limpio y tonificado, concentrándote en las áreas con poros visibles. Extiende el producto suavemente y da pequeños toques con las yemas de los dedos para favorecer su total absorción.\r
8809576261752;SERUM AMPOLLA SKIN 1004 PROBIO-CICA 50ML;SKIN 1004;PROBIO CICA;https://www.skin1004.com/products/probio-cica-intensive-ampoule;Arrugas, Sensibilidad;Calmante, Anti-edad, Tonificador, Minimizador de poros;Avanzado;"Aplicar 2 o 3 gotas directamente sobre las mejillas y la frente; luego, extiende suavemente el líquido lechoso por todo el rostro. En lugar de frotar, da pequeños toques firmes con las palmas de las manos para ayudar a que los ingredientes penetren en la piel."\r
8809913832515;SERUM AMPOLLA SKIN 1004 RETINOL 0.2% 30ML;SKIN 1004;LAB IN NATURE;https://www.skin1004.com/cdn/shop/files/skin1004-30ml-retinol-0-2-boosting-shot-ampoule-1170007501_1440x.png?v=1750078128;Arrugas, Textura, Acné;Anti-edad, Exfoliante, Tratamiento contra el acné, Antioxidación;Avanzado;Utiliza el gotero para aplicar una cantidad adecuada sobre el rostro limpio y tonificado, concentrándote en las áreas con poros visibles. Extiende el producto suavemente y da pequeños toques con las yemas de los dedos para favorecer su total absorción.\r
8809576261677;SERUM AMPOLLA SKIN 1004 TEA - TRICA;SKIN 1004;TEA TRICA;https://www.skin1004.com/products/tea-trica-relief-ampoule;Acné, Porfirina, Sensibilidad;Calmante, Hidratación, Antiinflamatorio;Intermedio;Aplicar 3 gotas o todo el gotero directo a la piel y extiende el producto gentilmente dando toquecitos suaves en la piel.\r
8809913830627;SERUM AMPOLLA SKIN 1004 TONE BRIGHTENING 50ML;SKIN 1004;TONE BRIGHTING;https://www.skin1004.com/products/skin1004-madagascar-centella-tone-brightening-capsule-ampoule?variant=40788191314077;Mancha de color, Pigmento;Iluminación, Corrección de tono, Calmante, Hidratación;Intermedio;Utiliza el gotero y vierte 2 a 3 gotas en el rostro y masajea el rostro en forma circular hasta que el producto sea absorvido. Utilizarlo en el día y en la noche diariamente\r
8809576260717;SERUM AZUL SKIN 1004 HYALU - CICA 50ML;SKIN 1004;HYALU CICA;https://www.skin1004.com/products/skin1004-madagascar-centella-hyalu-cica-first-ampoule?variant=45493248491766;Humedad;Profunda Hidratación, Rehidratación, Tonificador;Principiante;Aplica una o dos bombas del producto sobre el rostro limpio y tonificado. Extiéndelo suavemente desde el centro hacia afuera y presiona ligeramente con las palmas de las manos para asegurar su absorción.\r
8809913832959;SERUM SKIN 1004 MATRIXIL MINI 9 ML;SKIN 1004;LAB IN NATURE;https://www.skin1004.com/cdn/shop/files/skin1004-30ml-matrixyl-10-boosting-shot-ampoule-1170007521_1440x.png?v=1750078022;Arrugas, Textura;Anti-edad, Reparación, Antioxidación;Avanzado;Aplica una o dos bombas del producto sobre el rostro limpio y tonificado. Extiéndelo suavemente desde el centro hacia afuera y presiona ligeramente con las palmas de las manos para asegurar su absorción.\r
8809913832935;SERUM SKIN 1004 NIACINAMIDA MINI 9 ML;SKIN 1004;LAB IN NATURE;https://www.skin1004.com/cdn/shop/files/skin1004-30ml-niacinamide-10-boosting-shot-ampoule-1170007505_1440x.png?v=1750077965;Pigmento, Mancha de color, Sebo T;Iluminación, Corrector de manchas, Control de sebob, Emparejamiento del tono;Avanzado;Aplica una o dos bombas del producto sobre el rostro limpio y tonificado. Extiéndelo suavemente desde el centro hacia afuera y presiona ligeramente con las palmas de las manos para asegurar su absorción.\r
8809913832942;SERUM SKIN 1004 RETINOL MINI 9 ML;SKIN 1004;LAB IN NATURE;https://www.skin1004.com/cdn/shop/files/skin1004-30ml-retinol-0-2-boosting-shot-ampoule-1170007501_1440x.png?v=1750078128;Arrugas, Textura, Acné;Anti-edad, Exfoliante, Tratamiento contra el acné;Avanzado;Aplica una o dos bombas del producto sobre el rostro limpio y tonificado. Extiéndelo suavemente desde el centro hacia afuera y presiona ligeramente con las palmas de las manos para asegurar su absorción.\r
8809913833437;SET DE VIAJE SKIN 1004 HYLU-CICA 4 PCS 110 ML;SKIN 1004;HYALU CICA;https://cuddluxe.com/cdn/shop/files/5_7007caf2-3640-48b0-9dc7-43d4d998613c_1200x.png?v=1765799536;Humedad, Sensibilidad;Profunda Hidratación, Rehidratación, Calmante, Reparación;Principiante;Aplica cada producto siguiendo el orden de la rutina (limpiador, tónico, serum y crema) masajeando suavemente el rostro hasta que cada uno sea absorbido. Utilizarlo en el día y en la noche diariamente para restaurar los niveles de hidratación.\r
8809913833482;SET DE VIAJE SKIN 1004 POREMIZING 4PCS 110ML;SKIN 1004;POREMIZING;https://havenlycosmetics.com/cdn/shop/files/C0417581-8211-4FD3-BD25-5235760CA41D.jpg?v=1770678383;Poros, Textura, Sebo T/U;Minimizador de poros, Control de grasa, Limpieza, Tonificador;Intermedio;Aplica cada producto siguiendo el orden de la rutina (limpiador, tónico, serum y crema) masajeando suavemente el rostro hasta que cada uno sea absorbido. Utilizarlo en el día y en la noche diariamente para restaurar los niveles de hidratación.\r
8809913833499;SET DE VIAJE SKIN 1004 TEA-TRICA 4PCS 110 ML;SKIN 1004;TEA TRICA;https://cuddluxe.com/cdn/shop/files/6_0c98f881-917a-4a2e-890e-a89062d9b5f9.png?v=1765799736;Acné, Porfirina, Acné UV;Tratamiento contra el acné, Disipar el acné, Antiinflamatorio, Control de sebob;Intermedio;Aplica cada producto siguiendo el orden de la rutina (limpiador, tónico, serum y crema) masajeando suavemente el rostro hasta que cada uno sea absorbido. Utilizarlo en el día y en la noche diariamente para restaurar los niveles de hidratación.\r
8809913830641;SET SKIN 1004 CENTELLA DOBLE LIMPIEZA 325 GR;SKIN 1004;CENTELLA;https://www.skin1004.com/cdn/shop/files/skin1004-double-cleansing-duo-1125797336_1440x.png?v=1775460039;Sebo T, Sebo U, Puntos Negros, Protección solar, Poros, Textura, Acné, Porfirina;Limpieza, Control de grasa, Hidratación, Preparador;Principiante;Aplica primero el aceite limpiador sobre el rostro seco masajeando en forma circular para disolver impurezas, enjuaga con agua tibia y luego utiliza la espuma de limpieza para eliminar restos de suciedad. Utilizarlo preferentemente en la noche diariamente para asegurar una limpieza profunda.\r
8809576261233;SET VIAJE SKIN 1004 5 PIEZAS;SKIN 1004;KIT;https://farmacorp.com/cdn/shop/files/8809576261233.jpg?v=1770784052&width=800;Humedad, Protección solar;Limpieza, Tonificador, Hidratación, Protector solar;Principiante;Aplica cada producto siguiendo el orden de la rutina (limpiador, tónico, serum y crema) masajeando suavemente el rostro hasta que cada uno sea absorbido. Utilizarlo en el día y en la noche diariamente para restaurar los niveles de hidratación.\r
8809913832812;SETSKIN 1004 CENTELLA TRAVEL POUCH;SKIN 1004;CENTELLA;https://cdn.zochil.shop/9059be0f-753e-4ee9-8d9a-675ad05912bc.png;Sensibilidad, Humedad;Calmante, Hidratación, Reparación, Limpieza;Principiante;Aplica cada producto siguiendo el orden de la rutina (limpiador, tónico, serum y crema) masajeando suavemente el rostro hasta que cada uno sea absorbido. Utilizarlo en el día y en la noche diariamente para restaurar los niveles de hidratación.\r
8809576261455;TONICO CLARO SKIN 1004 POREMIZING 210ML;SKIN 1004;POREMIZING;https://www.skin1004.com/products/poremizing-clear-toner;Poros, Puntos Negros;Control de sebo, Exfoliante, Minimizador de poros, Control de grasa, Hidratación;Intermedio;Vierte una cantidad adecuada en las palmas de las manos o en un disco de algodón y, a continuación, aplica el tónico con suaves toques sobre el rostro y el cuello hasta que se absorba.\r
8809576261165;TONICO POTENCIADOR SKIN 1004 BRIGHTENING 210ML;SKIN 1004;TONE BRIGHTING;https://www.skin1004.com/products/skin1004-madagascar-centella-tone-brightening-boosting-toner;Color de la piel , Manchas UV;Preparador, Hidratación, Corrector de manchas, Emparejamiento del tono;Intermedio;Vierte una cantidad adecuada en las palmas de las manos o en un disco de algodón y, a continuación, aplica el tónico con suaves toques sobre el rostro y el cuello hasta que se absorba.\r
8809576261660;TONICO PURIFICANTE SKIN 1004 TEA TRICA 210ML;SKIN 1004;TONE BRIGHTING;https://www.skin1004.com/products/tea-trica-purifying-toner;Sebo T, Subo U, Porfirina;Calmante, Hidratación, Antiinflamatorio;Intermedio;Vierte una cantidad adecuada en las palmas de las manos o en un disco de algodón y, a continuación, aplica el tónico con suaves toques sobre el rostro y el cuello hasta que se absorba.\r
8809576260700;TONICO SKIN 1004 HYALU - CICA 210ML;SKIN 1004;HYALU CICA;https://www.skin1004.com/products/skin1004-madagascar-centella-hyalu-cica-brightening-toner?variant=40788190331037;Humedad, Sensibilidad;Hidratación, Preparador, Iluminación;Principiante;Vierte una cantidad adecuada en las palmas de las manos o en un disco de algodón y, a continuación, aplica el tónico con suaves toques sobre el rostro y el cuello hasta que se absorba.\r
8809576261141;TONICO SKIN 1004 LINEA CENTELLA 210ML;SKIN 1004;CENTELLA;https://www.skin1004.com/products/skin1004-madagascar-centella-toning-toner?variant=40788189610141;Sensibilidad, Humedad;Preparador, Calmante, Hidratación, Exfoliante;Principiante;Vierte una cantidad adecuada en las palmas de las manos o en un disco de algodón y, a continuación, aplica el tónico con suaves toques sobre el rostro y el cuello hasta que se absorba.\r
8809576261738;TONICO SKIN 1004 PROBIO-CICA 210ML;SKIN 1004;PROBIO CICA;https://www.skin1004.com/products/probio-cica-essence-toner;Humedad, Sensibilidad;Calmante, Anti-edad, Hidratación;Avanzado;Vierte una cantidad adecuada en las palmas de las manos o en un disco de algodón y, a continuación, aplica el tónico con suaves toques sobre el rostro y el cuello hasta que se absorba. Si sientes la piel muy seca, puedes aplicar una segunda capa.\r
8800256119042;CONTORNO DE OJOS MEDICUBE PDRN PINK PEPTIDE 30 ML;MEDICUBE;PDRN;https://www.maquibeauty.com/images/productos/medicube-pdrn-pink-crema-para-el-contorno-de-ojos-4-89657.jpg;Anti-edad, Reparación;Intermedio;Vierte una pequeña cantidad en el dedo anular y aplica suavemente alrededor del contorno de ojos mediante ligeros toques hasta que sea absorbido. Utilizarlo en el día y en la noche diariamente.;\r
8800256118885;CREMA MEDICUBE CAPSULA PDRN 55GR;MEDICUBE;PDRN;https://youngmi.mx/cdn/shop/files/MEDICUBE_-_PDRN_Pink_Collagen_Capsule_Cream_55_GR.png?v=1750644194;Reparación, Profunda Hidratación;Intermedio;Toma una cantidad adecuada y aplícala sobre el rostro extendiendo el producto uniformemente, masajea suavemente hasta que sea absorbido. Utilizarlo en el día y en la noche diariamente.;\r
8800256119660;CREMA MEDICUBE CAPSULA TXA + NIACINAMIDA;MEDICUBE;TXA;https://finelook.com/cdn/shop/files/medicube-txa-niacinamide-capsule-cream_8800256119660_DarBeauty_02.webp?v=1760602442;Corrección de tono, Iluminación;Intermedio;Toma una cantidad adecuada y masajea sobre el rostro rompiendo las cápsulas con los dedos hasta que el producto sea absorbido. Utilizarlo en el día y en la noche diariamente.;\r
8809982769866;CREMA MEDICUBE CAPSULA VITA C 55GR;MEDICUBE;VITAMINA C;https://btime.om/cdn/shop/files/003_2af0f01d-8fb4-4d43-9128-293266e16e93.jpg?v=1739232386&width=800;Antioxidación, Iluminación;Intermedio;Toma una cantidad adecuada y masajea suavemente sobre el rostro hasta que las cápsulas se disuelvan y el producto sea absorbido. Utilizarlo en el día y en la noche diariamente.;\r
8800256112227;CREMA MEDICUBE COLLAGENO JELLY 50ML;MEDICUBE;COLLAGEN;https://xbeauty.me/cdn/shop/files/8800256112227-2.jpg?v=1756964230&width=1000;Anti-edad, Inyección de Oxígeno;Principiante;Aplica una cantidad generosa sobre el rostro y masajea en forma circular hasta que la textura tipo gel sea absorbida. Utilizarlo en el día y en la noche diariamente.;\r
8800240567330;CREMA MEDICUBE ZERO PORE SERUM HIDRATANTE 50 ML;MEDICUBE;ZERO PORE;https://thebestshop.ca/cdn/shop/files/8800240567330-2.jpg?v=1749244855;Minimizador de poros, Hidratación;Principiante;Toma una cantidad adecuada y aplícala sobre el rostro masajeando suavemente hasta que el producto sea absorbido. Utilizarlo en el día y en la noche diariamente.;\r
8809517411345;ESPUMA LIMPIADORA MEDICUBE RED 120 ML;MEDICUBE;RED;https://finelook.com/cdn/shop/files/RedFoamCleanser2.png?v=1740467794&width=1080;Disipar el acné, Limpieza;Principiante;Aplica una cantidad adecuada en las manos húmedas, frota hasta crear espuma y masajea el rostro suavemente antes de enjuagar con agua tibia. Utilizarlo en el día y en la noche diariamente.;\r
8800256119226;ESPUMA LIMPIADORA MEDICUBE ZERO PORE 120 GR;MEDICUBE;ZERO PORE;https://youngmi.mx/cdn/shop/files/MEDICUBE-ZeroPoreClearingCapsuleCleansingFoam120GR8.png?v=1774838084;Limpieza, Control de grasa;Principiante;Aplica una cantidad adecuada en las manos húmedas, frota hasta crear espuma y masajea el rostro suavemente antes de enjuagar con agua tibia. Utilizarlo en el día y en la noche diariamente.;\r
8800256114979;GEL MEDICUBE PDRN 300 ML;MEDICUBE;PDRN;https://holtrenfrew.scene7.com/is/image/HoltRenfrew1/u_8800256114979_01;Calmante, Reparación;Principiante;Aplica una capa generosa sobre el rostro y masajea en forma circular hasta que el producto sea absorbido. Utilizarlo en el día y en la noche según sea necesario.;\r
8800256114740;MASAJEADOR FACIAL MEDICUBE BOOSTER PRO MINI;MEDICUBE;BOOSTER;https://medicube.us/cdn/shop/files/00-1_b33ea7d2-fcd2-4dd7-9bd8-018e3a12cad7.jpg?v=1742517052&width=1445;Preparador, Tratamiento;Avanzado;Desliza el cabezal del dispositivo sobre el rostro limpio con tus productos aplicados, siguiendo movimientos ascendentes hasta completar el ciclo. Utilizarlo diariamente.;\r
8800256114481;MASAJEADOR MEDICUBE AGE-R BOOSTER PRO PINK 155 GR;MEDICUBE;PDRN;https://themedicube.com.sg/cdn/shop/files/03f768c44ab57a28e9652cfd37958a48.png?v=1766470285&width=1445;Preparador, Tratamiento;Avanzado;Desliza el cabezal del dispositivo sobre el rostro limpio siguiendo los movimientos ascendentes recomendados hasta completar el ciclo. Utilizarlo diariamente para potenciar la absorción.;\r
8800256108046;MASCARILLA EN GEL MEDICUBE PDRN PINK COLLAGEN 28G;MEDICUBE;PDRN;https://medicube.us/cdn/shop/files/PDRN_00_74658772-9986-43b0-b233-4dd4c8ab41b8.jpg?v=1767159581&width=1946;Reparación, Antiinflamatorio;Intermedio;Aplica la mascarilla sobre el rostro limpio, deja actuar por 20 a 30 minutos y retira. Masajea el exceso de esencia hasta que sea absorbido. Utilizarlo de 1 a 2 veces por semana.;\r
8800256119219;PROTECTOR SOLAR MEDICUBE PDRN PINK TONE UP 50 ML;MEDICUBE;PDRN;https://cuddluxe.com/cdn/shop/files/5_76ca8b7b-994c-4fc9-ab69-523ac131235e.webp?v=1745680181;Protector solar, Corrección de tono;Principiante;Vierte una cantidad generosa sobre el rostro y cuello como último paso de tu rutina y masajea hasta que sea absorbido. Utilizarlo en el día diariamente.;\r
8800256119332;PROTECTOR SOLAR MEDICUBE ZERO PORE SERUM HIDRATANTE 50 ML;MEDICUBE;ZERO PORE;https://beautitu.com/cdn/shop/files/medicube-zero-50ml-5264680.webp?v=1759555285;Protector solar, Minimizador de poros;Principiante;Vierte una cantidad generosa sobre el rostro y cuello como último paso de tu rutina y masajea hasta que sea absorbido. Utilizarlo en el día diariamente.;\r
8809981339206;SERUM MEDICUBE COLLAGEN GLOW BOOSTER 15 ML;MEDICUBE;COLLAGEN;https://www.yohohongkong.com/_next/image?url=https%3A%2F%2Fstore.yohohongkong.com%2Fmkp%2Fgallery%2Fgoods%2Fimages%2F82f26a0f-a1d1-4602-b4c7-632ff648e3e4_mkp_image.webp&w=960&q=100;Iluminación, Hidratación;Intermedio;Vierte 2 a 3 gotas en el rostro y masajea el rostro en forma circular hasta obtener un acabado brillante y absorbido. Utilizarlo en el día y en la noche diariamente.;\r
8809981334928;SERUM MEDICUBE ONE DAY EXOSOMAS 7500 30 ML;MEDICUBE;ONE DAY;https://farmalife.vtexassets.com/arquivos/ids/207290/8809981334928.jpg?v=639032237936470000;Minimizador de poros, Exfoliante;Avanzado;Utiliza el gotero y vierte 2 a 3 gotas en las zonas con poros visibles y masajea circularmente hasta que sea absorbido. Utilizarlo preferentemente en la noche diariamente.;\r
8809982768524;SERUM MEDICUBE ONE DAY EXOSOME 7500 30ML;MEDICUBE;ONE DAY;https://resource.megaeletronicos.com/uploads/Product/new/1/5/0/3/6/6/150366/1754504255_1754504255.webp;Minimizador de poros, Exfoliante;Avanzado;Utiliza el gotero y vierte 2 a 3 gotas en las zonas con poros visibles y masajea circularmente hasta que sea absorbido. Utilizarlo preferentemente en la noche diariamente.;\r
8800256115532;SERUM MEDICUBE PDRN EXOSOMAS 30 ML;MEDICUBE;PDRN;https://cdn.mafrservices.com/pim-content/UAE/media/product/8800256115532/1746625284/8800256115532_main.png;Reparación, Anti-edad;Avanzado;Utiliza el gotero y vierte 2 a 3 gotas en el rostro y masajea el rostro en forma circular hasta que el producto sea absorbido. Utilizarlo en el día y en la noche diariamente.;\r
8800256108053;SERUM MEDICUBE PDRN PINK 30 ML;MEDICUBE;PDRN;https://beautitu.com/cdn/shop/files/medicube-pdrn-30ml-813894.webp?v=1741680399;Reparación, Anti-edad;Avanzado;Utiliza el gotero y vierte 2 a 3 gotas en el rostro y masajea el rostro en forma circular hasta que el producto sea absorbido. Utilizarlo en el día y en la noche diariamente.;\r
8800256119134;SERUM MEDICUBE TXA NIACINAMIDE 30 ML;MEDICUBE;TXA;https://m.media-amazon.com/images/I/61hJlq6WVmL.jpg;Corrector de manchas, Emparejamiento del tono;Intermedio;Utiliza el gotero y vierte 2 a 3 gotas directamente sobre las manchas y masajea el rostro en forma circular hasta que sea absorbido. Utilizarlo en el día y en la noche diariamente.;\r
8809517419709;SERUM PEELING MEDICUBE RED ACNE SUCCINIC  40 GR;MEDICUBE;RED;https://m.media-amazon.com/images/I/61K8Nsb75NL.jpg;Tratamiento contra el acné, Exfoliante;Avanzado;Vierte una cantidad adecuada en el rostro limpio y seco, deja actuar por un máximo de 1 a 2 minutos y enjuaga con abundante agua tibia. Utilizarlo de 1 a 2 veces por semana.;\r
8800256119653;TONICO MEDICUBE PDRN PINK NIACINAMIDE MILKY 150 ML;MEDICUBE;PDRN;https://international-cosmetic.com/cdn/shop/files/MedicubePDRNPinkNiacinamideMilkyToner2_3e7dda7f-9482-4359-ad64-908660ee8137.webp?v=1772881602&width=1214;Tonificador, Iluminación;Principiante;Vierte 2 a 3 gotas en las palmas de las manos y presiona suavemente sobre el rostro hasta que el producto sea absorbido. Utilizarlo en el día y en la noche diariamente.;\r
8809960356569;TONICO MEDICUBE RED 100 ML;MEDICUBE;RED;https://d2c3d01lcpw2ui.cloudfront.net/gl/data/editor/2411/8de4065ccbb27a2f38624d03da27fa15_1732171062_0783.jpg;Antiinflamatorio, Tonificador;Principiante;Vierte 2 a 3 gotas en el rostro y presiona suavemente hasta que el producto sea absorbido. Utilizarlo en el día y en la noche diariamente.;\r
8800256115167;TONICO MEDICUBE ZERO PORE 250 ML;MEDICUBE;ZERO PORE;https://medicube.us/cdn/shop/files/00_346e6eb5-9fe0-489e-8b79-c1e82af14206.jpg?v=1736820611;Tonificador, Minimizador de poros;Principiante;Vierte 2 a 3 gotas en un pad de algodón y desliza por el rostro suavemente hasta que el producto sea absorbido. Utilizarlo en el día y en la noche diariamente.;\r
8809738316993;AQUA GEL BOJ RED BEAN 100ML;BOJ;-;https://best.com.bo/wp-content/uploads/2026/02/8809738316993.jpg;Sebo T, Poros;Control de grasa, Hidratación;Principiante;oma una cantidad adecuada y aplícala sobre el rostro extendiendo el producto uniformemente, masajea suavemente hasta que sea absorbido. Utilizarlo en el día y en la noche diariamente\r
8809525249565;CREMA BOJ DYNASTY 50ML;BOJ;-;https://best.com.bo/wp-content/uploads/2026/02/8809525249565.jpg;Humedad, Arrugas;Profunda Hidratación, Anti-edad;Principiante;Toma una cantidad adecuada y aplícala al rostro extendiendo el producto uniformemente, masajea suavemente hasta que sea absorbido. Utilizarlo en el día y en la noche diariamente\r
8809738310960;ESSENCIA DE AGUA BOJ GINSENG 150ML;BOJ;-;https://best.com.bo/wp-content/uploads/2026/02/8809738310960.jpg;Humedad, Textura;Rehidratación, Preparador;Principiante;Vierte 2 a 3 gotas en las palmas de las manos o en un pad de algodón y presiona suavemente sobre el rostro hasta que el producto sea absorbido. Utilizarlo en el día y en la noche diariamente\r
8809738312872;EXFOLIANTE EN GEL BOJ APRICOT BLOSSOM 100ML;BOJ;-;https://naturealsk.b-cdn.net/8569-large_default/beauty-of-joseon-apricot-blossom-peeling-gel-cistiaci-gel-100-ml.jpg;Textura, Puntos Negros;Exfoliante, Iluminación;Intermedio;Aplica una capa uniforme sobre el rostro limpio y seco evitando el área de ojos y boca, deja actuar por 10 a 15 minutos y enjuaga con agua tibia. Utilizarlo de 1 a 2 veces por semana\r
8809968130130;LIMPADOR FACIAL BOJ GINSENG OIL 210ML;BOJ;-;https://www.maquibeauty.com/images/productos/beauty-of-joseon-aceite-desmaquillante-ginseng-5-85903.jpeg;Sebo T, Protección solar;Limpieza, Control de grasa;Principiante;Vierte una cantidad adecuada en las manos y masajea el rostro en forma circular para eliminar impurezas, luego enjuaga con abundante agua. Utilizarlo en el día y en la noche diariamente\r
8809738314678;LIMPIADOR REFRESCANTE BOJ GREEN PLUM 100ML;BOJ;-;https://abclive1.s3.amazonaws.com/31a7f8a4-c7f7-4d3a-81a6-26f396972754/productimage/8809738314678___L.jpg;Sensibilidad, Humedad;Limpieza, Antiinflamatorio;Principiante;Aplica una cantidad adecuada en las manos húmedas, frota hasta crear espuma y masajea el rostro suavemente antes de enjuagar con agua tibia. Utilizarlo en el día y en la noche diariamente\r
8809968130246;MASCARILLA BOJ ARROZ Y MIEL 150 ML;BOJ;-;https://www.beautytheshop.com/imgs/productos_cosmetica/resized/680x680/8809968130246_1.webp;Sensibilidad, Humedad;Iluminación, Nutrición;Intermedio;Aplica una capa uniforme sobre el rostro limpio y seco evitando el área de ojos y boca, deja actuar por 10 a 15 minutos y enjuaga con agua tibia. Utilizarlo de 1 a 2 veces por semana\r
8809738316986;MASCARILLA FACIAL BOJ REFRESHING PORE 140ML;BOJ;-;https://wholegoods.hu/img/86858/8809738316986/8809738316986.webp;Color de la piel, Humedad;Minimizador de poros, Limpieza;Intermedio;Aplica una capa uniforme sobre el rostro limpio y seco evitando el área de ojos y boca, deja actuar por 10 a 15 minutos y enjuaga con agua tibia. Utilizarlo de 1 a 2 veces por semana\r
8809968130277;PROTECTOR SOLAR BOJ AQUA FRESH ARROZ+B5 50G;BOJ;-;https://www.maquibeauty.com/images/productos/beauty-of-joseon-protector-solar-facial-relief-sun-aqua-fresh-rice-b5-spf50-pa-6-85904.jpeg;Poros, Sebo U;Protector solar, Hidratación;Principiante;Aplica una cantidad generosa sobre el rostro y cuello como último paso de tu rutina y masajea hasta que el producto sea absorbido. Utilizarlo en el día diariamente\r
8809782555508;PROTECTOR SOLAR BOJ ARROZ + PROBIOTICOS 50ML;BOJ;-;https://content.rozetka.com.ua/goods/images/big/363374312.jpg;Protección solar, Humedad;Protector solar, Reparación;Principiante;Aplica una cantidad generosa sobre el rostro y cuello como último paso de tu rutina y masajea hasta que el producto sea absorbido. Utilizarlo en el día diariamente\r
8809864766884;PROTECTOR SOLAR MATE EN BARRA BOJ MUGORT + CAMELIA 18GR;BOJ;-;https://www.dodoskin.com/cdn/shop/files/Beauty_of_Joseon_Matte_Sun_Stick_Mugwort_Camelia_18g_-_1.png?v=1720766759;Protección solar, Sensibilidad;Protector solar, Control de grasa;Principiante;Desliza la barra directamente sobre el rostro de forma uniforme cubriendo todas las áreas expuestas al sol. Utilizarlo en el día diariamente y reaplicar cada 2 a 3 horas.\r
8809864752689;PROTECTOR SOLAR SERUM BOJ GINSENG 50ML;BOJ;-;https://cdn.yesbee.com/96_8809864752689_20250727003319155.webp;Sebo T, Protección solar;Protector solar, Anti-edad;Principiante;Vierte una cantidad generosa sobre el rostro y cuello como último paso de tu rutina y masajea hasta que sea absorbido. Utilizarlo en el día diariamente y reaplicar según sea necesario\r
8809738316412;SERUM CALMANTE BOJ TE VERDE Y PANTHENOL 30ML;BOJ;-;https://wholegoods.hu/img/86858/8809738316412/8809738316412.webp?time=1723637537;Sebo T, Protección solar;Calmante, Antiinflamatorio;Principiante;Utiliza el gotero y vierte 2 a 3 gotas en el rostro y masajea el rostro en forma circular hasta que el producto sea absorbido. Utilizarlo en el día y en la noche diariamente\r
8809657114960;SERUM ILLUMINADOR BOJ PROPOLEO + NIACINAMIDA 30ML;BOJ;-;https://best.com.bo/wp-content/uploads/2026/02/8809657114960.jpg;Poros, Acné;Iluminación, Control de sebob;Intermedio;Utiliza el gotero y vierte 2 a 3 gotas en el rostro y masajea el rostro en forma circular hasta que el producto sea absorbido. Utilizarlo en el día y en la noche diariamente\r
8809738316146;SERUM PARA OJOS BOJ GINSENG + RETINAL 30ML;BOJ;-;https://www.glamora.mx/web/image/product.template/16314/image_1024?unique=22d6d2e;Arrugas, Contraste;Anti-edad, Reparación;Avanzado;Vierte una pequeña cantidad en el dedo anular y aplica suavemente alrededor del contorno de ojos mediante ligeros toques hasta que sea absorbido. Utilizarlo preferentemente en la noche diariamente.\r
8809738316139;SERUM REPARADOR BOJ GINSENG + BABA DE CARACOL 30ML;BOJ;-;https://best.com.bo/wp-content/uploads/2026/02/8809738316139.jpg;Textura, Arrugas;Reparación, Anti-edad;Intermedio;Aplica una cantidad generosa sobre el rostro y cuello como último paso de tu rutina y masajea hasta que el producto sea absorbido. Utilizarlo en el día diariamente\r
8809738312728;SERUM REVITALIZANTE BOJ ARROZ + ALPHA ARBUTIN 30ML;BOJ;-;https://best.com.bo/wp-content/uploads/2026/02/8809738312728.jpg;Pigmento, Mancha de color;Emparejamiento del tono, Iluminación;Intermedio;Utiliza el gotero y vierte 2 a 3 gotas en el rostro y masajea el rostro en forma circular hasta que el producto sea absorbido. Utilizarlo en el día y en la noche diariamente\r
8809968130239;TONICO BOJ LECHE DE ARROZ 150 ML;BOJ;-;https://www.tesolife.com/en/pub/media/catalog/product/8/8/8809968130239.jpg;Color de la piel, Humedad;Tonificador, Iluminación;Principiante;Toma una cantidad adecuada y aplícala en las palmas de las manos o en un pad de algodón y presiona suavemente sobre el rostro hasta que el producto sea absorbido. Utilizarlo en el día y en la noche diariamente\r
8809968130123;TONICO REFRESCANTE BOJ GREEN PLUM 150ML;BOJ;-;https://www.maquibeauty.com/images/productos/beauty-of-joseon-tonico-facial-refrescante-green-plum-refreshing-toner-aha-bha-2-85908.jpeg;Textura, Puntos Negros;Tonificador, Exfoliante;Intermedio;Toma una cantidad adecuada y aplícala en las palmas de las manos o en un pad de algodón y presiona suavemente sobre el rostro hasta que el producto sea absorbido. Utilizarlo en el día y en la noche diariamente\r
;PARCHE DE NARIZ TEATREE 1PZA;HATHERINE;;https://www.yesstyle.com/es/hatherine-pore-clear-nose-cleansing-strips-3-types-tea-tree/info.html/pid.1127264635;Acné, Acné UV;Reparación, Prevensión;Principiante;Aplicar un parche en la zona del granito y dejarlo por 6 a 8 hrs\r
;PARCHE SPOT CARE RED 40 PZS;HATHERINE;;https://best.com.bo/product/parches-spot-care-red-40pzs-hatherine/;Acné, Acné UV;Reparación, Prevensión;Principiante;Aplicar un parche en la zona del granito y dejarlo por 6 a 8 hrs\r
;PARCHE SPOT CARE YELLOW 20 PZS;HATHERINE;;https://best.com.bo/product/parches-spot-care-yellow-20pzs-hatherine/;Acné, Acné UV;Reparación, Prevensión;Principiante;Aplicar un parche en la zona del granito y dejarlo por 6 a 8 hrs\r
;PLUMPING OIL 4GR (BERRY CANDY);TOCOBO;;https://tocobo.mx/collections/lipcare/products/juicy-berry-plumping-lip-oil-06-berry-candy;Textura, Humedad;Iluminación, Hidratación;Principiante;Aplica una cantidad adecuada sobre los labios siguiendo su forma natural para un efecto de volumen inmediato. Utilizarlo en el día y en la noche según sea necesario.\r
;PLUMPING OIL 4GR (FROZEN BERRY);TOCOBO;;https://tocobo.mx/collections/lipcare/products/juicy-berry-plumping-lip-oil-00-glam-max;Textura, Humedad;Iluminación, Hidratación;Principiante;Aplica una cantidad adecuada sobre los labios siguiendo su forma natural para un efecto de volumen inmediato. Utilizarlo en el día y en la noche según sea necesario.\r
;PLUMPING OIL 4GR (CHILL RED);TOCOBO;;https://tocobo.mx/collections/lipcare/products/juicy-berry-plumping-lip-oil-01-chill-red;Textura, Humedad;Iluminación, Hidratación;Principiante;Aplica una cantidad adecuada sobre los labios siguiendo su forma natural para un efecto de volumen inmediato. Utilizarlo en el día y en la noche según sea necesario.\r
;PLUMPING OIL 4GR (BERRY BRANDY);TOCOBO;;https://tocobo.mx/collections/lipcare/products/juicy-berry-plumping-lip-oil-06-berry-candy;Textura, Humedad;Iluminación, Hidratación;Principiante;Aplica una cantidad adecuada sobre los labios siguiendo su forma natural para un efecto de volumen inmediato. Utilizarlo en el día y en la noche según sea necesario.\r
;PLUMPING OIL 4GR (ROSSY GIRL);TOCOBO;;https://tocobo.mx/collections/lipcare/products/juicy-berry-plumping-lip-oil-05-rosy-girl;Textura, Humedad;Iluminación, Hidratación;Principiante;Aplica una cantidad adecuada sobre los labios siguiendo su forma natural para un efecto de volumen inmediato. Utilizarlo en el día y en la noche según sea necesario.\r
;PROTECTOR EN BARRA MINI 11GR (VITAMINA E);TOCOBO;;https://tocobo.mx/collections/suncare/products/vita-waterproof-sun-stick-mini;Protección solar, Humedad;Protector solar, Prevensión;Principiante;Desliza la barra directamente sobre el rostro de forma uniforme cubriendo todas las áreas expuestas al sol. Utilizarlo en el día diariamente.\r
;PROTECTOR EN BARRA MINI 11GR (SUAVE ALGODON);TOCOBO;;https://tocobo.mx/collections/suncare/products/cotton-airy-sun-stick-mini;Protección solar, Sebo T;Protector solar, Control de grasa;Principiante;Desliza la barra directamente sobre el rostro de forma uniforme para un acabado mate y suave. Utilizarlo en el día diariamente.\r
;PROTECTOR SOLAR BLUR FINISH PURE 13GR;TOCOBO;;https://www.norimakeup.com/products/tocobo-blur-finish-sun-cushion-13-gr;Protección solar, Textura;Protector solar, Emparejamiento del tono;Principiante;Aplica una cantidad uniforme sobre el rostro para difuminar imperfecciones y proteger de los rayos UV. Utilizarlo en el día diariamente.\r
;PROTECTOR SOLAR BLUR FINISH 01COTTON 13GR;TOCOBO;;https://tocobo.mx/cdn/shop/files/TBFCU002_Mesadetrabajo1.jpg?v=1772742928&width=960;Protección solar, Textura;Protector solar, Corrección de tono;Principiante;Aplica una cantidad uniforme sobre el rostro para difuminar imperfecciones y proteger de los rayos UV. Utilizarlo en el día diariamente.\r
;PROTECTOR EN BARRA MINI 11GR (CICA);TOCOBO;;https://tocobo.mx/cdn/shop/files/TBCIA008.png?v=1765303270&width=960;Protección solar, Sensibilidad;Protector solar, Calmante;Principiante;Desliza la barra directamente sobre el rostro de forma uniforme para proteger y calmar la piel irritada. Utilizarlo en el día diariamente.\r
;SERUM CALMANTE CICA 50 ML;TOCOBO;;https://tocobo.mx/cdn/shop/files/TBCIA005_1.jpg?v=1772742455&width=1280;Sensibilidad, Humedad;Calmante, Antiinflamatorio;Principiante;Utiliza el gotero y vierte 2 a 3 gotas en el rostro y masajea el rostro en forma circular hasta que el producto sea absorbido. Utilizarlo en el día y en la noche diariamente.\r
;PROTECTOR EN BARRA VITA WATERPROOF VIT E 18 GR;TOCOBO;;https://tocobo.mx/cdn/shop/files/TBVIW001_Mesadetrabajo1.jpg?v=1772753988&width=960;Protección solar, Humedad;Protector solar, Prevensión;Principiante;Desliza la barra directamente sobre el rostro de forma uniforme cubriendo todas las áreas expuestas al sol. Utilizarlo en el día diariamente.\r
;PROTECTOR SOLAR VITA PRIMER VIT E 35 ML;TOCOBO;;https://tocobo.mx/cdn/shop/files/vita-airy-sun-primer.jpg?v=1755542197&width=960;Protección solar, Textura;Protector solar, Preparador;Intermedio;Vierte una cantidad adecuada y distribuye uniformemente como último paso del cuidado de la piel antes del maquillaje. Utilizarlo en el día diariamente.\r
;PROTECTOR EN BARRA CICA 18GR;TOCOBO;;https://tocobo.mx/cdn/shop/files/TBCIA004Mesadetrabajo2.jpg?v=1772742305&width=960;Protección solar, Sensibilidad;Protector solar, Reparación;Principiante;Desliza la barra directamente sobre el rostro de forma uniforme para proteger y calmar la piel irritada. Utilizarlo en el día diariamente.\r
;AQUA PAD CALMANTE CICA 60 PADS;TOCOBO;;https://tocobo.mx/cdn/shop/files/TBCIA001_Mesadetrabajo1.jpg?v=1772741833&width=960;Sensibilidad, Humedad;Calmante, Tonificador;Principiante;Toma un pad y deslízalo suavemente por todo el rostro o déjalo actuar 5 minutos en zonas críticas como mascarilla local. Utilizarlo en el día y en la noche diariamente.\r
;BALSAMO DE LABIOS (VITAMiNAS NUTRI);TOCOBO;;https://tocobo.mx/cdn/shop/files/Vitamin-Nourishing-Lip-Balm.jpg?v=1755542206&width=960;Humedad, Textura;Hidratación, Reparación;Principiante;Desliza el bálsamo directamente sobre los labios para nutrir y proteger contra la sequedad. Utilizarlo en el día y en la noche diariamente.\r
;CONTORNO DE OJOS COLLAGENO 30 ML;TOCOBO;;https://tocobo.mx/cdn/shop/files/TBSCA003_Mesadetrabajo2.jpg?v=1772752355&width=1280;Arrugas, Contraste;Anti-edad, Reparación;Intermedio;Vierte una pequeña cantidad en el dedo anular y aplica mediante ligeros toques en el contorno de ojos hasta que sea absorbido. Utilizarlo en el día y en la noche diariamente.\r
;PROTECTOR SOLAR CREMA 50ML;TOCOBO;;https://tocobo.mx/cdn/shop/files/TBSPF002_Mesadetrabajo1.jpg?v=1772753020&width=960;Protección solar, Humedad;Protector solar, Hidratación;Principiante;Vierte una cantidad generosa sobre el rostro y cuello y masajea circularmente hasta que el producto sea absorbido. Utilizarlo en el día diariamente.\r
;BALSAMO DE LABIOS (POLVO CREMA);TOCOBO;;https://tocobo.mx/collections/lipcare;Humedad, Textura;Hidratación, Reparación;Principiante;Desliza el bálsamo directamente sobre los labios para nutrir y proteger contra la sequedad. Utilizarlo en el día y en la noche diariamente.\r
;BALSAMO DE LABIOS (RITUAL BRILLO);TOCOBO;;https://tocobo.mx/cdn/shop/files/TBLBA001_Mesadetrabajo1.jpg?v=1772750387&width=960;Humedad, Textura;Hidratación, Iluminación;Principiante;Desliza el bálsamo directamente sobre los labios para nutrir y proteger contra la sequedad. Utilizarlo en el día y en la noche diariamente.\r
;TONICO VITA BERRY 150ML;TOCOBO;;https://tocobo.mx/cdn/shop/files/TBTOA002_Mesadetrabajo1.jpg?v=1772753243&width=960;Poros, Color de la piel;Tonificador, Iluminación;Intermedio;Vierte 2 a 3 gotas en las palmas de las manos y presiona suavemente sobre el rostro para mejorar la elasticidad. Utilizarlo en el día y en la noche diariamente.\r
;BALSAMO DE LABIOS (FLUSH CHERRY);TOCOBO;;https://tocobo.mx/cdn/shop/files/TBGTA001_Mesadetrabajo1.jpg?v=1772748387&width=960;Humedad, Color de la piel;Hidratación, Corrección de tono;Principiante;Aplica sobre los labios para aportar un toque de color natural y mantener la hidratación. Utilizarlo en el día diariamente.\r
;BALSAMO DE LABIOS (BETTER PINK);TOCOBO;;https://tocobo.mx/cdn/shop/files/TBGTA002_Mesadetrabajo1.jpg?v=1772748565&width=960;Humedad, Color de la piel;Hidratación, Corrección de tono;Principiante;Aplica sobre los labios para aportar un toque de color natural y mantener la hidratación. Utilizarlo en el día diariamente.\r
;ESPUMA ARCILLA DE COCO 150ML;TOCOBO;;https://tocobo.mx/cdn/shop/files/TBSCA002_Mesadetrabajo2.jpg?v=1772752267&width=960;Sebo T, Puntos Negros;Limpieza, Control de grasa;Principiante;Aplica una cantidad adecuada en las manos húmedas, crea espuma y masajea el rostro antes de enjuagar con agua tibia. Utilizarlo en el día y en la noche diariamente.\r
;PROTECTOR SOLAR SUAVE ALGODON 19GR;TOCOBO;;https://tocobo.mx/cdn/shop/files/TBSCA006_Mesadetrabajo2.jpg?v=1772752755&width=1280;Protección solar, Sebo T;Protector solar, Control de grasa;Principiante;Desliza la barra directamente sobre el rostro de forma uniforme para un acabado mate y suave. Utilizarlo en el día diariamente.\r
;PROTECTOR SOLAR EN CREMA LIGERA 50 ML;TOCOBO;;https://farmacorp.com/cdn/shop/files/8809835060058_599x599.jpg?v=1769026878;Protección solar, Humedad;Protector solar, Hidratación;Principiante;Vierte una cantidad generosa sobre el rostro y cuello y masajea circularmente hasta que el producto sea absorbido. Utilizarlo en el día diariamente.\r
;ESSENCIA BIFIDA 50ML;TOCOBO;;https://tocobo.mx/cdn/shop/files/TBSCA004_Mesadetrabajo1.jpg?v=1772752453&width=960;Humedad, Sensibilidad;Reparación, Preparador;Intermedio;Utiliza el gotero y vierte 2 a 3 gotas para fortalecer la barrera cutánea masajeando hasta que sea absorbido. Utilizarlo en el día y en la noche diariamente.\r
;CREMA MULTICERAMIDAS 50ML;TOCOBO;;https://tocobo.mx/cdn/shop/files/TBSCA005_Mesadetrabajo1.jpg?v=1772752655&width=960;Humedad, Sensibilidad;Profunda Hidratación, Reparación;Principiante;Toma una cantidad adecuada y aplícala sobre el rostro para sellar la humedad y proteger la barrera cutánea. Utilizarlo en el día y en la noche diariamente.\r
;TONICO LIMON AHA BHA 150ML;TOCOBO;;https://tocobo.mx/cdn/shop/files/TBTOA001_Mesadetrabajo1.jpg?v=1772753118&width=960;Textura, Mancha de color;Exfoliante, Iluminación;Intermedio;Vierte 2 a 3 gotas en un pad de algodón y desliza suavemente para eliminar células muertas. Utilizarlo preferentemente en la noche de 2 a 3 veces por semana.\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
;;;;;;;;\r
`,tt=t(((e,t)=>{t.exports=function(){return typeof Promise==`function`&&Promise.prototype&&Promise.prototype.then}})),nt=t((e=>{var t,n=[0,26,44,70,100,134,172,196,242,292,346,404,466,532,581,655,733,815,901,991,1085,1156,1258,1364,1474,1588,1706,1828,1921,2051,2185,2323,2465,2611,2761,2876,3034,3196,3362,3532,3706];e.getSymbolSize=function(e){if(!e)throw Error(`"version" cannot be null or undefined`);if(e<1||e>40)throw Error(`"version" should be in range from 1 to 40`);return e*4+17},e.getSymbolTotalCodewords=function(e){return n[e]},e.getBCHDigit=function(e){let t=0;for(;e!==0;)t++,e>>>=1;return t},e.setToSJISFunction=function(e){if(typeof e!=`function`)throw Error(`"toSJISFunc" is not a valid function.`);t=e},e.isKanjiModeEnabled=function(){return t!==void 0},e.toSJIS=function(e){return t(e)}})),rt=t((e=>{e.L={bit:1},e.M={bit:0},e.Q={bit:3},e.H={bit:2};function t(t){if(typeof t!=`string`)throw Error(`Param is not a string`);switch(t.toLowerCase()){case`l`:case`low`:return e.L;case`m`:case`medium`:return e.M;case`q`:case`quartile`:return e.Q;case`h`:case`high`:return e.H;default:throw Error(`Unknown EC Level: `+t)}}e.isValid=function(e){return e&&e.bit!==void 0&&e.bit>=0&&e.bit<4},e.from=function(n,r){if(e.isValid(n))return n;try{return t(n)}catch(e){return r}}})),it=t(((e,t)=>{function n(){this.buffer=[],this.length=0}n.prototype={get:function(e){let t=Math.floor(e/8);return(this.buffer[t]>>>7-e%8&1)==1},put:function(e,t){for(let n=0;n<t;n++)this.putBit((e>>>t-n-1&1)==1)},getLengthInBits:function(){return this.length},putBit:function(e){let t=Math.floor(this.length/8);this.buffer.length<=t&&this.buffer.push(0),e&&(this.buffer[t]|=128>>>this.length%8),this.length++}},t.exports=n})),z=t(((e,t)=>{function n(e){if(!e||e<1)throw Error(`BitMatrix size must be defined and greater than 0`);this.size=e,this.data=new Uint8Array(e*e),this.reservedBit=new Uint8Array(e*e)}n.prototype.set=function(e,t,n,r){let i=e*this.size+t;this.data[i]=n,r&&(this.reservedBit[i]=!0)},n.prototype.get=function(e,t){return this.data[e*this.size+t]},n.prototype.xor=function(e,t,n){this.data[e*this.size+t]^=n},n.prototype.isReserved=function(e,t){return this.reservedBit[e*this.size+t]},t.exports=n})),at=t((e=>{var t=nt().getSymbolSize;e.getRowColCoords=function(e){if(e===1)return[];let n=Math.floor(e/7)+2,r=t(e),i=r===145?26:Math.ceil((r-13)/(2*n-2))*2,a=[r-7];for(let e=1;e<n-1;e++)a[e]=a[e-1]-i;return a.push(6),a.reverse()},e.getPositions=function(t){let n=[],r=e.getRowColCoords(t),i=r.length;for(let e=0;e<i;e++)for(let t=0;t<i;t++)e===0&&t===0||e===0&&t===i-1||e===i-1&&t===0||n.push([r[e],r[t]]);return n}})),ot=t((e=>{var t=nt().getSymbolSize,n=7;e.getPositions=function(e){let r=t(e);return[[0,0],[r-n,0],[0,r-n]]}})),st=t((e=>{e.Patterns={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7};var t={N1:3,N2:3,N3:40,N4:10};e.isValid=function(e){return e!=null&&e!==``&&!isNaN(e)&&e>=0&&e<=7},e.from=function(t){return e.isValid(t)?parseInt(t,10):void 0},e.getPenaltyN1=function(e){let n=e.size,r=0,i=0,a=0,o=null,s=null;for(let c=0;c<n;c++){i=a=0,o=s=null;for(let l=0;l<n;l++){let n=e.get(c,l);n===o?i++:(i>=5&&(r+=t.N1+(i-5)),o=n,i=1),n=e.get(l,c),n===s?a++:(a>=5&&(r+=t.N1+(a-5)),s=n,a=1)}i>=5&&(r+=t.N1+(i-5)),a>=5&&(r+=t.N1+(a-5))}return r},e.getPenaltyN2=function(e){let n=e.size,r=0;for(let t=0;t<n-1;t++)for(let i=0;i<n-1;i++){let n=e.get(t,i)+e.get(t,i+1)+e.get(t+1,i)+e.get(t+1,i+1);(n===4||n===0)&&r++}return r*t.N2},e.getPenaltyN3=function(e){let n=e.size,r=0,i=0,a=0;for(let t=0;t<n;t++){i=a=0;for(let o=0;o<n;o++)i=i<<1&2047|e.get(t,o),o>=10&&(i===1488||i===93)&&r++,a=a<<1&2047|e.get(o,t),o>=10&&(a===1488||a===93)&&r++}return r*t.N3},e.getPenaltyN4=function(e){let n=0,r=e.data.length;for(let t=0;t<r;t++)n+=e.data[t];return Math.abs(Math.ceil(n*100/r/5)-10)*t.N4};function n(t,n,r){switch(t){case e.Patterns.PATTERN000:return(n+r)%2==0;case e.Patterns.PATTERN001:return n%2==0;case e.Patterns.PATTERN010:return r%3==0;case e.Patterns.PATTERN011:return(n+r)%3==0;case e.Patterns.PATTERN100:return(Math.floor(n/2)+Math.floor(r/3))%2==0;case e.Patterns.PATTERN101:return n*r%2+n*r%3==0;case e.Patterns.PATTERN110:return(n*r%2+n*r%3)%2==0;case e.Patterns.PATTERN111:return(n*r%3+(n+r)%2)%2==0;default:throw Error(`bad maskPattern:`+t)}}e.applyMask=function(e,t){let r=t.size;for(let i=0;i<r;i++)for(let a=0;a<r;a++)t.isReserved(a,i)||t.xor(a,i,n(e,a,i))},e.getBestMask=function(t,n){let r=Object.keys(e.Patterns).length,i=0,a=1/0;for(let o=0;o<r;o++){n(o),e.applyMask(o,t);let r=e.getPenaltyN1(t)+e.getPenaltyN2(t)+e.getPenaltyN3(t)+e.getPenaltyN4(t);e.applyMask(o,t),r<a&&(a=r,i=o)}return i}})),ct=t((e=>{var t=rt(),n=[1,1,1,1,1,1,1,1,1,1,2,2,1,2,2,4,1,2,4,4,2,4,4,4,2,4,6,5,2,4,6,6,2,5,8,8,4,5,8,8,4,5,8,11,4,8,10,11,4,9,12,16,4,9,16,16,6,10,12,18,6,10,17,16,6,11,16,19,6,13,18,21,7,14,21,25,8,16,20,25,8,17,23,25,9,17,23,34,9,18,25,30,10,20,27,32,12,21,29,35,12,23,34,37,12,25,34,40,13,26,35,42,14,28,38,45,15,29,40,48,16,31,43,51,17,33,45,54,18,35,48,57,19,37,51,60,19,38,53,63,20,40,56,66,21,43,59,70,22,45,62,74,24,47,65,77,25,49,68,81],r=[7,10,13,17,10,16,22,28,15,26,36,44,20,36,52,64,26,48,72,88,36,64,96,112,40,72,108,130,48,88,132,156,60,110,160,192,72,130,192,224,80,150,224,264,96,176,260,308,104,198,288,352,120,216,320,384,132,240,360,432,144,280,408,480,168,308,448,532,180,338,504,588,196,364,546,650,224,416,600,700,224,442,644,750,252,476,690,816,270,504,750,900,300,560,810,960,312,588,870,1050,336,644,952,1110,360,700,1020,1200,390,728,1050,1260,420,784,1140,1350,450,812,1200,1440,480,868,1290,1530,510,924,1350,1620,540,980,1440,1710,570,1036,1530,1800,570,1064,1590,1890,600,1120,1680,1980,630,1204,1770,2100,660,1260,1860,2220,720,1316,1950,2310,750,1372,2040,2430];e.getBlocksCount=function(e,r){switch(r){case t.L:return n[(e-1)*4+0];case t.M:return n[(e-1)*4+1];case t.Q:return n[(e-1)*4+2];case t.H:return n[(e-1)*4+3];default:return}},e.getTotalCodewordsCount=function(e,n){switch(n){case t.L:return r[(e-1)*4+0];case t.M:return r[(e-1)*4+1];case t.Q:return r[(e-1)*4+2];case t.H:return r[(e-1)*4+3];default:return}}})),lt=t((e=>{var t=new Uint8Array(512),n=new Uint8Array(256);(function(){let e=1;for(let r=0;r<255;r++)t[r]=e,n[e]=r,e<<=1,e&256&&(e^=285);for(let e=255;e<512;e++)t[e]=t[e-255]})(),e.log=function(e){if(e<1)throw Error(`log(`+e+`)`);return n[e]},e.exp=function(e){return t[e]},e.mul=function(e,r){return e===0||r===0?0:t[n[e]+n[r]]}})),ut=t((e=>{var t=lt();e.mul=function(e,n){let r=new Uint8Array(e.length+n.length-1);for(let i=0;i<e.length;i++)for(let a=0;a<n.length;a++)r[i+a]^=t.mul(e[i],n[a]);return r},e.mod=function(e,n){let r=new Uint8Array(e);for(;r.length-n.length>=0;){let e=r[0];for(let i=0;i<n.length;i++)r[i]^=t.mul(n[i],e);let i=0;for(;i<r.length&&r[i]===0;)i++;r=r.slice(i)}return r},e.generateECPolynomial=function(n){let r=new Uint8Array([1]);for(let i=0;i<n;i++)r=e.mul(r,new Uint8Array([1,t.exp(i)]));return r}})),dt=t(((e,t)=>{var n=ut();function r(e){this.genPoly=void 0,this.degree=e,this.degree&&this.initialize(this.degree)}r.prototype.initialize=function(e){this.degree=e,this.genPoly=n.generateECPolynomial(this.degree)},r.prototype.encode=function(e){if(!this.genPoly)throw Error(`Encoder not initialized`);let t=new Uint8Array(e.length+this.degree);t.set(e);let r=n.mod(t,this.genPoly),i=this.degree-r.length;if(i>0){let e=new Uint8Array(this.degree);return e.set(r,i),e}return r},t.exports=r})),ft=t((e=>{e.isValid=function(e){return!isNaN(e)&&e>=1&&e<=40}})),pt=t((e=>{var t=`[0-9]+`,n=`[A-Z $%*+\\-./:]+`,r=`(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+`;r=r.replace(/u/g,`\\u`);var i=`(?:(?![A-Z0-9 $%*+\\-./:]|`+r+`)(?:.|[\r
]))+`;e.KANJI=new RegExp(r,`g`),e.BYTE_KANJI=RegExp(`[^A-Z0-9 $%*+\\-./:]+`,`g`),e.BYTE=new RegExp(i,`g`),e.NUMERIC=new RegExp(t,`g`),e.ALPHANUMERIC=new RegExp(n,`g`);var a=RegExp(`^`+r+`$`),o=RegExp(`^`+t+`$`),s=RegExp(`^[A-Z0-9 $%*+\\-./:]+$`);e.testKanji=function(e){return a.test(e)},e.testNumeric=function(e){return o.test(e)},e.testAlphanumeric=function(e){return s.test(e)}})),mt=t((e=>{var t=ft(),n=pt();e.NUMERIC={id:`Numeric`,bit:1,ccBits:[10,12,14]},e.ALPHANUMERIC={id:`Alphanumeric`,bit:2,ccBits:[9,11,13]},e.BYTE={id:`Byte`,bit:4,ccBits:[8,16,16]},e.KANJI={id:`Kanji`,bit:8,ccBits:[8,10,12]},e.MIXED={bit:-1},e.getCharCountIndicator=function(e,n){if(!e.ccBits)throw Error(`Invalid mode: `+e);if(!t.isValid(n))throw Error(`Invalid version: `+n);return n>=1&&n<10?e.ccBits[0]:n<27?e.ccBits[1]:e.ccBits[2]},e.getBestModeForData=function(t){return n.testNumeric(t)?e.NUMERIC:n.testAlphanumeric(t)?e.ALPHANUMERIC:n.testKanji(t)?e.KANJI:e.BYTE},e.toString=function(e){if(e&&e.id)return e.id;throw Error(`Invalid mode`)},e.isValid=function(e){return e&&e.bit&&e.ccBits};function r(t){if(typeof t!=`string`)throw Error(`Param is not a string`);switch(t.toLowerCase()){case`numeric`:return e.NUMERIC;case`alphanumeric`:return e.ALPHANUMERIC;case`kanji`:return e.KANJI;case`byte`:return e.BYTE;default:throw Error(`Unknown mode: `+t)}}e.from=function(t,n){if(e.isValid(t))return t;try{return r(t)}catch(e){return n}}})),ht=t((e=>{var t=nt(),n=ct(),r=rt(),i=mt(),a=ft(),o=7973,s=t.getBCHDigit(o);function c(t,n,r){for(let i=1;i<=40;i++)if(n<=e.getCapacity(i,r,t))return i}function l(e,t){return i.getCharCountIndicator(e,t)+4}function u(e,t){let n=0;return e.forEach(function(e){let r=l(e.mode,t);n+=r+e.getBitsLength()}),n}function d(t,n){for(let r=1;r<=40;r++)if(u(t,r)<=e.getCapacity(r,n,i.MIXED))return r}e.from=function(e,t){return a.isValid(e)?parseInt(e,10):t},e.getCapacity=function(e,r,o){if(!a.isValid(e))throw Error(`Invalid QR Code version`);o===void 0&&(o=i.BYTE);let s=(t.getSymbolTotalCodewords(e)-n.getTotalCodewordsCount(e,r))*8;if(o===i.MIXED)return s;let c=s-l(o,e);switch(o){case i.NUMERIC:return Math.floor(c/10*3);case i.ALPHANUMERIC:return Math.floor(c/11*2);case i.KANJI:return Math.floor(c/13);case i.BYTE:default:return Math.floor(c/8)}},e.getBestVersionForData=function(e,t){let n,i=r.from(t,r.M);if(Array.isArray(e)){if(e.length>1)return d(e,i);if(e.length===0)return 1;n=e[0]}else n=e;return c(n.mode,n.getLength(),i)},e.getEncodedBits=function(e){if(!a.isValid(e)||e<7)throw Error(`Invalid QR Code version`);let n=e<<12;for(;t.getBCHDigit(n)-s>=0;)n^=o<<t.getBCHDigit(n)-s;return e<<12|n}})),gt=t((e=>{var t=nt(),n=1335,r=21522,i=t.getBCHDigit(n);e.getEncodedBits=function(e,a){let o=e.bit<<3|a,s=o<<10;for(;t.getBCHDigit(s)-i>=0;)s^=n<<t.getBCHDigit(s)-i;return(o<<10|s)^r}})),_t=t(((e,t)=>{var n=mt();function r(e){this.mode=n.NUMERIC,this.data=e.toString()}r.getBitsLength=function(e){return 10*Math.floor(e/3)+(e%3?e%3*3+1:0)},r.prototype.getLength=function(){return this.data.length},r.prototype.getBitsLength=function(){return r.getBitsLength(this.data.length)},r.prototype.write=function(e){let t,n,r;for(t=0;t+3<=this.data.length;t+=3)n=this.data.substr(t,3),r=parseInt(n,10),e.put(r,10);let i=this.data.length-t;i>0&&(n=this.data.substr(t),r=parseInt(n,10),e.put(r,i*3+1))},t.exports=r})),vt=t(((e,t)=>{var n=mt(),r=`0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:`.split(``);function i(e){this.mode=n.ALPHANUMERIC,this.data=e}i.getBitsLength=function(e){return 11*Math.floor(e/2)+e%2*6},i.prototype.getLength=function(){return this.data.length},i.prototype.getBitsLength=function(){return i.getBitsLength(this.data.length)},i.prototype.write=function(e){let t;for(t=0;t+2<=this.data.length;t+=2){let n=r.indexOf(this.data[t])*45;n+=r.indexOf(this.data[t+1]),e.put(n,11)}this.data.length%2&&e.put(r.indexOf(this.data[t]),6)},t.exports=i})),yt=t(((e,t)=>{var n=mt();function r(e){this.mode=n.BYTE,typeof e==`string`?this.data=new TextEncoder().encode(e):this.data=new Uint8Array(e)}r.getBitsLength=function(e){return e*8},r.prototype.getLength=function(){return this.data.length},r.prototype.getBitsLength=function(){return r.getBitsLength(this.data.length)},r.prototype.write=function(e){for(let t=0,n=this.data.length;t<n;t++)e.put(this.data[t],8)},t.exports=r})),bt=t(((e,t)=>{var n=mt(),r=nt();function i(e){this.mode=n.KANJI,this.data=e}i.getBitsLength=function(e){return e*13},i.prototype.getLength=function(){return this.data.length},i.prototype.getBitsLength=function(){return i.getBitsLength(this.data.length)},i.prototype.write=function(e){let t;for(t=0;t<this.data.length;t++){let n=r.toSJIS(this.data[t]);if(n>=33088&&n<=40956)n-=33088;else if(n>=57408&&n<=60351)n-=49472;else throw Error(`Invalid SJIS character: `+this.data[t]+`
Make sure your charset is UTF-8`);n=(n>>>8&255)*192+(n&255),e.put(n,13)}},t.exports=i})),xt=t(((e,t)=>{var n={single_source_shortest_paths:function(e,t,r){var i={},a={};a[t]=0;var o=n.PriorityQueue.make();o.push(t,0);for(var s,c,l,u,d,f,p,m,h;!o.empty();)for(l in s=o.pop(),c=s.value,u=s.cost,d=e[c]||{},d)d.hasOwnProperty(l)&&(f=d[l],p=u+f,m=a[l],h=a[l]===void 0,(h||m>p)&&(a[l]=p,o.push(l,p),i[l]=c));if(r!==void 0&&a[r]===void 0){var g=[`Could not find a path from `,t,` to `,r,`.`].join(``);throw Error(g)}return i},extract_shortest_path_from_predecessor_list:function(e,t){for(var n=[],r=t;r;)n.push(r),e[r],r=e[r];return n.reverse(),n},find_path:function(e,t,r){var i=n.single_source_shortest_paths(e,t,r);return n.extract_shortest_path_from_predecessor_list(i,r)},PriorityQueue:{make:function(e){var t=n.PriorityQueue,r={},i;for(i in e=e||{},t)t.hasOwnProperty(i)&&(r[i]=t[i]);return r.queue=[],r.sorter=e.sorter||t.default_sorter,r},default_sorter:function(e,t){return e.cost-t.cost},push:function(e,t){var n={value:e,cost:t};this.queue.push(n),this.queue.sort(this.sorter)},pop:function(){return this.queue.shift()},empty:function(){return this.queue.length===0}}};t!==void 0&&(t.exports=n)})),St=t((e=>{var t=mt(),n=_t(),r=vt(),i=yt(),a=bt(),o=pt(),s=nt(),c=xt();function l(e){return unescape(encodeURIComponent(e)).length}function u(e,t,n){let r=[],i;for(;(i=e.exec(n))!==null;)r.push({data:i[0],index:i.index,mode:t,length:i[0].length});return r}function d(e){let n=u(o.NUMERIC,t.NUMERIC,e),r=u(o.ALPHANUMERIC,t.ALPHANUMERIC,e),i,a;return s.isKanjiModeEnabled()?(i=u(o.BYTE,t.BYTE,e),a=u(o.KANJI,t.KANJI,e)):(i=u(o.BYTE_KANJI,t.BYTE,e),a=[]),n.concat(r,i,a).sort(function(e,t){return e.index-t.index}).map(function(e){return{data:e.data,mode:e.mode,length:e.length}})}function f(e,o){switch(o){case t.NUMERIC:return n.getBitsLength(e);case t.ALPHANUMERIC:return r.getBitsLength(e);case t.KANJI:return a.getBitsLength(e);case t.BYTE:return i.getBitsLength(e)}}function p(e){return e.reduce(function(e,t){let n=e.length-1>=0?e[e.length-1]:null;return n&&n.mode===t.mode?(e[e.length-1].data+=t.data,e):(e.push(t),e)},[])}function m(e){let n=[];for(let r=0;r<e.length;r++){let i=e[r];switch(i.mode){case t.NUMERIC:n.push([i,{data:i.data,mode:t.ALPHANUMERIC,length:i.length},{data:i.data,mode:t.BYTE,length:i.length}]);break;case t.ALPHANUMERIC:n.push([i,{data:i.data,mode:t.BYTE,length:i.length}]);break;case t.KANJI:n.push([i,{data:i.data,mode:t.BYTE,length:l(i.data)}]);break;case t.BYTE:n.push([{data:i.data,mode:t.BYTE,length:l(i.data)}])}}return n}function h(e,n){let r={},i={start:{}},a=[`start`];for(let o=0;o<e.length;o++){let s=e[o],c=[];for(let e=0;e<s.length;e++){let l=s[e],u=``+o+e;c.push(u),r[u]={node:l,lastCount:0},i[u]={};for(let e=0;e<a.length;e++){let o=a[e];r[o]&&r[o].node.mode===l.mode?(i[o][u]=f(r[o].lastCount+l.length,l.mode)-f(r[o].lastCount,l.mode),r[o].lastCount+=l.length):(r[o]&&(r[o].lastCount=l.length),i[o][u]=f(l.length,l.mode)+4+t.getCharCountIndicator(l.mode,n))}}a=c}for(let e=0;e<a.length;e++)i[a[e]].end=0;return{map:i,table:r}}function g(e,o){let c,l=t.getBestModeForData(e);if(c=t.from(o,l),c!==t.BYTE&&c.bit<l.bit)throw Error(`"`+e+`" cannot be encoded with mode `+t.toString(c)+`.
 Suggested mode is: `+t.toString(l));switch(c===t.KANJI&&!s.isKanjiModeEnabled()&&(c=t.BYTE),c){case t.NUMERIC:return new n(e);case t.ALPHANUMERIC:return new r(e);case t.KANJI:return new a(e);case t.BYTE:return new i(e)}}e.fromArray=function(e){return e.reduce(function(e,t){return typeof t==`string`?e.push(g(t,null)):t.data&&e.push(g(t.data,t.mode)),e},[])},e.fromString=function(t,n){let r=h(m(d(t,s.isKanjiModeEnabled())),n),i=c.find_path(r.map,`start`,`end`),a=[];for(let e=1;e<i.length-1;e++)a.push(r.table[i[e]].node);return e.fromArray(p(a))},e.rawSplit=function(t){return e.fromArray(d(t,s.isKanjiModeEnabled()))}})),Ct=t((e=>{var t=nt(),n=rt(),r=it(),i=z(),a=at(),o=ot(),s=st(),c=ct(),l=dt(),u=ht(),d=gt(),f=mt(),p=St();function m(e,t){let n=e.size,r=o.getPositions(t);for(let t=0;t<r.length;t++){let i=r[t][0],a=r[t][1];for(let t=-1;t<=7;t++)if(!(i+t<=-1||n<=i+t))for(let r=-1;r<=7;r++)a+r<=-1||n<=a+r||(t>=0&&t<=6&&(r===0||r===6)||r>=0&&r<=6&&(t===0||t===6)||t>=2&&t<=4&&r>=2&&r<=4?e.set(i+t,a+r,!0,!0):e.set(i+t,a+r,!1,!0))}}function h(e){let t=e.size;for(let n=8;n<t-8;n++){let t=n%2==0;e.set(n,6,t,!0),e.set(6,n,t,!0)}}function g(e,t){let n=a.getPositions(t);for(let t=0;t<n.length;t++){let r=n[t][0],i=n[t][1];for(let t=-2;t<=2;t++)for(let n=-2;n<=2;n++)t===-2||t===2||n===-2||n===2||t===0&&n===0?e.set(r+t,i+n,!0,!0):e.set(r+t,i+n,!1,!0)}}function _(e,t){let n=e.size,r=u.getEncodedBits(t),i,a,o;for(let t=0;t<18;t++)i=Math.floor(t/3),a=t%3+n-8-3,o=(r>>t&1)==1,e.set(i,a,o,!0),e.set(a,i,o,!0)}function v(e,t,n){let r=e.size,i=d.getEncodedBits(t,n),a,o;for(a=0;a<15;a++)o=(i>>a&1)==1,a<6?e.set(a,8,o,!0):a<8?e.set(a+1,8,o,!0):e.set(r-15+a,8,o,!0),a<8?e.set(8,r-a-1,o,!0):a<9?e.set(8,15-a-1+1,o,!0):e.set(8,15-a-1,o,!0);e.set(r-8,8,1,!0)}function y(e,t){let n=e.size,r=-1,i=n-1,a=7,o=0;for(let s=n-1;s>0;s-=2)for(s===6&&s--;;){for(let n=0;n<2;n++)if(!e.isReserved(i,s-n)){let r=!1;o<t.length&&(r=(t[o]>>>a&1)==1),e.set(i,s-n,r),a--,a===-1&&(o++,a=7)}if(i+=r,i<0||n<=i){i-=r,r=-r;break}}}function b(e,n,i){let a=new r;i.forEach(function(t){a.put(t.mode.bit,4),a.put(t.getLength(),f.getCharCountIndicator(t.mode,e)),t.write(a)});let o=(t.getSymbolTotalCodewords(e)-c.getTotalCodewordsCount(e,n))*8;for(a.getLengthInBits()+4<=o&&a.put(0,4);a.getLengthInBits()%8!=0;)a.putBit(0);let s=(o-a.getLengthInBits())/8;for(let e=0;e<s;e++)a.put(e%2?17:236,8);return x(a,e,n)}function x(e,n,r){let i=t.getSymbolTotalCodewords(n),a=i-c.getTotalCodewordsCount(n,r),o=c.getBlocksCount(n,r),s=o-i%o,u=Math.floor(i/o),d=Math.floor(a/o),f=d+1,p=u-d,m=new l(p),h=0,g=Array(o),_=Array(o),v=0,y=new Uint8Array(e.buffer);for(let e=0;e<o;e++){let t=e<s?d:f;g[e]=y.slice(h,h+t),_[e]=m.encode(g[e]),h+=t,v=Math.max(v,t)}let b=new Uint8Array(i),x=0,S,C;for(S=0;S<v;S++)for(C=0;C<o;C++)S<g[C].length&&(b[x++]=g[C][S]);for(S=0;S<p;S++)for(C=0;C<o;C++)b[x++]=_[C][S];return b}function S(e,n,r,a){let o;if(Array.isArray(e))o=p.fromArray(e);else if(typeof e==`string`){let t=n;if(!t){let n=p.rawSplit(e);t=u.getBestVersionForData(n,r)}o=p.fromString(e,t||40)}else throw Error(`Invalid data`);let c=u.getBestVersionForData(o,r);if(!c)throw Error(`The amount of data is too big to be stored in a QR Code`);if(!n)n=c;else if(n<c)throw Error(`
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: `+c+`.
`);let l=b(n,r,o),d=new i(t.getSymbolSize(n));return m(d,n),h(d),g(d,n),v(d,r,0),n>=7&&_(d,n),y(d,l),isNaN(a)&&(a=s.getBestMask(d,v.bind(null,d,r))),s.applyMask(a,d),v(d,r,a),{modules:d,version:n,errorCorrectionLevel:r,maskPattern:a,segments:o}}e.create=function(e,r){if(e===void 0||e===``)throw Error(`No input text`);let i=n.M,a,o;return r!==void 0&&(i=n.from(r.errorCorrectionLevel,n.M),a=u.from(r.version),o=s.from(r.maskPattern),r.toSJISFunc&&t.setToSJISFunction(r.toSJISFunc)),S(e,a,i,o)}})),wt=t((e=>{function t(e){if(typeof e==`number`&&(e=e.toString()),typeof e!=`string`)throw Error(`Color should be defined as hex string`);let t=e.slice().replace(`#`,``).split(``);if(t.length<3||t.length===5||t.length>8)throw Error(`Invalid hex color: `+e);(t.length===3||t.length===4)&&(t=Array.prototype.concat.apply([],t.map(function(e){return[e,e]}))),t.length===6&&t.push(`F`,`F`);let n=parseInt(t.join(``),16);return{r:n>>24&255,g:n>>16&255,b:n>>8&255,a:n&255,hex:`#`+t.slice(0,6).join(``)}}e.getOptions=function(e){e||(e={}),e.color||(e.color={});let n=e.margin===void 0||e.margin===null||e.margin<0?4:e.margin,r=e.width&&e.width>=21?e.width:void 0,i=e.scale||4;return{width:r,scale:r?4:i,margin:n,color:{dark:t(e.color.dark||`#000000ff`),light:t(e.color.light||`#ffffffff`)},type:e.type,rendererOpts:e.rendererOpts||{}}},e.getScale=function(e,t){return t.width&&t.width>=e+t.margin*2?t.width/(e+t.margin*2):t.scale},e.getImageWidth=function(t,n){let r=e.getScale(t,n);return Math.floor((t+n.margin*2)*r)},e.qrToImageData=function(t,n,r){let i=n.modules.size,a=n.modules.data,o=e.getScale(i,r),s=Math.floor((i+r.margin*2)*o),c=r.margin*o,l=[r.color.light,r.color.dark];for(let e=0;e<s;e++)for(let n=0;n<s;n++){let u=(e*s+n)*4,d=r.color.light;if(e>=c&&n>=c&&e<s-c&&n<s-c){let t=Math.floor((e-c)/o),r=Math.floor((n-c)/o);d=l[a[t*i+r]?1:0]}t[u++]=d.r,t[u++]=d.g,t[u++]=d.b,t[u]=d.a}}})),Tt=t((e=>{var t=wt();function n(e,t,n){e.clearRect(0,0,t.width,t.height),t.style||(t.style={}),t.height=n,t.width=n,t.style.height=n+`px`,t.style.width=n+`px`}function r(){try{return document.createElement(`canvas`)}catch(e){throw Error(`You need to specify a canvas element`)}}e.render=function(e,i,a){let o=a,s=i;o===void 0&&(!i||!i.getContext)&&(o=i,i=void 0),i||(s=r()),o=t.getOptions(o);let c=t.getImageWidth(e.modules.size,o),l=s.getContext(`2d`),u=l.createImageData(c,c);return t.qrToImageData(u.data,e,o),n(l,s,c),l.putImageData(u,0,0),s},e.renderToDataURL=function(t,n,r){let i=r;i===void 0&&(!n||!n.getContext)&&(i=n,n=void 0),i||(i={});let a=e.render(t,n,i),o=i.type||`image/png`,s=i.rendererOpts||{};return a.toDataURL(o,s.quality)}})),Et=t((e=>{var t=wt();function n(e,t){let n=e.a/255,r=t+`="`+e.hex+`"`;return n<1?r+` `+t+`-opacity="`+n.toFixed(2).slice(1)+`"`:r}function r(e,t,n){let r=e+t;return n!==void 0&&(r+=` `+n),r}function i(e,t,n){let i=``,a=0,o=!1,s=0;for(let c=0;c<e.length;c++){let l=Math.floor(c%t),u=Math.floor(c/t);!l&&!o&&(o=!0),e[c]?(s++,c>0&&l>0&&e[c-1]||(i+=o?r(`M`,l+n,.5+u+n):r(`m`,a,0),a=0,o=!1),l+1<t&&e[c+1]||(i+=r(`h`,s),s=0)):a++}return i}e.render=function(e,r,a){let o=t.getOptions(r),s=e.modules.size,c=e.modules.data,l=s+o.margin*2,u=o.color.light.a?`<path `+n(o.color.light,`fill`)+` d="M0 0h`+l+`v`+l+`H0z"/>`:``,d=`<path `+n(o.color.dark,`stroke`)+` d="`+i(c,s,o.margin)+`"/>`,f=`viewBox="0 0 `+l+` `+l+`"`,p=`<svg xmlns="http://www.w3.org/2000/svg" `+(o.width?`width="`+o.width+`" height="`+o.width+`" `:``)+f+` shape-rendering="crispEdges">`+u+d+`</svg>
`;return typeof a==`function`&&a(null,p),p}})),Dt=e(t((e=>{var t=tt(),n=Ct(),r=Tt(),i=Et();function a(e,r,i,a,o){let s=[].slice.call(arguments,1),c=s.length,l=typeof s[c-1]==`function`;if(!l&&!t())throw Error(`Callback required as last argument`);if(l){if(c<2)throw Error(`Too few arguments provided`);c===2?(o=i,i=r,r=a=void 0):c===3&&(r.getContext&&o===void 0?(o=a,a=void 0):(o=a,a=i,i=r,r=void 0))}else{if(c<1)throw Error(`Too few arguments provided`);return c===1?(i=r,r=a=void 0):c===2&&!r.getContext&&(a=i,i=r,r=void 0),new Promise(function(t,o){try{t(e(n.create(i,a),r,a))}catch(e){o(e)}})}try{let t=n.create(i,a);o(null,e(t,r,a))}catch(e){o(e)}}e.create=n.create,e.toCanvas=a.bind(null,r.render),e.toDataURL=a.bind(null,r.renderToDataURL),e.toString=a.bind(null,function(e,t,n){return i.render(e,n)})}))(),1),Ot=e(Ae(),1),B=oe();function kt({open:e,onClose:t,imageSrc:n,alt:r}){let[i,a]=(0,P.useState)(1),[o,s]=(0,P.useState)({x:0,y:0}),[c,l]=(0,P.useState)(!1),[u,d]=(0,P.useState)({x:0,y:0}),f=(0,P.useRef)(null);(0,P.useEffect)(()=>{e&&(a(1),s({x:0,y:0}))},[e]),(0,P.useEffect)(()=>{let n=n=>{n.key===`Escape`&&e&&t()};return window.addEventListener(`keydown`,n),()=>window.removeEventListener(`keydown`,n)},[e,t]);let p=()=>{a(e=>Math.min(e+.5,5))},m=()=>{a(e=>Math.max(e-.5,.5))},h=()=>{a(1),s({x:0,y:0})},g=e=>{e.preventDefault();let t=e.deltaY>0?-.2:.2;a(e=>Math.min(Math.max(e+t,.5),5))},_=e=>{i>1&&(l(!0),d({x:e.clientX-o.x,y:e.clientY-o.y}))},v=e=>{c&&i>1&&s({x:e.clientX-u.x,y:e.clientY-u.y})},y=()=>{l(!1)};return e?(0,B.jsxs)(C,{open:e,onClick:t,sx:{zIndex:9999,bgcolor:`rgba(0, 0, 0, 0.95)`,cursor:`zoom-out`},children:[(0,B.jsxs)(x,{sx:{position:`fixed`,top:{xs:10,sm:20},left:0,right:0,px:2,display:`flex`,justifyContent:`space-between`,alignItems:`center`,pointerEvents:`none`,zIndex:1e4},children:[(0,B.jsxs)(x,{sx:{bgcolor:`rgba(255,255,255,0.15)`,color:`#FFFFFF`,px:2,py:1,borderRadius:2,fontWeight:`bold`,fontSize:`0.9rem`,backdropFilter:`blur(10px)`,border:`1px solid rgba(255,255,255,0.1)`,pointerEvents:`auto`},onClick:e=>e.stopPropagation(),children:[(i*100).toFixed(0),`%`]}),(0,B.jsxs)(x,{sx:{display:`flex`,gap:1,pointerEvents:`auto`},onClick:e=>e.stopPropagation(),children:[(0,B.jsxs)(x,{sx:{display:{xs:`none`,sm:`flex`},gap:1},children:[(0,B.jsx)(j,{onClick:p,sx:{bgcolor:`rgba(255,255,255,0.1)`,color:`#FFFFFF`,"&:hover":{bgcolor:`rgba(255,255,255,0.2)`}},children:(0,B.jsx)(fe,{})}),(0,B.jsx)(j,{onClick:m,sx:{bgcolor:`rgba(255,255,255,0.1)`,color:`#FFFFFF`,"&:hover":{bgcolor:`rgba(255,255,255,0.2)`}},children:(0,B.jsx)(xe,{})}),(0,B.jsx)(j,{onClick:h,sx:{bgcolor:`rgba(255,255,255,0.1)`,color:`#FFFFFF`,"&:hover":{bgcolor:`rgba(255,255,255,0.2)`}},children:(0,B.jsx)(de,{})})]}),(0,B.jsx)(j,{onClick:t,sx:{bgcolor:`#FF6B35`,color:`#FFFFFF`,boxShadow:`0 4px 12px rgba(255,107,53,0.4)`,width:{xs:45,sm:40},height:{xs:45,sm:40},"&:hover":{bgcolor:`#FF8A5F`}},children:(0,B.jsx)(we,{fontSize:window.innerWidth<600?`medium`:`small`})})]})]}),(0,B.jsx)(x,{ref:f,onClick:e=>e.stopPropagation(),onWheel:g,onMouseDown:_,onMouseMove:v,onMouseUp:y,onMouseLeave:y,sx:{display:`flex`,alignItems:`center`,justifyContent:`center`,width:`100%`,height:`100%`,cursor:c?`grabbing`:i>1?`grab`:`default`,overflow:`hidden`},children:(0,B.jsx)(x,{component:`img`,src:n,alt:r,sx:{maxWidth:i===1?`90%`:`none`,maxHeight:i===1?`90vh`:`none`,transform:`translate(${o.x}px, ${o.y}px) scale(${i})`,transition:c?`none`:`transform 0.2s ease`,userSelect:`none`,pointerEvents:`none`},draggable:!1})}),(0,B.jsxs)(x,{sx:{position:`fixed`,bottom:20,left:`50%`,transform:`translateX(-50%)`,bgcolor:`rgba(255,255,255,0.1)`,color:`#B0B8C1`,px:3,py:1.5,borderRadius:2,fontSize:`0.85rem`,zIndex:1e4,textAlign:`center`,maxWidth:`90%`,backdropFilter:`blur(10px)`},onClick:e=>e.stopPropagation(),children:[(0,B.jsx)(x,{sx:{display:{xs:`none`,md:`block`}},children:`🖱️ Rueda del ratón para zoom • Arrastra para mover • ESC o click fuera para cerrar`}),(0,B.jsx)(x,{sx:{display:{xs:`block`,md:`none`}},children:`👆 Pellizca para zoom • Arrastra para mover • Toca fuera para cerrar`})]})]}):null}var At=`#A0227D`;function jt({predictAge:e,realAge:t}){let n=typeof e==`string`?parseInt(e,10):typeof e==`number`?e:NaN,r=typeof t==`string`?parseInt(t,10):typeof t==`number`?t:NaN;if(isNaN(n)||isNaN(r))return null;let i=n-r,a=i<0,o=i>0,s=Math.abs(i),c=a?`#10b981`:o?`#ef4444`:`#eab308`,l=a?`rgba(16,185,129,0.15)`:o?`rgba(239,68,68,0.15)`:`rgba(234,179,8,0.15)`,u=a?`${s} año${s===1?``:`s`} más joven`:o?`${s} año${s===1?``:`s`} mayor`:`Igual a tu edad real`,d=a?`🎉`:o?`⚠️`:`✅`,f=50+Math.max(-15,Math.min(15,i))/15*50;return(0,B.jsx)(_e,{sx:{bgcolor:`#1C1120`,borderRadius:3,boxShadow:`0 4px 20px rgba(0,0,0,0.3)`,border:`1px solid rgba(160,34,125,0.25)`,overflow:`visible`},children:(0,B.jsxs)(m,{sx:{p:{xs:1.5,sm:3}},children:[(0,B.jsx)(N,{variant:`h6`,sx:{color:`#FFFFFF`,mb:{xs:1,sm:2},fontWeight:`bold`,fontSize:{xs:`1rem`,sm:`1.25rem`}},children:`🧬 Edad de la Piel`}),(0,B.jsxs)(k,{direction:`row`,spacing:{xs:1.5,sm:3},justifyContent:`center`,alignItems:`center`,sx:{mb:{xs:1.5,sm:2}},children:[(0,B.jsxs)(x,{sx:{textAlign:`center`},children:[(0,B.jsx)(N,{sx:{color:`#9CA3AF`,fontSize:{xs:`0.68rem`,sm:`0.8rem`},mb:.5},children:`Edad Real`}),(0,B.jsx)(N,{sx:{color:`#FFFFFF`,fontSize:{xs:`1.8rem`,sm:`2.5rem`},fontWeight:800,lineHeight:1},children:r}),(0,B.jsx)(N,{sx:{color:`#9CA3AF`,fontSize:{xs:`0.65rem`,sm:`0.75rem`}},children:`años`})]}),(0,B.jsx)(N,{sx:{color:At,fontSize:{xs:`1rem`,sm:`1.5rem`},fontWeight:700},children:`vs`}),(0,B.jsxs)(x,{sx:{textAlign:`center`},children:[(0,B.jsx)(N,{sx:{color:`#9CA3AF`,fontSize:{xs:`0.68rem`,sm:`0.8rem`},mb:.5},children:`Edad de Piel`}),(0,B.jsx)(N,{sx:{color:c,fontSize:{xs:`1.8rem`,sm:`2.5rem`},fontWeight:800,lineHeight:1},children:n}),(0,B.jsx)(N,{sx:{color:`#9CA3AF`,fontSize:{xs:`0.65rem`,sm:`0.75rem`}},children:`años`})]})]}),(0,B.jsxs)(x,{sx:{mb:{xs:1.5,sm:2},px:{xs:.5,sm:0}},children:[(0,B.jsxs)(x,{sx:{display:`flex`,justifyContent:`space-between`,mb:.5},children:[(0,B.jsx)(N,{sx:{fontSize:{xs:`0.62rem`,sm:`0.7rem`},color:`#10b981`},children:`Más joven`}),(0,B.jsx)(N,{sx:{fontSize:{xs:`0.62rem`,sm:`0.7rem`},color:`#9CA3AF`},children:`Igual`}),(0,B.jsx)(N,{sx:{fontSize:{xs:`0.62rem`,sm:`0.7rem`},color:`#ef4444`},children:`Mayor`})]}),(0,B.jsxs)(x,{sx:{position:`relative`,py:`10px`},children:[(0,B.jsx)(x,{sx:{width:`100%`,height:{xs:10,sm:8},borderRadius:4,background:`linear-gradient(to right, #10b981, #eab308, #ef4444)`}}),(0,B.jsx)(x,{sx:{position:`absolute`,left:`${f}%`,top:`50%`,transform:`translate(-50%, -50%)`,width:{xs:20,sm:16},height:{xs:20,sm:16},borderRadius:`50%`,bgcolor:`#FFFFFF`,border:`3px solid ${c}`,boxShadow:`0 0 8px ${c}80, 0 2px 8px rgba(0,0,0,0.4)`,zIndex:1}})]})]}),(0,B.jsx)(x,{sx:{display:`flex`,justifyContent:`center`,mt:{xs:1,sm:0}},children:(0,B.jsx)(O,{label:`${d} ${u}`,sx:{bgcolor:l,color:c,fontWeight:700,fontSize:{xs:`0.75rem`,sm:`0.9rem`},height:{xs:28,sm:36},border:`1px solid ${c}`}})}),(0,B.jsx)(N,{sx:{color:`#9CA3AF`,fontSize:{xs:`0.7rem`,sm:`0.78rem`},textAlign:`center`,mt:{xs:1,sm:1.5},lineHeight:1.5},children:a?`Tu piel muestra signos de una edad biológica menor. Mantén tu rutina actual de cuidado.`:o?`Tu piel muestra signos de envejecimiento prematuro. Una rutina personalizada puede ayudar a mejorar.`:`Tu piel refleja tu edad real. Una buena rutina preventiva mantendrá este equilibrio.`})]})})}var V=`#A0227D`,Mt=300,H=700,Nt={WHITE:`Luz natural`,HOR_PL:`Polarizada horizontal`,CROSS_PL:`Polarizada cruzada`,UV:`Ultravioleta`,WOOD:`Luz de Wood`,BLUE:`Luz azul`,HEAT:`Termografía`,ERYTHROID:`Eritema`,BLACK:`Luz negra`,BROWN:`Pigmento marrón`},U=[{id:`wrinkles`,label:`Arrugas y líneas`,keywords:[`arruga`,`wrinkle`,`textura`,`linea`,`surco`],color:`#FACC15`,sources:[`HOR_PL`,`WHITE`],currentCopy:`Se observan líneas finas y textura marcada en zonas de expresión.`,agingCopy:`La proyección refuerza líneas, pliegues y pérdida de uniformidad.`,nursingCopy:`Con cuidado profesional la textura tiende a verse más lisa.`},{id:`pores`,label:`Poros y sebo`,keywords:[`poro`,`puntos negros`,`sebo`,`grasa`,`oil`,`porfirina`],color:`#F97316`,sources:[`HOR_PL`,`BLUE`,`CROSS_PL`],currentCopy:`La condición actual concentra poros visibles y brillo en la zona T.`,agingCopy:`Sin intervención la textura y el poro se vuelven más notorios.`,nursingCopy:`Con tratamiento la zona T suele verse más uniforme.`},{id:`acne`,label:`Acné e inflamación`,keywords:[`acne`,`acné`,`bacteria`,`porfirina`,`inflam`,`term`],color:`#EF4444`,sources:[`CROSS_PL`,`BLUE`,`HEAT`],currentCopy:`Se detectan áreas propensas a inflamación y brotes localizados.`,agingCopy:`La proyección sin cuidado hace más persistente la rojez.`,nursingCopy:`Con tratamiento la inflamación estimada baja.`},{id:`pigment`,label:`Pigmentación y manchas`,keywords:[`mancha`,`pigment`,`melan`,`uv`,`color`],color:`#C084FC`,sources:[`UV`,`WOOD`,`BLACK`,`BROWN`],currentCopy:`La estimación muestra tono irregular y pigmentación acumulada.`,agingCopy:`La proyección acentúa la desigualdad del tono y las manchas.`,nursingCopy:`Con manejo profesional el tono tiende a verse más parejo.`},{id:`sensitivity`,label:`Sensibilidad y eritema`,keywords:[`sensibilidad`,`sensible`,`eritem`,`roj`,`vaso`],color:`#FB7185`,sources:[`ERYTHROID`,`CROSS_PL`,`HEAT`],currentCopy:`Se concentran signos de sensibilidad en mejillas y centro facial.`,agingCopy:`La proyección hace más visible la reactividad cutánea.`,nursingCopy:`Con cuidado guiado la sensibilidad proyectada baja.`}];function Pt(e,t,n,r,i){let a=Math.min(e.W-1,Math.max(0,Math.round(t/r*e.W))),o=Math.min(e.H-1,Math.max(0,Math.round(n/i*e.H)));return e.data[o*e.W+a]}function W(e,t){let{data:n,W:r,H:i}=e,a=new Float32Array(n.length),o=new Float32Array(n.length);for(let e=0;e<i;e++)for(let i=0;i<r;i++){let o=0,s=0;for(let a=-t;a<=t;a++){let t=i+a;t>=0&&t<r&&(o+=n[e*r+t],s++)}a[e*r+i]=o/s}for(let e=0;e<i;e++)for(let n=0;n<r;n++){let s=0,c=0;for(let o=-t;o<=t;o++){let t=e+o;t>=0&&t<i&&(s+=a[t*r+n],c++)}o[e*r+n]=s/c}return{data:o,W:r,H:i}}function Ft(e){let t=0;for(let n=0;n<e.data.length;n++)e.data[n]>t&&(t=e.data[n]);if(t<1e-6)return e;let n=new Float32Array(e.data.length);for(let r=0;r<e.data.length;r++)n[r]=e.data[r]/t;return{data:n,W:e.W,H:e.H}}function It(e,t){let n=Math.min(1,t/Math.max(e.naturalWidth,e.naturalHeight)),r=Math.round(e.naturalWidth*n),i=Math.round(e.naturalHeight*n),a=document.createElement(`canvas`);a.width=r,a.height=i;let o=a.getContext(`2d`);return o.drawImage(e,0,0,r,i),{ctx:o,W:r,H:i,data:o.getImageData(0,0,r,i).data}}function Lt(e,t,n){return(e*.299+t*.587+n*.114)/255}function G(e,t,n,r){let i=new Float32Array(n*r);for(let n=0;n<i.length;n++){let r=n<<2,a=Lt(e[r],e[r+1],e[r+2]),o=Lt(t[r],t[r+1],t[r+2]);i[n]=Math.min(1,Math.abs(a-o)*5)}let a=new Float32Array(n*r);for(let e=0;e<i.length;e++){let n=e<<2;a[e]=Lt(t[n],t[n+1],t[n+2])}for(let e=1;e<r-1;e++)for(let t=1;t<n-1;t++){let r=e*n+t,o=-a[(e-1)*n+(t-1)]-2*a[e*n+(t-1)]-a[(e+1)*n+(t-1)]+a[(e-1)*n+(t+1)]+2*a[e*n+(t+1)]+a[(e+1)*n+(t+1)],s=-a[(e-1)*n+(t-1)]-2*a[(e-1)*n+t]-a[(e-1)*n+(t+1)]+a[(e+1)*n+(t-1)]+2*a[(e+1)*n+t]+a[(e+1)*n+(t+1)];i[r]=Math.min(1,i[r]+Math.sqrt(o*o+s*s)*3)}return Ft(W({data:i,W:n,H:r},1))}function Rt(e,t,n,r){let i=new Float32Array(n*r);if(e){let t=0,a=new Float32Array(n*r);for(let n=0;n<a.length;n++){let r=n<<2;a[n]=Lt(e[r],e[r+1],e[r+2]),t+=a[n]}let o=t/a.length;for(let e=0;e<a.length;e++){let t=o-a[e];i[e]+=Math.max(0,Math.min(1,t/Math.max(.05,o)*3))}}if(t)for(let e=0;e<i.length;e++){let n=e<<2,r=t[n]/255,a=t[n+1]/255,o=Math.max(0,(r-a)*2);i[e]=Math.min(1,i[e]+o*.6)}return Ft(W({data:i,W:n,H:r},3))}function zt(e,t,n){let r=new Float32Array(t*n);for(let t=0;t<r.length;t++){let n=t<<2,i=e[n]/255,a=e[n+1]/255,o=e[n+2]/255,s=(i+a+o)/3;r[t]=Math.max(0,Math.min(1,(i-s)*3))}return Ft(W({data:r,W:t,H:n},5))}var Bt=e=>String(e||``).normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).toLowerCase().trim(),K=e=>{if(typeof e==`number`)return Number.isFinite(e)?e:0;let t=parseFloat(String(e||``));return Number.isFinite(t)?t:0},Vt=e=>Math.max(15,Math.min(90,Math.round(e)));async function Ht(e){try{let t=await(await fetch(`${Ue.PROXY_IMAGE}?url=${encodeURIComponent(e)}`)).json();return!(t!=null&&t.success)||!t.dataUrl?null:new Promise(e=>{let n=new Image;n.onload=()=>e(n),n.onerror=()=>e(null),n.src=t.dataUrl})}catch(e){return null}}function Ut({photoUrl:e,photoUrls:t={},predictAge:n,realAge:r,patientName:i,scores:a=[],availablePhotoTypes:o=[]}){var s,c,l,u,d,f;let[p,m]=(0,P.useState)(0),[h,g]=(0,P.useState)(null),[_,v]=(0,P.useState)(!1),[y,b]=(0,P.useState)({wrinkle:null,spot:null,redness:null,hasData:!1}),[S,C]=(0,P.useState)(!1),ee=(0,P.useRef)(null),w=typeof n==`string`?parseInt(n,10):typeof n==`number`?n:null,ne=typeof r==`string`?parseInt(r,10):typeof r==`number`?r:null,T=(0,P.useMemo)(()=>new Set(o),[o]),re=(0,P.useMemo)(()=>U.map(e=>{let t=a.filter(t=>e.keywords.some(e=>Bt(t==null?void 0:t.jcmc).includes(e))),n=t.reduce((e,t)=>Math.max(e,K(t==null?void 0:t.jcz)),0),r=Array.from(new Set(t.map(e=>String((e==null?void 0:e.jcmc)||``).trim()).filter(Boolean)));return{...e,severity:n,matchedMetrics:r}}).filter(e=>e.severity>0).sort((e,t)=>t.severity-e.severity),[a]),E=re.slice(0,3),ie=E[0]||null,D=(0,P.useMemo)(()=>Array.from(new Set(E.flatMap(e=>e.sources).filter(e=>T.size===0||T.has(e)).map(e=>Nt[e]||e))),[T,E]),ae=(s=(c=re.find(e=>e.id===`wrinkles`))==null?void 0:c.severity)==null?0:s,oe=(l=(u=re.find(e=>e.id===`pigment`))==null?void 0:u.severity)==null?0:l,A=(d=(f=re.find(e=>e.id===`sensitivity`))==null?void 0:f.severity)==null?0:d,j=Math.max(0,p),se=Math.max(0,-p);(0,P.useEffect)(()=>{if(!e){g(null);return}let t=!1;return v(!0),g(null),fetch(`${Ue.PROXY_IMAGE}?url=${encodeURIComponent(e)}`).then(e=>e.json()).then(e=>{!t&&e!=null&&e.success&&e.dataUrl&&g(e.dataUrl)}).catch(()=>{}).finally(()=>{t||v(!1)}),()=>{t=!0}},[e]),(0,P.useEffect)(()=>{let e=t;if(!Object.keys(e).some(e=>[`WHITE`,`HOR_PL`,`UV`,`CROSS_PL`,`BROWN`,`ERYTHROID`].includes(e))){b({wrinkle:null,spot:null,redness:null,hasData:!1});return}let n=!1;return C(!0),b({wrinkle:null,spot:null,redness:null,hasData:!1}),(async()=>{let[t,r,i,a,o,s]=await Promise.all([e.WHITE?Ht(e.WHITE):Promise.resolve(null),e.HOR_PL?Ht(e.HOR_PL):Promise.resolve(null),e.UV?Ht(e.UV):Promise.resolve(null),e.CROSS_PL?Ht(e.CROSS_PL):Promise.resolve(null),e.BROWN?Ht(e.BROWN):Promise.resolve(null),e.ERYTHROID?Ht(e.ERYTHROID):Promise.resolve(null)]);if(n)return;let c=null,l=null,u=null,d=t||r||i;if(!d){b({wrinkle:c,spot:l,redness:u,hasData:!1}),C(!1);return}let f=Math.min(1,Mt/Math.max(d.naturalWidth,d.naturalHeight)),p=Math.round(d.naturalWidth*f),m=Math.round(d.naturalHeight*f),h=e=>{if(!e)return null;let{data:t}=It(e,Mt);return t},g=h(t),_=h(r),v=h(i),y=h(o),x=h(a),S=h(s);if(_){let e=g||_;if(c=G(e,_,p,m),x){let t=G(e,x,p,m),n=new Float32Array(c.data.length);for(let e=0;e<n.length;e++)n[e]=Math.min(1,c.data[e]*.7+t.data[e]*.3);c={data:n,W:p,H:m}}}(v||y)&&(l=Rt(v,y,p,m)),S?u=zt(S,p,m):x&&(u=zt(x,p,m)),n||(b({wrinkle:c,spot:l,redness:u,hasData:!!(c||l||u)}),C(!1))})(),()=>{n=!0}},[t==null?void 0:t.WHITE,t==null?void 0:t.HOR_PL,t==null?void 0:t.UV,t==null?void 0:t.CROSS_PL,t==null?void 0:t.BROWN,t==null?void 0:t.ERYTHROID]);let ce=(0,P.useCallback)(()=>{let e=ee.current;if(!e||!h)return;let t=new Image;t.onload=()=>{let n=Math.min(1,H/Math.max(t.naturalWidth,t.naturalHeight)),r=Math.round(t.naturalWidth*n),i=Math.round(t.naturalHeight*n);e.width=r,e.height=i;let a=e.getContext(`2d`);if(!a)return;a.drawImage(t,0,0,r,i);let o=j/10,s=se/10,c=Math.max(0,Math.min(1,ae/100*.4+o*.6-s*.5)),l=Math.max(0,Math.min(1,oe/100*.4+o*.6-s*.5)),u=Math.max(0,Math.min(1,A/100*.35+o*.2-s*.25));if(y.wrinkle&&c>.02){let e=a.getImageData(0,0,r,i),t=e.data;for(let e=0;e<i;e++)for(let n=0;n<r;n++){let a=e*r+n<<2,o=Pt(y.wrinkle,n,e,r,i)*c;o<.02||(t[a]=Math.max(0,t[a]-Math.round(o*70)),t[a+1]=Math.max(0,t[a+1]-Math.round(o*58)),t[a+2]=Math.max(0,t[a+2]-Math.round(o*42)))}a.putImageData(e,0,0)}if(y.spot&&l>.02){let e=a.getImageData(0,0,r,i),t=e.data;for(let e=0;e<i;e++)for(let n=0;n<r;n++){let a=e*r+n<<2,o=Pt(y.spot,n,e,r,i)*l;o<.02||(t[a]=Math.min(255,t[a]+Math.round(o*45)),t[a+1]=Math.max(0,t[a+1]-Math.round(o*22)),t[a+2]=Math.max(0,t[a+2]-Math.round(o*35)))}a.putImageData(e,0,0)}if(y.redness&&u>.02){let e=a.getImageData(0,0,r,i),t=e.data;for(let e=0;e<i;e++)for(let n=0;n<r;n++){let a=e*r+n<<2,o=Pt(y.redness,n,e,r,i)*u;o<.02||(t[a]=Math.min(255,t[a]+Math.round(o*40)),t[a+1]=Math.max(0,t[a+1]-Math.round(o*10)),t[a+2]=Math.max(0,t[a+2]-Math.round(o*10)))}a.putImageData(e,0,0)}if(j>=2){let e=Math.min(20,j*1.8),t=a.getImageData(0,0,r,i),n=t.data,o=271828182,s=()=>(o=Math.imul(1664525,o)+1013904223>>>0,o/4294967296);for(let t=0;t<n.length;t+=4){let r=(s()-.5)*e;n[t]=Math.max(0,Math.min(255,n[t]+r)),n[t+1]=Math.max(0,Math.min(255,n[t+1]+r*.82)),n[t+2]=Math.max(0,Math.min(255,n[t+2]+r*.6))}a.putImageData(t,0,0)}},t.src=h},[h,p,y,ae,oe,A,j,se]);(0,P.useEffect)(()=>{ce()},[ce]);let le=(0,P.useMemo)(()=>{if(j>0){let e=Math.min(.28,j*.028).toFixed(3);return`contrast(${(1+j*.016).toFixed(3)}) brightness(${Math.max(.74,1-j*.015).toFixed(3)}) sepia(${e}) saturate(${Math.max(.62,1-j*.019).toFixed(3)})`}return se>0?`brightness(${Math.min(1.1,1+se*.01).toFixed(3)}) saturate(${Math.min(1.12,1+se*.012).toFixed(3)}) contrast(${Math.max(.9,1-se*.01).toFixed(3)})`:`none`},[j,se]);if(!e)return null;let ue=p<0,M=p===0,de=M?`Condición Actual`:ue?`Con ${se} año${se===1?``:`s`} de tratamiento`:`En ${j} año${j===1?``:`s`} sin tratamiento`,fe=M?`#eab308`:ue?`#10b981`:`#ef4444`,pe=M?`rgba(234,179,8,0.15)`:ue?`rgba(16,185,129,0.15)`:`rgba(239,68,68,0.15)`,me=Vt((w||ne||30)+p),he=ie?M?ie.currentCopy:ue?ie.nursingCopy:ie.agingCopy:M?`No hay suficientes métricas para estimar una condición dominante.`:ue?`Proyección de mejora con cuidado profesional continuo.`:`Proyección de envejecimiento natural año a año.`,ge=ie?`${ie.label}${E[1]?` + ${E[1].label}`:``}`:`Condición balanceada`;return(0,B.jsxs)(x,{sx:{width:`100%`},children:[(0,B.jsx)(x,{sx:{display:`flex`,justifyContent:`center`,mb:{xs:1,sm:2}},children:(0,B.jsx)(O,{label:de,sx:{bgcolor:pe,color:fe,fontWeight:700,fontSize:{xs:`0.75rem`,sm:`0.95rem`},height:{xs:28,sm:36},border:`1px solid ${fe}`}})}),(0,B.jsx)(x,{sx:{display:`flex`,justifyContent:`center`,mb:{xs:1,sm:2}},children:(0,B.jsxs)(x,{sx:{position:`relative`,width:{xs:`62%`,sm:360,md:500},borderRadius:3,overflow:`hidden`,border:`2px solid ${fe}`,boxShadow:`0 0 20px ${fe}40`,transition:`border-color 0.3s,box-shadow 0.3s`,bgcolor:`#09050B`,flexShrink:0},children:[(0,B.jsx)(x,{component:`img`,src:e,alt:i||`Predicción`,sx:{width:`100%`,height:`auto`,display:`block`,visibility:h?`hidden`:`visible`,position:h?`absolute`:`relative`,inset:0}}),h&&(0,B.jsx)(x,{ref:ee,component:`canvas`,sx:{width:`100%`,height:`auto`,display:`block`,filter:le,transition:`filter 0.25s ease`}}),_&&!h&&(0,B.jsx)(x,{sx:{position:`absolute`,inset:0,display:`flex`,alignItems:`center`,justifyContent:`center`,bgcolor:`rgba(0,0,0,0.35)`},children:(0,B.jsx)(te,{size:28,sx:{color:`#fff`}})}),S&&h&&(0,B.jsxs)(x,{sx:{position:`absolute`,bottom:46,left:`50%`,transform:`translateX(-50%)`,bgcolor:`rgba(0,0,0,0.65)`,backdropFilter:`blur(6px)`,borderRadius:2,px:1.5,py:.4,display:`flex`,alignItems:`center`,gap:.8},children:[(0,B.jsx)(te,{size:10,sx:{color:`#A0227D`}}),(0,B.jsx)(N,{sx:{color:`#fff`,fontSize:`0.65rem`},children:`Analizando imágenes multiespectrales…`})]}),(0,B.jsxs)(x,{sx:{position:`absolute`,top:{xs:8,sm:12},left:{xs:8,sm:12},maxWidth:`76%`,bgcolor:`rgba(0,0,0,0.70)`,backdropFilter:`blur(8px)`,borderRadius:2,px:{xs:1,sm:1.5},py:{xs:.5,sm:.9},border:`1px solid ${fe}`},children:[(0,B.jsx)(N,{sx:{color:`#F9A8D4`,fontSize:{xs:`0.58rem`,sm:`0.68rem`},fontWeight:800,textTransform:`uppercase`,letterSpacing:.6},children:`Condición dominante`}),(0,B.jsx)(N,{sx:{color:`#FFFFFF`,fontSize:{xs:`0.70rem`,sm:`0.82rem`},fontWeight:700,lineHeight:1.25},children:ge})]}),(0,B.jsx)(x,{sx:{position:`absolute`,bottom:{xs:8,sm:12},right:{xs:8,sm:12},bgcolor:`rgba(0,0,0,0.72)`,backdropFilter:`blur(8px)`,borderRadius:2,px:{xs:1,sm:2},py:{xs:.4,sm:.75},border:`1px solid ${fe}`},children:(0,B.jsxs)(N,{sx:{color:`#fff`,fontSize:{xs:`0.65rem`,sm:`0.8rem`},fontWeight:600},children:[`Edad proyectada:`,` `,(0,B.jsxs)(`span`,{style:{color:fe,fontWeight:800},children:[me,` años`]})]})})]})}),E.length>0&&(0,B.jsx)(k,{direction:`row`,spacing:.5,justifyContent:`center`,flexWrap:`wrap`,useFlexGap:!0,sx:{mt:{xs:1,sm:2},px:{xs:1,sm:2},maxWidth:{xs:`68%`,sm:500,md:720},mx:`auto`},children:E.map(e=>(0,B.jsx)(O,{label:`${e.label} ${Math.round(e.severity)}/100`,size:`small`,sx:{bgcolor:`${e.color}22`,color:e.color,border:`1px solid ${e.color}`,fontWeight:700,fontSize:{xs:`0.65rem`,sm:`0.8rem`}}},e.id))}),(0,B.jsx)(x,{sx:{px:{xs:1,sm:4},mt:{xs:1.5,sm:3},maxWidth:{xs:`68%`,sm:380,md:500},mx:`auto`},children:(0,B.jsx)(Te,{value:p,onChange:(e,t)=>m(t),min:-10,max:10,step:1,marks:[{value:-10,label:`-10a`},{value:-5,label:`-5a`},{value:0,label:`Hoy`},{value:5,label:`+5a`},{value:10,label:`+10a`}],valueLabelDisplay:`auto`,valueLabelFormat:e=>e<0?`Mejora ${Math.abs(e)} año${Math.abs(e)===1?``:`s`}`:e>0?`Envejece ${e} año${e===1?``:`s`}`:`Estado actual`,sx:{color:V,"& .MuiSlider-track":{background:p<0?`linear-gradient(to right,#10b981,#eab308)`:p>0?`linear-gradient(to right,#eab308,#ef4444)`:V},"& .MuiSlider-rail":{background:`linear-gradient(to right,#10b981,#eab308 50%,#ef4444)`,opacity:.4},"& .MuiSlider-thumb":{width:24,height:24,bgcolor:`#fff`,border:`3px solid ${fe}`,boxShadow:`0 0 10px ${fe}60`,"&:hover":{boxShadow:`0 0 16px ${fe}80`}},"& .MuiSlider-markLabel":{color:`#9CA3AF`,fontSize:`0.72rem`},"& .MuiSlider-mark":{bgcolor:`rgba(255,255,255,0.3)`}}})}),(0,B.jsxs)(k,{direction:`row`,spacing:{xs:.5,sm:2},justifyContent:`center`,sx:{mt:{xs:1,sm:2}},children:[(0,B.jsxs)(x,{sx:{textAlign:`center`,flex:1},children:[(0,B.jsx)(N,{sx:{color:`#10b981`,fontSize:{xs:`0.62rem`,sm:`0.75rem`},fontWeight:700},children:`← TRAT.`}),(0,B.jsx)(N,{sx:{color:`#9CA3AF`,fontSize:{xs:`0.58rem`,sm:`0.7rem`},display:{xs:`none`,sm:`block`}},children:`Cuidado profesional`})]}),(0,B.jsxs)(x,{sx:{textAlign:`center`,flex:1},children:[(0,B.jsx)(N,{sx:{color:`#eab308`,fontSize:{xs:`0.62rem`,sm:`0.75rem`},fontWeight:700},children:`ACTUAL`}),(0,B.jsx)(N,{sx:{color:`#9CA3AF`,fontSize:{xs:`0.58rem`,sm:`0.7rem`},display:{xs:`none`,sm:`block`}},children:`Estado presente`})]}),(0,B.jsxs)(x,{sx:{textAlign:`center`,flex:1},children:[(0,B.jsx)(N,{sx:{color:`#ef4444`,fontSize:{xs:`0.62rem`,sm:`0.75rem`},fontWeight:700},children:`ENVEJ. →`}),(0,B.jsx)(N,{sx:{color:`#9CA3AF`,fontSize:{xs:`0.58rem`,sm:`0.7rem`},display:{xs:`none`,sm:`block`}},children:`Sin tratamiento`})]})]}),(0,B.jsx)(N,{sx:{color:`#9CA3AF`,fontSize:{xs:`0.70rem`,sm:`0.78rem`},textAlign:`center`,mt:{xs:1,sm:2},px:{xs:1,sm:3},lineHeight:1.5},children:he}),(0,B.jsxs)(N,{sx:{color:`#D0B8C8`,fontSize:{xs:`0.65rem`,sm:`0.74rem`},textAlign:`center`,mt:1,px:{xs:1,sm:3},lineHeight:1.5},children:[`Predicción generada analizando las `,Object.keys(t).length||`imágenes`,` fotos reales del multispectro de la paciente (UV → manchas · HOR_PL/CROSS_PL → arrugas/textura · ERYTHROID → rojez).`]}),D.length>0&&(0,B.jsxs)(N,{sx:{color:`#D0B8C8`,fontSize:{xs:`0.65rem`,sm:`0.74rem`},textAlign:`center`,mt:1,px:{xs:1,sm:3},lineHeight:1.5},children:[`Fuentes activas: `,D.join(`, `),`.`]})]})}function Wt(e){let{children:t,value:n,index:r,...i}=e;return(0,B.jsx)(`div`,{role:`tabpanel`,hidden:n!==r,...i,children:n===r&&(0,B.jsx)(x,{sx:{py:3},children:t})})}var Gt=[`I`,`II`,`III`,`IV`,`V`],q=`#A0227D`,Kt=`#7B1A60`,qt=`#F8E8F3`,Jt={1e3:{overlayType:`HEATMAP`,overlayColor:`gradient`,category:`profundas`},1001:{overlayType:`HEATMAP`,overlayColor:`gradient`,category:`profundas`},1003:{overlayType:`LINES`,overlayColor:`#FFD700`,category:`superficie`},1004:{overlayType:`LINES`,overlayColor:`#4169E1`,category:`superficie`},1006:{overlayType:`NONE`,overlayColor:`transparent`,category:`superficie`},1007:{overlayType:`SPOTS`,overlayColor:`#9333EA`,category:`superficie`},1008:{overlayType:`SPOTS`,overlayColor:`#8B4513`,category:`superficie`},1010:{overlayType:`DOTS`,overlayColor:`#FF0000`,category:`superficie`},1012:{overlayType:`HEATMAP`,overlayColor:`gradient`,category:`superficie`},1014:{overlayType:`NONE`,overlayColor:`transparent`,category:`superficie`},1015:{overlayType:`NONE`,overlayColor:`transparent`,category:`superficie`}},Yt={WHITE:{label:`Luz Natural`,description:`Muestra color, arrugas y textura natural`,fullExplanation:`Muestra color, arrugas y textura bajo luz natural suave. Revela características visibles a simple vista.`},HOR_PL:{label:`Polarizada Horizontal`,description:`Observa poros, sebo y planitud de la piel`,fullExplanation:`Observa poros, secreción de sebo y planitud de la piel. Detecta brillo y falta de uniformidad.`},CROSS_PL:{label:`Polarizada Cruzada`,description:`Detecta problemas profundos y acné`,fullExplanation:`Detecta problemas profundos bajo la epidermis: microvasos y acné. Mejora visualización de daño dérmico.`},UV:{label:`Ultravioleta`,description:`Revela manchas de pigmento profundas`,fullExplanation:`Revela manchas profundas de pigmento, daño solar oculto y pigmentación subsuperficial.`},WOOD:{label:`Luz de Wood`,description:`Detecta hongos y pigmentación profunda`,fullExplanation:`Iluminación ultravioleta especial que detecta infecciones fúngicas, pigmentación profunda y alteraciones del tono de piel no visibles a simple vista.`},BLUE:{label:`Luz Azul`,description:`Resalta bacterias y porfirina`,fullExplanation:`Resalta la presencia de bacterias, porfirina y microorganismos en los poros. Útil para evaluar niveles de acné bacteriano.`},HEAT:{label:`Termografía`,description:`Mapa de temperatura facial`,fullExplanation:`Genera un mapa térmico del rostro que revela zonas de inflamación, circulación activa y posibles irritaciones.`},ERYTHROID:{label:`Eritema`,description:`Detecta enrojecimiento e inflamación`,fullExplanation:`Detecta zonas de enrojecimiento vascular, rosácea e inflamación bajo la superficie de la piel.`},BLACK:{label:`Luz Negra`,description:`Revela pigmentación oculta`,fullExplanation:`Muestra pigmentación invisible al ojo humano, revelando daño solar acumulado y manchas en formación.`},BROWN:{label:`Pigmento Marrón`,description:`Distribución de melanina`,fullExplanation:`Aísla y visualiza la distribución de melanina en la piel, mostrando hiperpigmentación y melasma.`}},Xt=[{id:`WHITE`,label:`Luz Natural`,gplx:`WHITE`,tags:[`Poro`,`Puntos Negros`,`Textura`],description:`Muestra color, arrugas y textura bajo luz natural`},{id:`HOR_PL`,label:`Polarizada Horizontal`,gplx:`HOR_PL`,tags:[`Arrugas`,`Textura`,`Contraste`],description:`Observa poros, sebo y planitud de la piel`},{id:`CROSS_PL`,label:`Polarizada Cruzada`,gplx:`CROSS_PL`,tags:[`Acné`,`Enrojecimiento`,`Vasos`],description:`Detecta problemas profundos bajo la epidermis`},{id:`UV`,label:`Ultravioleta`,gplx:`UV`,tags:[`Manchas`,`Pigmento UV`,`Daño Solar`],description:`Revela manchas de pigmento profundas`}],Zt={Arrugas:{name:`Arrugas`,overlayType:`LINES`,overlayColor:`#FFD700`,overlayDesc:`Líneas amarillas muestran arrugas detectadas`,tags:[`Arrugas`,`Textura`,`Contraste`],products:[{id:1,name:`Sérum Retinol Rejuvenecedor`,description:`Reduce líneas finas y arrugas profundas con retinol puro al 1%`,rating:4.8},{id:2,name:`Crema Anti-Arrugas Intensiva`,description:`Rellena arrugas y mejora firmeza con péptidos avanzados`,rating:4.9},{id:3,name:`Mascarilla Lifting Express`,description:`Efecto lifting inmediato con ácido hialurónico de alto peso molecular`,rating:4.7},{id:4,name:`Contorno de Ojos Especializado`,description:`Elimina primeras líneas de expresión en contorno de ojos`,rating:4.6}]},"Mancha de color":{name:`Mancha de color`,overlayType:`NONE`,overlayColor:`transparent`,overlayDesc:`Imagen natural sin overlay`,tags:[`Manchas`,`Pigmento superficial`],products:[{id:5,name:`Sérum Despigmentante`,description:`Reduce manchas superficiales con vitamina C y niacinamida`,rating:4.5},{id:6,name:`Crema Iluminadora`,description:`Unifica el tono de la piel con extractos naturales`,rating:4.4},{id:7,name:`Tratamiento Aclarante Nocturno`,description:`Fórmula intensiva con ácido kójico para manchas`,rating:4.6},{id:8,name:`Protector Solar Despigmentante SPF 50`,description:`Previene nuevas manchas mientras protege`,rating:4.8}]},Poro:{name:`Poro`,overlayType:`DOTS`,overlayColor:`#FF0000`,overlayDesc:`Puntos rojos indican poros dilatados detectados`,tags:[`Poro`,`Puntos Negros`,`Textura`],products:[{id:9,name:`Tónico Regulador de Poros`,description:`Minimiza poros dilatados con extracto de hamamelis`,rating:4.7},{id:10,name:`Mascarilla Purificante de Arcilla`,description:`Limpia poros profundamente y reduce su apariencia`,rating:4.6},{id:11,name:`Sérum Matificante`,description:`Controla sebo y refina textura con niacinamida`,rating:4.8},{id:12,name:`Crema Gel Oil-Free`,description:`Hidratación ligera que no obstruye poros`,rating:4.5}]},Acné:{name:`Acné`,overlayType:`HEATMAP`,overlayColor:`gradient`,overlayDesc:`Mapa de calor muestra intensidad de acné (verde bajo, rojo alto)`,tags:[`Acné`,`Acné UV`,`Diagrama termodinámico`],products:[{id:13,name:`Limpiador Anti-Acné`,description:`Elimina bacterias y exceso de grasa con ácido salicílico`,rating:4.6},{id:14,name:`Tónico Salicílico 2%`,description:`Desobstruye poros y previene brotes`,rating:4.7},{id:15,name:`Sérum Anti-Acné con Niacinamida`,description:`Reduce inflamación y marcas post-acné`,rating:4.8},{id:16,name:`Crema Reparadora Post-Acné`,description:`Acelera cicatrización y previene marcas`,rating:4.5}]},Manchas:{name:`Manchas UV`,overlayType:`SPOTS`,overlayColor:`#9333EA`,overlayDesc:`Manchas moradas indican daño UV profundo`,tags:[`Manchas`,`Pigmento UV`,`Daño Solar`],products:[{id:17,name:`Protector Solar SPF 50+ UVA/UVB`,description:`Máxima protección contra rayos UV`,rating:4.9},{id:18,name:`Sérum Despigmentante UV`,description:`Reduce manchas profundas con tranexámico`,rating:4.7},{id:19,name:`Crema Reparadora Nocturna`,description:`Repara daño solar con retinol y vitamina C`,rating:4.6},{id:20,name:`Tratamiento Intensivo Despigmentante`,description:`Fórmula profesional para manchas resistentes`,rating:4.8}]},Pigmento:{name:`Pigmento`,overlayType:`SPOTS`,overlayColor:`#8B4513`,overlayDesc:`Manchas marrones indican acumulación de melanina`,tags:[`Pigmento`,`Melanina`,`Hiperpigmentación`],products:[{id:21,name:`Sérum Despigmentante Avanzado`,description:`Reduce pigmentación con ácido kójico y arbutina`,rating:4.6},{id:22,name:`Crema Reguladora de Melanina`,description:`Controla producción excesiva de melanina`,rating:4.5},{id:23,name:`Exfoliante Químico Suave`,description:`Renueva piel y elimina células pigmentadas`,rating:4.7},{id:24,name:`Protector Solar Anti-Manchas SPF 50`,description:`Previene nueva pigmentación`,rating:4.8}]},Sensibilidad:{name:`Sensibilidad`,overlayType:`NONE`,overlayColor:`transparent`,overlayDesc:`Imagen natural - sensibilidad no visible con overlay`,tags:[`Sensibilidad`,`Enrojecimiento`,`Barrera cutánea`],products:[{id:25,name:`Crema Calmante Intensiva`,description:`Alivia rojeces e irritación con centella asiática`,rating:4.8},{id:26,name:`Sérum Reparador de Barrera`,description:`Fortalece barrera cutánea con ceramidas`,rating:4.7},{id:27,name:`Limpiador Ultra Suave`,description:`Sin sulfatos ni fragancias, para piel sensible`,rating:4.6},{id:28,name:`Agua Termal Calmante`,description:`Calma instantáneamente la piel reactiva`,rating:4.5}]},"Sebo t":{name:`Sebo`,overlayType:`HEATMAP`,overlayColor:`gradient`,overlayDesc:`Mapa de calor muestra zonas con mayor producción de sebo`,tags:[`Sebo`,`Grasa`,`Zona T`],products:[{id:29,name:`Limpiador Regulador de Sebo`,description:`Controla exceso de grasa sin resecar`,rating:4.7},{id:30,name:`Tónico Matificante`,description:`Reduce brillo y regula producción de sebo`,rating:4.6},{id:31,name:`Sérum Oil-Control`,description:`Efecto mate duradero con niacinamida`,rating:4.8},{id:32,name:`Hidratante Gel Matificante`,description:`Hidratación ligera sin grasa`,rating:4.7}]}},Qt={D:{code:`D`,name:`Seca`,fullName:`Seca (Dry)`,icon:`🏜️`,color:`#8B4513`,description:`Piel con baja producción de sebo, puede sentirse tirante y áspera.`,characteristics:[`Textura áspera`,`Sensación de tirantez`,`Descamación visible`,`Poca producción de sebo`,`Propensa a irritación`],carePoints:[`Hidratación profunda diaria`,`Evitar limpiadores fuertes`,`Usar serums hidratantes`,`Mascarillas humectantes 2x semana`,`Evitar exfoliación frecuente`],morningRoutine:[`Limpiador suave sin sulfatos`,`Agua termal o tónico hidratante`,`Sérum hialurónico`,`Crema hidratante enriquecida`,`Protector solar SPF 30+`],nightRoutine:[`Limpiador suave`,`Agua termal`,`Sérum hidratante`,`Crema nutritiva`,`Aceite facial (opcional)`]},O:{code:`O`,name:`Oleosa`,fullName:`Oleosa (Oily)`,icon:`💧`,color:`#FFD700`,description:`Piel con exceso de producción de sebo, tendencia a brillo y poros dilatados.`,characteristics:[`Brillo excesivo`,`Poros dilatados`,`Propensa a acné`,`Textura irregular`,`Sebo abundante`],carePoints:[`Limpieza 2x día`,`Productos oil-free`,`Exfoliación 2x semana`,`Máscaras purificantes`,`Protección solar mattificante`],morningRoutine:[`Limpiador espumante`,`Tónico regulador sebo`,`Sérum matificante`,`Crema gel oil-free`,`Protector solar SPF 30+`],nightRoutine:[`Limpiador purificante`,`Tónico regulador`,`Sérum detoxificante`,`Crema ligera`,`Mascarilla arcilla (2-3x sem)`]},S:{code:`S`,name:`Sensible`,fullName:`Sensible (Sensitive)`,icon:`⚠️`,color:`#FF69B4`,description:`Piel reactiva, propensa a enrojecimiento e irritación.`,characteristics:[`Enrojecimiento fácil`,`Reacción a productos`,`Picazón o ardor`,`Inflamación`,`Barrera débil`],carePoints:[`Evitar irritantes`,`Productos hipoalergénicos`,`Cambios graduales`,`Patch test siempre`,`Estrés y dieta afectan`],morningRoutine:[`Limpiador muy suave`,`Agua tibia (no caliente)`,`Tónico calmante`,`Sérum calmante`,`Crema hidratante`,`Protector solar mineral`],nightRoutine:[`Limpiador muy suave`,`Agua termal calmante`,`Sérum calmante`,`Crema reconfortante`,`Evitar exfoliantes`]},P:{code:`P`,name:`Pigmentada`,fullName:`Pigmentada (Pigmented)`,icon:`🎨`,color:`#8B4513`,description:`Piel con tendencia a hiperpigmentación y manchas oscuras.`,characteristics:[`Manchas oscuras`,`Hiperpigmentación`,`Tono desigual`,`Propensa a manchas`,`Daño solar visible`],carePoints:[`Protección solar SPF 50+`,`Ingredientes despigmentantes`,`Evitar exposición UV`,`Tratamientos profesionales`,`Consistencia en rutina`],morningRoutine:[`Limpiador suave`,`Tónico equilibrador`,`Sérum despigmentante`,`Crema hidratante`,`Protector solar SPF 50+`],nightRoutine:[`Limpiador`,`Tónico`,`Sérum vitamina C`,`Crema reparadora`,`Tratamiento despigmentante`]},W:{code:`W`,name:`Arrugas`,fullName:`Con Arrugas (Wrinkled)`,icon:`👵`,color:`#A9A9A9`,description:`Piel con signos visibles de envejecimiento y líneas de expresión.`,characteristics:[`Pérdida de elasticidad`,`Líneas de expresión`,`Flacidez`,`Sequedad aumentada`,`Falta de luminosidad`],carePoints:[`Retinol o retinoide`,`Péptidos y colágeno`,`Hidratación intensiva`,`Protección solar diaria`,`Contorno de ojos`],morningRoutine:[`Limpiador suave`,`Tónico reafirmante`,`Sérum antienvejecimiento`,`Crema con péptidos`,`Contorno de ojos`,`Protector solar SPF 30+`],nightRoutine:[`Limpiador`,`Tónico`,`Sérum reafirmante`,`Crema anti-arrugas`,`Contorno de ojos`,`Tratamiento con retinol`]},N:{code:`N`,name:`Normal`,fullName:`Normal`,icon:`✨`,color:`#90EE90`,description:`Piel equilibrada sin problemas significativos.`,characteristics:[`Equilibrio perfecto`,`Poros normales`,`Textura uniforme`,`Sin problemas visibles`,`Luminosidad natural`],carePoints:[`Mantener el equilibrio`,`Rutina simple pero completa`,`Protección solar diaria`,`Ajustar según estaciones`,`Prevención es clave`],morningRoutine:[`Limpiador suave`,`Tónico equilibrador`,`Sérum hidratante`,`Crema diaria`,`Protector solar SPF 30+`],nightRoutine:[`Limpiador`,`Tónico`,`Sérum nutritivo`,`Crema nocturna`,`Mascarilla 1x semana`]},R:{code:`R`,name:`Resistente`,fullName:`Resistente (Resistant)`,icon:`💪`,color:`#4169E1`,description:`Piel resistente a irritaciones y con barrera saludable.`,characteristics:[`Tolerancia alta`,`Recuperación rápida`,`Pocos problemas`,`Adaptabilidad`,`Barrera fuerte`],carePoints:[`Rutina simple pero efectiva`,`Puede tolerar activos potentes`,`Protección solar importante`,`Mantener equilibrio`,`Prevención de daño`],morningRoutine:[`Limpiador efectivo`,`Tónico`,`Sérum activo`,`Crema ligera`,`Protector solar SPF 30+`],nightRoutine:[`Limpiador`,`Tónico`,`Sérum activo`,`Crema nutritiva`,`Tratamientos específicos`]},T:{code:`T`,name:`Firme`,fullName:`Firme (Tight)`,icon:`🔒`,color:`#32CD32`,description:`Piel con buena elasticidad y textura uniforme.`,characteristics:[`Elasticidad excelente`,`Sin arrugas profundas`,`Tono uniforme`,`Textura suave`,`Aspecto juvenil`],carePoints:[`Prevención es prioridad`,`Protección solar estricta`,`Mantener hidratación`,`Antioxidantes regularmente`,`Cuidado preventivo`],morningRoutine:[`Limpiador suave`,`Tónico`,`Sérum antioxidante`,`Crema ligera`,`Protector solar SPF 50+`],nightRoutine:[`Limpiador`,`Tónico`,`Sérum preventivo`,`Crema nutritiva`,`Mascarilla preventiva`]}};function J(e,...t){console.log(`[RECOMMENDATIONS:${e}]`,...t)}var Y=e=>e.normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).toLowerCase(),X=e=>{if(typeof e==`number`&&Number.isFinite(e))return e;if(typeof e==`string`){let t=parseFloat(e.replace(`%`,``).trim());if(!isNaN(t))return t}return null},$t=e=>/^https?:\/\//i.test(e.trim()),en=e=>{if(!e||typeof e!=`object`)return[];let t=[],n=[{value:e,path:``}],r=new Set;for(;n.length>0;){let e=n.pop();if(!e||!e.value||typeof e.value!=`object`)continue;let i=e.value;if(!r.has(i)){if(r.add(i),Array.isArray(e.value)){e.value.forEach((r,i)=>{let a=e.path?`${e.path}.${i}`:`${i}`;t.push({path:a,value:r}),r&&typeof r==`object`&&n.push({value:r,path:a})});continue}Object.entries(e.value).forEach(([r,i])=>{let a=e.path?`${e.path}.${r}`:r;t.push({path:a,value:i}),i&&typeof i==`object`&&n.push({value:i,path:a})})}}return t},tn=`AGREGADOS`,nn=e=>e!==`PERSONALIZADA`,rn=e=>({BASICA:e(),RECOMENDADA:e()}),an=new Map([[`1001`,`Limpieza`],[`1002`,`Control de grasa`],[`1003`,`Minimizador de poros`],[`1004`,`Rehidratación`],[`1005`,`Hidratación`],[`1007`,`Iluminación`],[`1009`,`Protector solar`],[`1010`,`Rejuvenecimiento de la piel`],[`1011`,`Inyección de oxígeno`],[`1014`,`Anti edad`],[`1015`,`Reparación`],[`1016`,`Calmante`],[`1017`,`Disipar el acné`],[`1021`,`Antioxidación`],[`1026`,`Control de sebo`],[`1027`,`Corrección de tono`],[`1028`,`Tonificador`],[`1029`,`Prevención`],[`1030`,`Emparejamiento del tono`],[`1031`,`Profunda hidratación`],[`1032`,`Antinflamatorio`],[`1033`,`Preparador`],[`1034`,`Tratamiento contra el acné`],[`1035`,`Corrector de manchas`],[`1036`,`Exfoliante`]]),on=new Map([[`1000`,`Sebo t`],[`1001`,`Sebo u`],[`1003`,`Arrugas`],[`1004`,`Textura`],[`1005`,`Contraste`],[`1006`,`Mancha de color`],[`1007`,`Manchas UV`],[`1008`,`Pigmento`],[`1010`,`Poros`],[`1011`,`Puntos Negros`],[`1012`,`Acné`],[`1013`,`Acné UV`],[`1014`,`Color de la piel`],[`1015`,`Sensibilidad`],[`1018`,`Porfirina`],[`1021`,`Humedad`],[`1025`,`Protección solar`]]),sn=new Map([[`anti envejecimiento`,`Anti edad`],[`anti edad`,`Anti edad`],[`encogimiento de poros`,`Minimizador de poros`],[`control del aceite`,`Control de sebo`],[`desintoxicacion linfatica`,`Tonificador`],[`disparar acne`,`Disipar el acné`],[`prevension`,`Prevención`],[`prevensión`,`Prevención`],[`subo u`,`Sebo u`],[`sebo t`,`Sebo t`],[`sebo u`,`Sebo u`],[`blanqueamiento`,`Iluminación`],[`mancha palida`,`Emparejamiento del tono`],[`antiinflamatorio`,`Antinflamatorio`],[`anti inflamatorio`,`Antinflamatorio`],[`anti edad `,`Anti edad`]]),cn=e=>String(e||``).normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).toLowerCase().replace(/[^a-z0-9]+/g,` `).trim(),ln=e=>String(e==null?``:e).split(/\||•|,/).map(e=>e.trim()).filter(Boolean),un=e=>sn.get(cn(e))||e.trim(),dn=e=>[...new Set(e.map(un).filter(Boolean))].join(` • `),fn=(e,t,n)=>{let r=ln(e).map(e=>n.get(e)).filter(Boolean);return r.length>0?dn(r):dn(ln(t))},pn=[`cdn.shopify.com/`,`/cdn/shop/files/`,`oss-accelerate.aliyuncs.com/`,`aliyuncs.com/`,`images.unsplash.com/`,`scene7.com/`,`m.media-amazon.com/`,`beautitu.com/`,`wp-content/uploads/`,`finelook.com/cdn/shop/files/`,`cuddluxe.com/cdn/shop/files/`],mn=[`SKIN 1004`,`SKIN1004`,`MEDICUBE`,`TOCOBO`,`BOJ`,`HATHERINE`],hn=e=>{let t=String(e||``).trim();return t?t.startsWith(`data:image/`)?100:/^https?:\/\/.+\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/i.test(t)||/^\/\/.+\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/i.test(t)?95:pn.some(e=>t.includes(e))?85:t.startsWith(`http://`)||t.startsWith(`https://`)||t.startsWith(`//`)?10:-1:-1},gn=e=>hn(e)>=40,_n=(...e)=>{let t=``,n=-1;for(let r of e){let e=String(r||``).trim(),i=hn(e);i>n&&(t=e,n=i)}return n>0?t:``},vn=(e,t)=>{let n=Re(t),r=new Set(mn);n&&(r.add(n),n.includes(` `)&&r.add(n.replace(/\s+/g,``)));let i=new Set;return e.forEach(e=>{let t=Re(e);if(!t)return;i.add(t);let n=t;r.forEach(e=>{e&&(n=n.replace(RegExp(`\\b${e}\\b`,`g`),` `).replace(/\s+/g,` `).trim())}),n&&i.add(n)}),Array.from(i).sort((e,t)=>t.length-e.length)},yn=e=>{let t=[],n=``,r=!1;for(let i=0;i<e.length;i+=1){let a=e[i];if(a===`"`){let t=e[i+1];r&&t===`"`?(n+=`"`,i+=1):r=!r;continue}if(a===`;`&&!r){t.push(n.trim()),n=``;continue}n+=a}return t.push(n.trim()),t.map(e=>e.replace(/^\uFEFF/,``).trim())},bn=e=>{let t=new Map;return e.split(/\r?\n/).map(e=>e.trim()).filter(Boolean).slice(1).forEach(e=>{let n=yn(e),r=n[1],i=n[2],a=n[4],o=n[8];r&&vn([r],i).forEach(e=>{!e||t.has(e)||t.set(e,{imageUrl:a||``,usage:o||``})})}),t},xn=new Map(Object.entries(ze).map(([e,t])=>[Re(e),t])),Sn=bn(et),Z=e=>e==null?``:Y(String(e).trim()),Cn=e=>{if(typeof e!=`string`)return e;let t=e.trim();if(!t)return e;let n=t.startsWith(`{`)||t.startsWith(`[`),r=t.endsWith(`}`)||t.endsWith(`]`);if(!n||!r)return e;try{return JSON.parse(t)}catch(t){return e}},wn=e=>{let t=Cn(e);return Array.isArray(t)?t:t==null||t===``?[]:[t]},Q=(...e)=>{for(let t of e){if(typeof t==`string`){let e=t.trim();if(e)return e;continue}if(typeof t==`number`&&Number.isFinite(t))return String(t)}return``},Tn=e=>{let t=Q(e);return t?t.split(`|`).map(e=>e.trim()).filter(e=>e.length>0):[]},En=e=>{let t=e.map(e=>Z(e)).filter(e=>!!e);return new Set(t)},Dn=e=>{let t=parseInt(String((e==null?void 0:e.dlcfgjz)||``),10);if(!isNaN(t))return Math.max(1,Math.min(5,t));let n=X(e==null?void 0:e.jcz)||0;return n>=80?5:n>=60?4:n>=40?3:n>=20?2:1},On=(e,t)=>{let n=t.map(e=>Y(e)),r=e.filter(e=>{let t=Y((e==null?void 0:e.jcmc)||``);return n.some(e=>t.includes(e))}).map(e=>X(e==null?void 0:e.jcz)).filter(e=>e!==null);return r.length===0?null:r.reduce((e,t)=>e+t,0)/r.length},kn=e=>{let t=[...e].map(e=>({name:String((e==null?void 0:e.jcmc)||``).trim(),value:X(e==null?void 0:e.jcz)||0})).filter(e=>e.name.length>0).sort((e,t)=>t.value-e.value).slice(0,3).map(e=>e.name);return{sensitivity:On(e,[`sensibilidad`,`sensible`]),sebum:On(e,[`sebo`,`grasa`,`oil`]),pigment:On(e,[`pigment`,`mancha`,`uv`]),acne:On(e,[`acne`,`porfirina`,`puntos negros`]),topMetricNames:t}},An=e=>{let t=Dn(e),n=X(e==null?void 0:e.jcz)||0;return t*100+n},jn=e=>{var t,n,r,i;if(!e)return[];let a=[(t=e.api_data)==null?void 0:t.Jdycpgxs,(n=e.api_data)==null?void 0:n.jdycpgxs,(r=e.api_data)==null?void 0:r.items,e.api_data,(i=e.data)==null?void 0:i.Jdycpgxs,e.data];for(let e of a)if(Array.isArray(e))return e.filter(e=>e&&typeof e==`object`).map(e=>({jcmc:Q(e.jcmc,e.Jcmc,e.mc),cjcpgx:Q(e.cjcpgx,e.Cjcpgx),zjcpgx:Q(e.zjcpgx,e.Zjcpgx),gjcpgx:Q(e.gjcpgx,e.Gjcpgx),...e})).filter(e=>e.jcmc.length>0);return[]},Mn=(e,t)=>{let n=Y(e);if(!n)return null;let r=null,i=-1;return t.forEach(e=>{let t=Y(e.jcmc||``);if(!t)return;let a=0;t===n&&(a+=100),(t.includes(n)||n.includes(t))&&(a+=30),a>i&&(r=e,i=a)}),i>0?r:null},Nn=(e,t)=>{if(!e)return{targetCodes:new Set,secondaryCodes:new Set};let n=Tn(e.cjcpgx),r=Tn(e.zjcpgx),i=Tn(e.gjcpgx),a=[],o=[];return t<=2?(a=n,o=[...r]):t===3?(a=r.length>0?r:n,o=[...n,...i]):(a=i.length>0?i:r,o=[...r,...n]),{targetCodes:En(a),secondaryCodes:En(o)}},Pn=(e,t)=>{let n=Cn(e);if(n==null||n===``)return null;if(typeof n==`string`||typeof n==`number`){let e=String(n).trim();return e?{id:e,name:``,description:``,usage:``,rating:4.5,image:``,brand:``,efficacy:``,efficacyCodes:``,indicators:``,indicatorCodes:``,level:``,raw:n}:null}if(typeof n!=`object`)return null;let r=n;return{id:Q(r.id,r.cpxh,r.cpxxkxh,r.productId,r.ProductId,r.cpId,r.cpid,r.xh,r.bh)||String(t+1),name:Q(r.name,r.cpmc,r.ProductName,r.productName,r.title,r.mc),description:Q(r.description,r.cpgx,r.cpms,r.syff,r.summary),usage:Q(r.usage,r.syff,r.Syff),rating:X(r.rating)||4.5,image:Q(r.image,r.ProductImageSlt,r.ProductImage,r.productImage,r.cptp,r.img,r.pic,r.cover),brand:Le(r),efficacy:Q(r.efficacy,r.gxlxMc,r.GxlxMc,r.cjcpgxMc,r.zjcpgxMc,r.gjcpgxMc),efficacyCodes:Q(r.gxlx,r.Gxlx,r.cjcpgx,r.zjcpgx,r.gjcpgx),indicators:Q(r.indicator,r.gszbMc,r.GszbMc),indicatorCodes:Q(r.gszb,r.Gszb),level:Q(r.level,r.cpjbMc,r.cpjb),raw:r}},Fn=(e,t)=>t?{...t,...e,id:e.id||t.id,name:e.name||t.name,description:e.description||t.description,usage:e.usage||t.usage,rating:e.rating||t.rating||4.5,image:e.image||t.image,efficacy:e.efficacy||t.efficacy,efficacyCodes:e.efficacyCodes||t.efficacyCodes,indicators:e.indicators||t.indicators,indicatorCodes:e.indicatorCodes||t.indicatorCodes,level:e.level||t.level,raw:{...t.raw||{},...e.raw||{}}}:e,In=e=>{let t=new Map;return e.forEach(e=>{let n=Z(e.id),r=Z(e.name),i=n||r;!i||t.has(i)||t.set(i,e)}),Array.from(t.values())},Ln=(e,t,n)=>{var r,i,a,o,s;if(!e)return null;let c=n||Le(e);if(c!==`SKIN 1004`)return null;let l=t||Q(e.name,e.cpmc,e.ProductName,e.productName,e.title);if(!l)return null;let u=vn([l,e==null||(r=e.raw)==null?void 0:r.name,e==null||(i=e.raw)==null?void 0:i.cpmc,e==null||(a=e.raw)==null?void 0:a.ProductName,e==null||(o=e.raw)==null?void 0:o.productName,e==null||(s=e.raw)==null?void 0:s.title],c);for(let e of u){let t=xn.get(e);if(t)return t}return null},Rn=(e,t,n)=>{var r,i,a,o,s,c,l,u;if(!e&&!t)return null;let d=n||Le(e||null)||Q(e==null?void 0:e.brand,e==null?void 0:e.bz,e==null?void 0:e.Bz,e==null||(r=e.raw)==null?void 0:r.brand,e==null||(i=e.raw)==null?void 0:i.bz,e==null||(a=e.raw)==null?void 0:a.Bz),f=vn([t,e==null?void 0:e.name,e==null?void 0:e.cpmc,e==null?void 0:e.ProductName,e==null?void 0:e.productName,e==null?void 0:e.title,e==null||(o=e.raw)==null?void 0:o.name,e==null||(s=e.raw)==null?void 0:s.cpmc,e==null||(c=e.raw)==null?void 0:c.ProductName,e==null||(l=e.raw)==null?void 0:l.productName,e==null||(u=e.raw)==null?void 0:u.title],d);for(let e of f){let t=Sn.get(e);if(t)return t}return null},zn=e=>{var t,n,r,i,a,o,s,c;if(Array.isArray(e))return console.log(`[API] extractProductListFromResponse: Response is already an array, count:`,e.length),e;if(!e)return[];let l=[(t=e.api_data)==null?void 0:t.Cpxxks,(n=e.api_data)==null?void 0:n.cpxxks,(r=e.api_data)==null?void 0:r.items,(i=e.api_data)==null?void 0:i.list,(a=e.api_data)==null?void 0:a.rows,(o=e.api_data)==null?void 0:o.data,e.api_data,(s=e.data)==null?void 0:s.items,(c=e.data)==null?void 0:c.rows,e.data,e.result,e.rows,e.list];for(let e of l)if(Array.isArray(e))return console.log(`[API] extractProductListFromResponse: Found array in candidate, count:`,e.length),e;let u=e.api_data&&typeof e.api_data==`object`?e.api_data:typeof e==`object`?e:null;if(!u)return[];for(let e of Object.keys(u))if(Array.isArray(u[e]))return console.log(`[API] extractProductListFromResponse: Found array in key "${e}", count:`,u[e].length),u[e];return console.warn(`[API] extractProductListFromResponse: No array found in response`,e),[]},Bn=(e,t,n=.5)=>{let r=Y(t);J(`FILTER`,`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`),J(`FILTER`,`Buscando productos para métrica: "${t}"`),J(`FILTER`,`Normalizado: "${r}"`),J(`FILTER`,`Total productos en catálogo: ${e.length}`);let i=[];return e.forEach((e,t)=>{let a=Y(e.indicators),o=Y(e.indicatorCodes),s=Y(e.name),c=Y(e.efficacy),l=0,u=[];a===r?(l+=1,u.push(`indicador exacto`)):a.includes(r)?(l+=.8,u.push(`indicador contiene métrica`)):r&&a.includes(r.split(` `)[0])&&(l+=.7,u.push(`indicador contiene palabra clave`)),o.includes(r)&&(l+=.6,u.push(`código indicador coincide`)),s.includes(r)&&(l+=.5,u.push(`nombre contiene métrica`)),c.includes(r)&&(l+=.3,u.push(`eficacia relacionada`)),l>=n&&(i.push({product:e,similarity:l}),J(`FILTER`,`  ✓ [${t}] "${e.name}"`),J(`FILTER`,`     Indicador: "${e.indicators}"`),J(`FILTER`,`     Similitud: ${l.toFixed(2)} - ${u.join(`, `)}`))}),i.sort((e,t)=>t.similarity-e.similarity),J(`FILTER`,`✅ Encontrados ${i.length} productos relevantes`),J(`FILTER`,`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`),i.map(e=>e.product)},Vn=e=>{let t=Y(e),n=[e],r=[];return t.includes(`arruga`)&&(n.push(`arrugas`,`textura`,`envejecimiento`),r.push(`resistencia a las arrugas`,`anti envejecimiento`,`anti - envejecimiento`,`rejuvenecimiento`,`rejuvenecimiento de la piel`,`antiedad`,`anti edad`,`bioretinol`,`retinol`,`peptidos`,`colageno`,`firmeza`,`lifting`,`tensor`,`reafirmante`)),t.includes(`textura`)&&(n.push(`textura`,`humedad`,`arrugas`),r.push(`rehidratacion`,`rehidratación`,`hidratacion`,`hidratación`,`reparacion`,`reparación`,`suavizante`,`acido hialuronico`,`ácido hialurónico`,`hialuronico`,`hialurónico`,`humectante`,`nutritiva`)),t.includes(`sensibil`)&&(n.push(`sensibilidad`,`rojez`,`irritacion`),r.push(`calmante`,`reparacion`,`reparación`,`anti irritacion`,`anti - irritación`,`barrera cutanea`,`barrera cutánea`,`centella`,`ceramidas`,`niacinamida`,`aloe`,`avena`,`proteccion`,`protección`,`suave`)),(t.includes(`pigment`)||t.includes(`mancha`))&&(n.push(`manchas`,`pigmentacion`,`pigmentación`,`color de la piel`),r.push(`blanqueamiento`,`realzar el color de la piel`,`protector solar`,`despigmentante`,`anti manchas`,`anti - manchas`,`vitamina c`,`vitamina C`,`acido kojico`,`ácido kójico`,`niacinamida`,`arbutina`,`luminosidad`,`iluminador`,`uniformidad`,`spf`,`proteccion uv`,`protección UV`)),(t.includes(`acne`)||t.includes(`acné`))&&(n.push(`acne`,`acné`,`sebo`,`poros`,`granos`),r.push(`disipar el acne`,`disipar el acné`,`control del aceite`,`limpieza`,`acido salicilico`,`ácido salicílico`,`salicilico`,`salicílico`,`anti acne`,`anti - acné`,`purificante`,`astringente`,`seboregulador`,`encogimiento de poros`,`antibacteriano`,`niacinamida`,`tea tree`,`arbol de te`,`árbol de té`)),(t.includes(`poro`)||t.includes(`puntos negros`))&&(n.push(`poros`,`textura`,`sebo`,`acne`),r.push(`encogimiento de poros`,`limpieza`,`control del aceite`,`refinador`,`astringente`,`purificante`,`exfoliante`,`limpiador profundo`,`minimizador de poros`,`matificante`,`acido salicilico`,`ácido salicílico`,`niacinamida`)),(t.includes(`sebo`)||t.includes(`grasa`))&&(n.push(`sebo`,`grasa`,`aceite`,`poros`),r.push(`control del aceite`,`equilibrio agua - aceite`,`equilibrio agua aceite`,`limpieza`,`matificante`,`seboregulador`,`purificante`,`astringente`,`control de brillo`,`anti grasa`,`encogimiento de poros`,`niacinamida`,`acido salicilico`,`ácido salicílico`)),t.includes(`porfirina`)&&(n.push(`porfirina`,`acne`,`acné`,`bacteria`),r.push(`limpieza`,`disipar el acne`,`disipar el acné`,`control del aceite`,`antibacteriano`,`purificante`,`acido salicilico`,`ácido salicílico`,`tea tree`,`anti bacterias`)),(t.includes(`humedad`)||t.includes(`hidratacion`))&&(n.push(`humedad`,`hidratacion`,`hidratación`,`textura`),r.push(`rehidratacion`,`rehidratación`,`hidratacion`,`hidratación`,`bloqueo de agua`,`reparacion`,`reparación`,`acido hialuronico`,`ácido hialurónico`,`hialuronico`,`hialurónico`,`humectante`,`nutritiva`,`algas marinas`,`ceramidas`,`glicerina`)),J(`HINTS`,`Métrica: "${e}"`),J(`HINTS`,`  Indicador hints (${n.length}):`,n),J(`HINTS`,`  Eficacia hints (${r.length}):`,r.slice(0,10),`...`),{indicatorHints:n,efficacyHints:r}},Hn=(e,t,n,r,i,a,o,s,c)=>{let l=0,u=[],d=Y((t==null?void 0:t.jcmc)||``),f=Z(e.id),p=Z(e.name),m=Z(t==null?void 0:t.jclx);i.has(f)&&(l+=80,u.push(`+80 referenciado por ID`)),a.has(p)&&(l+=50,u.push(`+50 referenciado por nombre`));let h=Y(`${e.indicators} ${e.indicatorCodes} ${e.name}`),g=Y(`${e.efficacy} ${e.efficacyCodes} ${e.description} ${e.name}`),_=En(Tn(e.efficacyCodes)),v=En(Tn(e.indicatorCodes)),y=Array.from(_).some(e=>o.has(e)),b=Array.from(_).some(e=>s.has(e));y&&(l+=60,u.push(`+60 eficacia objetivo`)),b&&(l+=30,u.push(`+30 eficacia secundaria`)),m&&v.has(m)&&(l+=150,u.push(`+150 código indicador EXACTO`));let x=Y(e.indicators);x===d&&(l+=120,u.push(`+120 indicador EXACTO`)),d&&x.includes(d)&&(l+=80,u.push(`+80 indicador CONTIENE métrica`)),n.forEach(e=>{let t=Y(e);t&&h.includes(t)&&(l+=25,u.push(`+25 hint indicador: "${e}"`))}),r.forEach(e=>{let t=Y(e);t&&g.includes(t)&&(l+=15,u.push(`+15 hint eficacia: "${e}"`))}),d&&Y(e.name).includes(d)&&(l+=20,u.push(`+20 nombre contiene métrica`)),e.image&&(l+=5,u.push(`+5 tiene imagen`)),e.name&&(l+=5,u.push(`+5 tiene nombre`));let S=X(t==null?void 0:t.jcz)||0,C=Y(e.level);S>=75&&(C.includes(`avanz`)||C===`3`)&&(l+=10,u.push(`+10 nivel avanzado para severidad alta`)),S>=45&&S<75&&(C.includes(`inter`)||C===`2`)&&(l+=8,u.push(`+8 nivel intermedio para severidad media`)),S<45&&(C.includes(`prim`)||C===`1`)&&(l+=6,u.push(`+6 nivel primario para severidad baja`));let ee=c.sensitivity!==null&&c.sensitivity>=55,w=c.sebum!==null&&c.sebum>=55,te=c.sebum!==null&&c.sebum<=35,ne=c.pigment!==null&&c.pigment>=55,T=c.acne!==null&&c.acne>=55;return ee&&(/(calmante|reparacion|hidratacion|barrera)/.test(g)&&(l+=12,u.push(`+12 apto para piel sensible`)),/(retinol|acido|aha|bha|lha|exfol)/.test(g)&&(l-=20,u.push(`-20 NO apto para piel sensible`))),w&&/(control del aceite|limpieza|encogimiento de poros|equilibrio agua - aceite)/.test(g)&&(l+=12,u.push(`+12 apto para piel grasa`)),w&&/(bloqueo de agua|aceite facial|muy nutritiva)/.test(g)&&(l-=8,u.push(`-8 NO apto para piel grasa`)),te&&/(rehidratacion|hidratacion|bloqueo de agua|reparacion)/.test(g)&&(l+=12,u.push(`+12 apto para piel seca`)),te&&/(control del aceite|matificante|encogimiento de poros)/.test(g)&&(l-=8,u.push(`-8 NO apto para piel seca`)),ne&&/(blanqueamiento|realzar el color de la piel|protector solar)/.test(g)&&(l+=12,u.push(`+12 apto para pigmentación alta`)),T&&/(disipar el acne|control del aceite|limpieza)/.test(g)&&(l+=12,u.push(`+12 apto para acné alto`)),c.topMetricNames.forEach(e=>{let t=Y(e);t&&h.includes(t)&&(l+=8,u.push(`+8 relevante para "${e}"`))}),l>0&&(J(`SCORE`,`"${e.name}" → ${l} puntos`),J(`SCORE`,`  Indicador: "${e.indicators}"`),J(`SCORE`,`  Razones: ${u.join(`, `)}`)),l},Un=(e,t,n,r,i)=>{let a=(e==null?void 0:e.jcmc)||`Desconocido`,o=(e==null?void 0:e.jcz)||0,s=(e==null?void 0:e.dlcfgjz)||1;J(`MAIN`,`════════════════════════════════════════════════════════`),J(`MAIN`,`🎯 INICIANDO RECOMENDACIÓN`),J(`MAIN`,`   Métrica: "${a}"`),J(`MAIN`,`   Valor: ${o}`),J(`MAIN`,`   Severidad: ${s}/5`),J(`MAIN`,`   Catálogo: ${t.length} productos`),J(`MAIN`,`════════════════════════════════════════════════════════`);let c=t.map((e,t)=>Pn(e,t)).filter(e=>e!==null);J(`MAIN`,`📦 Catálogo normalizado: ${c.length} productos`);let l=new Map,u=new Map;c.forEach(e=>{let t=Z(e.id),n=Z(e.name);t&&!l.has(t)&&l.set(t,e),n&&!u.has(n)&&u.set(n,e)});let d=In([...wn(e==null?void 0:e.RecommandProjects),...wn(e==null?void 0:e.ProductAll),...wn(e==null?void 0:e.ProductOne),...wn(e==null?void 0:e.ProductTwo),...wn(e==null?void 0:e.ProductThree)].map((e,t)=>{let n=Pn(e,t);if(!n)return null;let r=l.get(Z(n.id))||null,i=u.get(Z(n.name))||null;return Fn(n,r||i)}).filter(e=>e!==null));J(`MAIN`,`📌 Productos API (RecommandProjects): ${d.length}`),d.length>0&&d.forEach((e,t)=>{J(`MAIN`,`   ${t+1}. "${e.name}"`)});let f=new Set(d.map(e=>Z(e.id)).filter(e=>!!e)),p=new Set(d.map(e=>Z(e.name)).filter(e=>!!e)),m=Dn(e),h=kn(r),g=Mn((e==null?void 0:e.jcmc)||``,n),{targetCodes:_,secondaryCodes:v}=Nn(g,m);J(`MAIN`,`📋 Regla encontrada: ${g?g.jcmc:`ninguna`}`),J(`MAIN`,`   Target codes: ${Array.from(_).join(`, `)||`ninguno`}`),J(`MAIN`,`   Secondary codes: ${Array.from(v).join(`, `)||`ninguno`}`);let y=Bn(c,a,.5);J(`MAIN`,`🔍 Filtrados por indicador: ${y.length} productos`);let b=Vn(a),x=Z(e==null?void 0:e.jclx),S=In([...y,...d]),C=c.filter(e=>{let t=En(Tn(e.indicatorCodes)),n=En(Tn(e.efficacyCodes)),r=!!x&&t.has(x),i=Array.from(n).some(e=>_.has(e)||v.has(e));return r||i}),ee=In(S.length>=3?[...S,...C]:[...S,...C,...c]);J(`MAIN`,`🧪 Pool de candidatos: ${ee.length} productos`);let w=ee.map(t=>({product:t,score:Hn(t,e,b.indicatorHints,b.efficacyHints,f,p,_,v,h)})).filter(e=>e.score>=20).sort((e,t)=>{var n,r;if(t.score!==e.score)return t.score-e.score;let i=(n=X(e.product.rating))==null?0:n,a=(r=X(t.product.rating))==null?0:r;return a===i?(e.product.name||``).localeCompare(t.product.name||``,`es`,{sensitivity:`base`}):a-i});J(`MAIN`,`📊 Rankeados (score >= 20): ${w.length} productos`),w.slice(0,10).forEach((e,t)=>{J(`MAIN`,`   ${t+1}. [${e.score}pts] "${e.product.name}"`)});let te=4;w.length>=8?te=8:w.length>=6?te=6:w.length>=3?te=w.length:w.length>=1&&(te=Math.max(2,w.length)),J(`MAIN`,`🎯 Objetivo de productos: ${te}`);let ne=w.slice(0,te).map(({product:e,score:t},n)=>({...e,id:e.id||n+1,name:e.name||`Producto recomendado ${n+1}`,description:e.description||e.efficacy||`Producto recomendado para este análisis`,usage:e.usage||``,rating:e.rating||4.5,image:e.image,brand:e.brand||``,efficacy:e.efficacy||``,efficacyCodes:e.efficacyCodes||``,indicators:e.indicators||``,indicatorCodes:e.indicatorCodes||``,level:e.level||``,score:Math.round(t),raw:e.raw||e})).filter(e=>e.name||e.image||e.description);return ne.length===0?(J(`MAIN`,`⚠️  No se encontraron productos en el catálogo para esta métrica`),J(`MAIN`,`✅ RESULTADO FINAL: 0 productos (sin inventar)`),J(`MAIN`,`════════════════════════════════════════════════════════
`),[]):(J(`MAIN`,`✅ RESULTADO FINAL: ${ne.length} productos`),ne.forEach((e,t)=>{J(`MAIN`,`   ${t+1}. "${e.name}"`)}),J(`MAIN`,`════════════════════════════════════════════════════════
`),ne)},Wn=(e,t)=>{var n,r,i,a,o,s,c,l,u,d,f,p,m,h,g,_,v,y,b,x,S,C,ee,w,te,ne;let T=Pn(e,t),re=Q(e==null?void 0:e.id,T==null?void 0:T.id,e==null?void 0:e.cpxh,e==null?void 0:e.cpxxkxh,e==null?void 0:e.productId,e==null?void 0:e.ProductId)||`product_${t+1}`,E=Q(e==null?void 0:e.name,T==null?void 0:T.name,e==null?void 0:e.cpmc,e==null?void 0:e.ProductName,e==null?void 0:e.productName,e==null?void 0:e.title)||`Producto recomendado ${t+1}`,ie=Le({...e,brand:Q(e==null?void 0:e.brand,T==null?void 0:T.brand,e==null?void 0:e.bz,e==null?void 0:e.Bz,e==null?void 0:e.ppmc,e==null?void 0:e.Ppmc),description:Q(e==null?void 0:e.description,T==null?void 0:T.description,e==null?void 0:e.cpgx,e==null?void 0:e.cpms,e==null?void 0:e.syff,e==null?void 0:e.summary),name:E}),D=Ln(e,E,ie),O=Rn(e,E,ie),ae=Q(e==null?void 0:e.description,T==null?void 0:T.description,e==null?void 0:e.cpgx,e==null?void 0:e.cpms,e==null?void 0:e.syff,e==null?void 0:e.summary,e==null?void 0:e.efficacy,T==null?void 0:T.efficacy)||`Producto recomendado para este análisis`,oe=Q(D==null?void 0:D.usage,e==null?void 0:e.usage,T==null?void 0:T.usage,e==null?void 0:e.syff,e==null?void 0:e.Syff,e==null||(n=e.raw)==null?void 0:n.usage,e==null||(r=e.raw)==null?void 0:r.syff,e==null||(i=e.raw)==null?void 0:i.Syff,O==null?void 0:O.usage),k=_n(D==null?void 0:D.imageUrl,e==null?void 0:e.image,T==null?void 0:T.image,e==null?void 0:e.cptp,e==null?void 0:e.ProductImageSlt,e==null?void 0:e.ProductImage,e==null?void 0:e.productImage,e==null?void 0:e.cptp_dz_slt,e==null?void 0:e.cptp_dz,e==null||(a=e.Cptps)==null||(a=a[0])==null?void 0:a.cptp_dz_slt,e==null||(o=e.Cptps)==null||(o=o[0])==null?void 0:o.cptp_dz,e==null||(s=e.raw)==null?void 0:s.image,e==null||(c=e.raw)==null?void 0:c.ProductImageSlt,e==null||(l=e.raw)==null?void 0:l.ProductImage,e==null||(u=e.raw)==null?void 0:u.productImage,e==null||(d=e.raw)==null?void 0:d.cptp,e==null||(f=e.raw)==null?void 0:f.cptp_dz_slt,e==null||(p=e.raw)==null?void 0:p.cptp_dz,e==null||(m=e.raw)==null||(m=m.Cptps)==null||(m=m[0])==null?void 0:m.cptp_dz_slt,e==null||(h=e.raw)==null||(h=h.Cptps)==null||(h=h[0])==null?void 0:h.cptp_dz,O==null?void 0:O.imageUrl),A=!(D==null||(g=D.indicators)==null)&&g.length?dn(D.indicators):fn((_=(v=e==null?void 0:e.gszb)==null?e==null?void 0:e.Gszb:v)==null?T==null?void 0:T.indicatorCodes:_,(y=(b=(x=e==null?void 0:e.indicators)==null?T==null?void 0:T.indicators:x)==null?e==null?void 0:e.gszbMc:b)==null?e==null?void 0:e.GszbMc:y,on),j=!(D==null||(S=D.functions)==null)&&S.length?dn(D.functions):fn((C=(ee=e==null?void 0:e.gxlx)==null?e==null?void 0:e.Gxlx:ee)==null?T==null?void 0:T.efficacyCodes:C,(w=(te=(ne=e==null?void 0:e.efficacy)==null?T==null?void 0:T.efficacy:ne)==null?e==null?void 0:e.gxlxMc:te)==null?e==null?void 0:e.GxlxMc:w,an),se=X(e==null?void 0:e.score),ce=X(e==null?void 0:e.rating)||(T==null?void 0:T.rating)||4.5,le=Yn(e);return{...e,id:re,name:E,description:ae,usage:oe,image:k||``,brand:ie,indicators:A||``,efficacy:j||``,level:Q(D==null?void 0:D.level,e==null?void 0:e.level,T==null?void 0:T.level,e==null?void 0:e.cpjbMc,e==null?void 0:e.cpjb),score:se===null?void 0:se,rating:ce,routineStep:le}},Gn=e=>e.map((e,t)=>Wn(e,t)).filter(e=>!!(e.name||e.image||e.description)),Kn=(e,t,n)=>{var r;let i=t===`BASICA`||t===`RECOMENDADA`?1:2**53-1,a=t===`BASICA`?20:t===`RECOMENDADA`?7:2**53-1,o=new Set,s={},c=(r=n==null?void 0:n.preserveEmptyGroups)==null?!1:r,l=0,u=Object.entries(e).sort(([e,t],[n,r])=>{var i,a;let o=e===`TIPO_DE_PIEL`,s=n===`TIPO_DE_PIEL`;if(o&&!s)return-1;if(!o&&s)return 1;let c=(i=t==null?void 0:t.priority)==null?0:i,l=(a=r==null?void 0:r.priority)==null?0:a;return l===c?String((t==null?void 0:t.metricName)||e).localeCompare(String((r==null?void 0:r.metricName)||n),`es`,{sensitivity:`base`}):l-c});for(let[e,t]of u){var d;if(!(!(t==null||(d=t.products)==null)&&d.length)){c&&(s[e]={...t,products:[]});continue}let n=e===tn,r=n?2**53-1:i;if(!n&&l>=a){c&&(s[e]={...t,products:[]});continue}let u=[...t.products].sort((e,t)=>{var n,r,i,a;let o=(n=X(e==null?void 0:e.score))==null?-1:n,s=(r=X(t==null?void 0:t.score))==null?-1:r;if(s!==o)return s-o;let c=(i=X(e==null?void 0:e.rating))==null?0:i,l=(a=X(t==null?void 0:t.rating))==null?0:a;if(l!==c)return l-c;let u=gn((e==null?void 0:e.image)||(e==null?void 0:e.ProductImageSlt)||(e==null?void 0:e.ProductImage)||(e==null?void 0:e.cptp))?1:0,d=gn((t==null?void 0:t.image)||(t==null?void 0:t.ProductImageSlt)||(t==null?void 0:t.ProductImage)||(t==null?void 0:t.cptp))?1:0;if(d!==u)return d-u;let f=Q(e==null?void 0:e.name,e==null?void 0:e.cpmc),p=Q(t==null?void 0:t.name,t==null?void 0:t.cpmc);return f.localeCompare(p,`es`,{sensitivity:`base`})}),f=[];for(let e of u){if(f.length>=r||!n&&l>=a)break;let t=Z(e==null?void 0:e.id)||Z(e==null?void 0:e.name)||Z(e==null?void 0:e.cpmc);!t||o.has(t)||(f.push(e),o.add(t),l+=1)}(f.length>0||c)&&(s[e]={...t,products:f})}return s},qn=[`LIMPIEZA`,`TONICO`,`SERUM`,`CONTORNO`,`HIDRATACION`,`PROTECTOR`,`ADICIONAL`],Jn={LIMPIEZA:`1. Limpieza`,TONICO:`2. Tónico`,SERUM:`3. Sérum`,CONTORNO:`4. Contorno`,HIDRATACION:`5. Hidratación`,PROTECTOR:`6. Protector Solar`,ADICIONAL:`★ Adicional`},Yn=e=>{let t=(e==null?void 0:e.raw)||e,n=[t==null?void 0:t.cpzl,t==null?void 0:t.Cpzl,e==null?void 0:e.cpzl,e==null?void 0:e.rutina];for(let e of n){let t=String(e==null?``:e).normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).toUpperCase().trim();if(qn.includes(t))return t}return null},Xn=e=>!e||e<=0?2.5:e>2e4?5:e>1e4?4.5:e>5e3?4:e>2e3?3:2,Zn={LIMPIEZA:e=>{let t=e.toLowerCase().normalize(`NFD`).replace(/[\u0300-\u036f]/g,``);return/sebo|poro|acne|grasa|oleosidad|pore|sebum/.test(t)?2.2:/sensibili/.test(t)?1.4:/hidrat/.test(t)?.5:.8},TONICO:e=>{let t=e.toLowerCase().normalize(`NFD`).replace(/[\u0300-\u036f]/g,``);return/hidrat|textur|humedad/.test(t)?2:/mancha|pigment|color|sensibili/.test(t)?1.6:/sebo|acne/.test(t)?1.2:.9},SERUM:e=>1.6,CONTORNO:e=>{let t=e.toLowerCase().normalize(`NFD`).replace(/[\u0300-\u036f]/g,``);return/arrug|textur|firmez|ojera|parpad|contorno|linea|aging/.test(t)?3:/hidrat|pigment|mancha/.test(t)?1.3:.4},HIDRATACION:e=>{let t=e.toLowerCase().normalize(`NFD`).replace(/[\u0300-\u036f]/g,``);return/hidrat|textur|barrera|humedad|firmez|seco/.test(t)?2.2:/sebo|acne|poro/.test(t)?1.1:/arrug|aging|linea/.test(t)?1.4:.7},PROTECTOR:e=>{let t=e.toLowerCase().normalize(`NFD`).replace(/[\u0300-\u036f]/g,``);return/uv|ultraviolet|mancha|pigment|color|sol|radiacion/.test(t)?2.8:/sensibili|arrug/.test(t)?1.4:.5},ADICIONAL:e=>1.2,EXFOLIANTE:e=>{let t=e.toLowerCase().normalize(`NFD`).replace(/[\u0300-\u036f]/g,``);return/textur|poro|acne|sebo|celula/.test(t)?2:/mancha|pigment|color/.test(t)?1.5:.8}},Qn=(e,t,n,r)=>{let i=kn(t),a=r.map(e=>{var t;let{targetCodes:r,secondaryCodes:i}=Nn(Mn((e==null?void 0:e.jcmc)||``,n),Dn(e)),a=Vn((e==null?void 0:e.jcmc)||``),o=[...wn(e==null?void 0:e.RecommandProjects),...wn(e==null?void 0:e.ProductAll),...wn(e==null?void 0:e.ProductOne),...wn(e==null?void 0:e.ProductTwo),...wn(e==null?void 0:e.ProductThree)],s=new Set(o.map(e=>Z((e==null?void 0:e.cpxh)||(e==null?void 0:e.id)||``)).filter(Boolean)),c=new Set(o.map(e=>Z((e==null?void 0:e.cpmc)||(e==null?void 0:e.name)||``)).filter(Boolean)),l=Math.max(.5,((t=e.routinePriority)==null?An(e):t)/100);return{metric:e,targetCodes:r,secondaryCodes:i,indicatorHints:a.indicatorHints||[],efficacyHints:a.efficacyHints||[],referencedIdKeys:s,referencedNameKeys:c,weight:l}}),o=new Map;for(let t=0;t<e.length;t++){let n=e[t],r=Yn(n);if(!r)continue;let c=Pn(n,t);if(!c)continue;let l=0,u=Zn[r];for(let e of a){var s;let t=u?u(((s=e.metric)==null?void 0:s.jcmc)||``):1,n=Hn(c,e.metric,e.indicatorHints,e.efficacyHints,e.referencedIdKeys,e.referencedNameKeys,e.targetCodes,e.secondaryCodes,i);l+=n*e.weight*t}l+=(X(c.rating)||4)*3;let d=o.get(r);(!d||l>d.totalScore)&&o.set(r,{raw:n,totalScore:l})}let c={};return qn.forEach((e,t)=>{let n=o.get(e);if(!n)return;let r=Wn(n.raw,0);r.score=n.totalScore,c[e]={metricName:Jn[e]||e,products:[r],priority:qn.length-t,metricLevel:1,metricValue:n.totalScore}}),c};function $n(){var e,t,C;let{recordId:oe}=Oe(),j=se(ge().breakpoints.down(`sm`)),de=De(),fe=ke().state,[xe,Ce]=(0,P.useState)(!0),[we,Te]=(0,P.useState)(null),[Ae,Fe]=(0,P.useState)(0),[Re,ze]=(0,P.useState)(`FRONT`),[Ve,He]=(0,P.useState)(!1),[We,Ge]=(0,P.useState)(0),[F,Ke]=(0,P.useState)(null),[qe,I]=(0,P.useState)(null),[Ye,L]=(0,P.useState)(!1),[Xe,Ze]=(0,P.useState)(!1),[R,et]=(0,P.useState)(`BASICA`),[tt,nt]=(0,P.useState)({BASICA:[],RECOMENDADA:[],PERSONALIZADA:[]}),[rt,it]=(0,P.useState)(``),[z,at]=(0,P.useState)([]),[ot,st]=(0,P.useState)([]),[ct,lt]=(0,P.useState)(rn(()=>[])),[ut,dt]=(0,P.useState)(rn(()=>``)),[ft,pt]=(0,P.useState)(rn(()=>!1)),[mt,ht]=(0,P.useState)(null),[gt,_t]=(0,P.useState)(!1),[vt,yt]=(0,P.useState)(null),[bt,xt]=(0,P.useState)(null),[St,Ct]=(0,P.useState)(null),[wt,Tt]=(0,P.useState)(!1),[Et,At]=(0,P.useState)(!1),[V,Mt]=(0,P.useState)(null),[H,Nt]=(0,P.useState)(null),[U,Pt]=(0,P.useState)(null),[W,Ft]=(0,P.useState)(null),[It,Lt]=(0,P.useState)(``),[G,Rt]=(0,P.useState)([]),[zt,Bt]=(0,P.useState)([]),[K,Vt]=(0,P.useState)(null);(0,P.useEffect)(()=>{async function e(){if(!oe){Te(`No se proporcionó ID de medición`),Ce(!1);return}try{var e,t,n,r;Ce(!0),Te(null);let a=await Je(oe,(fe==null?void 0:fe.hyid)||oe,`Spanish`);Mt(a.measurement),Nt(a.photos),Pt(a.clientInfo),Ft(a.report);let o=$e(a.report);if(console.log(`
`+`=`.repeat(80)),console.log(`🎯 TIPO DE PIEL DOSP DETECTADO`),console.log(`=`.repeat(80)),console.log(`DOSP Type:`,o||`NO DETECTADO`),o?(console.log(`Atributos:`),o.split(``).forEach(e=>{console.log(`  - ${e}: ${e===`P`?`Pigmentada`:e===`O`?`Oleosa`:e===`S`?`Sensible`:e===`N`?`Normal`:e===`W`?`Wrinkles`:e===`R`?`Resistente`:e===`T`?`Tight`:e===`D`?`Dry`:`Desconocido`}`)})):(console.log(`⚠️  No se pudo detectar el tipo DOSP del reporte`),console.log(`Campos disponibles en report:`,Object.keys(a.report||{}))),console.log(`=`.repeat(80)+`
`),console.log(`
`+`=`.repeat(80)),console.log(`📦 DEBUG PRODUCTOS DEL API`),console.log(`=`.repeat(80)),!((e=a.report)==null||(e=e.sc)==null)&&e.ScoresSc)console.log(`✅ report.sc.ScoresSc existe`),console.log(`Total de métricas:`,a.report.sc.ScoresSc.length),a.report.sc.ScoresSc.forEach((e,t)=>{console.log(`\n--- Métrica ${t+1}: ${e.jcmc} ---`),console.log(`  Valor:`,e.jcz),console.log(`  RecommandProjects:`,e.RecommandProjects),e.RecommandProjects&&e.RecommandProjects.length>0?(console.log(`  ✅ Tiene ${e.RecommandProjects.length} productos`),e.RecommandProjects.forEach((e,t)=>{console.log(`    ${t+1}. ${e.name||e.cpmc||`Sin nombre`}`),console.log(`       Image: ${e.image||e.cptp||`Sin imagen`}`)})):console.log(`  ❌ NO tiene productos`)});else{var i;console.log(`❌ report.sc.ScoresSc NO EXISTE`),console.log(`Estructura de report:`,a.report),console.log(`Claves de report:`,Object.keys(a.report||{})),(i=a.report)!=null&&i.sc&&console.log(`Claves de report.sc:`,Object.keys(a.report.sc))}if(console.log(`=`.repeat(80)+`
`),console.log(`[SkinAnalysisPage] API Data Received:`,{measurement:a.measurement,photos:a.photos,clientInfo:a.clientInfo,report:a.report,surfaceMetrics:(t=a.report)==null||(t=t.sc)==null?void 0:t.ScoresSc,deepMetrics:(n=a.report)==null||(n=n.bc)==null?void 0:n.ScoresBc}),!((r=a.report)==null||(r=r.sc)==null)&&r.ScoresSc&&a.report.sc.ScoresSc.length>0){let e=a.report.sc.ScoresSc[0];console.log(`[SkinAnalysisPage] First metric selected:`,{jcmc:e.jcmc,jcz:e.jcz,jclx:e.jclx,dlcfgjz:e.dlcfgjz,RecommandProjects:e.RecommandProjects,overlayMapping:Jt[e.jclx]}),Ke(e)}}catch(e){console.error(`[SkinAnalysisPage] Error:`,e),Te(e instanceof Error?e.message:`Error al cargar los datos`)}finally{Ce(!1)}}e()},[oe,fe==null?void 0:fe.hyid]),(0,P.useEffect)(()=>{let e=!0;async function t(){try{let t=await Pe();if(!e)return;Rt(zn(t))}catch(t){console.warn(`[SkinAnalysisPage] No se pudo cargar el catalogo de productos:`,t),e&&Rt([])}}return t(),()=>{e=!1}},[]),(0,P.useEffect)(()=>{let e=!0;async function t(){let t=Me();if(!t){e&&Bt([]);return}try{let n={jgbm:t,PageSize:200,CurrentPage:1},[r,i]=await Promise.allSettled([Be({...n,SearchInfoPfjc:`PFJC`,SearchInfoJffx:``}),Be({...n,SearchInfoPfjc:``,SearchInfoJffx:`JFFX`})]),a=r.status===`fulfilled`?jn(r.value):[],o=i.status===`fulfilled`?jn(i.value):[],s=[...a,...o],c=new Map;s.forEach(e=>{let t=Z(e.jcmc);!t||c.has(t)||c.set(t,e)}),e&&Bt(Array.from(c.values()))}catch(t){console.warn(`[SkinAnalysisPage] No se pudieron cargar las reglas de recomendacion:`,t),e&&Bt([])}}return t(),()=>{e=!1}},[]),(0,P.useEffect)(()=>{F&&console.log(`[SkinAnalysisPage] Selected Metric Changed:`,{jcmc:F.jcmc,jcz:F.jcz,jclx:F.jclx,dlcfgjz:F.dlcfgjz,RecommandProjects:F.RecommandProjects,overlayMapping:Jt[F.jclx],config:wr(F)})},[F]),(0,P.useEffect)(()=>{H!=null&&H.Yxcjs?(console.log(`✅ Fotos disponibles:`,H.Yxcjs),H.Yxcjs.forEach(e=>{console.log(`${e.gplx}: ${e.yx_dz}`)})):console.warn(`❌ No hay fotos en el estado photos:`,H)},[H]);let Ht=()=>{var e;let t=H==null||(e=H.Yxcjs)==null?void 0:e.find(e=>e.gplx===`WHITE`);return t!=null&&t.yx_dz?pn(t.yx_dz):W!=null&&W.WhiteImage?pn(W.WhiteImage):``};(0,P.useEffect)(()=>{async function e(){if(!(F!=null&&F.jclx)){Lt(Ht());return}let e=(V==null?void 0:V.cfxh)||oe;if(!e){console.warn(`[AnalysisImage] No cfxh available`),Lt(Ht());return}console.log(`[AnalysisImage] Fetching analysis image for metric:`,{jcmc:F.jcmc,jclx:F.jclx,cfxh:e});try{let t=await Ne(e,F.jclx,`Spanish`);if(t){let e=pn(t);console.log(`[AnalysisImage] ✅ Got SltImage from API:`,e),Lt(e)}else console.warn(`[AnalysisImage] ⚠️ API returned no image, using WHITE photo`),Lt(Ht())}catch(e){console.error(`[AnalysisImage] ❌ Error fetching analysis image:`,e),Lt(Ht())}}e()},[F==null?void 0:F.jclx,V==null?void 0:V.cfxh,oe,H,W]);let J=()=>de(`/skin-measurement`),an=(e,t)=>Fe(t),on=e=>e===`1`?`Masculino`:e===`2`?`Femenino`:`No especificado`,sn=()=>{if(It)return console.log(`[getCurrentAnalysisImage] ✅ Using current analysis image:`,It),It;if(W!=null&&W.WhiteImage){let e=pn(W.WhiteImage);return console.log(`[getCurrentAnalysisImage] ⚠️ Fallback to report.WhiteImage:`,e),e}return console.warn(`[getCurrentAnalysisImage] ❌ No analysis image available`),``},cn=e=>e<20?`#10B981`:e<50?`#FBBF24`:e<75?`#F97316`:`#EF4444`,ln=e=>e<20?`✅`:e<50?`👍`:e<75?`⚠️`:`🚨`,un=e=>{var t;return((t=Yt[e])==null?void 0:t.label)||e},dn=()=>{if(!(H!=null&&H.Yxcjs))return pn((W==null?void 0:W.WhiteImage)||``);let e=H.Yxcjs.find(e=>e.gplx===Re);return pn((e==null?void 0:e.yx_dz)||(W==null?void 0:W.WhiteImage)||``)},fn=e=>{var t;return H==null||(t=H.Yxcjs)==null?void 0:t.find(t=>t.gplx===e)},pn=e=>{if(!e)return``;let t=e.trim();if(!t)return``;let n=t.includes(`aliyuncs.com/`)||t.includes(`oss-accelerate.aliyuncs.com/`);return t.includes(`?`)||!n?t:`${t}?x-oss-process=image/quality,q_30`},mn=()=>{var e;return(W==null||(e=W.sc)==null?void 0:e.ScoresSc)||[]},hn=()=>{var e;return(W==null||(e=W.bc)==null?void 0:e.ScoresBc)||[]},gn=()=>We===0?mn():hn(),_n=()=>{var e,t;let n=[];return!(W==null||(e=W.sc)==null)&&e.ScoresSc&&n.push(...W.sc.ScoresSc.map(e=>({...e,type:`Superficie`}))),!(W==null||(t=W.bc)==null)&&t.ScoresBc&&n.push(...W.bc.ScoresBc.map(e=>({...e,type:`Profundo`}))),n},vn=(0,P.useRef)(null),yn=(0,P.useMemo)(()=>{let e=Ht(),t=(V==null?void 0:V.cfxh)||oe||null;return!e||!t?null:{recordId:t,sourceImageUrl:e,patientName:(U==null?void 0:U.xm)||null,realAge:(U==null?void 0:U.age)||(U==null?void 0:U.nl)||null,predictAge:(W==null?void 0:W.PredictAge)||null,scores:_n().map(e=>({jcmc:e==null?void 0:e.jcmc,jcz:e==null?void 0:e.jcz,jclx:e==null?void 0:e.jclx}))}},[U==null?void 0:U.age,U==null?void 0:U.nl,U==null?void 0:U.xm,V==null?void 0:V.cfxh,H,oe,W]);(0,P.useEffect)(()=>{if(!yn)return;let e=JSON.stringify(yn);if(vn.current===e)return;vn.current=e;let t=new AbortController;return fetch(Ue.SKIN_PREDICTION_RENDER,{method:`POST`,headers:{"Content-Type":`application/json`},signal:t.signal,body:e}).catch(e=>{t.signal.aborted||console.warn(`[SkinPrediction] Prewarm falló:`,e)}),()=>{t.abort()}},[yn]);let bn=e=>{let t=e===`BASICA`?4:e===`RECOMENDADA`?6:8,n=e===`BASICA`?3:2,r=e===`BASICA`?2:3,i=new Map;_n().forEach((e,t)=>{let n=Z(e==null?void 0:e.jclx)||Z(e==null?void 0:e.jcmc)||`metric_${t}`,r={...e,routineLevel:Dn(e),routineValue:X(e==null?void 0:e.jcz)||0,routinePriority:An(e)},a=i.get(n);(!a||r.routinePriority>a.routinePriority)&&i.set(n,r)});let a=Array.from(i.values()).sort((e,t)=>t.routinePriority===e.routinePriority?String((e==null?void 0:e.jcmc)||``).localeCompare(String((t==null?void 0:t.jcmc)||``),`es`,{sensitivity:`base`}):t.routinePriority-e.routinePriority),o=a.filter(e=>e.routineLevel>=n),s=a.filter(e=>e.routineLevel<n),c=[...o];return c.length<r&&s.forEach(e=>{let t=Z(e==null?void 0:e.jclx)||Z(e==null?void 0:e.jcmc);c.some(e=>(Z(e==null?void 0:e.jclx)||Z(e==null?void 0:e.jcmc))===t)||c.length>=r||c.push(e)}),c.slice(0,t)},xn=()=>_n().map(e=>({...e,value:parseFloat(e.jcz)})).filter(e=>!isNaN(e.value)).sort((e,t)=>t.value-e.value).slice(0,3),Sn=e=>{let t=parseInt(e==null?void 0:e.dlcfgjz,10);if(!isNaN(t))return Math.max(1,Math.min(5,t));let n=parseFloat(e==null?void 0:e.jcz);return isNaN(n)?1:n>=80?5:n>=60?4:n>=40?3:n>=20?2:1},Cn=()=>_n().map(e=>{let t=parseFloat(e.jcz);return{...e,value:t,level:Sn(e)}}).filter(e=>!isNaN(e.value)).sort((e,t)=>t.level-e.level||t.value-e.value),wn=e=>e>=5?`Crítico`:e===4?`Alto`:e===3?`Moderado`:e===2?`Leve`:`Óptimo`,Tn=()=>{let e=_n();if(e.length===0)return`N`;let t={D:0,O:0,S:0,P:0,W:0,N:0,R:0,T:0};e.forEach(e=>{var n;let r=parseFloat(e.jcz),i=((n=e.jcmc)==null?void 0:n.toLowerCase())||``;i.includes(`sebo`)&&r>60&&(t.O+=3),i.includes(`sebo`)&&r>40&&r<=60&&(t.O+=1),i.includes(`sebo`)&&r<30&&(t.D+=3),i.includes(`hidratación`)&&r>50&&(t.D+=2),i.includes(`sensibilidad`)&&r>50&&(t.S+=3),i.includes(`sensibilidad`)&&r>30&&r<=50&&(t.S+=1),(i.includes(`mancha`)||i.includes(`pigmento`))&&r>50&&(t.P+=3),(i.includes(`mancha`)||i.includes(`pigmento`))&&r>30&&r<=50&&(t.P+=1),i.includes(`arrugas`)&&r>50&&(t.W+=3),i.includes(`arrugas`)&&r>30&&r<=50&&(t.W+=1),i.includes(`textura`)&&r<20&&(t.T+=2),i.includes(`elasticidad`)&&r<20&&(t.T+=2),r<25&&(t.R+=1),r>=25&&r<=40&&(t.N+=1)});let n=Object.entries(t).filter(([e,t])=>t>0).sort((e,t)=>t[1]-e[1]);return n.length>0?n[0][0]:`N`},En=()=>{let e=_n();if(e.length===0)return`Bueno`;let t=e.reduce((e,t)=>e+parseFloat(t.jcz),0)/e.length;return t<30?`✅ Excelente`:t<50?`👍 Bueno`:t<70?`⚠️ Regular`:`🚨 Necesita cuidado`},On=e=>{let t=e.map(e=>Y(e)),n=_n().filter(e=>{let n=Y((e==null?void 0:e.jcmc)||``);return t.some(e=>n.includes(e))}).map(e=>X(e==null?void 0:e.jcz)).filter(e=>e!==null);return n.length===0?null:n.reduce((e,t)=>e+t,0)/n.length},kn=()=>{let e=On([`sebo`,`grasa`,`oil`]),t=On([`sensibilidad`,`sensible`,`sensitivity`]),n=On([`pigment`,`mancha`,`melan`]),r=On([`arruga`,`wrinkle`]),i=`${e!==null&&e>=50?`O`:`D`}${t!==null&&t>=50?`S`:`R`}${n!==null&&n>=50?`P`:`N`}${r!==null&&r>=50?`W`:`T`}`,a={O:`Aceitosa`,D:`Seca`,S:`Sensible`,R:`Resistente`,P:`Pigmentada`,N:`No pigmentada`,W:`Piel arrugada`,T:`Piel firme`};return{code:i,labels:i.split(``).map(e=>a[e]||e)}},Mn=(e,t)=>{let n=t.map(e=>Y(e)),r=en(e);for(let e of r){let t=Y(e.path);if(!n.some(e=>t.includes(e)))continue;let r=X(e.value);if(r!==null)return r}return null},Nn=()=>{var e,t;let n=(e=(t=Mn(V,[`sw`,`humedad`,`humidity`,`moist`,`hidrat`]))==null?Mn(W,[`sw`,`humedad`,`humidity`,`moist`,`hidrat`]):t)==null?On([`humedad`,`hidrat`,`moist`]):e,r=en(W).filter(e=>typeof e.value==`string`).map(e=>({path:e.path,text:String(e.value).trim()})).filter(e=>e.text.length>0&&!$t(e.text)),i=/\b[OD][SR][PN][WT]\b/i,a=null,o=null;for(let e of r){if(!a){let t=e.text.match(i);t&&(a=t[0].toUpperCase())}if(!o){let t=Y(e.path);(t.includes(`jffx`)||t.includes(`skin`)||t.includes(`tipo`)||t.includes(`type`))&&e.text.length>12&&e.text.length<240&&(o=e.text)}if(a&&o)break}let s=kn(),c=a||s.code,l=o||s.labels.join(` | `),u=[`resumen`,`summary`,`jcjgms`,`descripcion`,`description`,`analisis`,`analysis`,`conclusion`,`zysx`],d=[`recommandprojects`,`product`,`cpgx`,`syff`,`whiteimage`,`image`],f=u.map(e=>Y(e)),p=d.map(e=>Y(e)),m=r.filter(e=>e.text.length>=100).map(e=>{let t=Y(e.path),n=f.some(e=>t.includes(e))?3:0,r=p.some(e=>t.includes(e))?4:0,i=n+Math.min(2,e.text.length/300)-r;return{...e,score:i}}).filter(e=>e.score>0).sort((e,t)=>t.score-e.score)[0],h=xn().map(e=>e==null?void 0:e.jcmc).filter(e=>typeof e==`string`).slice(0,3),g=[`Este análisis indica un perfil ${c} (${l.toLowerCase()}).`,h.length>0?`Las áreas con mayor prioridad actualmente son ${h.join(`, `)}.`:`No se detectaron áreas críticas predominantes en esta medición.`,`Mantén una rutina constante de limpieza, hidratación y protección solar para mejorar la piel en las próximas semanas.`].join(` `);return{humidity:n,humidityLabel:n===null?`N/A`:`${Math.round(n)}%`,skinTypeCode:c,skinTypeDescription:l,summaryText:(m==null?void 0:m.text)||g}},Pn=e=>{let t=String((e==null?void 0:e.skinTypeCode)||``).toUpperCase().replace(/[^A-Z]/g,``),n=Array.from(new Set(t.split(``).filter(e=>!!Qt[e]))),r=n.length>0?n.join(``):`N`,i=r.split(``).filter(e=>!!Qt[e]),a=i.map(e=>{var t;return((t=Qt[e])==null?void 0:t.name)||e}).join(` | `),o=String((e==null?void 0:e.skinTypeDescription)||``).trim()||a;return{canonicalSkinTypeCode:r,canonicalSkinTypeDescription:o,canonicalSkinTypeText:`${r} ${o}`.trim(),canonicalActiveCodes:i,canonicalPredominantCode:i[0]||Tn().toUpperCase()||`N`}},Fn=()=>{let{canonicalSkinTypeCode:e}=Pn(Nn());return e},In=e=>{if(!e)return``;let t=parseFloat(e.jcz),n=e.jcmc;return t<20?`Tu piel muestra un nivel excelente en ${n}. Mantén tu rutina actual de cuidado para preservar estos buenos resultados.`:t<50?`Tu piel presenta un nivel bueno en ${n}. Con cuidados preventivos regulares, podrás mantener este estado saludable.`:t<75?`Tu piel muestra indicadores moderados en ${n}. Se recomienda ajustar tu rutina e incorporar tratamientos específicos para esta área.`:`Tu piel requiere atención en ${n}. Es importante consultar con un dermatólogo y establecer un plan de tratamiento específico. Con constancia, verás mejoras en 4-6 semanas.`},Ln=e=>{Ge(e);let t=e===0?mn():hn();if(t.length>0){let n=t[0];console.log(`[SkinAnalysisPage] Tab changed, new metric:`,{tab:e===0?`Superficie`:`Profundas`,jcmc:n.jcmc,jcz:n.jcz,jclx:n.jclx,dlcfgjz:n.dlcfgjz,RecommandProjects:n.RecommandProjects,overlayMapping:Jt[n.jclx]}),Ke(n)}},Rn=e=>{e!==Re&&(He(!0),ze(e))},Bn=e=>{console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`),console.log(`[Modal] 🔍 INICIO: getAllRecommendedProductsGrouped`),console.log(`[Modal] Modo de rutina:`,e),console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);try{let t=e===`PERSONALIZADA`?`RECOMENDADA`:e,n=_n(),r=bn(t);if(e===`RECOMENDADA`){if(!(G!=null&&G.length))return{};let e=z.length>0?G.filter(e=>{let t=Le(e);return t&&z.includes(t)}):G,t=e.length>0?e:G,r=n.map(e=>({...e,routineLevel:Dn(e),routineValue:X(e==null?void 0:e.jcz)||0,routinePriority:An(e)})),i=Qn(t,n,zt||[],r);return console.log(`[Modal] RECOMENDADA por etapas:`,Object.keys(i).join(`, `)),i}if(console.log(`[Modal] ✓ Verificando datos disponibles...`),console.log(`[Modal]   - report existe:`,!!W),console.log(`[Modal]   - report value:`,W?`Presente`:`UNDEFINED/NULL`),console.log(`[Modal]   - productCatalog existe:`,!!G),console.log(`[Modal]   - productCatalog cantidad:`,(G==null?void 0:G.length)||0),console.log(`[Modal]   - recommendationRules existe:`,!!zt),console.log(`[Modal]   - recommendationRules cantidad:`,(zt==null?void 0:zt.length)||0),console.log(`[Modal]   - métricas totales integradas:`,n.length),console.log(`[Modal]   - métricas priorizadas para rutina:`,r.length),!W)return console.error(`[Modal] ❌ CRÍTICO: report es null/undefined`),{};if(!G||G.length===0)return console.error(`[Modal] ❌ CRÍTICO: productCatalog está vacío o undefined`),{};(!zt||zt.length===0)&&console.error(`[Modal] ⚠️ WARNING: recommendationRules está vacío`),r.length>0&&r.forEach((e,t)=>{var n,r;console.log(`[Modal]   Métrica priorizada ${t+1}: "${e.jcmc}" · nivel ${(n=e.routineLevel)==null?Dn(e):n} · valor ${(r=e.routineValue)==null?e.jcz:r}`)});let i={};console.log(`[Modal] ━━━ PASO 1: DOSP ━━━`);let a=Fn();if(console.log(`[Modal] DOSP Type extraído:`,a||`NO ENCONTRADO`),a&&n.length>0){console.log(`[Modal] Procesando recomendaciones DOSP...`);try{let e=Gn(Qe(a,n,G,void 0));console.log(`[Modal] DOSP Recommendations obtenidas:`,e.length),e.length>0?(i.TIPO_DE_PIEL={metricName:`Tipo de Piel: ${a}`,products:e,priority:2**53-1,metricLevel:5,metricValue:100},console.log(`[Modal] ✓ Grupo TIPO_DE_PIEL agregado con`,e.length,`productos`)):console.log(`[Modal] ⚠️ DOSP no devolvió productos`)}catch(e){console.error(`[Modal] ❌ ERROR en getRecommendationsByDospType:`,e)}}else console.log(`[Modal] ⚠️ DOSP omitido`),console.log(`[Modal]   - dospType existe:`,!!a),console.log(`[Modal]   - métricas integradas disponibles:`,n.length);return console.log(`[Modal] ━━━ PASO 2: MÉTRICAS ━━━`),r.length>0?(console.log(`[Modal] Procesando`,r.length,`métricas priorizadas...`),r.forEach((e,t)=>{console.log(`[Modal] --- Métrica ${t+1}/${r.length} ---`),console.log(`[Modal]   Nombre: "${e.jcmc}"`),console.log(`[Modal]   ID (jclx): "${e.jclx}"`),console.log(`[Modal]   Valor (jcz):`,e.jcz);try{var a,o,s;let t=Gn(Un(e,G,zt,n,[])),r=(a=e.routinePriority)==null?An(e):a,d=(o=e.routineLevel)==null?Dn(e):o,f=(s=e.routineValue)==null?X(e.jcz)||0:s;if(console.log(`[Modal]   Productos obtenidos:`,t.length),t.length>0){let n=e.jcmc||`Problema de piel`,a=e.jclx||e.jcmc;if(console.log(`[Modal]   Agregando al grupo: "${a}"`),i[a]){var c,l,u;console.log(`[Modal]   Grupo "${a}" ya existe, agregando productos únicos...`);let e=new Set(i[a].products.map(e=>Z(e.id)||Z(e.name)).filter(e=>!!e)),n=i[a].products.length;t.forEach(t=>{let n=Z(t.id)||Z(t.name);n&&!e.has(n)&&(i[a].products.push(t),e.add(n))}),i[a].priority=Math.max((c=i[a].priority)==null?0:c,r),i[a].metricLevel=Math.max((l=i[a].metricLevel)==null?0:l,d),i[a].metricValue=Math.max((u=i[a].metricValue)==null?0:u,f);let o=i[a].products.length;console.log(`[Modal]   Agregados ${o-n} nuevos productos (antes: ${n}, después: ${o})`)}else i[a]={metricName:n,products:t,priority:r,metricLevel:d,metricValue:f},console.log(`[Modal]   ✓ Nuevo grupo "${a}" creado con ${t.length} productos`)}else console.log(`[Modal]   ⚠️ No se obtuvieron productos para esta métrica`)}catch(t){console.error(`[Modal]   ❌ ERROR procesando métrica "${e.jcmc}":`,t)}})):console.error(`[Modal] ❌ No hay métricas priorizadas disponibles para construir la rutina`),console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`),console.log(`[Modal] ✅ RESULTADO FINAL`),console.log(`[Modal] Total de grupos:`,Object.keys(i).length),Object.keys(i).length>0?Object.entries(i).forEach(([e,t])=>{console.log(`[Modal]   - ${e}: "${t.metricName}" (${t.products.length} productos)`),t.products.forEach((e,t)=>{console.log(`[Modal]     ${t+1}. ${e.name}`)})}):console.log(`[Modal] ⚠️ NO SE CREARON GRUPOS`),console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`),i}catch(e){return console.error(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`),console.error(`[Modal] ❌❌❌ ERROR CRÍTICO en getAllRecommendedProductsGrouped ❌❌❌`),console.error(`[Modal] Error:`,e),console.error(`[Modal] Stack trace:`,e.stack),console.error(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`),{}}},Vn=(0,P.useMemo)(()=>{if(console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`),console.log(`[useMemo] 🔄 Ejecutando useMemo para groupedProductsMemo`),console.log(`[useMemo] routineModalOpen:`,Xe),console.log(`[useMemo] routineViewMode:`,R),console.log(`[useMemo] report existe:`,!!W),console.log(`[useMemo] productCatalog existe:`,!!G,`cantidad:`,G==null?void 0:G.length),console.log(`[useMemo] recommendationRules existe:`,!!zt,`cantidad:`,zt==null?void 0:zt.length),console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`),!Xe)return console.log(`[useMemo] ⏸️ Modal cerrado, retornando objeto vacío`),{};console.log(`[useMemo] ▶️ Modal abierto, llamando a getAllRecommendedProductsGrouped...`);let e=Bn(R);return console.log(`[useMemo] ✓ getAllRecommendedProductsGrouped completado`),console.log(`[useMemo] Resultado tiene`,Object.keys(e).length,`grupos`),e},[Xe,R,W,G,zt,z]),Hn=(0,P.useMemo)(()=>G.map((e,t)=>Wn(e,t)),[G]),Zn=(0,P.useMemo)(()=>{if(!nn(R))return Vn;let e=ct[R]||[];if(e.length===0)return Vn;let t=new Set(Object.values(Vn).flatMap(e=>e.products).map(e=>Q(e==null?void 0:e.name,e==null?void 0:e.cpmc)).filter(Boolean)),n=e.map(e=>Hn.find(t=>t.name===e)).filter(e=>!!e).filter(e=>!t.has(e.name));return n.length===0?Vn:{...Vn,[tn]:{metricName:`Agregados`,products:n,priority:-1,metricLevel:0,metricValue:0}}},[ct,Vn,Hn,R]),$n=(0,P.useMemo)(()=>nn(R)&&ct[R]||[],[ct,R]),er=(0,P.useMemo)(()=>nn(R)&&ut[R]||``,[ut,R]),tr=(0,P.useMemo)(()=>nn(R)&&ft[R]||!1,[ft,R]),nr=(0,P.useMemo)(()=>nn(R)?Hn.filter(e=>{if(!e.name)return!1;if(z.length>0){let t=Le(e);if(!t||!z.includes(t))return!1}return!0}):[],[Hn,R,z]),rr=(0,P.useMemo)(()=>{if(!nn(R))return[];let e=new Set([...Object.values(Vn).flatMap(e=>e.products).map(e=>Q(e==null?void 0:e.name,e==null?void 0:e.cpmc)).filter(Boolean),...$n]);return nr.filter(t=>{let n=t.name;return!!n&&!e.has(n)}).sort((e,t)=>{let n=Q(e.brand,Le(e)),r=Q(t.brand,Le(t)),i=n.localeCompare(r,`es`,{sensitivity:`base`});return i===0?e.name.localeCompare(t.name,`es`,{sensitivity:`base`}):i})},[nr,$n,Vn,R]),ir=(0,P.useMemo)(()=>{let e=er.trim().toLowerCase();return e?rr.filter(t=>[t.name,t.brand,t.efficacy,t.indicators].some(t=>String(t||``).toLowerCase().includes(e))):rr},[rr,er]),ar=(0,P.useMemo)(()=>{let e=nr.length,t=$n.length,n=rr.length;return{catalogCount:e,addedCount:t,availableCount:n,visibleAvailableCount:ir.length,autoIncludedCount:Math.max(0,e-n-t),isSearchActive:!!er.trim()}},[rr,ir,nr,$n,er]),or=(0,P.useMemo)(()=>{if(z.length===0||R===`PERSONALIZADA`)return Zn;let e=new Set(z),t=Object.entries(Zn).map(([t,n])=>{let r=n.products.filter(t=>{let n=Le(t);return n&&e.has(n)});return[t,{...n,products:r}]});return Object.fromEntries(t)},[Zn,R,z]),sr=(0,P.useMemo)(()=>Kn(or,R,{preserveEmptyGroups:z.length>0&&R!==`PERSONALIZADA`}),[or,R,z]),cr=(0,P.useMemo)(()=>{let e=new Set,t=[];return Object.values(sr).forEach(n=>{n.products.forEach(n=>{let r=Z(n==null?void 0:n.id)||Z(n==null?void 0:n.name)||Z(n==null?void 0:n.cpmc);!r||e.has(r)||(e.add(r),t.push(n))})}),t},[sr]),lr=(0,P.useMemo)(()=>{let e=R===`PERSONALIZADA`?Hn:Object.values(Zn).flatMap(e=>e.products),t=new Set(e.map(e=>Le(e)).filter(e=>!!e)),n=new Set([...Ie,...t]);return Array.from(n).sort((e,t)=>e.localeCompare(t,`es`,{sensitivity:`base`}))},[Zn,Hn,R]),ur=Ie,dr=(0,P.useMemo)(()=>{let e=z.length===0?Hn:Hn.filter(e=>{let t=Le(e);return t&&z.includes(t)});if(!rt)return e;let t=rt.toLowerCase();return e.filter(e=>(e.name||``).toLowerCase().includes(t)||(e.brand||``).toLowerCase().includes(t)||(e.efficacy||``).toLowerCase().includes(t)||(e.indicators||``).toLowerCase().includes(t))},[Hn,rt,z]),fr=e=>{if(!nn(R))return;let t=Q(e==null?void 0:e.name,e==null?void 0:e.cpmc);t&&(lt(e=>e[R].includes(t)?e:{...e,[R]:[...e[R],t]}),st(e=>e.includes(t)?e:[...e,t]))},pr=(e,t)=>{let n=t||(nn(R)?R:null);!n||!e||(lt(t=>({...t,[n]:t[n].filter(t=>t!==e)})),st(t=>t.filter(t=>t!==e)))};(0,P.useEffect)(()=>{if(!Xe)return;let e=Object.keys(sr);nt(t=>{let n=t[R]||[];if(n.length===0)return{...t,[R]:e};let r=n.filter(t=>e.includes(t)),i=e.filter(e=>!r.includes(e)),a=[...r,...i];return a.length!==n.length||a.some((e,t)=>e!==n[t])?{...t,[R]:a}:t})},[Xe,R,sr]),(0,P.useEffect)(()=>{Xe&&R!==`PERSONALIZADA`&&st(cr.map(e=>e==null?void 0:e.name).filter(Boolean))},[Xe,R,cr]),(0,P.useEffect)(()=>{Xe&&R===`PERSONALIZADA`&&st([])},[Xe,R]),(0,P.useEffect)(()=>{Xe&&at(e=>e.filter(e=>lr.some(t=>t===e)))},[lr,Xe]),(0,P.useEffect)(()=>{if(!Xe||R!==`PERSONALIZADA`||z.length===0)return;let e=new Set(dr.map(e=>e.name).filter(Boolean));st(t=>t.filter(t=>e.has(t)))},[dr,Xe,R,z]);let mr=tt[R]||[],hr=async e=>{if(!e)return null;console.log(`[PDF] 🖼️ Cargando imagen:`,e.slice(0,80));try{let t=`${Ue.PROXY_IMAGE}?url=${encodeURIComponent(e)}`,n=new AbortController;setTimeout(()=>n.abort(),8e3);let r=await fetch(t,{signal:n.signal});if(r.ok){let e=await r.json();if(e.success&&e.dataUrl)return console.log(`[PDF] ✅ Imagen cargada vía proxy del backend`),e.dataUrl}}catch(e){console.warn(`[PDF] ⚠️ Proxy falló, intentando directo:`,e.message)}return new Promise(t=>{let n=new Image;n.crossOrigin=`anonymous`,n.onload=()=>{try{let e=document.createElement(`canvas`);e.width=n.naturalWidth||n.width,e.height=n.naturalHeight||n.height;let r=e.getContext(`2d`);if(!r){t(null);return}r.drawImage(n,0,0);let i=e.toDataURL(`image/png`);console.log(`[PDF] ✅ Imagen cargada vía canvas directo`),t(i)}catch(e){console.warn(`[PDF] ⚠️ Canvas tainted, sin imagen`),t(null)}},n.onerror=()=>{console.warn(`[PDF] ⚠️ No se pudo cargar imagen (sin imagen en PDF)`),t(null)},n.src=e})},gr=()=>{let e=((U==null?void 0:U.xm)||`paciente`).toString().normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).replace(/[^a-zA-Z0-9_-]+/g,`_`).replace(/^_+|_+$/g,``).slice(0,40)||`paciente`,t=new Date;return`rutina_${e}_${t.toISOString().split(`T`)[0]}_${String(t.getHours()).padStart(2,`0`)}${String(t.getMinutes()).padStart(2,`0`)}${String(t.getSeconds()).padStart(2,`0`)}.pdf`},$=e=>String(e==null?``:e).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`),_r=(e,t)=>{let n=String(e==null?``:e).replace(/\s+/g,` `).trim();if(!n||n.length<=t)return n;let r=n.slice(0,t),i=r.lastIndexOf(` `);return`${(i>Math.floor(t*.6)?r.slice(0,i):r).trim()}...`},vr=(e,t)=>{if(t<=0)return[e];let n=[];for(let r=0;r<e.length;r+=t)n.push(e.slice(r,r+t));return n},yr=async e=>{try{var t,n;_t(!0),console.log(`[PDF] 📄 Iniciando generación de PDF MEJORADO...`),console.log(`[PDF] Productos seleccionados:`,e.length);let r=Nn(),{canonicalSkinTypeText:i,canonicalSkinTypeCode:a}=Pn(r),o=Cn(),s=xn(),c=gr(),l=`${window.location.origin}/rutinas/${c}`,u=sn(),d=null;if(u)try{d=await hr(u)}catch(e){console.warn(`[PDF] No se pudo cargar foto del paciente`)}console.log(`[PDF] 🖼️ Cargando imágenes de productos...`);let f=Gn(e),p=await Promise.all(f.map(async e=>({...e,imageBase64:e.image?await hr(e.image):null})));console.log(`[PDF] ✅ Imágenes cargadas:`,p.filter(e=>e.imageBase64).length);let m=await Dt.toDataURL(l,{width:300,margin:2,errorCorrectionLevel:`H`,color:{dark:q,light:`#FFFFFF`}}),h=document.createElement(`div`);h.style.width=`210mm`,h.style.padding=`25px`,h.style.backgroundColor=`#ffffff`,h.style.color=`#333333`,h.style.fontFamily=`'Arial', sans-serif`,h.style.position=`absolute`,h.style.left=`-9999px`,h.style.top=`0`;let g=[...p].sort((e,t)=>{let n=Yn(e),r=Yn(t);return(n?qn.indexOf(n):1/0)-(r?qn.indexOf(r):1/0)}),_=vr(g,4),v=_.length>0&&((t=(n=_[_.length-1])==null?void 0:n.length)==null?0:t)<=2,y=vr(o,24),b=y.length>0?y:[[]],x=2+b.length+1,S=e=>`
        <article class="product-card">
          <div class="product-image">
            ${e.imageBase64?`<img src="${e.imageBase64}" alt="${$(e.name||`Producto`)}" />`:`<span class="product-no-image">Sin imagen</span>`}
          </div>
          <div class="product-content">
            <h3 class="product-name">${$(e.name||`Producto`)}</h3>
            <div class="product-meta">
              ${e.indicators?`<p class="product-indicator"><strong>Indicador:</strong> ${$(e.indicators)}</p>`:``}
              ${e.efficacy?`<p class="product-efficacy"><strong>Función:</strong> ${$(e.efficacy)}</p>`:``}
              ${e.usage?`<p class="product-usage"><strong>Uso:</strong> ${$(_r(e.usage,260))}</p>`:``}
            </div>
          </div>
        </article>
      `,C=()=>`
        <section class="summary-block">
          <h4>Indicaciones Generales</h4>
          <ul>
            <li>Aplicar los productos en el orden recomendado para mejores resultados.</li>
            <li>Utilizar diariamente, preferiblemente mañana y noche.</li>
            <li>Realizar prueba de sensibilidad antes de aplicar en toda la cara.</li>
            <li>Consultar con especialista si se presentan reacciones adversas.</li>
          </ul>
        </section>
        <section class="qr-block">
          <img src="${m}" alt="QR de rutina" />
          <p>Escanea el código QR para descargar o compartir esta rutina.</p>
          <p class="qr-footnote">Generado el: ${$(new Date().toLocaleString(`es-ES`))} | NUBA - Análisis de Piel Inteligente</p>
        </section>
      `,ee=e=>e>=5?`#ef4444`:e===4?`#f97316`:e===3?`#eab308`:e===2?`#22c55e`:`#16a34a`,w=()=>`
        <!-- PÁGINA 1: Perfil del paciente + Resumen -->
        <section class="pdf-page">
          <header class="pdf-header pdf-header-main">
            <div class="brand-mark">
              <span>NUBA</span>
            </div>
            <h1>RUTINA PERSONALIZADA</h1>
            <p>Análisis de Piel - Recomendaciones Personalizadas</p>
          </header>

          <section class="report-patient-info">
            ${d?`<img src="${d}" alt="Foto del paciente" class="report-patient-photo" />`:``}
            <div class="report-patient-details">
              <h2>${$((U==null?void 0:U.xm)||`Paciente`)}</h2>
              <p><strong>Edad:</strong> ${$(String((U==null?void 0:U.nl)||(U==null?void 0:U.age)||`N/A`))} años</p>
              ${W!=null&&W.PredictAge?`<p><strong>Edad de la piel:</strong> <span style="color:#A0227D;font-weight:700;">${$(String(W.PredictAge))} años</span></p>`:``}
              <p><strong>Género:</strong> ${$((U==null?void 0:U.xb)===`2`||(U==null?void 0:U.xb)===`F`?`Femenino`:(U==null?void 0:U.xb)===`1`||(U==null?void 0:U.xb)===`M`?`Masculino`:`N/A`)}</p>
              <p><strong>Fecha:</strong> ${$(new Date().toLocaleDateString(`es-ES`))}</p>
            </div>
          </section>

          <section class="report-skin-type">
            <h3>Tipo de Piel</h3>
            <div class="report-skin-type-content">
              <span class="report-skin-code">${$(a||``)}</span>
              <p>${$(i)}</p>
            </div>
            ${W!=null&&W.PredictAge?`
            <div style="margin-top:10px;padding:10px 16px;background:#f9f0f6;border-left:4px solid #A0227D;border-radius:4px;display:flex;align-items:center;gap:12px;">
              <span style="font-size:1.5rem;">🧬</span>
              <div>
                <p style="margin:0;font-size:0.78rem;color:#666;">Edad biológica de la piel</p>
                <p style="margin:0;font-size:1.4rem;font-weight:800;color:#A0227D;">${$(String(W.PredictAge))} años</p>
              </div>
              ${U!=null&&U.nl||U!=null&&U.age?`
              <div style="margin-left:auto;text-align:right;">
                <p style="margin:0;font-size:0.78rem;color:#666;">Edad cronológica</p>
                <p style="margin:0;font-size:1.1rem;font-weight:600;color:#333;">${$(String((U==null?void 0:U.nl)||(U==null?void 0:U.age)))} años</p>
              </div>`:``}
            </div>`:``}
          </section>

          <section class="report-summary">
            <h3>Resumen del Análisis</h3>
            <p>${$(r.summaryText)}</p>
          </section>

          ${s.length>0?`
          <section class="report-critical">
            <h3>Top ${s.length} Áreas Críticas</h3>
            <div class="report-critical-items">
              ${s.map(e=>`
                <div class="report-critical-item">
                  <span class="report-critical-name">${$(e.jcmc||``)}</span>
                  <span class="report-critical-value" style="color: ${ee(Sn(e))}">${Math.round(parseFloat(e.jcz))}/100 · ${wn(Sn(e))}</span>
                </div>
              `).join(``)}
            </div>
          </section>
          `:``}
        </section>

        ${b.map((e,t)=>`
          <section class="pdf-page">
            <header class="pdf-header pdf-header-compact">
              <div>
                <h2>Métricas de Informes Integrados</h2>
                <p>Detalle completo de indicadores y severidad</p>
              </div>
              <span class="page-badge">Página ${t+2}</span>
            </header>

            <section class="report-metrics report-metrics-page">
              <h3>Métricas de Informes Integrados</h3>
              <p class="report-metrics-scale">Escala de severidad: I (óptimo) a V (crítico)</p>
              <div class="report-metrics-grid">
                ${e.length>0?e.map(e=>`
                  <div class="report-metric-card">
                    <div class="report-metric-header">
                      <span class="report-metric-name">${$(e.jcmc||``)}</span>
                      <span class="report-metric-level" style="background: ${ee(e.level)}">${`I`.repeat(e.level)}</span>
                    </div>
                    <div class="report-metric-bar-bg">
                      <div class="report-metric-bar" style="width: ${Math.min(100,e.value)}%; background: ${ee(e.level)}"></div>
                    </div>
                    <span class="report-metric-value">${Math.round(e.value)}/100 · ${wn(e.level)}</span>
                  </div>
                `).join(``):`<p class="report-metrics-empty">No hay métricas disponibles.</p>`}
              </div>
            </section>
          </section>
        `).join(``)}

        <!-- PLAN DE ACCIÓN -->
        <section class="pdf-page">
          <header class="pdf-header pdf-header-compact">
            <div>
              <h2>Plan de Acción</h2>
              <p>Guía de cuidado personalizada para tu tipo de piel</p>
            </div>
            <span class="page-badge">Página ${b.length+2}</span>
          </header>

          <section class="action-plan">
            <div class="action-plan-section">
              <h3 class="action-plan-title action-plan-title-week">📋 ESTA SEMANA</h3>
              <ul class="action-plan-list">
                <li><span class="action-check">✓</span> Cambiar a limpiador suave sin jabón</li>
                <li><span class="action-check">✓</span> Añadir protección solar (SPF 30+) diariamente</li>
                <li><span class="action-check">✓</span> Introducir sérum específico para tu tipo de piel</li>
              </ul>
            </div>

            <div class="action-plan-section">
              <h3 class="action-plan-title action-plan-title-month">📆 PRÓXIMAS 4 SEMANAS</h3>
              <ul class="action-plan-list">
                <li><span class="action-check">✓</span> Mantener rutina consistente mañana y noche</li>
                <li><span class="action-check">✓</span> Exfoliación suave 1-2 veces por semana</li>
                <li><span class="action-check">✓</span> Hidratación profunda 2-3 veces por semana</li>
              </ul>
            </div>

            <div class="action-plan-followup">
              <h3 class="action-plan-title action-plan-title-followup">🔄 SEGUIMIENTO</h3>
              <p>Hacer otra medición en 4-6 semanas para evaluar progreso y ajustar rutina según sea necesario.</p>
            </div>

            <div class="action-plan-section">
              <h3 class="action-plan-title action-plan-title-tips">💡 INDICACIONES GENERALES</h3>
              <ul class="action-plan-list">
                <li><span class="action-check">✓</span> Aplicar los productos en el orden recomendado para mejores resultados</li>
                <li><span class="action-check">✓</span> Utilizar diariamente, preferiblemente mañana y noche</li>
                <li><span class="action-check">✓</span> Realizar prueba de sensibilidad antes de aplicar en toda la cara</li>
                <li><span class="action-check">✓</span> Consultar con especialista si se presentan reacciones adversas</li>
              </ul>
            </div>
          </section>
        </section>
      `,te=e=>`
            <header class="pdf-header pdf-header-compact">
              <div>
                <h2>Productos Recomendados</h2>
                <p>${e===0?`Rutina personalizada para tu tipo de piel`:`Continuación de la rutina personalizada`}</p>
              </div>
              <span class="page-badge">Página ${e+x}</span>
            </header>
          `,ne=(e,t,n)=>{let r={};e.forEach(e=>{let t=Yn(e)||`OTROS`;r[t]||(r[t]=[]),r[t].push(e)});let i=qn.filter(e=>r[e]).map(e=>`
              <div class="routine-step-section">
                <h4 class="routine-step-title">${$(Jn[e]||e)}</h4>
                <div class="products-grid">
                  ${r[e].map(e=>S(e)).join(``)}
                </div>
              </div>
            `).join(``);return`
          <section class="pdf-page ${n?`pdf-page-with-summary`:``}">
            ${te(t)}
            <section class="products-section">
              <h3 class="products-title">PRODUCTOS RECOMENDADOS (${g.length})</h3>
              ${i}
            </section>
            ${n?C():`<div class="page-spacer"></div>`}
          </section>
        `},T=_.map((e,t)=>ne(e,t,v&&t===_.length-1)).join(``),re=v?``:`
            <section class="pdf-page pdf-page-summary-only">
              <header class="pdf-header pdf-header-compact">
                <div>
                  <h2>Indicaciones Finales</h2>
                  <p>Cierre de la rutina personalizada</p>
                </div>
                <span class="page-badge">Página ${_.length+x}</span>
              </header>
              ${C()}
            </section>
          `;h.innerHTML=`
        <style>
          .pdf-page {
            width: 210mm;
            height: 297mm;
            box-sizing: border-box;
            padding: 16mm 14mm 14mm;
            background: #ffffff;
            color: #333333;
            display: flex;
            flex-direction: column;
            gap: 10px;
          }
          .pdf-page + .pdf-page {
            margin-top: 8mm;
          }
          .pdf-header {
            border-bottom: 2px solid ${qt};
            padding-bottom: 8px;
          }
          .pdf-header-main {
            text-align: center;
            border-bottom: 3px solid ${q};
            padding-bottom: 12px;
          }
          .brand-mark {
            display: flex;
            justify-content: center;
            margin-bottom: 10px;
          }
          .brand-mark span {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 52mm;
            height: 20mm;
            background: ${q};
            color: #ffffff;
            border-radius: 3mm;
            font-family: 'Times New Roman', serif;
            font-size: 18pt;
            letter-spacing: 2.4mm;
            padding-left: 2.4mm;
            box-sizing: border-box;
          }
          .pdf-header-main h1 {
            font-size: 21pt;
            color: ${q};
            margin: 0 0 5px 0;
          }
          .pdf-header-main p,
          .pdf-header-compact p {
            margin: 0;
            color: #666666;
            font-size: 10.5pt;
          }
          .pdf-header-compact {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 10px;
          }
          .pdf-header-compact h2 {
            margin: 0 0 3px 0;
            color: ${q};
            font-size: 16pt;
          }
          .page-badge {
            background: ${qt};
            color: ${q};
            border: 1px solid rgba(168, 50, 110, 0.25);
            border-radius: 999px;
            font-size: 9.5pt;
            font-weight: 700;
            padding: 5px 10px;
            white-space: nowrap;
          }
          .patient-summary {
            display: flex;
            justify-content: space-between;
            gap: 16px;
            font-size: 10.5pt;
            padding-top: 2px;
          }
          .patient-summary p {
            margin: 3px 0;
          }
          .patient-summary-right {
            text-align: right;
          }
          .products-section {
            flex: 1;
            display: flex;
            flex-direction: column;
            min-height: 0;
          }
          .products-title {
            margin: 2px 0 8px 0;
            color: ${q};
            font-size: 14pt;
          }
          .routine-step-section {
            margin: 6px 0;
          }
          .routine-step-title {
            margin: 4px 0 5px 0;
            color: ${q};
            font-size: 11pt;
            font-weight: 700;
            border-bottom: 1px solid ${qt};
            padding-bottom: 2px;
          }
          .products-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            align-content: start;
          }
          .product-card {
            border: 1.4px solid ${q};
            border-radius: 4mm;
            padding: 9px;
            background: #ffffff;
            display: flex;
            flex-direction: column;
            min-height: 0;
            box-shadow: 0 0 0 0.6px rgba(168, 50, 110, 0.04);
          }
          .product-image {
            width: 100%;
            height: 33mm;
            background: #f4f4f4;
            border-radius: 3mm;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            margin-bottom: 8px;
          }
          .product-image img {
            width: 100%;
            height: 100%;
            object-fit: contain;
            display: block;
          }
          .product-no-image {
            color: #9a9a9a;
            font-size: 9pt;
          }
          .product-content {
            display: flex;
            flex-direction: column;
            gap: 7px;
          }
          .product-name {
            margin: 0;
            font-size: 10.8pt;
            line-height: 1.28;
            font-weight: 700;
            color: #333333;
            padding-bottom: 6px;
            border-bottom: 1px solid #e6e6e6;
            min-height: 22px;
          }
          .product-meta {
            display: flex;
            flex-direction: column;
            gap: 4px;
          }
          .product-meta p {
            margin: 0;
            font-size: 8pt;
            line-height: 1.48;
          }
          .product-indicator {
            color: #888888;
          }
          .product-efficacy {
            color: #16a34a;
          }
          .product-usage {
            color: #565656;
          }
          .summary-block {
            background: ${qt};
            border-left: 3px solid ${q};
            border-radius: 3mm;
            padding: 10px 12px;
          }
          .summary-block h4 {
            margin: 0 0 8px 0;
            color: ${q};
            font-size: 11.5pt;
          }
          .summary-block ul {
            margin: 0;
            padding-left: 16px;
            color: #666666;
            font-size: 8.6pt;
            line-height: 1.55;
          }
          .qr-block {
            text-align: center;
            border-top: 1.5px solid ${qt};
            padding-top: 10px;
          }
          .qr-block img {
            width: 24mm;
            height: 24mm;
            display: block;
            margin: 0 auto 6px;
          }
          .qr-block p {
            margin: 3px 0;
            color: #8a8a8a;
            font-size: 8pt;
          }
          .qr-footnote {
            font-size: 7.2pt !important;
            color: #b0b0b0 !important;
          }
          .page-spacer {
            height: 1px;
          }
          .pdf-page-summary-only {
            justify-content: space-between;
          }

          /* ===== REPORT PAGE STYLES ===== */
          .report-patient-info {
            display: flex;
            align-items: center;
            gap: 16px;
            padding: 12px 0;
            border-bottom: 1.5px solid #e6e6e6;
          }
          .report-patient-photo {
            width: 28mm;
            height: 28mm;
            border-radius: 50%;
            object-fit: cover;
            border: 2px solid ${q};
          }
          .report-patient-details h2 {
            margin: 0 0 4px 0;
            font-size: 16pt;
            color: #333;
          }
          .report-patient-details p {
            margin: 2px 0;
            font-size: 9.5pt;
            color: #555;
          }
          .report-skin-type {
            padding: 8px 0;
          }
          .report-skin-type h3,
          .report-summary h3,
          .report-critical h3,
          .report-metrics h3 {
            margin: 0 0 6px 0;
            font-size: 12pt;
            color: ${q};
            border-bottom: 1.5px solid ${qt};
            padding-bottom: 4px;
          }
          .report-skin-type-content {
            display: flex;
            align-items: center;
            gap: 12px;
          }
          .report-skin-code {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: ${q};
            color: #fff;
            font-weight: 700;
            font-size: 14pt;
            padding: 6px 14px;
            border-radius: 6px;
            letter-spacing: 1.5px;
          }
          .report-skin-type-content p {
            margin: 0;
            font-size: 10pt;
            color: #444;
          }
          .report-summary p {
            margin: 4px 0 0 0;
            font-size: 9pt;
            line-height: 1.5;
            color: #444;
          }
          .report-critical {
            padding: 6px 0;
          }
          .report-critical-items {
            display: flex;
            flex-direction: column;
            gap: 5px;
          }
          .report-critical-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 5px 10px;
            background: #fdf2f8;
            border-radius: 4px;
            border-left: 3px solid ${q};
          }
          .report-critical-name {
            font-weight: 700;
            font-size: 9.5pt;
            color: #333;
          }
          .report-critical-value {
            font-weight: 600;
            font-size: 9pt;
          }
          .report-metrics {
            padding: 4px 0;
          }
          .report-metrics-page {
            flex: 1;
            display: flex;
            flex-direction: column;
            min-height: 0;
          }
          .report-metrics-scale {
            margin: 0 0 6px 0;
            font-size: 9pt;
            color: #888;
          }
          .report-metrics-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            align-content: start;
          }
          .report-metrics-empty {
            grid-column: 1 / -1;
            margin: 6px 0 0 0;
            font-size: 9pt;
            color: #777;
          }
          .report-metric-card {
            border: 1px solid #e6e6e6;
            border-radius: 6px;
            padding: 9px 10px;
            background: #fafafa;
          }
          .report-metric-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 5px;
          }
          .report-metric-name {
            font-size: 10pt;
            font-weight: 700;
            color: #333;
          }
          .report-metric-level {
            font-size: 8pt;
            font-weight: 700;
            color: #fff;
            padding: 2px 8px;
            border-radius: 3px;
          }
          .report-metric-bar-bg {
            width: 100%;
            height: 6px;
            background: #e6e6e6;
            border-radius: 2px;
            margin-bottom: 4px;
          }
          .report-metric-bar {
            height: 100%;
            border-radius: 2px;
          }
          .report-metric-value {
            font-size: 8.5pt;
            color: #666;
          }

          /* ===== ACTION PLAN STYLES ===== */
          .action-plan {
            display: flex;
            flex-direction: column;
            gap: 14px;
            flex: 1;
          }
          .action-plan-section {
            background: #fdf2f8;
            border-radius: 4mm;
            padding: 12px 16px;
            border-left: 4px solid ${q};
          }
          .action-plan-title {
            margin: 0 0 8px 0;
            font-size: 12pt;
            font-weight: 700;
          }
          .action-plan-title-week { color: #16a34a; }
          .action-plan-title-month { color: #7c3aed; }
          .action-plan-title-followup { color: #2563eb; }
          .action-plan-title-tips { color: ${q}; }
          .action-plan-list {
            margin: 0;
            padding: 0;
            list-style: none;
          }
          .action-plan-list li {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 10pt;
            color: #444;
            padding: 4px 0;
            line-height: 1.4;
          }
          .action-check {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            background: #10b981;
            color: #fff;
            font-size: 10pt;
            font-weight: 700;
            flex-shrink: 0;
          }
          .action-plan-followup {
            background: #f0f4ff;
            border-radius: 4mm;
            padding: 12px 16px;
            border-left: 4px solid #2563eb;
          }
          .action-plan-followup p {
            margin: 0;
            font-size: 10pt;
            color: #444;
            line-height: 1.5;
          }
        </style>
        ${w()}
        ${T}
        ${re}
      `,document.body.appendChild(h),await new Promise(e=>setTimeout(e,1500)),console.log(`[PDF] 🎨 Convirtiendo páginas HTML a PDF...`);let E=new je({orientation:`portrait`,unit:`mm`,format:`a4`,compress:!1}),ie=E.internal.pageSize.getWidth(),D=E.internal.pageSize.getHeight(),O=Array.from(h.querySelectorAll(`.pdf-page`)),ae=0,oe=Math.max(2.4,Math.min(3,(window.devicePixelRatio||1)*1.35));for(let e of O){let t=await(0,Ot.default)(e,{scale:oe,useCORS:!0,allowTaint:!1,backgroundColor:`#ffffff`,logging:!1,windowWidth:Math.ceil(e.scrollWidth),windowHeight:Math.ceil(e.scrollHeight)}),n=t.getContext(`2d`);n&&(n.imageSmoothingEnabled=!0,n.imageSmoothingQuality=`high`);let r=t.toDataURL(`image/jpeg`,.98);ae>0&&E.addPage(),E.addImage(r,`JPEG`,0,0,ie,D,void 0,`MEDIUM`),ae+=1}console.log(`[PDF] 📄 PDF paginado en ${ae} página(s)`),document.body.removeChild(h);let k=E.output(`blob`);xt(new File([k],c,{type:`application/pdf`})),console.log(`[PDF] 💾 Descargando PDF en el browser:`,c),E.save(c);let A=null;try{let e=E.output(`datauristring`),t=await fetch(Ue.GENERAR_RUTINA,{method:`POST`,headers:{"Content-Type":`application/json`},signal:(()=>{let e=new AbortController;return setTimeout(()=>e.abort(),12e4),e.signal})(),body:JSON.stringify({pdfBase64:e,filename:c,patientData:{xm:U==null?void 0:U.xm,nl:U==null?void 0:U.nl,fecha:new Date().toISOString()}})});if(t.ok){let e=await t.json();e.success&&(A=e.url,console.log(`[PDF] ✅ PDF también guardado en servidor:`,A))}else{let e=await t.text();console.warn(`[PDF] ⚠️ Falló guardado en servidor (${t.status}):`,e)}}catch(e){console.warn(`[PDF] ⚠️ Servidor no disponible, solo descarga local:`,e.message)}let j=null;return A?(console.log(`[PDF] 🔲 Generando QR...`),j=await Dt.toDataURL(A,{width:300,margin:2,errorCorrectionLevel:`H`,color:{dark:q,light:`#FFFFFF`}})):console.warn(`[PDF] ⚠️ Sin URL pública: QR y botón de servidor deshabilitados`),yt(A||`local`),ht(p),_t(!1),console.log(`[PDF] ✅ ¡PDF generado exitosamente!`),{pdfUrl:A||`local`,qrUrl:j}}catch(e){return console.error(`[PDF] ❌ Error generando PDF:`,e),_t(!1),alert(`Error al generar el PDF: `+e.message),null}},br=(e,t)=>{let n=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||``);try{n?window.location.href=e:window.open(e,`_blank`,`noopener,noreferrer`)||(window.location.href=e)}finally{t!=null&&t.revokeAfterMs&&setTimeout(()=>URL.revokeObjectURL(e),t.revokeAfterMs)}},xr=async e=>{let t=await e.arrayBuffer(),n=``,r=new Uint8Array(t),i=32768;for(let e=0;e<r.length;e+=i)n+=String.fromCharCode(...r.subarray(e,e+i));return`data:application/pdf;base64,${btoa(n)}`},Sr=async()=>{if(vt&&vt!==`local`)return vt;if(!bt)return null;try{let e=await xr(bt),t=await fetch(Ue.GENERAR_RUTINA,{method:`POST`,headers:{"Content-Type":`application/json`},signal:(()=>{let e=new AbortController;return setTimeout(()=>e.abort(),12e4),e.signal})(),body:JSON.stringify({pdfBase64:e,filename:bt.name,patientData:{xm:U==null?void 0:U.xm,nl:U==null?void 0:U.nl,fecha:new Date().toISOString()}})});if(!t.ok)return null;let n=await t.json();return n!=null&&n.success?String(n.url||``):null}catch(e){return null}},Cr=()=>{if(vt&&vt!==`local`){br(vt);return}if(bt){br(URL.createObjectURL(bt),{revokeAfterMs:12e4}),Sr().then(e=>{e&&yt(e)}).catch(()=>{});return}alert(`No se encontró el archivo PDF. Genera la rutina de nuevo.`)};(0,P.useEffect)(()=>{H!=null&&H.Yxcjs&&H.Yxcjs.length>0&&H.Yxcjs.forEach(e=>{let t=new Image;t.src=pn(e.yx_dz)})},[H]);let wr=e=>{let t=(e==null?void 0:e.jcmc)||``,n=Jt[(e==null?void 0:e.jclx)||``]||{overlayType:`NONE`,overlayColor:`transparent`,category:`superficie`},r=Zt[t];if(!r){let e=Object.keys(Zt).find(e=>t.toLowerCase().includes(e.toLowerCase()));e&&(r=Zt[e])}let i=Gn(Un(e,G,zt,_n(),(r==null?void 0:r.products)||[])||[]),a=[t];return n.overlayType!==`NONE`&&a.push(n.overlayType),(t.includes(`Mancha`)||t.includes(`UV`))&&a.push(`Pigmento UV`),t.includes(`Acné`)&&a.push(`Acné UV`,`Diagrama termodinámico`),{name:t,overlayType:n.overlayType,overlayColor:n.overlayColor,overlayDesc:Tr(n.overlayType,n.overlayColor),tags:a,products:i}},Tr=(e,t)=>{switch(e){case`LINES`:return`Líneas amarillas muestran arrugas detectadas`;case`DOTS`:return`Puntos rojos indican poros dilatados detectados`;case`HEATMAP`:return`Mapa de calor muestra intensidad (verde bajo, rojo alto)`;case`SPOTS`:return t===`#9333EA`?`Manchas moradas indican daño UV profundo`:`Manchas indican acumulación de pigmento`;default:return`Imagen natural sin overlay`}},Er=(0,P.useMemo)(()=>Nn(),[V,W]),{canonicalSkinTypeCode:Dr,canonicalSkinTypeDescription:Or,canonicalSkinTypeText:kr,canonicalActiveCodes:Ar,canonicalPredominantCode:jr}=(0,P.useMemo)(()=>Pn(Er),[Er]);return(0,P.useEffect)(()=>{qe&&!Ar.includes(qe)&&I(null)},[qe,Ar,Ar.join(``)]),we?(0,B.jsxs)(x,{sx:{p:3,bgcolor:`#100A10`,minHeight:`100vh`},children:[(0,B.jsx)(ve,{severity:`error`,sx:{mb:2},children:we}),(0,B.jsx)(S,{variant:`outlined`,startIcon:(0,B.jsx)(r,{}),onClick:J,children:`Volver`})]}):xe?(0,B.jsx)(x,{sx:{p:3,bgcolor:`#100A10`,minHeight:`100vh`},children:(0,B.jsx)(re,{variant:`rectangular`,height:600,sx:{bgcolor:`#1C1120`}})}):(0,B.jsxs)(x,{className:`skin-analysis-page`,sx:{minHeight:`100vh`,bgcolor:`#100A10`},children:[(0,B.jsx)(`style`,{children:`
        .skin-analysis-page .personalizada-card.MuiBox-root {
          display: grid !important;
          grid-template-columns: 28px 75px minmax(0, 1fr) !important;
          grid-template-areas: "check image content" !important;
          align-items: start !important;
          width: 100% !important;
          flex-direction: unset !important;
        }
        .skin-analysis-page .personalizada-card .MuiCheckbox-root {
          grid-area: check !important;
          align-self: start !important;
          width: auto !important;
        }
        .skin-analysis-page .personalizada-card .personalizada-image.MuiBox-root {
          grid-area: image !important;
          width: 75px !important;
          min-width: 75px !important;
          max-width: 75px !important;
          height: 75px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          flex-direction: column !important;
        }
        .skin-analysis-page .personalizada-card .personalizada-content.MuiBox-root {
          grid-area: content !important;
          width: auto !important;
          min-width: 0 !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: flex-start !important;
        }
        .skin-analysis-page .personalizada-card .personalizada-content .MuiBox-root {
          width: auto !important;
          align-items: flex-start !important;
        }
        @media (min-width: 600px) {
          .skin-analysis-page .personalizada-card.MuiBox-root {
            grid-template-columns: 32px 120px minmax(0, 1fr) !important;
          }
          .skin-analysis-page .personalizada-card .personalizada-image.MuiBox-root {
            width: 120px !important;
            min-width: 120px !important;
            max-width: 120px !important;
            height: 100px !important;
          }
        }
      `}),(0,B.jsx)(M,{sx:{p:.5,borderRadius:0,bgcolor:`#1C1120`,borderBottom:`1px solid rgba(212,84,138,0.25)`,position:`sticky`,top:0,zIndex:1100},children:(0,B.jsxs)(x,{sx:{position:`relative`,minHeight:32,display:`flex`,alignItems:`center`,justifyContent:`center`},children:[(0,B.jsx)(S,{variant:`text`,startIcon:(0,B.jsx)(r,{}),onClick:J,size:`small`,sx:{color:`#D0B8C8`,py:0,position:`absolute`,left:0,minWidth:0,px:{xs:.5,sm:1}},children:`Volver`}),(0,B.jsx)(N,{variant:`caption`,sx:{color:`#D0B8C8`,fontWeight:`bold`,textAlign:`center`,px:{xs:10,sm:12},width:`100%`,display:`block`},children:`Sistema de Análisis de Piel`}),(0,B.jsx)(S,{variant:`text`,size:`small`,onClick:()=>At(!0),sx:{color:`#D0B8C8`,py:0,px:{xs:.5,sm:1},minWidth:0,position:`absolute`,right:0,"&:hover":{color:`#00BCD4`}},title:`Pantalla completa`,children:(0,B.jsx)(he,{fontSize:`small`})})]})}),(0,B.jsxs)(x,{sx:{...Et&&{position:`fixed`,top:0,left:0,width:`100vw`,height:`100vh`,zIndex:1300,bgcolor:`#100A10`,overflowY:`auto`,display:`flex`,flexDirection:`column`,transition:`all 0.3s ease`}},children:[(0,B.jsx)(M,{sx:{borderRadius:0,bgcolor:`#1C1120`,position:`sticky`,top:Et?0:32,zIndex:1099,borderBottom:`1px solid rgba(212,84,138,0.25)`},children:(0,B.jsxs)(x,{sx:{position:`relative`,display:`flex`,alignItems:`center`},children:[(0,B.jsxs)(me,{value:Ae,onChange:an,variant:`scrollable`,scrollButtons:`auto`,allowScrollButtonsMobile:!0,sx:{flex:1,minHeight:{xs:50,md:60},"& .MuiTab-root":{color:`#D0B8C8`,minWidth:{xs:92,sm:110,md:160},fontSize:{xs:`0.64rem`,sm:`0.72rem`,md:`0.85rem`},fontWeight:600,textTransform:`uppercase`,letterSpacing:.5,"&.Mui-selected":{color:q}},"& .MuiTabs-flexContainer":{justifyContent:{xs:`center`,sm:`center`}},"& .MuiTabs-indicator":{bgcolor:q,height:3},"& .MuiTabs-scrollButtons":{color:q}},children:[(0,B.jsx)(A,{icon:(0,B.jsx)(D,{}),label:`Multi-Espectro`,iconPosition:`start`}),(0,B.jsx)(A,{icon:(0,B.jsx)(le,{}),label:`Análisis`,iconPosition:`start`}),(0,B.jsx)(A,{icon:(0,B.jsx)(ee,{}),label:`Tipo Piel`,iconPosition:`start`}),(0,B.jsx)(A,{icon:(0,B.jsx)(T,{}),label:`Informe`,iconPosition:`start`}),(0,B.jsx)(A,{icon:(0,B.jsx)(ee,{}),label:`Predicción`,iconPosition:`start`})]}),Et&&(0,B.jsx)(S,{variant:`text`,size:`small`,onClick:()=>At(!1),sx:{color:`#D0B8C8`,minWidth:0,px:1.5,py:0,flexShrink:0,"&:hover":{color:`#ef5350`},transition:`color 0.2s`},title:`Salir de pantalla completa`,children:(0,B.jsx)(ae,{fontSize:`small`})})]})}),(0,B.jsxs)(x,{sx:{p:1},children:[(0,B.jsx)(Wt,{value:Ae,index:0,children:(0,B.jsx)(x,{sx:{display:`flex`,flexDirection:`column`,alignItems:`center`,width:`100%`,maxWidth:1200,margin:`0 auto`},children:(0,B.jsx)(M,{elevation:0,sx:{width:`100%`,p:{xs:1,md:2},bgcolor:`rgba(26, 35, 50, 0.4)`,borderRadius:4,backdropFilter:`blur(10px)`,border:`1px solid rgba(255, 255, 255, 0.05)`,display:`flex`,flexDirection:`column`,alignItems:`center`,position:`relative`,overflow:`hidden`},children:H!=null&&H.Yxcjs&&H.Yxcjs.length>0?(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(x,{sx:{width:`100%`,display:`flex`,justifyContent:`center`,mb:3,position:`relative`},children:(0,B.jsx)(_,{in:!0,children:(0,B.jsxs)(x,{sx:{position:`relative`,maxWidth:{xs:`100%`,md:720,lg:820},width:`100%`,borderRadius:3,overflow:`hidden`,boxShadow:`0 20px 80px rgba(0,0,0,0.8)`,border:`2px solid rgba(255,255,255,0.05)`,bgcolor:`#000`,display:`flex`,alignItems:`center`,justifyContent:`center`},children:[(0,B.jsxs)(x,{sx:{width:`100%`,minHeight:{xs:`36vh`,md:`54vh`},bgcolor:`#000`,display:`flex`,alignItems:`center`,justifyContent:`center`,position:`relative`},children:[Ve&&(0,B.jsx)(x,{sx:{position:`absolute`,top:0,left:0,right:0,bottom:0,display:`flex`,alignItems:`center`,justifyContent:`center`,bgcolor:`rgba(0,0,0,0.5)`,zIndex:1},children:(0,B.jsx)(te,{size:40,sx:{color:q}})}),(0,B.jsx)(x,{component:`img`,src:dn(),alt:un(Re),onLoad:()=>He(!1),sx:{width:`100%`,height:`auto`,maxHeight:`70vh`,objectFit:`contain`,display:`block`,opacity:Ve?.3:1,transition:`opacity 0.3s ease, transform 0.5s ease`}})]}),(0,B.jsxs)(x,{sx:{position:`absolute`,top:12,left:12,bgcolor:`rgba(0,0,0,0.7)`,backdropFilter:`blur(8px)`,color:`#fff`,px:1.2,py:.6,borderRadius:`6px`,fontSize:`0.65rem`,display:`flex`,alignItems:`center`,gap:.8,border:`1px solid rgba(255,255,255,0.15)`,zIndex:2,boxShadow:`0 4px 12px rgba(0,0,0,0.5)`,pointerEvents:`none`},children:[(0,B.jsx)(ee,{sx:{fontSize:12}}),(0,B.jsx)(N,{variant:`caption`,sx:{fontSize:`inherit`,fontWeight:`bold`,textTransform:`uppercase`,letterSpacing:.5},children:`Frente`})]})]})},Re)}),(0,B.jsx)(`div`,{className:`thumbnail-strip-navbar`,style:{width:`100%`,marginTop:8,paddingBottom:8,paddingLeft:16,paddingRight:16,display:`flex`,flexDirection:`row`,flexWrap:`nowrap`,justifyContent:`flex-start`,alignItems:`center`,gap:12,overflowX:`auto`,boxSizing:`border-box`},children:H.Yxcjs.sort((e,t)=>e.jlsx-t.jlsx).map(e=>{let t=Yt[e.gplx]||{label:e.gplx,description:`Análisis`},n=Re===e.gplx;return(0,B.jsxs)(`div`,{onClick:()=>Rn(e.gplx),style:{flex:`0 0 90px`,width:90,minWidth:90,maxWidth:90,cursor:`pointer`,textAlign:`center`,opacity:n?1:.6,transform:n?`scale(1.05)`:`scale(1)`,transition:`all 0.3s ease`},children:[(0,B.jsx)(`div`,{style:{width:90,height:65,borderRadius:8,overflow:`hidden`,border:n?`2.5px solid ${q}`:`1px solid rgba(255,255,255,0.15)`,boxShadow:n?`0 0 15px rgba(160,34,125,0.4)`:`none`,marginBottom:6,backgroundColor:`#000`,flexShrink:0},children:(0,B.jsx)(`img`,{src:pn(e.yx_dz),alt:t.label,style:{width:`100%`,height:`100%`,objectFit:`cover`,display:`block`}})}),(0,B.jsx)(`span`,{style:{color:n?q:`#FFFFFF`,fontSize:`0.58rem`,fontWeight:n?700:400,display:`block`,whiteSpace:`nowrap`,overflow:`hidden`,textOverflow:`ellipsis`,lineHeight:1.2,textTransform:`uppercase`,letterSpacing:.5,fontFamily:`inherit`},children:t.label})]},e.gplx)})})]}):(0,B.jsx)(ve,{severity:`info`,sx:{width:`100%`},children:`Sin imágenes disponibles`})})})}),(0,B.jsx)(Wt,{value:Ae,index:1,children:(0,B.jsxs)(M,{sx:{p:3,bgcolor:`#1C1120`,borderRadius:3,boxShadow:`0 4px 20px rgba(0,0,0,0.3)`},children:[(0,B.jsxs)(p,{fullWidth:!0,sx:{mb:3},children:[(0,B.jsx)(S,{variant:We===0?`contained`:`outlined`,onClick:()=>Ln(0),size:`large`,sx:{bgcolor:We===0?q:`transparent`,color:We===0?`#FFFFFF`:`#D0B8C8`,borderColor:`rgba(212,84,138,0.25)`,"&:hover":{bgcolor:We===0?q:`rgba(160,34,125,0.1)`}},children:`Superficie`}),(0,B.jsx)(S,{variant:We===1?`contained`:`outlined`,onClick:()=>Ln(1),size:`large`,sx:{bgcolor:We===1?`#A8326E`:`transparent`,color:We===1?`#FFFFFF`:`#D0B8C8`,borderColor:`rgba(212,84,138,0.25)`,"&:hover":{bgcolor:We===1?`#A8326E`:`rgba(168,50,110,0.1)`}},children:`Profundas (Sebo)`})]}),(0,B.jsx)(x,{sx:{mb:3,display:`grid`,gridTemplateColumns:{xs:`1fr 1fr`,sm:`repeat(3, 1fr)`,md:`repeat(4, 1fr)`},gap:1},children:gn().map((e,t)=>(0,B.jsx)(S,{variant:F===e?`contained`:`outlined`,onClick:()=>Ke(e),fullWidth:!0,sx:{borderRadius:3,px:{xs:1,sm:2},py:{xs:1.2,sm:1},fontSize:{xs:`0.8rem`,sm:`0.875rem`},bgcolor:F===e?We===0?q:`#A8326E`:`rgba(255,255,255,0.05)`,color:F===e?`#FFFFFF`:`#D0B8C8`,borderColor:`rgba(212,84,138,0.25)`,fontWeight:F===e?`bold`:`normal`,transition:`all 0.2s ease`,textTransform:`none`,"&:hover":{bgcolor:F===e?We===0?q:`#A8326E`:`rgba(160,34,125,0.1)`}},children:e.jcmc},t))}),F&&(0,B.jsx)(_,{in:!0,children:(0,B.jsxs)(x,{children:[(0,B.jsxs)(N,{variant:`h6`,sx:{color:`#FFFFFF`,mb:3,textAlign:`center`},children:[F.jcmc,` - Indicadores cuantitativos`]}),(0,B.jsxs)(h,{container:!0,spacing:{xs:2,md:1.5},className:`skin-analysis-content`,sx:{maxWidth:{md:1120,lg:1200},mx:`auto`},children:[(0,B.jsx)(h,{size:{xs:12,md:5},className:`skin-analysis-image-column`,children:(()=>{let e=wr(F);return(0,B.jsxs)(x,{children:[(0,B.jsx)(x,{className:`skin-analysis-image-wrapper`,sx:{display:`flex`,justifyContent:{xs:`center`,md:`flex-end`},alignItems:`center`,width:`100%`,mb:3,pr:{md:1.5}},children:(0,B.jsxs)(x,{className:`skin-analysis-image-container`,onClick:()=>L(!0),sx:{position:`relative`,width:{xs:300,md:360,lg:400},maxWidth:`100%`,margin:`0 auto`,borderRadius:2,overflow:`hidden`,border:`3px solid ${e.overlayColor===`transparent`?`rgba(212,84,138,0.25)`:e.overlayColor}`,boxShadow:`0 8px 32px ${e.overlayColor}40`,cursor:`zoom-in`,transition:`all 0.3s ease`,"&:hover":{transform:`scale(1.02)`,boxShadow:`0 12px 48px ${e.overlayColor}60`}},children:[(0,B.jsx)(x,{className:`skin-analysis-image`,component:`img`,src:sn()||`/placeholder-skin.png`,alt:F.jcmc,sx:{width:`100%`,height:`auto`,minHeight:{xs:`400px`,md:`470px`,lg:`520px`},objectFit:`contain`,display:`block`},onError:e=>{console.error(`[MainImage] Failed to load:`,sn()),console.error(`[MainImage] Error event:`,e)},onLoad:e=>{console.log(`[MainImage] ✅ Loaded successfully!`),console.log(`[MainImage] Natural dimensions:`,e.target.naturalWidth,`x`,e.target.naturalHeight),console.log(`[MainImage] Display dimensions:`,e.target.width,`x`,e.target.height)}}),(0,B.jsx)(O,{label:e.overlayType,size:`small`,sx:{position:`absolute`,top:8,right:8,bgcolor:e.overlayColor===`transparent`?`rgba(212,84,138,0.25)`:`${e.overlayColor}CC`,color:`#FFFFFF`,fontWeight:`bold`,fontSize:`0.7rem`}})]})}),(0,B.jsx)(k,{direction:`row`,spacing:1,sx:{mt:2,flexWrap:`wrap`,gap:1,justifyContent:`center`},children:e.tags.map((e,t)=>(0,B.jsx)(O,{label:e,size:`small`,sx:{bgcolor:`rgba(160,34,125,0.2)`,color:q,border:`1px solid ${q}`,fontWeight:`bold`}},t))}),(0,B.jsx)(N,{variant:`caption`,sx:{color:`#D0B8C8`,display:`block`,mt:1,fontStyle:`italic`,textAlign:`center`},children:e.overlayDesc}),(0,B.jsx)(N,{variant:`caption`,sx:{color:q,display:`block`,mt:1.5,textAlign:`center`,fontWeight:`bold`,fontSize:`0.75rem`},children:`🔍 Toca la imagen para ampliar`})]})})()}),(0,B.jsx)(h,{size:{xs:12,md:7},className:`skin-analysis-gauge-column`,children:(0,B.jsx)(x,{className:`skin-analysis-gauge`,sx:{display:`flex`,flexDirection:`column`,alignItems:{xs:`center`,md:`flex-start`},justifyContent:`center`,minHeight:420,width:`100%`,pl:{md:1.5}},children:(()=>{let e=Math.max(0,Math.min(100,parseFloat(F.jcz)||0)),t=cn(e),n=Gt[parseInt(F.dlcfgjz)-1]||`N/A`,r=wn(parseInt(F.dlcfgjz)||1),i=e*3.6;return(0,B.jsx)(x,{sx:{width:`100%`,maxWidth:460,p:{xs:2,md:2.5},borderRadius:3,bgcolor:`rgba(15,20,30,0.72)`,border:`1px solid ${t}55`,boxShadow:`0 12px 34px ${t}22`},children:(0,B.jsxs)(k,{alignItems:`center`,spacing:2,children:[(0,B.jsx)(O,{label:F.jcmc,sx:{bgcolor:`${t}22`,color:t,border:`1px solid ${t}66`,fontWeight:700}}),(0,B.jsx)(x,{sx:{position:`relative`,width:{xs:160,sm:190,md:220},height:{xs:160,sm:190,md:220},borderRadius:`50%`,background:`conic-gradient(${t} ${i}deg, rgba(176,184,193,0.18) 0deg)`,padding:`10px`,boxShadow:`0 0 0 1px ${t}33, 0 0 28px ${t}44`,flexShrink:0},children:(0,B.jsxs)(x,{sx:{width:`100%`,height:`100%`,borderRadius:`50%`,backgroundColor:`#19253a`,border:`1px solid rgba(255,255,255,0.08)`,display:`flex`,flexDirection:`column`,alignItems:`center`,justifyContent:`center`},children:[(0,B.jsx)(N,{sx:{color:t,fontWeight:900,lineHeight:1,fontSize:{xs:`2rem`,sm:`2.5rem`,md:`3rem`}},children:e.toFixed(0)}),(0,B.jsx)(N,{sx:{color:`#E8D0DD`,fontWeight:800,mt:.5,fontSize:{xs:`0.8rem`,sm:`0.9rem`,md:`1rem`}},children:n}),(0,B.jsx)(N,{sx:{color:`#C0A0B5`,fontSize:{xs:`0.7rem`,sm:`0.78rem`,md:`0.82rem`},mt:.5},children:`/100`})]})}),(0,B.jsxs)(k,{direction:`row`,spacing:1,flexWrap:`wrap`,justifyContent:`center`,children:[(0,B.jsx)(O,{label:`${ln(e)} ${r}`,sx:{bgcolor:`rgba(255,255,255,0.08)`,color:`#E6EDF8`,fontWeight:700}}),(0,B.jsx)(O,{label:`Nivel ${n}`,sx:{bgcolor:`${t}22`,color:t,border:`1px solid ${t}66`,fontWeight:700}})]}),(0,B.jsx)(N,{variant:`body2`,sx:{color:`#B8C5D8`,textAlign:`center`,lineHeight:1.72,px:1},children:In(F)})]})})})()})})]}),(0,B.jsxs)(`div`,{style:{marginTop:`40px`,paddingTop:`30px`,borderTop:`1px solid rgba(212,84,138,0.25)`,width:`100%`},children:[(0,B.jsxs)(`h3`,{style:{fontSize:`18px`,fontWeight:600,color:`#FFFFFF`,marginBottom:`20px`,display:`flex`,alignItems:`center`,gap:`8px`,justifyContent:`center`},children:[(0,B.jsx)(`span`,{children:`📸`}),`Fotos Analizadas`]}),(0,B.jsx)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(auto-fit, minmax(140px, 1fr))`,gap:`16px`,maxWidth:`700px`,margin:`0 auto`},children:Xt.map(e=>{let t=fn(e.gplx);return console.log(`🔍 [PhotoGrid] ${e.gplx}:`,{config:e,photo:t,hasImage:!!(t!=null&&t.yx_dz),imageUrl:t==null?void 0:t.yx_dz,allPhotos:H==null?void 0:H.Yxcjs}),t!=null&&t.yx_dz?(0,B.jsxs)(`div`,{style:{background:`#1C1120`,border:`1px solid rgba(212,84,138,0.25)`,borderRadius:`8px`,padding:`12px`,textAlign:`center`,transition:`all 0.3s ease`,cursor:`pointer`},onMouseEnter:e=>{e.currentTarget.style.borderColor=q,e.currentTarget.style.boxShadow=`0 4px 12px rgba(160,34,125,0.2)`,e.currentTarget.style.transform=`translateY(-2px)`},onMouseLeave:e=>{e.currentTarget.style.borderColor=`rgba(212,84,138,0.25)`,e.currentTarget.style.boxShadow=`none`,e.currentTarget.style.transform=`translateY(0)`},children:[(0,B.jsx)(`div`,{style:{width:`100%`,aspectRatio:`1`,marginBottom:`8px`,borderRadius:`6px`,overflow:`hidden`,background:`#100A10`,border:`2px solid rgba(255,255,255,0.1)`},children:(0,B.jsx)(`img`,{src:pn(t.yx_dz),alt:e.label,style:{width:`100%`,height:`100%`,objectFit:`cover`,display:`block`},onError:e=>{console.error(`Failed to load image: ${t.yx_dz}`),e.currentTarget.style.display=`none`}})}),(0,B.jsx)(`h4`,{style:{fontSize:`12px`,fontWeight:600,color:`#FFFFFF`,margin:`8px 0`,textTransform:`uppercase`,letterSpacing:`0.5px`},children:e.label}),(0,B.jsx)(`div`,{style:{display:`flex`,flexWrap:`wrap`,gap:`4px`,marginBottom:`8px`,justifyContent:`center`},children:e.tags.map((e,t)=>(0,B.jsx)(`span`,{style:{fontSize:`10px`,background:`rgba(160,34,125,0.15)`,color:q,padding:`2px 6px`,borderRadius:`3px`,border:`1px solid rgba(160,34,125,0.3)`,whiteSpace:`nowrap`},children:e},t))}),(0,B.jsx)(`p`,{style:{fontSize:`11px`,color:`#D0B8C8`,lineHeight:`1.3`,margin:0},children:e.description})]},e.id):(console.warn(`[PhotoGrid] No image found for ${e.gplx}`),null)})}),(!(H!=null&&H.Yxcjs)||H.Yxcjs.length===0)&&(0,B.jsx)(`div`,{style:{color:q,marginTop:`20px`,textAlign:`center`,padding:`20px`,background:`rgba(160,34,125,0.1)`,borderRadius:`8px`,border:`1px solid rgba(160,34,125,0.3)`},children:`⚠️ No hay fotos disponibles en el estado`})]}),(()=>{let e=wr(F).products||[];return e.length===0?null:(0,B.jsxs)(x,{className:`skin-analysis-products`,sx:{mt:5},children:[(0,B.jsx)(v,{sx:{mb:4,borderColor:`rgba(212,84,138,0.25)`}}),(0,B.jsxs)(N,{variant:`h5`,sx:{color:`#FFFFFF`,fontWeight:`bold`,mb:3,textAlign:`center`},children:[`🛍️ PRODUCTOS RECOMENDADOS PARA `,F.jcmc.toUpperCase()]}),(0,B.jsx)(h,{container:!0,spacing:3,className:`skin-analysis-products-grid`,children:e.map((e,t)=>{let n=Wn(e,t);return(0,B.jsx)(h,{size:{xs:6,sm:6,md:6,lg:3},children:(0,B.jsxs)(_e,{className:`skin-analysis-product-card`,sx:{bgcolor:`#100A10`,border:`2px solid rgba(212,84,138,0.25)`,borderRadius:3,transition:`all 0.3s ease`,height:`100%`,display:`flex`,flexDirection:`column`,"&:hover":{transform:`translateY(-8px)`,borderColor:q,boxShadow:`0 12px 32px rgba(160,34,125,0.4)`}},children:[(0,B.jsx)(x,{onClick:()=>Vt(n),sx:{height:{xs:140,sm:180,md:200},bgcolor:`#1C1120`,display:`flex`,alignItems:`center`,justifyContent:`center`,borderBottom:`2px solid rgba(212,84,138,0.25)`,overflow:`hidden`,flexShrink:0,cursor:`pointer`},children:n.image?(0,B.jsx)(`img`,{src:pn(n.image),alt:n.name,referrerPolicy:`no-referrer`,style:{width:`100%`,height:`100%`,objectFit:`contain`,padding:`10px`},onError:e=>{e.currentTarget.style.display=`none`}}):(0,B.jsx)(N,{variant:`h3`,children:`📦`})}),(0,B.jsxs)(m,{sx:{flexGrow:1,p:2},children:[(0,B.jsx)(N,{variant:`subtitle1`,sx:{color:`#FFFFFF`,fontWeight:`bold`,mb:1,minHeight:48,display:`-webkit-box`,WebkitLineClamp:2,WebkitBoxOrient:`vertical`,overflow:`hidden`},children:n.name||`Producto recomendado`}),n.rating&&(0,B.jsxs)(k,{direction:`row`,alignItems:`center`,spacing:.5,sx:{mb:1.5},children:[(0,B.jsxs)(N,{variant:`h6`,sx:{color:`#FFD700`},children:[`★`.repeat(Math.floor(n.rating)),`☆`.repeat(5-Math.floor(n.rating))]}),(0,B.jsx)(N,{variant:`body2`,sx:{color:`#FFD700`,fontWeight:`bold`},children:n.rating})]}),n.description&&(0,B.jsx)(N,{variant:`body2`,sx:{color:`#D0B8C8`,mb:2,lineHeight:1.6,minHeight:60,display:`-webkit-box`,WebkitLineClamp:3,WebkitBoxOrient:`vertical`,overflow:`hidden`},children:n.description}),(0,B.jsx)(S,{variant:`outlined`,fullWidth:!0,size:`small`,onClick:()=>Vt(n),sx:{borderColor:q,color:q,fontWeight:`bold`,"&:hover":{bgcolor:q,color:`#FFFFFF`,borderColor:q}},children:`Ver más`})]})]})},n.id||t)})})]})})()]})},F.jcmc)]})}),(0,B.jsx)(Wt,{value:Ae,index:2,children:(0,B.jsxs)(M,{className:`skin-type-section`,sx:{p:4,bgcolor:`#1C1120`,borderRadius:3,boxShadow:`0 4px 20px rgba(0,0,0,0.3)`},children:[(0,B.jsx)(N,{variant:`h5`,sx:{color:`#FFFFFF`,fontWeight:`bold`,mb:1,textAlign:`center`},children:`Clasificación del Tipo de Piel`}),(0,B.jsx)(N,{variant:`body2`,sx:{color:`#D0B8C8`,mb:4,textAlign:`center`},children:`Sistema DOSPWNRT | 8 Tipos de Piel`}),(0,B.jsx)(v,{sx:{mb:4,borderColor:`rgba(212,84,138,0.25)`}}),(0,B.jsxs)(M,{sx:{p:1.5,mb:2,bgcolor:`#100A10`,borderRadius:2,border:`2px solid ${q}`,textAlign:`center`},children:[(0,B.jsx)(N,{variant:`caption`,sx:{color:`#D0B8C8`,mb:.5,display:`block`},children:`TU TIPO DE PIEL:`}),(0,B.jsx)(N,{variant:`h4`,sx:{color:q,fontWeight:`bold`,mb:.5,letterSpacing:2},children:Dr}),(0,B.jsx)(N,{variant:`caption`,sx:{color:`#D0B8C8`,mb:1,display:`block`},children:Or}),(0,B.jsx)(O,{icon:(0,B.jsx)(c,{sx:{fontSize:`16px !important`}}),label:`Tipo predominante: ${jr} (${((e=Qt[jr])==null?void 0:e.name)||jr})`,size:`small`,sx:{bgcolor:((t=Qt[jr])==null?void 0:t.color)||`#10B981`,color:`#FFFFFF`,fontWeight:`bold`,minHeight:24,maxWidth:`100%`,"& .MuiChip-label":{px:1,textAlign:`center`,whiteSpace:`normal`,lineHeight:1.2}}})]}),(0,B.jsx)(N,{variant:`subtitle2`,sx:{color:`#FFFFFF`,mb:1.5,textAlign:`center`},children:`Selecciona un tipo para ver detalles`}),(0,B.jsx)(h,{container:!0,spacing:1.5,sx:{mb:3},className:`skin-type-options-grid`,children:Ar.map(e=>{let t=Qt[e];if(!t)return null;let n=jr===e,r=qe===e||qe===null&&n;return(0,B.jsx)(h,{size:{xs:6,sm:6,md:3},className:`skin-type-option-item`,children:(0,B.jsxs)(_e,{className:`skin-type-option-card`,onClick:()=>I(e),sx:{cursor:`pointer`,textAlign:`center`,width:`100%`,minHeight:{xs:102,sm:116},display:`flex`,flexDirection:`column`,justifyContent:`center`,p:1.5,bgcolor:r?`${t.color}20`:`rgba(255,255,255,0.05)`,color:`#FFFFFF`,border:2,borderColor:r?t.color:`rgba(212,84,138,0.25)`,borderRadius:2,position:`relative`,transition:`all 0.3s cubic-bezier(0.4, 0, 0.2, 1)`,transform:r?`scale(1.02)`:`scale(1)`,"&:hover":{transform:`scale(1.05)`,borderColor:t.color,boxShadow:`0 8px 25px ${t.color}40`}},children:[n&&(0,B.jsx)(O,{label:`✓`,size:`small`,sx:{position:`absolute`,top:4,right:4,bgcolor:t.color,color:`#FFFFFF`,fontWeight:`bold`,minWidth:20,height:20,fontSize:10}}),(0,B.jsx)(N,{variant:`h4`,sx:{mb:.5},children:t.icon}),(0,B.jsx)(N,{variant:`h6`,sx:{fontWeight:`bold`,mb:0,lineHeight:1,color:r?t.color:`#FFFFFF`},children:e}),(0,B.jsx)(N,{variant:`caption`,sx:{fontSize:10,color:r?`#FFFFFF`:`#D0B8C8`,fontWeight:r?`bold`:`normal`},children:t.name})]})},e)})}),(qe||jr)&&(0,B.jsx)(_,{in:!0,children:(0,B.jsxs)(x,{className:`skin-type-details`,children:[(0,B.jsx)(v,{sx:{mb:4,borderColor:`rgba(212,84,138,0.25)`}}),(()=>{let e=qe||jr,t=Qt[e]?e:jr,n=Qt[t]||Qt.N;return(0,B.jsxs)(M,{className:`skin-type-detail-card`,sx:{p:4,bgcolor:`#100A10`,borderRadius:3,border:`3px solid ${n.color}`,boxShadow:`0 8px 32px ${n.color}40`},children:[(0,B.jsxs)(x,{className:`skin-type-detail-header`,sx:{mb:2,display:`flex`,flexDirection:`column`,alignItems:`center`,textAlign:`center`,gap:.5},children:[(0,B.jsx)(N,{variant:`h4`,children:n.icon}),(0,B.jsx)(N,{variant:`h6`,sx:{color:`#FFFFFF`,fontWeight:`bold`},children:n.fullName}),(0,B.jsxs)(N,{variant:`caption`,sx:{color:n.color,fontWeight:`bold`,display:`block`},children:[`Tipo `,t]})]}),(0,B.jsx)(N,{variant:`caption`,sx:{color:`#D0B8C8`,mb:2,fontSize:`0.8rem`,lineHeight:1.5,display:`block`,textAlign:`center`},children:n.description}),(0,B.jsxs)(x,{className:`skin-type-detail-grid`,sx:{display:`grid`,gridTemplateColumns:{xs:`1fr`,md:`repeat(2, minmax(0, 1fr))`},gap:{xs:2,md:3}},children:[(0,B.jsx)(x,{className:`skin-type-detail-column`,children:(0,B.jsxs)(M,{sx:{p:1.5,bgcolor:`#1C1120`,borderRadius:2,border:`2px solid ${n.color}40`},children:[(0,B.jsxs)(N,{variant:`subtitle2`,sx:{color:n.color,mb:1,fontWeight:`bold`,display:`flex`,alignItems:`center`,gap:1,fontSize:`0.75rem`},children:[(0,B.jsx)(ee,{sx:{fontSize:18}}),` CARACTERÍSTICAS PRINCIPALES`]}),(0,B.jsx)(i,{sx:{py:0},children:n.characteristics.map((e,t)=>(0,B.jsxs)(g,{sx:{py:1,px:0},children:[(0,B.jsx)(s,{sx:{minWidth:36},children:(0,B.jsx)(c,{sx:{color:n.color,fontSize:24}})}),(0,B.jsx)(l,{primary:e,primaryTypographyProps:{sx:{color:`#FFFFFF`,fontWeight:500}}})]},t))})]})}),(0,B.jsx)(x,{className:`skin-type-detail-column`,children:(0,B.jsxs)(M,{sx:{p:1.5,bgcolor:`#1C1120`,borderRadius:2,border:`2px solid #10B98140`},children:[(0,B.jsxs)(N,{variant:`subtitle2`,sx:{color:`#10B981`,mb:1,fontWeight:`bold`,display:`flex`,alignItems:`center`,gap:1,fontSize:`0.75rem`},children:[(0,B.jsx)(Se,{sx:{fontSize:18}}),` PUNTOS DE CUIDADO`]}),(0,B.jsx)(i,{sx:{py:0},children:n.carePoints.map((e,t)=>(0,B.jsxs)(g,{sx:{py:1,px:0},children:[(0,B.jsx)(s,{sx:{minWidth:36},children:(0,B.jsx)(c,{sx:{color:`#10B981`,fontSize:24}})}),(0,B.jsx)(l,{primary:e,primaryTypographyProps:{sx:{color:`#FFFFFF`,fontWeight:500}}})]},t))})]})}),(0,B.jsx)(x,{className:`skin-type-routine-column`,sx:{gridColumn:`1 / -1`},children:(0,B.jsxs)(M,{sx:{p:1.5,bgcolor:`#1C1120`,borderRadius:2,border:`2px solid #A8326E40`},children:[(0,B.jsx)(N,{variant:`subtitle2`,sx:{color:`#A8326E`,mb:1.5,fontWeight:`bold`,textAlign:`center`,fontSize:`0.75rem`},children:`RUTINA RECOMENDADA`}),(0,B.jsxs)(x,{className:`skin-type-routine-grid`,sx:{display:`grid`,gridTemplateColumns:{xs:`1fr`,md:`repeat(2, minmax(0, 1fr))`},gap:{xs:2,md:3}},children:[(0,B.jsx)(x,{children:(0,B.jsxs)(M,{sx:{p:1.5,bgcolor:`#100A10`,borderRadius:2,border:`2px solid rgba(160,34,125,0.38)`},children:[(0,B.jsx)(x,{sx:{mb:2,display:`flex`,alignItems:`center`,gap:1},children:(0,B.jsx)(N,{variant:`subtitle2`,sx:{color:q,fontWeight:`bold`,fontSize:`0.75rem`},children:`☀️ MAÑANA`})}),n.morningRoutine.map((e,t)=>(0,B.jsxs)(x,{className:`skin-type-routine-step`,sx:{mb:1.5,display:`flex`,gap:1.5,alignItems:`flex-start`,justifyContent:`flex-start`},children:[(0,B.jsx)(O,{label:t+1,size:`small`,sx:{bgcolor:q,color:`#FFFFFF`,fontWeight:`bold`,minWidth:32}}),(0,B.jsx)(N,{variant:`body1`,sx:{color:`#D0B8C8`,lineHeight:1.8},children:e})]},t))]})}),(0,B.jsx)(x,{children:(0,B.jsxs)(M,{sx:{p:1.5,bgcolor:`#100A10`,borderRadius:2,border:`2px solid #A8326E60`},children:[(0,B.jsx)(x,{sx:{mb:2,display:`flex`,alignItems:`center`,gap:1},children:(0,B.jsx)(N,{variant:`subtitle2`,sx:{color:`#A8326E`,fontWeight:`bold`,fontSize:`0.75rem`},children:`🌙 NOCHE`})}),n.nightRoutine.map((e,t)=>(0,B.jsxs)(x,{className:`skin-type-routine-step`,sx:{mb:1.5,display:`flex`,gap:1.5,alignItems:`flex-start`,justifyContent:`flex-start`},children:[(0,B.jsx)(O,{label:t+1,size:`small`,sx:{bgcolor:`#A8326E`,color:`#FFFFFF`,fontWeight:`bold`,minWidth:32}}),(0,B.jsx)(N,{variant:`body1`,sx:{color:`#D0B8C8`,lineHeight:1.8},children:e})]},t))]})})]})]})})]}),(0,B.jsx)(ve,{severity:`info`,sx:{mt:4,bgcolor:`#1C1120`,color:`#D0B8C8`,"& .MuiAlert-icon":{color:`#A8326E`}},children:(0,B.jsxs)(N,{variant:`body2`,children:[(0,B.jsx)(`strong`,{children:`Nota:`}),` Esta clasificación se basa en el análisis de tu piel. Consulta con un dermatólogo para un diagnóstico profesional y un plan de tratamiento personalizado.`]})})]})})()]})})]})}),(0,B.jsx)(Wt,{value:Ae,index:3,children:(0,B.jsxs)(k,{spacing:3,children:[(0,B.jsx)(_e,{className:`integrated-client-card`,sx:{background:`linear-gradient(145deg, #1C1120 0%, #13203a 100%)`,borderRadius:3,border:`1px solid rgba(160,34,125,0.3)`,boxShadow:`0 10px 28px rgba(0,0,0,0.32)`},children:(0,B.jsx)(m,{sx:{p:{xs:2,md:3}},children:(0,B.jsxs)(h,{container:!0,spacing:{xs:2,md:3},alignItems:`center`,children:[(0,B.jsx)(h,{size:{xs:12,md:4},children:(0,B.jsxs)(k,{alignItems:`center`,spacing:1.25,children:[(0,B.jsx)(n,{className:`integrated-client-avatar`,src:(W==null?void 0:W.WhiteImage)||``,sx:{width:{xs:88,sm:96,md:108},height:{xs:88,sm:96,md:108},border:`3px solid ${q}`,boxShadow:`0 0 0 3px rgba(168,50,110,0.35), 0 10px 24px rgba(0,0,0,0.4)`,"& img":{objectFit:`cover`}}}),(0,B.jsx)(N,{variant:`h6`,sx:{color:`#FFFFFF`,fontWeight:800,lineHeight:1.1},children:(U==null?void 0:U.xm)||`N/A`}),(0,B.jsx)(N,{variant:`caption`,sx:{color:`#C0A0B5`,letterSpacing:.4},children:`PERFIL DE PACIENTE`})]})}),(0,B.jsxs)(h,{size:{xs:12,md:8},children:[(0,B.jsxs)(k,{direction:`row`,flexWrap:`wrap`,gap:1,sx:{mb:2},children:[(0,B.jsx)(O,{label:`${on((U==null?void 0:U.xb)||``)} · ${(U==null?void 0:U.age)||`N/A`} años`,sx:{bgcolor:`rgba(255,255,255,0.08)`,color:`#E8EEF8`,fontWeight:600}}),(0,B.jsx)(O,{icon:(0,B.jsx)(ue,{sx:{color:`#F0D8E8 !important`}}),label:(U==null?void 0:U.sjhm)||`N/A`,sx:{bgcolor:`rgba(59,130,246,0.12)`,color:`#F0D8E8`,fontWeight:600}}),(0,B.jsx)(O,{icon:(0,B.jsx)(o,{sx:{color:`#FDE68A !important`}}),label:(V==null?void 0:V.cfrq)||`N/A`,sx:{bgcolor:`rgba(250,204,21,0.12)`,color:`#FDE68A`,fontWeight:600}})]}),(0,B.jsxs)(M,{sx:{p:1.5,borderRadius:2,border:`1px solid rgba(160,34,125,0.25)`,bgcolor:`rgba(160,34,125,0.08)`},children:[(0,B.jsx)(N,{variant:`overline`,sx:{color:`#E9B9DA`,letterSpacing:1},children:`Diagnóstico Integrado`}),(0,B.jsx)(N,{variant:`body2`,sx:{color:`#D2DEEE`,lineHeight:1.7},children:`Perfil cutáneo procesado con análisis por superficie y profundidad para orientar recomendaciones y rutina personalizada.`})]})]})]})})}),(0,B.jsx)(jt,{predictAge:W==null?void 0:W.PredictAge,realAge:(U==null?void 0:U.age)||(U==null?void 0:U.nl)}),(0,B.jsx)(_e,{sx:{background:`linear-gradient(145deg, #1C1120 0%, #162742 100%)`,borderRadius:3,border:`1px solid rgba(160,34,125,0.28)`,boxShadow:`0 10px 24px rgba(0,0,0,0.3)`},children:(0,B.jsxs)(m,{children:[(0,B.jsxs)(k,{direction:`row`,alignItems:`center`,justifyContent:`space-between`,sx:{mb:1.5},children:[(0,B.jsxs)(x,{children:[(0,B.jsx)(N,{variant:`h6`,sx:{color:`#FFFFFF`,fontWeight:800},children:`Resumen de Piel`}),(0,B.jsx)(N,{variant:`caption`,sx:{color:`#C0A0B5`},children:`Lectura rápida del perfil actual`})]}),(0,B.jsx)(O,{label:En(),sx:{bgcolor:`rgba(34,197,94,0.16)`,color:`#86EFAC`,fontWeight:700,border:`1px solid rgba(134,239,172,0.35)`}})]}),(0,B.jsx)(v,{sx:{mb:2,borderColor:`rgba(160,34,125,0.25)`}}),(0,B.jsxs)(h,{container:!0,spacing:2,children:[(0,B.jsx)(h,{size:{xs:12,md:7},children:(0,B.jsxs)(M,{sx:{p:2,borderRadius:2,bgcolor:`rgba(160,34,125,0.1)`,border:`1px solid rgba(160,34,125,0.35)`},children:[(0,B.jsx)(N,{variant:`caption`,sx:{color:`#E9B9DA`,letterSpacing:.8},children:`Tipo de Piel`}),(0,B.jsx)(N,{variant:`h4`,sx:{color:`#FFFFFF`,fontWeight:900,lineHeight:1.15,mt:.3},children:Dr}),(0,B.jsx)(N,{variant:`body2`,sx:{color:`#D4DEEC`,mt:.8,lineHeight:1.65},children:Or||`Tu piel presenta características equilibradas. Con una rutina adecuada, verás mejoras en 4-6 semanas.`})]})}),(0,B.jsx)(h,{size:{xs:12,md:5},children:(0,B.jsxs)(M,{sx:{p:2,borderRadius:2,bgcolor:`rgba(36,47,69,0.85)`,border:`1px solid rgba(143,164,194,0.28)`,height:`100%`},children:[(0,B.jsx)(N,{variant:`caption`,sx:{color:`#9FB3CE`,letterSpacing:.8},children:`Atributos Detectados`}),(0,B.jsx)(k,{direction:`row`,gap:.8,flexWrap:`wrap`,sx:{mt:1.2},children:Ar.map(e=>{var t;return(0,B.jsx)(O,{label:`${e} · ${((t=Qt[e])==null?void 0:t.name)||e}`,size:`small`,sx:{bgcolor:`rgba(255,255,255,0.06)`,color:`#E5ECF7`,border:`1px solid rgba(255,255,255,0.16)`,fontWeight:600}},e)})})]})})]})]})}),(0,B.jsx)(_e,{sx:{bgcolor:`#1C1120`,borderRadius:3,boxShadow:`0 4px 20px rgba(0,0,0,0.3)`},children:(0,B.jsxs)(m,{children:[(0,B.jsx)(N,{variant:`h6`,sx:{color:`#FFFFFF`,mb:2,fontWeight:`bold`},children:`Resultados completos de las pruebas cutáneas`}),(0,B.jsxs)(`div`,{style:{background:`#231520`,borderRadius:`12px`,border:`1px solid rgba(58, 76, 102, 0.8)`,padding:`16px`},children:[(0,B.jsx)(`div`,{style:{display:`grid`,gap:`10px`},children:(0,B.jsxs)(`div`,{style:{display:`flex`,flexWrap:`wrap`,gap:`8px`,color:`#F0D8E8`,fontSize:`16px`},children:[(0,B.jsx)(`strong`,{style:{color:`#FFFFFF`},children:`Tipo de piel:`}),(0,B.jsx)(`span`,{style:{color:`#FFD166`},children:kr})]})}),(0,B.jsx)(`div`,{style:{height:`1px`,background:`rgba(156, 179, 207, 0.35)`,margin:`14px 0`}}),(0,B.jsx)(N,{variant:`subtitle1`,sx:{color:`#FFFFFF`,mb:1,fontWeight:700},children:`Resumen completo:`}),(0,B.jsx)(N,{variant:`body1`,sx:{color:`#C6D1E0`,lineHeight:1.85,whiteSpace:`pre-line`,textAlign:`left`},children:Er.summaryText})]})]})}),(0,B.jsx)(_e,{sx:{bgcolor:`#1C1120`,borderRadius:3,boxShadow:`0 4px 20px rgba(0,0,0,0.3)`},children:(0,B.jsxs)(m,{children:[(0,B.jsx)(N,{variant:`h5`,sx:{color:`#FFFFFF`,mb:2.5,fontWeight:`bold`},children:`Métricas de informes integrados`}),(0,B.jsx)(N,{variant:`body2`,sx:{color:`#D0B8C8`,mb:2},children:`Escala de severidad: I (óptimo) a V (crítico)`}),(0,B.jsx)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(auto-fit, minmax(220px, 1fr))`,gap:`12px`,width:`100%`},children:Cn().map((e,t)=>{let n=cn(e.value),r=Gt[e.level-1]||`I`,i=wn(e.level);return(0,B.jsxs)(`div`,{style:{background:`#231520`,borderRadius:`12px`,border:`1px solid ${n}44`,padding:`12px 14px`,width:`100%`},children:[(0,B.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,justifyContent:`space-between`,gap:`8px`},children:[(0,B.jsx)(`div`,{style:{color:`#FFFFFF`,fontWeight:700,fontSize:`14px`,lineHeight:1.25},children:e.jcmc}),(0,B.jsx)(`div`,{style:{color:`#100A10`,background:n,borderRadius:`999px`,fontWeight:800,fontSize:`12px`,minWidth:`28px`,textAlign:`center`,padding:`2px 8px`},children:r})]}),(0,B.jsx)(`div`,{style:{color:`#C0A0B5`,fontSize:`11px`,marginTop:`4px`},children:e.type}),(0,B.jsx)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(5, minmax(0, 1fr))`,gap:`6px`,marginTop:`10px`},children:[1,2,3,4,5].map(t=>(0,B.jsx)(`div`,{style:{height:`7px`,borderRadius:`999px`,background:t<=e.level?n:`rgba(176,184,193,0.25)`}},t))}),(0,B.jsxs)(`div`,{style:{marginTop:`8px`,color:`#D0B8C8`,fontSize:`12px`},children:[Math.round(e.value),`/100 · `,i]})]},`${e.jclx}-${e.jcmc}-${e.type}-${t}`)})})]})}),(0,B.jsx)(_e,{sx:{bgcolor:`#1C1120`,borderRadius:3,boxShadow:`0 4px 20px rgba(0,0,0,0.3)`},children:(0,B.jsxs)(m,{children:[(0,B.jsx)(N,{variant:`h6`,sx:{color:`#FFFFFF`,mb:2,fontWeight:`bold`},children:`Top 3 Áreas Críticas`}),(0,B.jsx)(v,{sx:{mb:2,borderColor:`rgba(212,84,138,0.25)`}}),(0,B.jsx)(k,{spacing:2,children:xn().map((e,t)=>{let n=ln(e.value),r=cn(e.value);return(0,B.jsxs)(M,{sx:{p:2,bgcolor:`#100A10`,borderRadius:2,borderLeft:`4px solid ${r}`},children:[(0,B.jsxs)(k,{direction:`row`,alignItems:`center`,spacing:1,sx:{mb:1},children:[(0,B.jsxs)(N,{variant:`h6`,sx:{color:`#FFFFFF`},children:[t+1,`️⃣`]}),(0,B.jsx)(N,{variant:`subtitle1`,sx:{color:`#FFFFFF`,fontWeight:`bold`,flexGrow:1},children:e.jcmc}),(0,B.jsxs)(N,{variant:`h6`,sx:{color:r},children:[e.value.toFixed(0),`/100 `,n]})]}),(0,B.jsxs)(N,{variant:`body2`,sx:{color:`#D0B8C8`},children:[(0,B.jsx)(`strong`,{children:`Recomendación:`}),` `,e.value<30?`Mantener rutina actual de cuidado. Tu piel está en excelente estado.`:e.value<60?`Considerar tratamiento preventivo especializado para mantener y mejorar.`:`Se recomienda consultar dermatólogo para tratamiento específico. Incorporar productos dirigidos a esta área.`]})]},t)})})]})}),(0,B.jsx)(_e,{sx:{bgcolor:`#1C1120`,borderRadius:3,boxShadow:`0 4px 20px rgba(0,0,0,0.3)`},children:(0,B.jsxs)(m,{children:[(0,B.jsx)(N,{variant:`h6`,sx:{color:`#FFFFFF`,mb:2,fontWeight:`bold`},children:`Plan de Acción`}),(0,B.jsx)(v,{sx:{mb:2,borderColor:`rgba(212,84,138,0.25)`}}),(0,B.jsx)(N,{variant:`subtitle1`,sx:{color:q,fontWeight:`bold`,mb:1},children:`ESTA SEMANA:`}),(0,B.jsxs)(i,{children:[(0,B.jsxs)(g,{children:[(0,B.jsx)(s,{children:(0,B.jsx)(c,{sx:{color:`#10B981`}})}),(0,B.jsx)(l,{primary:`Cambiar a limpiador suave sin jabón`,sx:{color:`#D0B8C8`}})]}),(0,B.jsxs)(g,{children:[(0,B.jsx)(s,{children:(0,B.jsx)(c,{sx:{color:`#10B981`}})}),(0,B.jsx)(l,{primary:`Añadir protección solar (SPF 30+) diariamente`,sx:{color:`#D0B8C8`}})]}),(0,B.jsxs)(g,{children:[(0,B.jsx)(s,{children:(0,B.jsx)(c,{sx:{color:`#10B981`}})}),(0,B.jsx)(l,{primary:`Introducir sérum específico para tu tipo de piel`,sx:{color:`#D0B8C8`}})]})]}),(0,B.jsx)(N,{variant:`subtitle1`,sx:{color:`#A8326E`,fontWeight:`bold`,mb:1,mt:2},children:`PRÓXIMAS 4 SEMANAS:`}),(0,B.jsxs)(i,{children:[(0,B.jsxs)(g,{children:[(0,B.jsx)(s,{children:(0,B.jsx)(c,{sx:{color:`#10B981`}})}),(0,B.jsx)(l,{primary:`Mantener rutina consistente mañana y noche`,sx:{color:`#D0B8C8`}})]}),(0,B.jsxs)(g,{children:[(0,B.jsx)(s,{children:(0,B.jsx)(c,{sx:{color:`#10B981`}})}),(0,B.jsx)(l,{primary:`Exfoliación suave 1-2 veces por semana`,sx:{color:`#D0B8C8`}})]}),(0,B.jsxs)(g,{children:[(0,B.jsx)(s,{children:(0,B.jsx)(c,{sx:{color:`#10B981`}})}),(0,B.jsx)(l,{primary:`Hidratación profunda 2-3 veces por semana`,sx:{color:`#D0B8C8`}})]})]}),(0,B.jsxs)(M,{sx:{p:2,mt:2,bgcolor:`#100A10`,borderRadius:2},children:[(0,B.jsx)(N,{variant:`subtitle1`,sx:{color:`#FFFFFF`,fontWeight:`bold`,mb:1},children:`SEGUIMIENTO:`}),(0,B.jsx)(N,{variant:`body2`,sx:{color:`#D0B8C8`},children:`Hacer otra medición en 4-6 semanas para evaluar progreso y ajustar rutina según sea necesario.`})]}),mt?(0,B.jsxs)(x,{sx:{mt:4},children:[(0,B.jsxs)(x,{sx:{display:`flex`,alignItems:`center`,mb:2,gap:1},children:[(0,B.jsx)(w,{sx:{color:q}}),(0,B.jsx)(N,{variant:`h6`,sx:{color:`#FFFFFF`,fontWeight:`bold`},children:`RUTINA CREADA`})]}),(0,B.jsxs)(M,{sx:{p:2,bgcolor:`rgba(160,34,125,0.08)`,border:`1px solid rgba(160,34,125,0.28)`,borderRadius:3},children:[(0,B.jsx)(i,{disablePadding:!0,children:mt.map((e,t)=>(0,B.jsxs)(g,{sx:{px:1},children:[(0,B.jsx)(s,{sx:{minWidth:32},children:(0,B.jsx)(c,{sx:{color:q,fontSize:18}})}),(0,B.jsx)(l,{primary:e.name,primaryTypographyProps:{color:`#FFFFFF`,fontWeight:600,fontSize:`0.9rem`}})]},t))}),(0,B.jsx)(S,{size:`small`,onClick:()=>{ht(null),et(`BASICA`),st([]),Ze(!0)},sx:{mt:2,color:q,textTransform:`none`},children:`Editar Rutina`})]})]}):(0,B.jsx)(S,{variant:`contained`,startIcon:(0,B.jsx)(E,{}),fullWidth:!0,size:`large`,sx:{mt:3,background:`linear-gradient(135deg, #A8326E, ${q})`,color:`#FFFFFF`,fontWeight:`bold`,py:1.5,borderRadius:2,"&:hover":{background:`linear-gradient(135deg, #6B21A8, ${Kt})`}},onClick:()=>{console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`),console.log(`[Button] 🖱️ Botón "Crear Rutina Personalizada" clickeado`),console.log(`[Button] Abriendo modal en vista básica (productos mínimos)`),et(`BASICA`),st([]),console.log(`[Button] Productos preseleccionados:`,0),console.log(`[Button] Abriendo modal...`),Ze(!0),console.log(`[Button] ✓ routineModalOpen = true`),console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)},children:`Crear Rutina Personalizada`})]})})]})}),(0,B.jsx)(Wt,{value:Ae,index:4,children:(0,B.jsx)(k,{spacing:3,children:(0,B.jsx)(_e,{sx:{bgcolor:`#1C1120`,borderRadius:3,boxShadow:`0 4px 20px rgba(0,0,0,0.3)`},children:(0,B.jsxs)(m,{sx:{p:{xs:2,sm:3}},children:[(0,B.jsx)(N,{variant:`h6`,sx:{color:`#FFFFFF`,mb:1,fontWeight:`bold`},children:`🔮 Predicción de la Piel`}),(0,B.jsx)(N,{variant:`body2`,sx:{color:`#D0B8C8`,mb:3},children:`Desliza para ver cómo podría evolucionar tu piel con tratamiento profesional o sin intervención.`}),(0,B.jsx)(v,{sx:{mb:3,borderColor:`rgba(212,84,138,0.25)`}}),(0,B.jsx)(Ut,{recordId:(V==null?void 0:V.cfxh)||oe,photoUrl:Ht(),photoUrls:Object.fromEntries(((H==null?void 0:H.Yxcjs)||[]).map(e=>[e.gplx,e.yx_dz])),predictAge:W==null?void 0:W.PredictAge,realAge:(U==null?void 0:U.age)||(U==null?void 0:U.nl),patientName:U==null?void 0:U.xm,scores:_n(),availablePhotoTypes:(H==null||(C=H.Yxcjs)==null?void 0:C.map(e=>e.gplx))||[]})]})})})})]}),(0,B.jsxs)(f,{open:Xe,onClose:()=>Ze(!1),maxWidth:`md`,fullWidth:!0,fullScreen:j,PaperProps:{sx:{bgcolor:`#1C1120`,color:`#FFFFFF`,borderRadius:j?0:3,border:`1px solid rgba(255,255,255,0.05)`,maxHeight:j?`100vh`:`90vh`,display:`flex`,flexDirection:`column`,margin:j?0:void 0,mx:j?0:{xs:1,sm:2,md:4},width:j?`100%`:{xs:`calc(100% - 16px)`,sm:`calc(100% - 32px)`,md:`calc(100% - 64px)`},overflow:`hidden`}},children:[(0,B.jsx)(`style`,{children:`
            .personalizada-card.MuiBox-root {
              display: grid !important;
              grid-template-columns: 24px 170px minmax(0, 1fr) !important;
              grid-template-areas: "check image content" !important;
              align-items: start !important;
              gap: 10px !important;
              overflow: hidden !important;
            }
            .personalizada-card .MuiCheckbox-root {
              grid-area: check !important;
              align-self: start !important;
              width: auto !important;
              padding: 0 !important;
            }
            .personalizada-card .personalizada-image.MuiBox-root {
              grid-area: image !important;
              width: 170px !important;
              min-width: 170px !important;
              max-width: 170px !important;
              height: 170px !important;
            }
            .personalizada-card .personalizada-content.MuiBox-root {
              grid-area: content !important;
              width: auto !important;
              min-width: 0 !important;
              overflow: hidden !important;
            }
            .personalizada-card .personalizada-content .MuiBox-root {
              width: auto !important;
            }
            .personalizada-card .personalizada-content .MuiTypography-root {
              word-break: break-word !important;
              overflow-wrap: anywhere !important;
            }
            @media (min-width: 600px) {
              .personalizada-card.MuiBox-root {
                grid-template-columns: 32px 200px minmax(0, 1fr) !important;
                gap: 12px !important;
              }
              .personalizada-card .personalizada-image.MuiBox-root {
                width: 200px !important;
                min-width: 200px !important;
                max-width: 200px !important;
                height: 180px !important;
              }
            }
          `}),(0,B.jsxs)(Ee,{sx:{display:`flex`,alignItems:`center`,gap:1,borderBottom:`1px solid rgba(212,84,138,0.25)`,py:{xs:1.5,sm:2},px:{xs:2,sm:3}},children:[(0,B.jsx)(E,{sx:{color:q,fontSize:{xs:20,sm:24}}}),(0,B.jsx)(N,{variant:j?`subtitle1`:`h6`,sx:{fontWeight:`bold`},children:`Crear Rutina Personalizada`})]}),(0,B.jsxs)(a,{sx:{mt:1,px:{xs:1,sm:2},flex:1,overflowY:`auto`,overflowX:`hidden`,minHeight:0},children:[(0,B.jsxs)(me,{value:R,onChange:(e,t)=>et(t),variant:j?`fullWidth`:`standard`,sx:{mb:2,"& .MuiTabs-indicator":{backgroundColor:q},"& .MuiTab-root":{fontSize:{xs:`0.75rem`,sm:`0.875rem`},minWidth:{xs:0,sm:90},px:{xs:1,sm:2}}},children:[(0,B.jsx)(A,{value:`BASICA`,label:`Rutina básica`,sx:{textTransform:`none`,fontWeight:700,color:`#D0B8C8`}}),(0,B.jsx)(A,{value:`RECOMENDADA`,label:`Rutina recomendada`,sx:{textTransform:`none`,fontWeight:700,color:`#D0B8C8`}}),(0,B.jsx)(A,{value:`PERSONALIZADA`,label:`Personalizada`,sx:{textTransform:`none`,fontWeight:700,color:`#D0B8C8`}})]}),(0,B.jsx)(N,{variant:`body2`,sx:{color:`#D0B8C8`,mb:{xs:2,sm:3},fontSize:{xs:`0.75rem`,sm:`0.875rem`}},children:R===`BASICA`?`Vista básica: todos los productos mínimos sugeridos están seleccionados automáticamente. Si falta alguno, puedes sumarlo en Agregados.`:R===`RECOMENDADA`?`Vista recomendada: 1 producto por etapa (Limpieza → Tónico → Sérum → Contorno → Hidratación → Protector Solar → Adicional) seleccionado según el análisis individual de la paciente.`:`Personalizada: selecciona manualmente cualquier producto del catálogo para armar la rutina.`}),(0,B.jsxs)(x,{sx:{mb:{xs:2,sm:2.5}},children:[(0,B.jsxs)(x,{sx:{display:`flex`,alignItems:`center`,justifyContent:`space-between`,gap:1,mb:1,flexWrap:`wrap`},children:[(0,B.jsx)(N,{variant:`caption`,sx:{color:`#D0B8C8`,fontWeight:700,fontSize:`0.78rem`,textTransform:`uppercase`,letterSpacing:`0.06em`},children:`Marcas para mostrar en la rutina`}),(0,B.jsx)(S,{size:`small`,variant:`text`,onClick:()=>at([]),sx:{color:`#D0B8C8`,minWidth:`auto`,px:1,fontSize:`0.72rem`,textTransform:`none`},children:`Mostrar todas`})]}),(0,B.jsx)(x,{sx:{display:`flex`,flexWrap:`wrap`,gap:.75},children:ur.map(e=>{let t=z.includes(e),n=lr.includes(e);return(0,B.jsx)(O,{label:e,clickable:n,disabled:!n,onClick:()=>{n&&at(t=>t.includes(e)?t.filter(t=>t!==e):[...t,e])},sx:{bgcolor:t?`rgba(160,34,125,0.22)`:`rgba(255,255,255,0.05)`,color:t?`#FFFFFF`:n?`#D0B8C8`:`rgba(208,184,200,0.4)`,border:`1px solid`,borderColor:t?q:n?`rgba(255,255,255,0.12)`:`rgba(255,255,255,0.06)`,fontWeight:t?700:500,opacity:n?1:.55,"&:hover":{bgcolor:t?`rgba(160,34,125,0.28)`:n?`rgba(255,255,255,0.08)`:`rgba(255,255,255,0.05)`}}},e)})})]}),R!==`PERSONALIZADA`&&(0,B.jsxs)(x,{sx:{mb:{xs:2,sm:2.5},p:{xs:1.25,sm:1.5},borderRadius:2.5,border:`1px solid rgba(212,84,138,0.22)`,bgcolor:`rgba(255,255,255,0.03)`},children:[(0,B.jsxs)(x,{sx:{display:`flex`,alignItems:{xs:`flex-start`,sm:`center`},justifyContent:`space-between`,gap:1.25,flexWrap:`wrap`},children:[(0,B.jsxs)(x,{sx:{minWidth:0},children:[(0,B.jsx)(N,{variant:`subtitle2`,sx:{color:`#FFFFFF`,fontWeight:700,mb:.5},children:`Agregar productos extra`}),(0,B.jsxs)(N,{variant:`caption`,sx:{color:`#D0B8C8`,display:`block`,lineHeight:1.5},children:[`Si falta algún producto en la rutina automática, agrégalo y aparecerá en la sección `,(0,B.jsx)(`strong`,{children:`Agregados`}),`.`]})]}),(0,B.jsx)(S,{size:`small`,variant:tr?`contained`:`outlined`,startIcon:(0,B.jsx)(ce,{}),onClick:()=>{nn(R)&&pt(e=>({...e,[R]:!e[R]}))},sx:{whiteSpace:`nowrap`,borderColor:q,color:tr?`#FFFFFF`:q,bgcolor:tr?q:`transparent`,"&:hover":{borderColor:q,bgcolor:tr?Kt:`rgba(160,34,125,0.1)`}},children:tr?`Ocultar`:`Agregar producto`})]}),tr&&(0,B.jsxs)(x,{sx:{mt:1.5},children:[(0,B.jsx)(ne,{size:`small`,placeholder:`Buscar producto extra...`,value:er,onChange:e=>{if(!nn(R))return;let t=e.target.value;dt(e=>({...e,[R]:t}))},fullWidth:!0,sx:{mb:1,"& .MuiOutlinedInput-root":{color:`#fff`,"& fieldset":{borderColor:`rgba(212,84,138,0.4)`},"&:hover fieldset":{borderColor:q},"&.Mui-focused fieldset":{borderColor:q}},"& input::placeholder":{color:`#D0B8C8`,opacity:1}}}),(0,B.jsx)(N,{variant:`caption`,sx:{color:`#D0B8C8`,display:`block`,mb:1,lineHeight:1.5},children:ar.isSearchActive?`${ar.visibleAvailableCount} coincidencia${ar.visibleAvailableCount===1?``:`s`} de ${ar.availableCount} disponible${ar.availableCount===1?``:`s`} para agregar · ${ar.autoIncludedCount} ya vienen en la rutina · ${ar.addedCount} agregado${ar.addedCount===1?``:`s`} · ${ar.catalogCount} en catálogo`:`${ar.catalogCount} en catálogo · ${ar.autoIncludedCount} ya vienen en la rutina · ${ar.availableCount} disponible${ar.availableCount===1?``:`s`} para agregar · ${ar.addedCount} agregado${ar.addedCount===1?``:`s`}`}),ir.length===0?(0,B.jsx)(ve,{severity:`info`,sx:{mb:0,bgcolor:`rgba(59,130,246,0.08)`,color:`#D0E6FF`},children:`No hay productos extra para mostrar con los filtros actuales.`}):(0,B.jsx)(k,{spacing:1.1,sx:{maxHeight:280,overflowY:`auto`,pr:.25},children:ir.slice(0,8).map((e,t)=>{let n=e.name||`Producto ${t+1}`,r=Le(e),i=e.image||(e==null?void 0:e.cptp)||(e==null?void 0:e.ProductImageSlt)||(e==null?void 0:e.ProductImage)||``;return(0,B.jsxs)(x,{sx:{p:1.1,borderRadius:2,border:`1px solid rgba(255,255,255,0.08)`,bgcolor:`rgba(255,255,255,0.02)`,display:`grid`,gridTemplateColumns:`56px minmax(0, 1fr) auto`,gap:1,alignItems:`center`},children:[(0,B.jsx)(x,{sx:{width:56,height:56,borderRadius:1.5,overflow:`hidden`,bgcolor:`#FFFFFF`,display:`flex`,alignItems:`center`,justifyContent:`center`,border:`1px solid rgba(255,255,255,0.08)`},children:i?(0,B.jsx)(`img`,{src:pn(i),alt:n,style:{width:`100%`,height:`100%`,objectFit:`contain`,display:`block`}}):(0,B.jsx)(N,{sx:{fontSize:22},children:`📦`})}),(0,B.jsxs)(x,{sx:{minWidth:0},children:[(0,B.jsx)(N,{variant:`body2`,sx:{color:`#FFFFFF`,fontWeight:700,lineHeight:1.25,mb:.4,wordBreak:`break-word`,overflowWrap:`anywhere`},children:n}),r&&(0,B.jsxs)(N,{variant:`caption`,sx:{color:`#F9A8D4`,display:`block`,mb:.35},children:[`Marca: `,r]}),(e.efficacy||e.indicators)&&(0,B.jsx)(N,{variant:`caption`,sx:{color:`#9CA3AF`,display:`-webkit-box`,WebkitLineClamp:2,WebkitBoxOrient:`vertical`,overflow:`hidden`},children:Q(e.efficacy,e.indicators)})]}),(0,B.jsx)(S,{size:`small`,variant:`contained`,startIcon:(0,B.jsx)(ce,{}),onClick:t=>{t.stopPropagation(),fr(e)},sx:{bgcolor:q,color:`#FFFFFF`,whiteSpace:`nowrap`,"&:hover":{bgcolor:Kt}},children:`Agregar`})]},`extra-${e.id||n}-${t}`)})})]})]}),R===`PERSONALIZADA`&&(0,B.jsxs)(x,{sx:{width:`100%`},children:[(0,B.jsxs)(x,{sx:{display:`flex`,gap:1,mb:1.5,alignItems:`center`,flexWrap:{xs:`wrap`,sm:`nowrap`}},children:[(0,B.jsx)(ne,{size:`small`,placeholder:`Buscar producto...`,value:rt,onChange:e=>it(e.target.value),fullWidth:!0,sx:{"& .MuiOutlinedInput-root":{color:`#fff`,"& fieldset":{borderColor:`rgba(212,84,138,0.4)`},"&:hover fieldset":{borderColor:q},"&.Mui-focused fieldset":{borderColor:q}},"& input::placeholder":{color:`#D0B8C8`,opacity:1}}}),(0,B.jsx)(S,{size:`small`,variant:`outlined`,onClick:()=>{let e=dr.map(e=>e.name).filter(Boolean);st(t=>{let n=new Set(t);return e.forEach(e=>n.add(e)),Array.from(n)})},sx:{borderColor:q,color:q,whiteSpace:`nowrap`,fontSize:`0.75rem`,flexShrink:0,width:{xs:`100%`,sm:`auto`},"&:hover":{borderColor:q,bgcolor:`rgba(160,34,125,0.1)`}},children:`Sel. todos`})]}),(0,B.jsxs)(N,{variant:`caption`,sx:{color:`#D0B8C8`,mb:1.5,display:`block`},children:[dr.length,` producto`,dr.length===1?``:`s`,` — `,ot.length,` seleccionado`,ot.length===1?``:`s`]}),dr.map((e,t)=>{let n=e.name||`Producto ${t+1}`,r=ot.includes(n),i=Le(e),a=(e==null?void 0:e.efficacy)||(e==null?void 0:e.gxlxMc)||(e==null?void 0:e.GxlxMc)||``,o=(e==null?void 0:e.indicators)||(e==null?void 0:e.gszbMc)||(e==null?void 0:e.GszbMc)||``,s=(e==null?void 0:e.image)||(e==null?void 0:e.cptp)||(e==null?void 0:e.ProductImageSlt)||(e==null?void 0:e.ProductImage)||``;return(0,B.jsxs)(x,{className:`personalizada-card`,onClick:()=>{st(e=>r?e.filter(e=>e!==n):[...e,n])},sx:{p:{xs:1.25,sm:2},borderRadius:2.5,bgcolor:r?`rgba(160,34,125,0.14)`:`rgba(255,255,255,0.03)`,border:`2px solid`,borderColor:r?q:`rgba(255,255,255,0.08)`,cursor:`pointer`,display:`grid`,gridTemplateColumns:{xs:`28px 75px minmax(0, 1fr)`,sm:`32px 120px minmax(0, 1fr)`},gridTemplateAreas:{xs:`"check image content"`,sm:`"check image content"`},alignItems:`start`,columnGap:{xs:1,sm:1.5},rowGap:{xs:1,sm:0},overflow:`hidden`,contentVisibility:`auto`,containIntrinsicSize:`0 130px`,transition:`background-color 0.15s ease, border-color 0.15s ease`,"&:hover":{bgcolor:r?`rgba(160,34,125,0.2)`:`rgba(255,255,255,0.06)`,borderColor:q}},children:[(0,B.jsx)(d,{checked:r,sx:{color:`rgba(212,84,138,0.25)`,padding:0,mt:.25,alignSelf:`start`,gridArea:`check`,"&.Mui-checked":{color:q,"& .MuiSvgIcon-root":{fontSize:28}},"& .MuiSvgIcon-root":{fontSize:28}}}),(0,B.jsx)(x,{className:`personalizada-image`,sx:{gridArea:`image`,width:{xs:75,sm:120},minWidth:{xs:75,sm:120},maxWidth:{xs:75,sm:120},height:{xs:75,sm:100,md:110},borderRadius:2,overflow:`hidden`,bgcolor:`#FFFFFF`,border:`2px solid rgba(255,255,255,0.1)`,display:`flex`,alignItems:`center`,justifyContent:`center`,boxShadow:`0 2px 8px rgba(0,0,0,0.3)`,flexShrink:0},children:s?(0,B.jsx)(`img`,{src:s,alt:n,style:{width:`100%`,height:`100%`,maxWidth:`100%`,maxHeight:`100%`,objectFit:`contain`,display:`block`},onError:e=>{e.currentTarget.style.display=`none`,e.currentTarget.parentElement.innerHTML=`<span style="font-size: 40px">📦</span>`}}):(0,B.jsx)(N,{sx:{fontSize:40},children:`📦`})}),(0,B.jsxs)(x,{className:`personalizada-content`,sx:{gridArea:`content`,minWidth:0,width:`100%`,display:`flex`,flexDirection:`column`,alignItems:`flex-start`},children:[(0,B.jsx)(x,{sx:{display:`flex`,flexDirection:{xs:`column`,sm:`row`},alignItems:{xs:`flex-start`,sm:`flex-start`},justifyContent:`space-between`,mb:1,gap:1},children:(0,B.jsx)(N,{variant:`subtitle1`,sx:{fontWeight:700,color:`#FFFFFF`,fontSize:`1rem`,lineHeight:1.3,flex:1,width:`100%`,wordBreak:`break-word`,overflowWrap:`anywhere`},children:n})}),i&&(0,B.jsxs)(N,{variant:`caption`,sx:{color:`#F9A8D4`,display:`block`,mb:1,fontSize:`0.72rem`,fontWeight:700,letterSpacing:`0.04em`,textTransform:`uppercase`},children:[`Marca: `,i]}),(0,B.jsxs)(x,{sx:{display:`flex`,gap:.75,flexWrap:`wrap`,mb:1},children:[o&&(0,B.jsx)(O,{label:o,size:`small`,sx:{bgcolor:`rgba(168,50,110,0.2)`,color:`#A78BFA`,border:`1px solid rgba(168,50,110,0.4)`,fontSize:`0.7rem`,height:22,maxWidth:`100%`,"& .MuiChip-label":{px:1,maxWidth:{xs:`62vw`,sm:`42vw`,md:`280px`},overflow:`hidden`,textOverflow:`ellipsis`,whiteSpace:`nowrap`,display:`block`}}}),a&&(0,B.jsx)(O,{label:`Eficacia: ${a}`,size:`small`,sx:{bgcolor:`rgba(34,197,94,0.15)`,color:`#4ADE80`,border:`1px solid rgba(34,197,94,0.3)`,fontSize:`0.7rem`,height:22,maxWidth:`100%`,"& .MuiChip-label":{px:1,maxWidth:{xs:`62vw`,sm:`42vw`,md:`280px`},overflow:`hidden`,textOverflow:`ellipsis`,whiteSpace:`nowrap`,display:`block`}}})]})]})]},`custom-${e.id||t}`)})]}),R!==`PERSONALIZADA`&&Object.keys(sr).length===0?(0,B.jsx)(ve,{severity:`info`,sx:{mb:2},children:`No se encontraron productos para la vista seleccionada con las marcas activas.`}):R!==`PERSONALIZADA`&&(0,B.jsx)(k,{spacing:2,children:Object.entries(sr).sort(([e,t],[n,r])=>{var i,a;let o=e===`TIPO_DE_PIEL`,s=n===`TIPO_DE_PIEL`;if(o&&!s)return-1;if(!o&&s)return 1;let c=(i=t==null?void 0:t.priority)==null?0:i,l=(a=r==null?void 0:r.priority)==null?0:a;return l===c?String((t==null?void 0:t.metricName)||e).localeCompare(String((r==null?void 0:r.metricName)||n),`es`,{sensitivity:`base`}):l-c}).map(([e,t])=>(0,B.jsxs)(ie,{TransitionProps:{timeout:0},expanded:mr.includes(e),onChange:(t,n)=>{nt(t=>{let r=t[R]||[];return n?r.includes(e)?t:{...t,[R]:[...r,e]}:{...t,[R]:r.filter(t=>t!==e)}})},sx:{bgcolor:`#100A10`,border:`1px solid rgba(212,84,138,0.25)`,borderRadius:`8px !important`,"&:before":{display:`none`},"&.Mui-expanded":{margin:`0 !important`}},children:[(0,B.jsxs)(pe,{expandIcon:(0,B.jsx)(u,{sx:{color:q}}),sx:{bgcolor:`rgba(160,34,125,0.08)`,borderBottom:`1px solid rgba(212,84,138,0.25)`,"&.Mui-expanded":{minHeight:48},"& .MuiAccordionSummary-content":{margin:`12px 0`,display:`flex`,alignItems:`center`,gap:1}},children:[(0,B.jsx)(N,{variant:`subtitle1`,sx:{fontWeight:`bold`,color:q,textTransform:`uppercase`,fontSize:`0.95rem`},children:t.metricName}),(0,B.jsx)(O,{label:`${t.products.length} producto${t.products.length===1?``:`s`}`,size:`small`,sx:{bgcolor:`rgba(168,50,110,0.2)`,color:`#A8326E`,fontWeight:`bold`,fontSize:`0.75rem`}})]}),(0,B.jsx)(be,{sx:{p:{xs:1,sm:2}},children:t.products.length===0?(0,B.jsx)(ve,{severity:`info`,sx:{bgcolor:`rgba(255,255,255,0.03)`,color:`#D0B8C8`,border:`1px solid rgba(212,84,138,0.18)`,"& .MuiAlert-icon":{color:q}},children:`No hay productos recomendados de las marcas seleccionadas para esta seccion.`}):(0,B.jsx)(k,{spacing:1.5,children:t.products.map((t,n)=>{let r=Wn(t,n),i=Q(r==null?void 0:r.name,t==null?void 0:t.name,t==null?void 0:t.cpmc,t==null?void 0:t.ProductName,t==null?void 0:t.productName,t==null?void 0:t.title)||`Producto recomendado ${n+1}`,a=Q(r==null?void 0:r.description,t==null?void 0:t.description,t==null?void 0:t.cpgx,t==null?void 0:t.cpms,t==null?void 0:t.syff,t==null?void 0:t.summary)||`Producto recomendado para tu análisis de piel.`,o=Q(r==null?void 0:r.image,t==null?void 0:t.image,t==null?void 0:t.cptp,t==null?void 0:t.ProductImageSlt,t==null?void 0:t.ProductImage,t==null?void 0:t.productImage),s=Q(r==null?void 0:r.indicators,t==null?void 0:t.indicators,t==null?void 0:t.gszbMc,t==null?void 0:t.GszbMc),c=Q(r==null?void 0:r.brand,Le(t)),l=Q(r==null?void 0:r.efficacy,t==null?void 0:t.efficacy,t==null?void 0:t.gxlxMc,t==null?void 0:t.GxlxMc),u=ot.includes(i),f=e===tn;return(0,B.jsxs)(x,{className:`personalizada-card`,onClick:()=>{st(u?e=>e.filter(e=>e!==i):e=>[...e,i])},sx:{p:{xs:1,sm:2},borderRadius:2.5,bgcolor:u?`rgba(160,34,125,0.14)`:`rgba(255,255,255,0.03)`,border:`2px solid`,borderColor:u?q:`rgba(255,255,255,0.08)`,cursor:`pointer`,display:`grid`,gridTemplateColumns:{xs:`24px 100px minmax(0, 1fr)`,sm:`32px 120px minmax(0, 1fr)`},gridTemplateAreas:`"check image content"`,alignItems:`start`,gap:{xs:1,sm:1.5},overflow:`hidden`,contentVisibility:`auto`,containIntrinsicSize:`0 130px`,transition:`background-color 0.15s ease, border-color 0.15s ease`,boxShadow:u?`0 4px 12px rgba(160,34,125,0.24)`:`0 2px 8px rgba(0,0,0,0.1)`,"&:hover":{bgcolor:u?`rgba(160,34,125,0.2)`:`rgba(255,255,255,0.06)`,borderColor:q}},children:[(0,B.jsx)(d,{checked:u,sx:{color:`rgba(212,84,138,0.25)`,padding:0,mt:.25,gridArea:`check`,"&.Mui-checked":{color:q,"& .MuiSvgIcon-root":{fontSize:{xs:22,sm:28}}},"& .MuiSvgIcon-root":{fontSize:{xs:22,sm:28}}}}),(0,B.jsx)(x,{className:`personalizada-image`,sx:{gridArea:`image`,width:{xs:`100px`,sm:`120px`},height:{xs:`100px`,sm:`100px`,md:`110px`},borderRadius:2,overflow:`hidden`,bgcolor:`#FFFFFF`,border:`2px solid rgba(255,255,255,0.1)`,display:`flex`,alignItems:`center`,justifyContent:`center`,boxShadow:`0 2px 8px rgba(0,0,0,0.3)`},children:o?(0,B.jsx)(`img`,{src:pn(o),alt:i,loading:`lazy`,style:{width:`100px`,height:`100px`,objectFit:`contain`,display:`block`},onError:e=>{e.currentTarget.style.display=`none`,e.currentTarget.parentElement.innerHTML=`<span style="font-size: 40px">📦</span>`}}):(0,B.jsx)(N,{sx:{fontSize:40},children:`📦`})}),(0,B.jsxs)(x,{className:`personalizada-content`,sx:{gridArea:`content`,minWidth:0,overflow:`hidden`},children:[(0,B.jsxs)(x,{sx:{display:`flex`,flexDirection:{xs:`column`,sm:`row`},alignItems:{xs:`flex-start`,sm:`flex-start`},justifyContent:`space-between`,mb:1,gap:1},children:[(0,B.jsx)(N,{variant:`subtitle1`,sx:{fontWeight:700,color:`#FFFFFF`,fontSize:`1rem`,lineHeight:1.3,flex:1,width:`100%`,wordBreak:`break-word`,overflowWrap:`anywhere`},children:i}),(0,B.jsxs)(x,{sx:{display:`flex`,gap:.75,flexWrap:`wrap`,alignSelf:{xs:`flex-start`,sm:`center`}},children:[t.score&&(0,B.jsx)(y,{value:Xn(t.score),readOnly:!0,size:`small`,sx:{color:`#F59E0B`,"& .MuiRating-iconFilled":{color:`#F59E0B`},"& .MuiRating-iconEmpty":{color:`rgba(245,158,11,0.2)`}}}),f&&(0,B.jsx)(S,{size:`small`,variant:`outlined`,startIcon:(0,B.jsx)(ye,{sx:{fontSize:16}}),onClick:e=>{e.stopPropagation(),pr(i)},sx:{borderColor:`rgba(248,113,113,0.45)`,color:`#FCA5A5`,minWidth:`auto`,px:1.1,py:.25,fontSize:`0.7rem`,"&:hover":{borderColor:`#F87171`,bgcolor:`rgba(248,113,113,0.08)`}},children:`Quitar`})]})]}),c&&(0,B.jsxs)(N,{variant:`caption`,sx:{color:`#F9A8D4`,display:`block`,mb:1,fontSize:`0.72rem`,fontWeight:700,letterSpacing:`0.04em`,textTransform:`uppercase`},children:[`Marca: `,c]}),(()=>{let e=(r==null?void 0:r.routineStep)||Yn(t),n=e?Jn[e]||e:null;return n?(0,B.jsx)(O,{label:n,size:`small`,sx:{mb:.75,bgcolor:`rgba(6,182,212,0.15)`,color:`#22D3EE`,border:`1px solid rgba(6,182,212,0.4)`,fontWeight:700,fontSize:`0.7rem`,height:22,"& .MuiChip-label":{px:1}}}):null})(),(0,B.jsxs)(x,{sx:{display:`flex`,gap:.75,flexWrap:`wrap`,mb:1},children:[s&&(0,B.jsx)(O,{label:s,size:`small`,sx:{bgcolor:`rgba(168,50,110,0.2)`,color:`#A78BFA`,border:`1px solid rgba(168,50,110,0.4)`,fontSize:`0.7rem`,height:22,maxWidth:`100%`,"& .MuiChip-label":{px:1,maxWidth:{xs:`62vw`,sm:`42vw`,md:`280px`},overflow:`hidden`,textOverflow:`ellipsis`,whiteSpace:`nowrap`,display:`block`}}}),l&&(0,B.jsx)(O,{label:`Eficacia: ${l}`,size:`small`,sx:{bgcolor:`rgba(34,197,94,0.15)`,color:`#4ADE80`,border:`1px solid rgba(34,197,94,0.3)`,fontSize:`0.7rem`,height:22,maxWidth:`100%`,"& .MuiChip-label":{px:1,maxWidth:{xs:`62vw`,sm:`42vw`,md:`280px`},overflow:`hidden`,textOverflow:`ellipsis`,whiteSpace:`nowrap`,display:`block`}}})]}),(0,B.jsx)(N,{variant:`caption`,sx:{color:`#9CA3AF`,display:`-webkit-box`,lineHeight:1.5,fontSize:`0.8rem`,mt:.5,wordBreak:`break-word`,overflowWrap:`anywhere`,WebkitLineClamp:{xs:4,sm:5},WebkitBoxOrient:`vertical`,overflow:`hidden`},children:a})]})]},`${t.id||i||`product`}-${n}`)})})})]},e))})]}),(0,B.jsxs)(b,{sx:{p:{xs:1.5,sm:3},pt:{xs:1,sm:2},borderTop:`1px solid rgba(212,84,138,0.25)`,gap:1,flexWrap:`wrap`,justifyContent:`flex-end`},children:[(0,B.jsx)(S,{onClick:()=>Ze(!1),sx:{color:`#D0B8C8`,minWidth:{xs:`calc(50% - 4px)`,sm:100},flex:{xs:`1 1 auto`,sm:`0 0 auto`},fontSize:{xs:`0.72rem`,sm:`0.875rem`},"&:hover":{bgcolor:`rgba(255,255,255,0.05)`}},children:`Cancelar`}),(0,B.jsx)(S,{variant:`outlined`,onClick:()=>{st([])},sx:{borderColor:`#A8326E`,color:`#A8326E`,minWidth:{xs:`calc(50% - 4px)`,sm:140},flex:{xs:`1 1 auto`,sm:`0 0 auto`},fontSize:{xs:`0.72rem`,sm:`0.875rem`},"&:hover":{borderColor:`#A8326E`,bgcolor:`rgba(168,50,110,0.1)`}},children:`Limpiar Selección`}),(0,B.jsx)(S,{variant:`contained`,fullWidth:j,onClick:async()=>{console.log(`[CreateRoutine] 🎯 Botón "Crear Rutina" clickeado`);let e;e=R===`PERSONALIZADA`?Hn.filter(e=>ot.includes(e.name)):cr.filter(e=>ot.includes(e.name)),console.log(`[CreateRoutine] Productos en la rutina:`,e.length),Ct(null),yt(null),xt(null);let t=await yr(e);t?(console.log(`[CreateRoutine] ✅ PDF generado y descargado`),Ct(t.qrUrl||null),Ze(!1),Tt(!0)):console.error(`[CreateRoutine] ❌ Error generando PDF`)},disabled:ot.length===0||gt,sx:{bgcolor:q,fontWeight:`bold`,px:3,minWidth:{xs:`31%`,sm:170},flex:{xs:`1 1 31%`,sm:`0 0 auto`},fontSize:{xs:`0.72rem`,sm:`0.875rem`},"&:hover":{bgcolor:Kt},"&.Mui-disabled":{bgcolor:`rgba(160,34,125,0.35)`,color:`rgba(255,255,255,0.3)`}},children:gt?`Generando...`:`Crear Rutina (${ot.length})`})]})]}),(0,B.jsxs)(f,{open:wt,onClose:()=>Tt(!1),maxWidth:`sm`,fullWidth:!0,PaperProps:{sx:{bgcolor:`#1C1120`,color:`#FFFFFF`,borderRadius:3,border:`1px solid rgba(255,255,255,0.05)`}},children:[(0,B.jsx)(Ee,{sx:{textAlign:`center`,borderBottom:`1px solid rgba(212,84,138,0.25)`},children:(0,B.jsxs)(x,{sx:{display:`flex`,flexDirection:`column`,alignItems:`center`,gap:2},children:[(0,B.jsx)(c,{sx:{fontSize:60,color:q}}),(0,B.jsx)(N,{variant:`h5`,sx:{fontWeight:`bold`,color:`#FFFFFF`},children:`¡Rutina Creada Exitosamente!`})]})}),(0,B.jsxs)(a,{sx:{mt:3},children:[(0,B.jsx)(N,{variant:`body2`,sx:{color:`#D0B8C8`,mb:3,textAlign:`center`},children:vt&&vt!==`local`?`Tu rutina personalizada ha sido generada y guardada en el servidor.`:`Tu rutina personalizada fue generada y descargada en este dispositivo. No se obtuvo enlace público del servidor en este intento.`}),(0,B.jsxs)(k,{spacing:2,children:[(0,B.jsxs)(M,{sx:{p:2,bgcolor:`rgba(160,34,125,0.12)`,border:`1px solid rgba(160,34,125,0.35)`,borderRadius:2},children:[(0,B.jsx)(N,{variant:`subtitle2`,sx:{color:q,fontWeight:`bold`,mb:1},children:`📋 Detalles de la Rutina`}),(0,B.jsxs)(N,{variant:`body2`,sx:{color:`#D0B8C8`},children:[`• Paciente: `,(U==null?void 0:U.xm)||`N/A`,(0,B.jsx)(`br`,{}),`• Productos: `,(mt==null?void 0:mt.length)||0,(0,B.jsx)(`br`,{}),`• Fecha: `,new Date().toLocaleDateString(`es-ES`),(0,B.jsx)(`br`,{}),`• Tipo de Piel: `,kr]})]}),St&&(0,B.jsxs)(x,{sx:{textAlign:`center`,py:2},children:[(0,B.jsx)(`img`,{src:St,alt:`QR Code Rutina`,style:{width:280,height:280,margin:`0 auto`,border:`3px solid ${q}`,borderRadius:8,padding:10,backgroundColor:`#FFFFFF`}}),(0,B.jsx)(N,{variant:`caption`,sx:{color:`#D0B8C8`,mt:1,display:`block`},children:`Escanea con tu celular para descargar la rutina`})]}),(0,B.jsxs)(x,{sx:{display:`flex`,gap:1.5,flexWrap:`wrap`},children:[(0,B.jsx)(M,{sx:{p:2,bgcolor:`rgba(34,197,94,0.1)`,border:`1px solid rgba(34,197,94,0.3)`,borderRadius:2,width:`100%`},children:(0,B.jsx)(N,{variant:`body2`,sx:{color:`#22c55e`,textAlign:`center`,fontWeight:`bold`},children:`✅ El PDF ha sido descargado automáticamente a tu dispositivo`})}),vt===`local`&&(0,B.jsx)(M,{sx:{p:2,bgcolor:`rgba(250,173,20,0.08)`,border:`1px solid rgba(250,173,20,0.35)`,borderRadius:2,width:`100%`},children:(0,B.jsx)(N,{variant:`body2`,sx:{color:`#facc15`,textAlign:`center`,fontWeight:`bold`},children:`⚠️ No se pudo guardar en el servidor; por eso no hay QR público en este intento`})})]}),(0,B.jsx)(S,{variant:`contained`,fullWidth:!0,size:`large`,onClick:Cr,sx:{bgcolor:q,color:`#FFFFFF`,fontWeight:`bold`,py:1.5,"&:hover":{bgcolor:Kt}},children:`📄 Abrir PDF`}),(0,B.jsx)(S,{variant:`outlined`,fullWidth:!0,onClick:()=>Tt(!1),sx:{borderColor:`rgba(212,84,138,0.25)`,color:`#D0B8C8`,py:1.2,"&:hover":{borderColor:q,color:q,bgcolor:`rgba(160,34,125,0.08)`}},children:`Cerrar`})]})]})]}),(0,B.jsx)(kt,{open:Ye,onClose:()=>L(!1),imageSrc:sn()||`/placeholder-skin.png`,alt:(F==null?void 0:F.jcmc)||`Análisis de piel`}),(0,B.jsxs)(f,{open:!!K,onClose:()=>Vt(null),maxWidth:`sm`,fullWidth:!0,PaperProps:{sx:{bgcolor:`#1C1120`,border:`1px solid rgba(212,84,138,0.25)`,borderRadius:3}},children:[(0,B.jsx)(Ee,{sx:{color:`#fff`,borderBottom:`1px solid rgba(212,84,138,0.25)`,pr:6},children:(K==null?void 0:K.name)||`Producto`}),(0,B.jsxs)(a,{sx:{p:0},children:[(K==null?void 0:K.image)&&(0,B.jsx)(x,{sx:{bgcolor:`#100A10`,display:`flex`,justifyContent:`center`,p:3,borderBottom:`1px solid rgba(212,84,138,0.25)`},children:(0,B.jsx)(`img`,{src:pn(K.image),alt:K.name,referrerPolicy:`no-referrer`,style:{maxHeight:220,maxWidth:`100%`,objectFit:`contain`},onError:e=>{e.currentTarget.style.display=`none`}})}),(0,B.jsxs)(x,{sx:{p:3},children:[(K==null?void 0:K.rating)&&(0,B.jsxs)(k,{direction:`row`,alignItems:`center`,spacing:.5,sx:{mb:2},children:[(0,B.jsxs)(N,{sx:{color:`#FFD700`,fontSize:`1.1rem`},children:[`★`.repeat(Math.floor(K.rating)),`☆`.repeat(5-Math.floor(K.rating))]}),(0,B.jsx)(N,{sx:{color:`#FFD700`,fontWeight:700},children:K.rating})]}),(K==null?void 0:K.description)&&(0,B.jsxs)(x,{sx:{mb:2},children:[(0,B.jsx)(N,{sx:{color:`#C0A0B5`,fontSize:`0.75rem`,fontWeight:700,mb:.5,textTransform:`uppercase`},children:`Descripción`}),(0,B.jsx)(N,{sx:{color:`#E8D0DD`,lineHeight:1.7},children:K.description})]}),(K==null?void 0:K.efficacy)&&(0,B.jsxs)(x,{sx:{mb:2},children:[(0,B.jsx)(N,{sx:{color:`#C0A0B5`,fontSize:`0.75rem`,fontWeight:700,mb:.5,textTransform:`uppercase`},children:`Eficacia`}),(0,B.jsx)(N,{sx:{color:`#E8D0DD`,lineHeight:1.7},children:K.efficacy})]}),(K==null?void 0:K.indicators)&&(0,B.jsxs)(x,{sx:{mb:2},children:[(0,B.jsx)(N,{sx:{color:`#C0A0B5`,fontSize:`0.75rem`,fontWeight:700,mb:.5,textTransform:`uppercase`},children:`Indicadores`}),(0,B.jsx)(N,{sx:{color:`#E8D0DD`,lineHeight:1.7},children:K.indicators})]}),(K==null?void 0:K.score)!==void 0&&(0,B.jsx)(x,{sx:{mt:2,p:1.5,bgcolor:`rgba(160,34,125,0.1)`,borderRadius:2,border:`1px solid rgba(160,34,125,0.3)`},children:(0,B.jsxs)(N,{sx:{color:q,fontWeight:700,textAlign:`center`},children:[`Score de compatibilidad: `,K.score]})})]})]}),(0,B.jsx)(b,{sx:{borderTop:`1px solid rgba(212,84,138,0.25)`,px:3,py:2},children:(0,B.jsx)(S,{onClick:()=>Vt(null),sx:{color:`#D0B8C8`},children:`Cerrar`})})]}),gt&&(0,B.jsx)(x,{sx:{position:`fixed`,inset:0,zIndex:2e3,bgcolor:`rgba(8, 6, 12, 0.72)`,backdropFilter:`blur(4px)`,display:`flex`,alignItems:`center`,justifyContent:`center`,px:3},children:(0,B.jsxs)(M,{elevation:0,sx:{minWidth:{xs:220,sm:280},px:{xs:3,sm:4},py:{xs:3,sm:3.5},borderRadius:3,bgcolor:`#1C1120`,border:`1px solid rgba(212,84,138,0.28)`,boxShadow:`0 20px 60px rgba(0,0,0,0.35)`,textAlign:`center`},children:[(0,B.jsx)(te,{size:46,thickness:4.5,sx:{color:q,mb:2}}),(0,B.jsx)(N,{sx:{color:`#FFFFFF`,fontWeight:700,fontSize:`1rem`,mb:.75},children:`Creando rutina`}),(0,B.jsx)(N,{sx:{color:`#D0B8C8`,fontSize:`0.9rem`},children:`Estamos generando el PDF personalizado.`})]})})]})]})}export{$n as default};