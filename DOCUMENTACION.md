# Documentación del Proyecto AISIA - Sistema de Análisis de Piel

## Descripción General

Este proyecto es un **sistema completo de análisis de piel** compuesto por un sistema web y dos aplicaciones móviles Android. El sistema permite realizar análisis faciales, medir parámetros de la piel, generar recomendaciones de productos y crear rutinas personalizadas.

---

## Estructura del Proyecto

```
/home/gabriel/facial/
├── aisia-frontend/          # Frontend web principal
├── aisia-backend/           # Backend API
├── aisia-apk/               # App Android de AISIA
├── mediciones-apk/          # App Android de Mediciones
├── mediciones-frontend/     # Frontend de la app de mediciones
├── dermo-ati/               # Aplicación web de análisis dérmico
├── facedetect/              # Framework de detección de rostros
├── public/rutinas/          # PDFs de rutinas generadas
└── productos/               # Base de datos de productos
```

---

## 1. Sistema Web (Frontend + Backend)

### 1.1 Frontend Web (`aisia-frontend/`)

**Tecnología:** React + TypeScript + Vite + Material UI

**Funcionalidades principales:**

- **Dashboard principal** (`/`): Muestra estadísticas de clientes, mediciones del día, cuentas y productos. Diferencia entre cuentas de Farmacias Chávez, NUBA y Admin.

- **Análisis de piel** (`/skin-analysis/:id`): 
  - Muestra resultados del análisis facial con múltiples tipos de luz (Natural, Polarizada, UV, Wood, Azul, etc.)
  - Métricas: Arrugas, Poros, Manchas UV, Pigmento, Acné, Sensibilidad, Sebo, Textura
  - Recomendaciones de productos basadas en el tipo de piel
  - Generación de rutinas personalizadas en PDF

- **Mediciones de piel** (`/skin-measurement`): Registro y consulta de mediciones de clientes.

- **Gestión de productos** (`/products`): Catálogo de productos con información de eficacia e indicadores.

- **Cuentas de usuario** (`/accounts`): Gestión de subcuentas y permisos.

- **Predicción de piel** (AI): Generación de variantes fotorealistas de la cara del cliente usando OpenAI (`gpt-image-1-mini`).

**Páginas principales:**
- `HomePage.tsx` - Dashboard
- `SkinAnalysisPage.tsx` - Análisis de piel completo
- `SkinMeasurementPage.tsx` - Mediciones
- `ProductsPage.tsx` - Catálogo de productos
- `AccountsPage.tsx` - Gestión de cuentas
- `SkinTypePage.tsx` - Tipo de piel

### 1.2 Backend API (`aisia-backend/`)

**Tecnología:** Node.js + Express

**Puerto:** 9345

