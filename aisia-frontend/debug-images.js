/**
 * Script de debugging para verificar imágenes de productos
 * Ejecutar en la consola del navegador cuando estés en la página
 */

console.log('🔍 Inspeccionando imágenes de productos recomendados...\n')

// Buscar todas las imágenes en la sección de productos
const productImages = document.querySelectorAll('.recommended_scheme img, [class*="product"] img')

console.log(`📊 Total de imágenes encontradas: ${productImages.length}\n`)

productImages.forEach((img, index) => {
  const src = img.getAttribute('src') || 'Sin src'
  const dataSrc = img.getAttribute('data-src') || 'Sin data-src'
  const complete = img.complete
  const naturalWidth = img.naturalWidth
  const naturalHeight = img.naturalHeight

  console.log(`\n--- Imagen ${index + 1} ---`)
  console.log(`src: ${src}`)
  console.log(`data-src: ${dataSrc}`)
  console.log(`Cargada: ${complete}`)
  console.log(`Dimensiones: ${naturalWidth}x${naturalHeight}`)

  // Verificar si la imagen existe
  if (complete && naturalWidth === 0) {
    console.log('❌ ERROR: Imagen no cargó (404 o CORS)')

    // Intentar cargar con fetch para ver el error
    fetch(src, { mode: 'no-cors' })
      .then(() => console.log('   ✓ URL accesible (probablemente CORS)'))
      .catch(err => console.log('   ✗ URL no accesible:', err.message))
  } else if (complete && naturalWidth > 0) {
    console.log('✅ Imagen cargó correctamente')
  } else {
    console.log('⏳ Imagen aún cargando...')
  }
})

// Verificar errores en Network
console.log('\n\n📡 Para ver errores de red:')
console.log('1. Abre DevTools (F12)')
console.log('2. Ve a la pestaña "Network"')
console.log('3. Filtra por "Img"')
console.log('4. Recarga la página')
console.log('5. Busca requests en rojo (404/CORS)')
