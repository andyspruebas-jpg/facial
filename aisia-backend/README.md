# AISIA Backend Server

Backend API para extraer productos recomendados de HTML usando Cheerio.

## Predicción fotorealista de piel

El backend ahora también puede generar variantes reales de la foto base para la pestaña de predicción:

- `POST /api/skin-prediction/render`

Variables necesarias en `aisia-backend/.env`:

```bash
OPENAI_API_KEY=sk-...
OPENAI_IMAGE_MODEL=gpt-image-1-mini
OPENAI_IMAGE_QUALITY=low
OPENAI_IMAGE_SIZE=1024x1536
```

Para exportación de datos ML (`scripts/exportDermoML.js`), agrega también:

```bash
DERMO_API_TOKEN=your_bearer_token_here
DERMO_API_JGBM=your_org_id_here
# Opcional (default: http://localhost:9345)
DERMO_API_BASE_URL=http://localhost:9345
```

Las imágenes generadas se cachean localmente en `aisia-backend/generated/skin-predictions/`.

## 🚀 Instalación

```bash
cd /home/gabriel/facial/aisia-backend
npm install
```

## 📦 Dependencias

- **express**: Servidor web
- **cheerio**: Parseo de HTML (jQuery para Node.js)
- **cors**: Permitir requests desde el frontend

## ▶️ Ejecutar

### Modo desarrollo (con auto-reload)
```bash
npm run dev
```

### Modo producción
```bash
npm start
```

El servidor se ejecutará en el puerto **9345** por defecto.

## 🔌 Endpoints

### Health Check
```
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-03-03T15:30:00.000Z"
}
```

### Extract Recommended Products
```
POST /extract-recommended-products
```

**Request Body:**
```json
{
  "html": "<table class=\"recommended_scheme_Table\">...</table>"
}
```

**Response (Success):**
```json
{
  "success": true,
  "products": [
    {
      "name": "PROTECTOR SOLAR TEA-TRICA MILK 50ML",
      "efficacy": "Calmante|Hidratación|Protector solar|Control del aceite",
      "price": "-",
      "image": "...descarga (4).jpg"
    }
  ]
}
```

**Response (Error):**
```json
{
  "success": false,
  "products": [],
  "error": "Error message"
}
```

## 🧪 Testing

### Con curl:
```bash
curl -X POST http://localhost:9345/extract-recommended-products \
  -H "Content-Type: application/json" \
  -d '{"html":"<tbody class=\"recommended_scheme_Table_table-body\"><tr class=\"first-level\"><td rowspan=\"11\">test</td><td><img src=\"test.jpg\"></td><td>Product Name</td><td>Efficacy</td><td>Price</td></tr></tbody>"}'
```

## 🔗 Integración con Frontend

El frontend en `/home/gabriel/facial/aisia-frontend` ya tiene la función de API configurada en:
- `src/api/recommendedProducts.ts`

El proxy de Vite redirige `/aisia-api/*` al backend, así que asegúrate de actualizar el `vite.config.ts` si cambias el puerto:

```ts
proxy: {
  "/aisia-api": {
    target: "http://localhost:9345", // <-- Cambiar si usas otro puerto
    changeOrigin: true,
    secure: false,
    rewrite: (p) => p.replace(/^\/aisia-api/, "")
  }
}
```

## 📁 Estructura

```
aisia-backend/
├── server.js           # Servidor Express principal
├── extractProducts.js  # Lógica de extracción con Cheerio
├── package.json        # Dependencias y scripts
└── README.md          # Esta documentación
```

## 🛠️ Lógica de Extracción

El servicio busca tablas con la clase `recommended_scheme_Table_table-body` y extrae productos de cada fila `<tr>`:

- **Si `<tr>` tiene `class="first-level"`:**
  - Imagen: celda[1]
  - Nombre: celda[2]
  - Eficacia: celda[3]
  - Precio: celda[4]

- **Si `<tr>` NO tiene esa clase:**
  - Imagen: celda[0]
  - Nombre: celda[1]
  - Eficacia: celda[2]
  - Precio: celda[3]

Los productos duplicados se eliminan automáticamente basándose en nombre + eficacia + precio.