**Endpoints principales:**

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/extract-recommended-products` | Extrae productos de HTML |
| POST | `/extract-from-legacy-page` | Extrae de página legacy |
| POST | `/api/rutinas/generar` | Genera PDF de rutina |
| GET | `/api/rutinas/listar` | Lista rutinas |
| DELETE | `/api/rutinas/:filename` | Elimina rutina |
| POST | `/api/skin-prediction/render` | Genera predicción de piel con AI |
| GET | `/api/measurement-rooms` |Obtiene salas de medición |
| POST | `/cache/sync` | Limpia caché |

**Funcionalidades:**

1. **Extracción de productos**: Parsea HTML de tablas de productos recomendados usando Cheerio.

2. **Skin Prediction**: Usa OpenAI API para generar variantes reales de la foto del cliente. Requiere variables de entorno:
   ```
   OPENAI_API_KEY=sk-...
   OPENAI_IMAGE_MODEL=gpt-image-1-mini
   ```

3. **Proxy de caché**: Servidor intermediario para APIs remotas (`/remote-api/*`, `/skin-api/*`) con caché para mejorar rendimiento.

4. **Servicios estáticos**:
   - `/facedetect` - Modelos de detección de rostros
   - `/dermo-ati` - Aplicación web dermo-ati
   - `/rutinas` - PDFs generados

---

## 2. App Android 1: AISIA (`aisia-apk/`)

**Propósito:** App móvil que carga el frontend web en un WebView

**Tecnología:** Android (Java/Kotlin) - WebView

**Características:**
- Carga el sitio web `https://dermo.ati.com.bo/` o `https://dermo.ati.com.bo/aisia/`
- Fallback a `http://208.87.133.212/aisia/` si falla la carga principal
- Navegación web con manejo de errores y reintentos automáticos
- Soporte para subir archivos (cámara del dispositivo)
- Visualización de PDFs integrada en la app
- Oculta barras de sistema para experiencia fullscreen
- Cookies y permisos de cámara/micrófono habilitados

**Archivos principales:**
- `MainActivity.java` - WebView principal con configuración
- `PdfViewActivity.java` - Visor de PDFs integrado
- `PdfDocumentController.java` - Controlador de documentos PDF

---

## 3. App Android 2: Mediciones (`mediciones-apk/`)

**Propósito:** App para realizar mediciones de piel en dispositivos móviles

**Tecnología:** Android (Gradle, Kotlin)

**Funcionalidades:**
- Captura de datos de mediciones de piel
- Integración con APIs del sistema
- Gestión de clientes y registros
- Sincronización con servidor backend

**Frontend complementario:** `mediciones-frontend/`
- React + TypeScript + Vite
- Páginas: Login, SkinMeasurement, SkinAnalysis, Accounts

---

## 4. Otros Componentes

### 4.1 Dermo ATI (`dermo-ati/`)

Aplicación web de análisis dérmico con:
- Componentes React: Home, Results, Routine, Analysis Flow, Login
- Datos de productos cosméticos
- Imágenes de productos en cache
- Sistema de recomendaciones por tipo de piel

### 4.2 FaceDetect (`facedetect/`)

Framework de detección y reconocimiento facial basado en `face-api.js`:
- Detección de rostros
- Reconocimiento facial
- Análisis de expresiones
- Estimación de edad y género
- Modelos ML pre-entrenados incluidos

---

## 5. Flujo de Uso Típico

1. **Usuario abre la app AISIA** en dispositivo Android
2. La app carga el frontend web en WebView
3. **Inicia sesión** en el sistema
4. **Registra un cliente** o selecciona uno existente
5. **Realiza análisis de piel** (puede usar cámara del dispositivo)
6. El sistema analiza múltiples métricas (arrugas, poros, manchas, etc.)
7. **Genera recomendaciones** de productos basadas en el tipo de piel
8. **Crea rutina personalizada** en PDF para el cliente
9. El cliente puede ver el PDF directamente en la app

---

## 6. Tecnologías y Librerías

### Frontend
- React 18+
- TypeScript
- Vite
- Material UI
- Recharts (gráficos)
- html2canvas + jsPDF (generación de PDFs)
- QRCode

### Backend
- Node.js
- Express
- Cheerio (parseo HTML)
- OpenAI SDK (predicciones)

### Apps Android
- Java/Kotlin
- Android WebView
- Gradle

### AI/ML
- face-api.js (detección facial)
- OpenAI GPT Image (generación de imágenes)

---

## 7. Configuración y Variables de Entorno

### Backend (.env)
```bash
PORT=9345
OPENAI_API_KEY=sk-...
OPENAI_IMAGE_MODEL=gpt-image-1-mini
OPENAI_IMAGE_QUALITY=low
OPENAI_IMAGE_SIZE=1024x1536
```

---

## 8. Deployment

- **Frontend**: Servido por Vite (desarrollo) o Nginx (producción)
- **Backend**: Puede ejecutarse con `npm run dev` (desarrollo) o `npm start` (producción)
- **Apps Android**: Compiladas como APK independientes
- **Nginx**: Configuración en `nginx-aisia.conf` para servir el frontend

---

## 9. Cuentas y Permisos

El sistema distingue entre:
- **Admin**: Acceso total a todas las métricas globales
- **Farmacias Chávez**: Solo productos SKIN 1004, salas específicas
- **NUBA**: Acceso a productos NUBA, múltiples salas

---

*Documento generado automáticamente para el proyecto AISIA.*