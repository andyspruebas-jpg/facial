# 🌐 Despliegue en Producción (VPS)

## 📋 Prerequisitos

- Node.js v18 o superior
- PM2 (para mantener el servidor activo)
- Nginx (recomendado para proxy reverso)
- Acceso SSH al VPS

---

## 🚀 Pasos de Despliegue

### 1. Preparar el Proyecto

En tu máquina local:

```bash
# Build del frontend
npm run build

# Comprimir archivos
tar -czf aisia-deploy.tar.gz dist/ server/ public/ package.json
```

### 2. Subir al VPS

```bash
# Subir archivo
scp aisia-deploy.tar.gz user@tu-vps-ip:/var/www/

# Conectar al VPS
ssh user@tu-vps-ip

# Descomprimir
cd /var/www/
tar -xzf aisia-deploy.tar.gz
cd aisia-frontend
```

### 3. Instalar Dependencias del Servidor

```bash
cd server
npm install --production
cd ..
```

### 4. Configurar Variables de Entorno

Crear archivo `.env` en la carpeta `server/`:

```env
PORT=3001
NODE_ENV=production
```

### 5. Instalar y Configurar PM2

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Iniciar servidor con PM2
cd server
pm2 start index.js --name aisia-server

# Verificar que esté corriendo
pm2 list

# Guardar configuración
pm2 save

# Configurar inicio automático
pm2 startup
# Ejecutar el comando que PM2 muestre

# Ver logs
pm2 logs aisia-server
```

### 6. Configurar Nginx

Crear archivo de configuración:

```bash
sudo nano /etc/nginx/sites-available/aisia
```

Contenido:

```nginx
server {
    listen 80;
    server_name tu-dominio.com;

    # Frontend (archivos estáticos)
    root /var/www/aisia-frontend/dist;
    index index.html;

    # Servir archivos estáticos del frontend
    location /aisia/ {
        try_files $uri $uri/ /index.html;
    }

    # Proxy para el backend API
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Servir PDFs estáticos
    location /rutinas/ {
        alias /var/www/aisia-frontend/public/rutinas/;
        autoindex off;
        add_header Cache-Control "public, max-age=3600";
        add_header Content-Disposition "inline";
    }

    # Logs
    access_log /var/log/nginx/aisia_access.log;
    error_log /var/log/nginx/aisia_error.log;
}
```

Activar sitio:

```bash
# Crear enlace simbólico
sudo ln -s /etc/nginx/sites-available/aisia /etc/nginx/sites-enabled/

# Probar configuración
sudo nginx -t

# Recargar Nginx
sudo systemctl reload nginx
```

### 7. Configurar HTTPS con Let's Encrypt (Recomendado)

```bash
# Instalar Certbot
sudo apt install certbot python3-certbot-nginx

# Obtener certificado
sudo certbot --nginx -d tu-dominio.com

# Auto-renovación (ya configurado automáticamente)
sudo certbot renew --dry-run
```

### 8. Permisos de Carpeta

```bash
# Asegurar que la carpeta rutinas tenga permisos correctos
sudo chown -R www-data:www-data /var/www/aisia-frontend/public/rutinas
sudo chmod -R 755 /var/www/aisia-frontend/public/rutinas
```

---

## 🔧 Comandos Útiles PM2

```bash
# Ver estado
pm2 status

# Reiniciar servidor
pm2 restart aisia-server

# Detener servidor
pm2 stop aisia-server

# Ver logs en tiempo real
pm2 logs aisia-server --lines 100

# Monitorear recursos
pm2 monit

# Eliminar proceso
pm2 delete aisia-server
```

---

## 🧪 Verificar Instalación

### 1. Health Check del Servidor
```bash
curl http://localhost:3001/api/health
```

Respuesta esperada:
```json
{
  "status": "OK",
  "message": "API de Rutinas funcionando correctamente",
  "timestamp": "2026-03-05T12:00:00.000Z"
}
```

### 2. Listar PDFs
```bash
curl http://localhost:3001/api/rutinas/list
```

### 3. Probar desde el navegador
- Frontend: https://tu-dominio.com/aisia/
- API: https://tu-dominio.com/api/health

---

## 📊 Monitoreo y Logs

### Ver logs del servidor
```bash
pm2 logs aisia-server
```

### Ver logs de Nginx
```bash
# Access logs
sudo tail -f /var/log/nginx/aisia_access.log

# Error logs
sudo tail -f /var/log/nginx/aisia_error.log
```

### Ver uso de recursos
```bash
pm2 monit
```

---

## 🔄 Actualizar Código

Cuando hagas cambios:

```bash
# 1. En tu máquina local
npm run build
tar -czf aisia-update.tar.gz dist/

# 2. Subir al VPS
scp aisia-update.tar.gz user@tu-vps-ip:/var/www/aisia-frontend/

# 3. En el VPS
cd /var/www/aisia-frontend
tar -xzf aisia-update.tar.gz
pm2 restart aisia-server
```

---

## 🐛 Troubleshooting

### El servidor no inicia
```bash
# Ver logs detallados
pm2 logs aisia-server --err

# Verificar que el puerto 3001 esté libre
sudo lsof -i :3001
```

### Los PDFs no se guardan
```bash
# Verificar permisos
ls -la /var/www/aisia-frontend/public/rutinas

# Dar permisos
sudo chmod -R 755 /var/www/aisia-frontend/public/rutinas
sudo chown -R www-data:www-data /var/www/aisia-frontend/public/rutinas
```

### Nginx muestra 502 Bad Gateway
```bash
# Verificar que el backend esté corriendo
pm2 status

# Verificar logs de Nginx
sudo tail -f /var/log/nginx/aisia_error.log

# Reiniciar servicios
pm2 restart aisia-server
sudo systemctl restart nginx
```

### CORS errors
Asegurar que en `server/index.js` esté configurado:
```javascript
app.use(cors())
```

---

## 🔐 Seguridad

### 1. Firewall
```bash
# Permitir HTTP y HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# El puerto 3001 NO debe estar expuesto públicamente
# Solo debe ser accesible desde localhost
```

### 2. Límite de tamaño de archivos
En Nginx:
```nginx
client_max_body_size 50M;
```

### 3. Rate Limiting (Opcional)
En Nginx:
```nginx
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

location /api/ {
    limit_req zone=api burst=20;
    # ...resto de configuración
}
```

---

## 📝 Checklist de Producción

- [ ] Frontend compilado (`npm run build`)
- [ ] Servidor backend instalado en `/var/www/aisia-frontend/server/`
- [ ] PM2 instalado y configurado
- [ ] Nginx configurado con proxy para `/api/`
- [ ] HTTPS configurado con Let's Encrypt
- [ ] Carpeta `/rutinas/` con permisos correctos
- [ ] Firewall configurado
- [ ] Health check funcionando
- [ ] Logs monitoreados
- [ ] Backup automático configurado (opcional)

---

## 🎯 URLs en Producción

Una vez desplegado:

- **Frontend:** https://tu-dominio.com/aisia/
- **API Health:** https://tu-dominio.com/api/health
- **Lista PDFs:** https://tu-dominio.com/api/rutinas/list
- **PDFs públicos:** https://tu-dominio.com/rutinas/rutina_*.pdf

---

## 📞 Soporte

Para problemas de despliegue, contactar al equipo de DevOps.

**Última actualización:** 2026-03-05
