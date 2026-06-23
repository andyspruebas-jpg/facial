# 🔑 Cómo Obtener las Credenciales para AISIA

Para ejecutar el script de creación de productos, necesitas 4 credenciales principales.

## 1️⃣ BEARER_TOKEN (Token de Autenticación)

### Opción A: Desde el Dashboard

1. Inicia sesión en AISIA
2. Ve a **Configuración** → **API** → **Tokens**
3. Copia el token activo (generalmente comienza con `eyJ...`)
4. Si no hay token, crea uno nuevo
5. **Copia el token completo**

### Opción B: Desde las Peticiones del Navegador

1. Abre AISIA en tu navegador
2. Abre **DevTools** (F12)
3. Ve a la pestaña **Network**
4. Realiza cualquier acción (clic en un botón)
5. Busca una petición que tenga un header `Authorization`
6. En el header encontrarás: `Authorization: Bearer eyJ...`
7. Copia todo el token (sin la palabra "Bearer ")

### Opción C: Desde la Consola del Navegador

1. Abre AISIA
2. Abre **Consola** (F12 → Console)
3. Ejecuta:
```javascript
// Si está guardado en localStorage
localStorage.getItem('auth_token')
// O busca en sessionStorage
sessionStorage.getItem('auth_token')
```
4. Copia el resultado

**⚠️ IMPORTANTE:** El token generalmente tiene formato:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
```

---

## 2️⃣ TENANT_ID (ID de la Organización)

### Desde el Dashboard

1. Inicia sesión en AISIA
2. Ve a **Configuración** → **Organización**
3. Busca un campo llamado:
   - "Organization ID"
   - "Tenant ID"
   - "jgbm"
4. Copia el valor (usualmente es una cadena corta como `tenant_123` o un UUID)

### Desde la Consola del Navegador

1. Abre AISIA
2. Abre **Consola** (F12)
3. Ejecuta:
```javascript
// Si está en variables globales
window.tenantId
window.jgbm
window.organizationId
// O busca en el estado de la aplicación
console.log(JSON.parse(localStorage.getItem('user')))
```

### Desde las Peticiones de Red

1. Abre **DevTools** (F12)
2. Ve a **Network**
3. Busca cualquier petición POST a `/api/...`
4. En el **Request Body** o **Query Parameters** verás el campo `jgbm`
5. Copia el valor

---

## 3️⃣ USER_ID (ID del Usuario)

### Desde el Dashboard

1. Inicia sesión en AISIA
2. Ve a **Mi Cuenta** o **Perfil**
3. Busca un campo con:
   - "User ID"
   - "rybm"
   - "ID del Usuario"
4. Copia el valor

### Desde la Consola del Navegador

1. Abre AISIA
2. Abre **Consola** (F12)
3. Ejecuta:
```javascript
// Método 1
window.userId
window.rybm
window.currentUser

// Método 2 - Busca en localStorage
JSON.parse(localStorage.getItem('user'))
// O sessionStorage
JSON.parse(sessionStorage.getItem('user'))

// Busca un campo llamado "id" o "rybm" en el resultado
```

### Desde las Peticiones de Red

1. Abre **DevTools** (F12)
2. Ve a **Network**
3. Busca una petición con `/api/Mojing/...`
4. En el **Request Body** verás `rybm`
5. Copia su valor

---

## 4️⃣ API_BASE (URL de la API)

Esta es generalmente la URL base de tu servidor AISIA.

### Opciones Comunes

| Entorno | URL |
|---------|-----|
| Producción USA | `https://aisiausa.umersoft.com` |
| Producción China | `https://aisia.umersoft.com` |
| Local/Testing | `http://localhost:8080` |

### Cómo Verificar

1. Abre AISIA en el navegador
2. Abre **DevTools** (F12 → Network)
3. Busca cualquier petición API
4. La URL será algo como:
   ```
   https://aisiausa.umersoft.com/api/Mojing/GetProductList
   ```
5. La parte base es `https://aisiausa.umersoft.com`

---

## 📋 Plantilla para Documentar tus Credenciales

Una vez que tengas todos los valores, crea un archivo llamado `config.json` (no compartir públicamente):

```json
{
  "API_BASE": "https://aisiausa.umersoft.com",
  "BEARER_TOKEN": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "TENANT_ID": "tenant_123456",
  "USER_ID": "user_789012"
}
```

---

## ✅ Verificar que las Credenciales Funcionan

Abre una terminal y ejecuta este comando para verificar:

```bash
# Reemplaza los valores con los tuyos
curl -X GET \
  "https://aisiausa.umersoft.com/api/Mojing/GetProductList" \
  -H "Authorization: Bearer eyJhbGc..." \
  -H "Content-Type: application/json" \
  -d '{
    "jgbm": "tenant_123",
    "rybm": "user_789"
  }'
```

**Respuesta esperada:**
- Si es correcta: Verás una lista de productos en JSON
- Si hay error: Verás un mensaje de error con código de estado

---

## 🔒 Seguridad

**⚠️ ADVERTENCIAS IMPORTANTES:**

1. **Nunca compartas tu BEARER_TOKEN**
   - Es como tu contraseña
   - Cualquiera con el token puede crear/editar/eliminar productos

2. **Nunca subas credenciales a Git/GitHub**
   - Usa `.gitignore` para excluir `config.json`
   - Ejemplo:
     ```
     config.json
     .env
     ```

3. **Almacena credenciales de forma segura**
   - En variables de entorno si es posible
   - En archivos local que no se sincronizan
   - Considera usar un gestor de secretos

---

## 🆘 Si no encuentras tus credenciales

Contacta al administrador de AISIA y pide:

1. Tu Bearer Token para la API
2. Tu Tenant ID (jgbm)
3. Tu User ID (rybm)
4. La URL de la API a usar

---

## 📝 Ejemplo Paso a Paso

### Escenario Real

**Paso 1: Obtener Token**
```
DevTools → Network → Busca POST /api/...
Header → Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.TJVA95OrM7E2cBab30RMHrHDcEfxjoYZgeFONFh7HgQ
Copia: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.TJVA95OrM7E2cBab30RMHrHDcEfxjoYZgeFONFh7HgQ
```

**Paso 2: Obtener Tenant ID**
```
Configuración → Organización → Organization ID: org_456789
Copia: org_456789
```

**Paso 3: Obtener User ID**
```
Mi Cuenta → User ID: usr_012345
Copia: usr_012345
```

**Paso 4: Verificar API Base**
```
Desde la URL del navegador: https://aisiausa.umersoft.com
O desde DevTools Network: https://aisiausa.umersoft.com/api/...
Copia: https://aisiausa.umersoft.com
```

**Paso 5: Crear config.json**
```json
{
  "API_BASE": "https://aisiausa.umersoft.com",
  "BEARER_TOKEN": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.TJVA95OrM7E2cBab30RMHrHDcEfxjoYZgeFONFh7HgQ",
  "TENANT_ID": "org_456789",
  "USER_ID": "usr_012345"
}
```

¡Listo! Ya puedes usar el script.
