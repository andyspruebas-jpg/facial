#!/bin/bash
set -e

# =============================================
# Build script para DermoATI APK
# =============================================

SDK_ROOT="/home/gabriel/android-sdk"
BUILD_TOOLS="$SDK_ROOT/build-tools/33.0.2"
PLATFORM="$SDK_ROOT/platforms/android-33/android.jar"
JAVAC="/home/gabriel/jdk11/jdk-11.0.21+9/bin/javac"
KEYTOOL="/home/gabriel/jdk11/jdk-11.0.21+9/bin/keytool"
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_DIR="$PROJECT_DIR/app"
BUILD_DIR="$PROJECT_DIR/build"
MANIFEST="$APP_DIR/src/main/AndroidManifest.xml"
RES_DIR="$APP_DIR/src/main/res"
SRC_DIR="$APP_DIR/src/main/java"

echo "=== DermoATI APK Build ==="
echo "Project: $PROJECT_DIR"
echo ""

# Limpiar build anterior
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/gen"
mkdir -p "$BUILD_DIR/obj"
mkdir -p "$BUILD_DIR/dex"
mkdir -p "$BUILD_DIR/apk_contents"

echo "[1/7] Compilando recursos con aapt2..."
"$BUILD_TOOLS/aapt2" compile \
    --dir "$RES_DIR" \
    -o "$BUILD_DIR/res.zip"

echo "[2/7] Linking recursos con aapt2..."
"$BUILD_TOOLS/aapt2" link \
    -I "$PLATFORM" \
    --manifest "$MANIFEST" \
    --java "$BUILD_DIR/gen" \
    -o "$BUILD_DIR/resources.ap_" \
    -A "$APP_DIR/src/main/assets" \
    "$BUILD_DIR/res.zip" \
    --auto-add-overlay

echo "[3/7] Compilando Java..."
find "$SRC_DIR" -name "*.java" > "$BUILD_DIR/java_files.txt"
find "$BUILD_DIR/gen" -name "*.java" >> "$BUILD_DIR/java_files.txt"

"$JAVAC" -source 11 -target 11 \
    -cp "$PLATFORM" \
    -d "$BUILD_DIR/obj" \
    @"$BUILD_DIR/java_files.txt"

echo "[4/7] Convirtiendo a DEX con d8..."
find "$BUILD_DIR/obj" -name "*.class" > "$BUILD_DIR/class_files.txt"

"$BUILD_TOOLS/d8" \
    --lib "$PLATFORM" \
    --output "$BUILD_DIR/dex" \
    $(cat "$BUILD_DIR/class_files.txt")

echo "[5/7] Empaquetando APK..."
cp "$BUILD_DIR/resources.ap_" "$BUILD_DIR/aisia-unsigned.apk"

# Añadir classes.dex al APK
cd "$BUILD_DIR/dex"
zip -u "$BUILD_DIR/aisia-unsigned.apk" classes.dex
cd "$PROJECT_DIR"

echo "[6/7] Zipalign..."
"$BUILD_TOOLS/zipalign" -f 4 \
    "$BUILD_DIR/aisia-unsigned.apk" \
    "$BUILD_DIR/aisia-aligned.apk"

echo "[7/7] Generando keystore y firmando APK..."
if [ ! -f "$PROJECT_DIR/aisia.keystore" ]; then
    "$KEYTOOL" -genkey -v \
        -keystore "$PROJECT_DIR/aisia.keystore" \
        -alias aisia \
        -keyalg RSA \
        -keysize 2048 \
        -validity 10000 \
        -storepass aisia123 \
        -keypass aisia123 \
        -dname "CN=DermoATI, OU=Mobile, O=ATI, L=LaPaz, ST=LaPaz, C=BO"
fi

"$BUILD_TOOLS/apksigner" sign \
    --ks "$PROJECT_DIR/aisia.keystore" \
    --ks-key-alias aisia \
    --ks-pass pass:aisia123 \
    --key-pass pass:aisia123 \
    --out "$PROJECT_DIR/DermoATI.apk" \
    "$BUILD_DIR/aisia-aligned.apk"

echo ""
echo "=== BUILD EXITOSO ==="
echo "APK generado: $PROJECT_DIR/DermoATI.apk"
echo "Tamaño: $(du -sh "$PROJECT_DIR/DermoATI.apk" | cut -f1)"
