# 🚀 Creador de Productos Coreanos para AISIA

Sistema automático para crear 58 productos de marcas skincare coreanas en la plataforma AISIA.

## 📦 Archivos Incluidos

- **create_korean_products.js** - Script Node.js para crear productos
- **productos_completos.json** - Base de datos con 58 productos
- **README.md** - Este archivo

## 🎯 Resumen de Productos

| Marca | Cantidad | Descripción |
|-------|----------|-------------|
| TOCOBO | 10 | Tónicos, esencias, protectores solares |
| HATHERINE | 4 | Parches para acné especializados |
| BOJ | 18 | Sérums, mascarillas, limpiadoras |
| MEDICUBE | 8 | Productos con PDRN, cremas avanzadas |
| SKIN 1004 | 18 | Ampollas, mascarillas, protección |
| **TOTAL** | **58** | Productos skincare premium |

## 🔧 Instalación

### Requisitos
- Node.js 14+ instalado
- Acceso a la API de AISIA
- Credenciales de autenticación

### Paso 1: Obtener Credenciales

Necesitas los siguientes datos de tu cuenta AISIA:

1. **BEARER_TOKEN** - Token de autenticación
   - Obtén en: Dashboard > Configuración > API > Tokens
   - O desde el header `Authorization` en las peticiones del navegador

2. **TENANT_ID** (jgbm)
   - ID de tu organización
   - Visible en: Dashboard > Organización > ID

3. **USER_ID** (rybm)
   - ID del usuario
   - Visible en: Perfil > Mi Cuenta > ID

4. **API_BASE** (opcional)
   - Por defecto: `https://aisiausa.umersoft.com`
   - Cambiar si usas otro servidor

### Paso 2: Configurar el Script

Abre `create_korean_products.js` y actualiza la sección de configuración:

```javascript
const CONFIG = {
  API_BASE: 'https://aisiausa.umersoft.com',
  BEARER_TOKEN: 'aqui_tu_token', // Ejemplo: eyJhbGciOiJIUzI1NiIs...
  TENANT_ID: 'aqui_tu_tenant_id', // Ejemplo: tenant_123456
  USER_ID: 'aqui_tu_user_id', // Ejemplo: user_789012
};
```

### Paso 3: Ejecutar el Script

```bash
# Navegante al directorio donde están los archivos
cd ruta/al/directorio

# Ejecutar el script
node create_korean_products.js
```

## 📊 Proceso de Creación

El script realiza lo siguiente:

1. **Validación** - Verifica que las credenciales estén configuradas
2. **Carga de Datos** - Lee `productos_completos.json`
3. **Creación** - Envía cada producto a la API de AISIA
   - Crea 58 productos con sus atributos
   - Mapea funciones e indicadores correctamente
   - Asigna niveles, precios y descripciones
4. **Reporte** - Genera `creation_report.json` con resultados

## 📋 Estructura de Cada Producto

Cada producto incluye:

```json
{
  "brand": "TOCOBO",
  "name": "TONICO LIMON AHA BHA 150ML",
  "functions": [
    "Limpieza",
    "Control del aceite"
  ],
  "indicators": [
    "Poro",
    "Acné",
    "Textura"
  ],
  "level": 2,
  "price": 28.00,
  "efficacy": "Descripción de efectividad",
  "usage": "Instrucciones de uso"
}
```

### Campos Mapeados en AISIA

| Campo JSON | Campo API | Descripción |
|-----------|-----------|-------------|
| name | cpmc | Nombre del producto |
| price | cpjg | Precio |
| functions | gxlx + gxlxMc | Tipo de función |
| indicators | gszb + gszbMc | Indicadores/beneficios |
| level | cpjb | Nivel (1=Principiante, 2=Intermedio, 3=Avanzado) |
| efficacy | cpgx | Descripción de eficacia |
| usage | syff | Instrucciones de uso |

## 🔗 Mapeo de Funciones

Todas las funciones se mapean automáticamente:

```
Limpieza → 1001
Control del aceite → 1002
Rehidratación → 1004
Hidratación → 1005
Blanqueamiento → 1007
Protector solar → 1008
Anti - Envejecimiento → 1012
Reparación → 1013
Calmante → 1014
Disparar acné → 1015
Antioxidación → 1016
... y más
```

## 📊 Mapeo de Indicadores

```
Poro → 1008
Acné → 1010
Arrugas → 1002
Textura → 1003
Pigmento → 1007
Sensibilidad → 1013
Brillo → 1007
Sequedad → 1004
... y más
```

## 📈 Resultados Esperados

### Salida en Consola

```
============================================================
🚀 CREADOR DE PRODUCTOS COREANOS PARA AISIA
============================================================

📍 Configuración:
   API Base: https://aisiausa.umersoft.com
   Tenant ID: tenant_123456
   User ID: user_789012

📦 Productos a crear: 58

[1/58] TOCOBO - TONICO LIMON AHA BHA 150ML... ✅
[2/58] TOCOBO - ESSENCIA BIFIDA 50ML... ✅
[3/58] TOCOBO - CREMA MULTICERAMIDAS 50ML... ✅
...

============================================================
📊 RESUMEN
============================================================
   ✅ Exitosos: 58
   ❌ Errores: 0
   📦 Total: 58

============================================================
```

### Archivo creation_report.json

Se genera automáticamente con:

```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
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

## 🐛 Troubleshooting

### Error: "BEARER_TOKEN no está configurado"
- Verifica que hayas actualizado el CONFIG en el script
- No debe estar vacío o ser la cadena "YOUR_TOKEN_HERE"

### Error: "Status 401 - Unauthorized"
- El token no es válido o expiró
- Obtén un nuevo token desde el dashboard

### Error: "Status 403 - Forbidden"
- El token no tiene permisos para crear productos
- Verifica los permisos del usuario

### Error: "Status 400 - Bad Request"
- Hay un problema con los datos
- Verifica que TENANT_ID y USER_ID sean válidos

### Conexión rechazada
- Verifica que API_BASE sea correcto
- Comprueba tu conexión a internet
- Verifica que el servidor esté activo

## ⚡ Optimizaciones

El script incluye:

- **Delays automáticos** - 300ms entre requests para no saturar
- **Manejo de errores** - Continúa aunque falle un producto
- **Reporte detallado** - Guarda todos los resultados
- **Validación** - Verifica config antes de ejecutar

## 🔄 Crear Productos Adicionales

Para agregar más productos:

1. Abre `productos_completos.json`
2. Agrega nuevos objetos al array
3. Sigue la estructura de los existentes:

```json
{
  "brand": "Tu Marca",
  "name": "Nombre del Producto",
  "functions": ["Función1", "Función2"],
  "indicators": ["Indicador1", "Indicador2"],
  "level": 1,
  "price": 30.00,
  "efficacy": "Descripción",
  "usage": "Instrucciones"
}
```

4. Ejecuta el script nuevamente

## 📞 Soporte

Si encuentras problemas:

1. Verifica las credenciales en el CONFIG
2. Revisa que la API sea accesible
3. Consulta `creation_report.json` para detalles de errores
4. Contacta al administrador de AISIA

## 📝 Licencia

Uso interno para plataforma AISIA
