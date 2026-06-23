# 🚀 Instrucciones para Gabo - Crear 58 Productos en AISIA

Como veo que ya tienes `productos_completos.json` en `/home/gabriel/facial/productos/`, necesito que hagas esto:

---

## ✅ PASO 1: Copiar el Script

El archivo `create_korean_products_FINAL.js` que acabo de generar es el script que necesitas.

**Copia este script a tu carpeta `productos/`:**

```bash
cp create_korean_products_FINAL.js /home/gabriel/facial/productos/create_korean_products.js
```

O simplemente descárgalo desde `/outputs` y cópialo manualmente.

---

## ✅ PASO 2: Obtener tus Credenciales AISIA

Necesito que consigas 4 valores:

### 🔑 BEARER_TOKEN
1. Abre AISIA en tu navegador
2. Presiona **F12** (Developer Tools)
3. Ve a la pestaña **Network**
4. Realiza cualquier acción (click en un botón)
5. Busca una petición **POST** a `/api/Mojing/...`
6. En **Headers** busca: `Authorization: Bearer eyJ...`
7. **Copia todo después de "Bearer "** (sin la palabra Bearer)

Ejemplo: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.TJVA95OrM7E2cBab30RMHrHDcEfxjoYZgeFONFh7HgQ`

### 🔑 TENANT_ID
1. En AISIA ve a: **Configuración** → **Organización**
2. Busca un campo llamado "Organization ID" o "jgbm"
3. Copia el valor (ej: `org_123456`)

### 🔑 USER_ID
1. En AISIA ve a: **Mi Cuenta** o **Perfil**
2. Busca un campo llamado "User ID" o "rybm"
3. Copia el valor (ej: `usr_789012`)

### 🌐 API_BASE (opcional)
- Probablemente sea: `https://aisiausa.umersoft.com`
- Si usas otro servidor, cámbialo

---

## ✅ PASO 3: Actualizar el Script

Abre el archivo: `/home/gabriel/facial/productos/create_korean_products.js`

Busca esta sección (está al principio):

```javascript
const CONFIG = {
  API_BASE: 'https://aisiausa.umersoft.com',
  BEARER_TOKEN: '',           // ⚠️ REQUERIDO
  TENANT_ID: '',              // ⚠️ REQUERIDO
  USER_ID: '',                // ⚠️ REQUERIDO
};
```

Reemplaza los valores vacíos con tus credenciales:

```javascript
const CONFIG = {
  API_BASE: 'https://aisiausa.umersoft.com',
  BEARER_TOKEN: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',  // Tu token aquí
  TENANT_ID: 'org_123456',                                    // Tu tenant aquí
  USER_ID: 'usr_789012',                                      // Tu user aquí
};
```

**Guarda el archivo.**

---

## ✅ PASO 4: Ejecutar el Script

Abre una terminal en tu proyecto y ejecuta:

```bash
cd /home/gabriel/facial
node productos/create_korean_products.js
```

El script hará esto automáticamente:
1. ✅ Lee `productos/productos_completos.json` (tus 58 productos)
2. ✅ Mapea funciones e indicadores correctamente
3. ✅ Envía cada producto a AISIA mediante la API
4. ✅ Genera un reporte: `creation_report.json`

---

## 📊 Salida Esperada

Verás algo como esto:

```
============================================================
🚀 CREADOR DE PRODUCTOS COREANOS PARA AISIA
============================================================

📍 Configuración:
   API Base: https://aisiausa.umersoft.com
   Tenant ID: org_123456
   User ID: usr_789012

📦 Productos a crear: 58

[1/58] TOCOBO - TONICO LIMON AHA BHA 150ML... ✅
[2/58] TOCOBO - ESSENCIA BIFIDA 50ML... ✅
[3/58] TOCOBO - CREMA MULTICERAMIDAS 50ML... ✅
...
[58/58] SKIN 1004 - LECHE LIMPIADORA... ✅

============================================================
📊 RESUMEN
============================================================
   ✅ Exitosos: 58
   ❌ Errores: 0
   📦 Total: 58

============================================================

📄 Reporte guardado en: creation_report.json
```

---

## 📄 Revisar Resultados

Después de ejecutar, habrá un archivo `creation_report.json` en tu proyecto:

```json
{
  "timestamp": "2024-03-12T14:00:00.000Z",
  "totalProducts": 58,
  "successful": 58,
  "failed": 0,
  "successDetails": [
    {
      "success": true,
      "productId": "PROD_1705320600000_abc123def45",
      "name": "TONICO LIMON AHA BHA 150ML",
      "brand": "TOCOBO"
    }
  ],
  "errorDetails": []
}
```

---

## 🔧 ¿Qué hacer si hay errores?

Si el script falla:

1. **Lee `creation_report.json`** para ver cuál producto falló
2. **Verifica tus credenciales**:
   - ¿El BEARER_TOKEN es correcto?
   - ¿El TENANT_ID es válido?
   - ¿El USER_ID existe?
3. **Si el token expiró**, obtén uno nuevo
4. **Ejecuta el script nuevamente**

### Errores comunes:

| Error | Solución |
|-------|----------|
| `Status 401 - Unauthorized` | Token inválido o expirado. Obtén uno nuevo |
| `Status 403 - Forbidden` | El usuario no tiene permisos. Verifica en AISIA |
| `Status 400 - Bad Request` | TENANT_ID o USER_ID inválido |
| `Connection refused` | API_BASE incorrecto o servidor caído |

---

## ✨ Una Vez Completado

1. Los 58 productos aparecerán en AISIA
2. Estarán listos para asignar a clientes
3. Puedes editarlos si es necesario
4. El reporte te dice exactamente qué se creó

---

## 📝 Resumen de Pasos

```
1. Copiar create_korean_products_FINAL.js → /home/gabriel/facial/productos/create_korean_products.js
2. Obtener: BEARER_TOKEN, TENANT_ID, USER_ID (5 minutos)
3. Editar el script y reemplazar CONFIG (2 minutos)
4. Ejecutar: node productos/create_korean_products.js (2 minutos)
5. Revisar: creation_report.json
```

**Total: ~10 minutos**

---

## 🆘 Si Necesitas Ayuda

Pídele a Claude que:

```
Necesito ejecutar el script create_korean_products.js en /home/gabriel/facial/productos/

Mis credenciales:
BEARER_TOKEN: [pega aquí]
TENANT_ID: [pega aquí]
USER_ID: [pega aquí]

Por favor:
1. Lee /home/gabriel/facial/productos/create_korean_products.js
2. Actualiza CONFIG con mis credenciales
3. Guarda el archivo
4. Ejecuta: node /home/gabriel/facial/productos/create_korean_products.js
5. Muéstrame los resultados
```

---

**¡Listo! Solo necesitas tus credenciales y ejecutar el script.** 🚀

