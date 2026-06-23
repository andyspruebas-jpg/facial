/**
 * Test script for product extraction
 */

import { extractRecommendedProducts } from './extractProducts.js'

// Sample HTML similar to the real table structure
const testHTML = `
<div class="recommended_scheme">
  <table class="recommended_scheme_Table">
    <tbody class="recommended_scheme_Table_table-body">
      <tr class="first-level">
        <td rowspan="11">Grupo 1</td>
        <td><img src="images/product1.jpg"></td>
        <td>PROTECTOR SOLAR TEA-TRICA MILK 50ML</td>
        <td>Calmante|Hidratación|Protector solar|Control del aceite</td>
        <td>$29.99</td>
      </tr>
      <tr>
        <td><img src="images/product2.jpg"></td>
        <td>CREMA HIDRATANTE FACIAL</td>
        <td>Hidratación|Anti-edad</td>
        <td>$19.99</td>
      </tr>
      <tr class="first-level">
        <td rowspan="5">Grupo 2</td>
        <td><img src="images/product3.jpg" data-src="images/product3-large.jpg"></td>
        <td>SERUM VITAMINA C</td>
        <td>Iluminador|Anti-manchas|Antioxidante</td>
        <td>-</td>
      </tr>
      <tr>
        <td><img src="images/product4.jpg"></td>
        <td>TÓNICO FACIAL EQUILIBRANTE</td>
        <td>Control del aceite|Poros</td>
        <td>$15.50</td>
      </tr>
      <!-- Duplicate product (should be filtered out) -->
      <tr>
        <td><img src="images/product2-alt.jpg"></td>
        <td>CREMA HIDRATANTE FACIAL</td>
        <td>Hidratación|Anti-edad</td>
        <td>$19.99</td>
      </tr>
    </tbody>
  </table>
</div>
`

console.log('🧪 Testing Product Extraction with Cheerio\n')
console.log('=' .repeat(60))

const products = extractRecommendedProducts(testHTML)

console.log(`\n✅ Extracted ${products.length} unique products:\n`)

products.forEach((product, index) => {
  console.log(`Product ${index + 1}:`)
  console.log(`  Name: ${product.name}`)
  console.log(`  Efficacy: ${product.efficacy}`)
  console.log(`  Price: ${product.price}`)
  console.log(`  Image: ${product.image}`)
  console.log()
})

console.log('=' .repeat(60))
console.log('✨ Test completed successfully!')
