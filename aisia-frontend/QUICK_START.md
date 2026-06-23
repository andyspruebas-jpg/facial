# 🚀 Inicio Rápido - Sistema de Rutinas PDF

## ⚡ Ejecutar Todo en Desarrollo

```bash
npm run dev:full
```

Esto iniciará automáticamente:
- ✅ Frontend (React + Vite) en `http://localhost:5178`
- ✅ Backend (Express) en `http://localhost:3001`
- ✅ Proxy configurado: `/api/*` → `http://localhost:3001`

## 📝 Cómo Crear una Rutina

1. **Ir a Skin Analysis** → Abrir análisis de un paciente
2. **Tab 2: "Análisis de la Piel"** → Scroll hasta productos recomendados
3. **Click en "Crear Rutina Personalizada"** → Se abre modal
4. **Seleccionar productos** de la lista agrupada por problemas
5. **Click en "Crear Rutina (N)"** → Se genera el PDF

## ✨ Resultado

El sistema:
- ✅ Carga imágenes de productos a base64
- ✅ Genera PDF con diseño A4 mejorado
- ✅ Guarda PDF en servidor: `public/rutinas/rutina_[nombre]_[fecha].pdf`
- ✅ Genera QR funcional con URL pública
- ✅ Muestra modal con opciones:
  - 📥 Descargar PDF
  - 💬 Compartir por WhatsApp
  - 📷 Descargar QR Code

## 🌐 URLs

- **Frontend:** http://localhost:5178/aisia/
- **Backend API:** http://localhost:3001/api/
- **Health Check:** http://localhost:3001/api/health
- **PDFs guardados:** http://localhost:3001/rutinas/

## 🔧 Scripts Disponibles

```bash
npm run dev          # Solo frontend
npm run dev:server   # Solo backend
npm run dev:full     # Frontend + Backend simultáneamente
npm run build        # Build para producción
npm run server       # Iniciar servidor backend
```

## 📁 Archivos Generados

Los PDFs se guardan en:
```
/home/gabriel/facial/aisia-frontend/public/rutinas/
└── rutina_[paciente]_2026-03-05.pdf
```

## 🎨 Mejoras Implementadas

✅ **Imágenes:** Todas las imágenes de productos aparecen en el PDF
✅ **Diseño:** Fuentes grandes (32px títulos), grid 2 columnas, mejor espaciado
✅ **QR Funcional:** Apunta directamente a la URL del PDF en servidor
✅ **Servidor:** PDFs guardados permanentemente en VPS
✅ **Compartir:** Botones para WhatsApp y descarga de QR

## 🐛 Troubleshooting

**Error: "Cannot connect to server"**
```bash
# Verificar que ambos servidores estén corriendo
npm run dev:full
```

**Error: "Imágenes no aparecen"**
- Las imágenes se cargan a base64 automáticamente
- Verificar consola del navegador para errores de CORS

**Ver logs del servidor:**
- Los logs aparecen en la terminal donde ejecutaste `npm run dev:full`
- Buscar mensajes que empiecen con `[PDF]` o `[Server]`

---

**¿Listo para probar?** → `npm run dev:full` 🚀
