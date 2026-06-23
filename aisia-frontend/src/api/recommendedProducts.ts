/**
 * API client for recommended products extraction
 */

import type { RecommendedProduct } from '../services/recommendedProductsService'

interface ExtractProductsRequest {
  html: string
}

interface ExtractProductsResponse {
  success: boolean
  products: RecommendedProduct[]
  error?: string
}

/**
 * Calls the backend API to extract recommended products from HTML
 * @param html - HTML string containing the products table
 * @returns Promise with extracted products
 */
export async function extractRecommendedProducts(html: string): Promise<ExtractProductsResponse> {
  try {
    const response = await fetch('/aisia-backend/extract-recommended-products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ html } as ExtractProductsRequest),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data: ExtractProductsResponse = await response.json()
    return data
  } catch (error) {
    console.error('[extractRecommendedProducts] API call failed:', error)
    return {
      success: false,
      products: [],
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}
