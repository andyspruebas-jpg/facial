/**
 * Product extraction logic using Cheerio
 */

import * as cheerio from 'cheerio'

/**
 * Normalizes text by removing extra whitespace
 */
function normalizeText(value) {
  return (value || '').replace(/\s+/g, ' ').trim()
}

/**
 * Extracts image URL from a table cell
 */
function extractImageUrl($cell) {
  if (!$cell || $cell.length === 0) return ''

  const $img = $cell.find('img').first()
  if ($img.length === 0) return ''

  const source =
    $img.attr('src') ||
    $img.attr('data-src') ||
    $img.attr('data-original') ||
    $img.attr('data-lazy-src') ||
    ''

  return normalizeText(source)
}

/**
 * Parses a table row to extract product information
 */
function parseProductRow($, row, firstLevelClass) {
  const $row = $(row)
  const $cells = $row.find('td')

  if ($cells.length === 0) return null

  // Check if row has the first-level class
  const isFirstLevelRow = $row.hasClass(firstLevelClass)

  // Column indices depend on whether row is first-level or not
  const imageCell = isFirstLevelRow ? $cells.eq(1) : $cells.eq(0)
  const nameCell = isFirstLevelRow ? $cells.eq(2) : $cells.eq(1)
  const efficacyCell = isFirstLevelRow ? $cells.eq(3) : $cells.eq(2)
  const priceCell = isFirstLevelRow ? $cells.eq(4) : $cells.eq(3)

  // Extract product name (required field)
  const name = normalizeText(nameCell.text())
  if (!name) return null

  return {
    name,
    efficacy: normalizeText(efficacyCell.text()),
    price: normalizeText(priceCell.text()) || '-',
    image: extractImageUrl(imageCell),
  }
}

/**
 * Extracts recommended products from HTML string using Cheerio
 * @param {string} html - HTML string containing the products table
 * @param {string} tableBodyClass - Class name of the table body
 * @param {string} firstLevelClass - Class name for first-level rows
 * @returns {Array} Array of recommended products
 */
export function extractRecommendedProducts(
  html,
  tableBodyClass = 'recommended_scheme_Table_table-body',
  firstLevelClass = 'first-level'
) {
  try {
    // Load HTML with Cheerio
    const $ = cheerio.load(html)

    // Find the table body
    const $tableBody = $(`.${tableBodyClass}`)
    if ($tableBody.length === 0) {
      console.warn(`[extractRecommendedProducts] Table body with class "${tableBodyClass}" not found`)
      return []
    }

    // Extract all rows
    const $rows = $tableBody.find('tr')
    const products = []

    $rows.each((index, row) => {
      const product = parseProductRow($, row, firstLevelClass)
      if (product) {
        products.push(product)
      }
    })

    // Deduplicate products based on name, efficacy, and price
    const dedupedProducts = new Map()
    products.forEach((product) => {
      const key = `${normalizeText(product.name)}::${normalizeText(product.efficacy)}::${normalizeText(product.price)}`
      if (!dedupedProducts.has(key)) {
        dedupedProducts.set(key, product)
      }
    })

    const finalProducts = Array.from(dedupedProducts.values())

    console.log(`[extractRecommendedProducts] Extracted ${finalProducts.length} products from ${$rows.length} rows`)

    return finalProducts
  } catch (error) {
    console.error('[extractRecommendedProducts] Error parsing HTML:', error)
    return []
  }
}
