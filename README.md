# AISIA - Sistema de Análisis de Piel

Sistema completo de análisis de piel con frontend web, backend API y aplicaciones móviles Android. Permite realizar análisis faciales, medir parámetros de la piel, generar recomendaciones de productos y crear rutinas personalizadas.

## Estructura del Proyecto

```
facial/
├── aisia-frontend/          # Frontend web principal (React + TypeScript + Vite)
├── aisia-backend/           # Backend API (Node.js + Express)
├── aisia-apk/               # App Android de AISIA
├── mediciones-apk/          # App Android de Mediciones
├── mediciones-frontend/     # Frontend de la app de mediciones
├── dermo-ati/               # Aplicación web de análisis dérmico
├── facedetect/              # Framework de detección de rostros
├── productos/               # Scripts de gestión de productos
└── public/rutinas/          # PDFs de rutinas generadas
```

## Características Principales

### Frontend Web
- Dashboard con estadísticas de clientes y mediciones
- Análisis de piel con múltiples tipos de luz (Natural, Polarizada, UV, Wood, Azul)
- Métricas: Arrugas, Poros, Manchas UV, Pigmento, Acné, Sensibilidad, Sebo, Textura
- Recomendaciones de productos basadas en el tipo de piel
- Generación de rutinas personalizadas en PDF
- Gestión de cuentas y permisos

### Backend API
- Extracción de productos recomendados desde HTML
- Generación de predicciones de piel usando IA
- Proxy de caché para APIs remotas
- API REST para rutinas y mediciones

### Apps Android
- **AISIA**: App móvil con WebView que carga el frontend web
- **Mediciones**: App para capturar mediciones de piel en dispositivos móviles

## Tecnologías

### Frontend
- React 18+
- TypeScript
- Vite
- Material UI
- Recharts
- html2canvas + jsPDF

### Backend
- Node.js
- Express
- Cheerio

### AI/ML
- face-api.js (detección facial)
- OpenAI GPT Image (generación de imágenes)

### Mobile
- Android (Java/Kotlin)
- Gradle

## Instalación

### Backend
```bash
cd aisia-backend
npm install
npm run dev
```

### Frontend
```bash
cd aisia-frontend
npm install
npm run dev
```

## Configuración

El backend requiere variables de entorno:
```bash
PORT=9345
OPENAI_API_KEY=tu_api_key
OPENAI_IMAGE_MODEL=gpt-image-1-mini
```

## API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/extract-recommended-products` | Extrae productos de HTML |
| POST | `/api/rutinas/generar` | Genera PDF de rutina |
| GET | `/api/rutinas/listar` | Lista rutinas |
| POST | `/api/skin-prediction/render` | Genera predicción de piel con IA |
| GET | `/api/measurement-rooms` | Obtiene salas de medición |

## Licencia

Privado - Todos los derechos reservados