/**
 * Service for extracting recommended products from HTML tables
 */

export interface RecommendedProduct {
  name: string
  efficacy: string
  price: string
  image: string
}

/**
 * Normalizes text by removing extra whitespace
 */
const normalizeText = (value: string | null | undefined): string => {
  return (value || '').replace(/\s+/g, ' ').trim()
}

/**
 * Extracts image URL from a table cell
 */
const extractImageUrl = (cell: HTMLTableCellElement | null): string => {
  if (!cell) return ''

  const imageElement = cell.querySelector('img')
  if (!imageElement) return ''

  const source =
    imageElement.getAttribute('src') ||
    imageElement.getAttribute('data-src') ||
    imageElement.getAttribute('data-original') ||
    imageElement.getAttribute('data-lazy-src') ||
    ''

  return normalizeText(source)
}

/**
 * Parses a table row to extract product information
 */
const parseProductRow = (row: HTMLTableRowElement, firstLevelClass: string): RecommendedProduct | null => {
  const cells = Array.from(row.cells) as HTMLTableCellElement[]
  if (cells.length === 0) return null

  // Check if row has the first-level class
  const isFirstLevelRow = row.classList.contains(firstLevelClass)

  // Column indices depend on whether row is first-level or not
  const imageCell = isFirstLevelRow ? cells[1] : cells[0]
  const nameCell = isFirstLevelRow ? cells[2] : cells[1]
  const efficacyCell = isFirstLevelRow ? cells[3] : cells[2]
  const priceCell = isFirstLevelRow ? cells[4] : cells[3]

  // Extract product name (required field)
  const name = normalizeText(nameCell?.textContent)
  if (!name) return null

  return {
    name,
    efficacy: normalizeText(efficacyCell?.textContent),
    price: normalizeText(priceCell?.textContent) || '-',
    image: extractImageUrl(imageCell),
  }
}

/**
 * Extracts recommended products from HTML string
 * @param html - HTML string containing the products table
 * @param tableBodyClass - Class name of the table body (default: 'recommended_scheme_Table_table-body')
 * @param firstLevelClass - Class name for first-level rows (default: 'first-level')
 * @returns Array of recommended products
 */
export function extractRecommendedProductsFromHTML(
  html: string,
  tableBodyClass: string = 'recommended_scheme_Table_table-body',
  firstLevelClass: string = 'first-level'
): RecommendedProduct[] {
  try {
    // Parse HTML using DOMParser
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')

    // Find the table body
    const tableBody = doc.querySelector(`.${tableBodyClass}`)
    if (!tableBody) {
      console.warn(`[extractRecommendedProductsFromHTML] Table body with class "${tableBodyClass}" not found`)
      return []
    }

    // Extract all rows
    const rows = Array.from(tableBody.querySelectorAll('tr')) as HTMLTableRowElement[]

    // Parse each row and filter out nulls
    const products = rows
      .map((row) => parseProductRow(row, firstLevelClass))
      .filter((product): product is RecommendedProduct => product !== null)

    // Deduplicate products based on name, efficacy, and price
    const dedupedProducts = new Map<string, RecommendedProduct>()
    products.forEach((product) => {
      const key = `${normalizeText(product.name)}::${normalizeText(product.efficacy)}::${normalizeText(product.price)}`
      if (!dedupedProducts.has(key)) {
        dedupedProducts.set(key, product)
      }
    })

    const finalProducts = Array.from(dedupedProducts.values())

    console.log(`[extractRecommendedProductsFromHTML] Extracted ${finalProducts.length} products`)

    return finalProducts
  } catch (error) {
    console.error('[extractRecommendedProductsFromHTML] Error parsing HTML:', error)
    return []
  }
}

/**
 * Extracts recommended products from the current DOM
 * @param tableSelector - CSS selector for the table body (default: '.recommended_scheme_Table_table-body')
 * @param firstLevelClass - Class name for first-level rows (default: 'first-level')
 * @returns Array of recommended products
 */
export function extractRecommendedProductsFromDOM(
  tableSelector: string = '.recommended_scheme_Table_table-body',
  firstLevelClass: string = 'first-level'
): RecommendedProduct[] {
  try {
    // Find the table body in the current DOM
    const tableBody = document.querySelector(tableSelector)
    if (!tableBody) {
      console.warn(`[extractRecommendedProductsFromDOM] Table with selector "${tableSelector}" not found`)
      return []
    }

    // Get the HTML and use the HTML parser
    const html = tableBody.outerHTML
    return extractRecommendedProductsFromHTML(html, tableSelector.replace('.', ''), firstLevelClass)
  } catch (error) {
    console.error('[extractRecommendedProductsFromDOM] Error extracting from DOM:', error)
    return []
  }
}
