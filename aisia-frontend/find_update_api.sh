
#!/bin/bash

# Este script probará varios nombres de endpoints comunes para actualización.
# Necesitamos identificar cuál es el que usa el sistema oficial para EDITAR.

# Credentials are read from environment variables (see .env.example).
JGBM="${JGBM:-}"
TOKEN="${API_TOKEN:-}"
API_HOST="${API_HOST:-}"

# CPXH de un producto existente para probar la edición
CPXH="17816914-2a09-1c65-2d38-ba6e564594e7"

test_endpoint() {
    ENDPOINT=$1
    echo -n "Probando $ENDPOINT: "
    # Enviamos un payload mínimo para ver si el endpoint existe (no 404)
    RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d "{\"cpxh\":\"$CPXH\",\"jgbm\":\"$JGBM\",\"rybm\":\"$JGBM\",\"cpmc\":\"EDIT TEST\"}" "$API_HOST/api/Mojing/$ENDPOINT")
    
    if [ "$RESPONSE" == "200" ]; then
        echo "¡EXISTE! (200)"
        REAL_DATA=$(curl -s -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d "{\"cpxh\":\"$CPXH\",\"jgbm\":\"$JGBM\",\"rybm\":\"$JGBM\",\"cpmc\":\"EDIT TEST\"}" "$API_HOST/api/Mojing/$ENDPOINT")
        echo "   Respuesta: $REAL_DATA"
    elif [ "$RESPONSE" == "500" ]; then
        echo "EXISTE pero dio error (500) - Posiblemente faltan campos"
        REAL_DATA=$(curl -s -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d "{\"cpxh\":\"$CPXH\",\"jgbm\":\"$JGBM\",\"rybm\":\"$JGBM\",\"cpmc\":\"EDIT TEST\"}" "$API_HOST/api/Mojing/$ENDPOINT")
        echo "   Error: $REAL_DATA"
    else
        echo "No ($RESPONSE)"
    fi
}

ENDPOINTS=(
    "UpdateCpxxk"
    "EditCpxxk"
    "SaveCpxxk"
    "ModCpxxk"
    "ModifyCpxxk"
    "SetCpxxk"
    "ChangeCpxxk"
    "UpdateProduct"
    "EditProduct"
    "CpxxkUpdate"
    "CpxxkEdit"
    "CpxxkSave"
    "UpdateCpxxkInfo"
    "EditCpxxkInfo"
)

for ep in "${ENDPOINTS[@]}"; do
    test_endpoint "$ep"
done
