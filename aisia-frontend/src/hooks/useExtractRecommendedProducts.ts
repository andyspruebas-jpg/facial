import { useCallback, useEffect, useRef, useState } from 'react'

export interface RecommendedProduct {
  name: string
  efficacy: string
  price: string
  image: string
}

interface UseExtractRecommendedProductsOptions {
  tableSelector?: string
  firstLevelClass?: string
  enabled?: boolean
  onProductsLoaded?: (products: RecommendedProduct[]) => void
}

interface UseExtractRecommendedProductsResult {
  products: RecommendedProduct[]
  loading: boolean
  error: string | null
  refresh: () => void
}

const DEFAULT_TABLE_SELECTOR = '.recommended_scheme_Table_table-body'
const DEFAULT_FIRST_LEVEL_CLASS = 'first-level'
const RETRY_DELAY_MS = 500
const MAX_TABLE_RETRIES = 10

const normalizeText = (value: string | null | undefined): string => (value || '').replace(/\s+/g, ' ').trim()

const extractImageUrl = (cell?: HTMLTableCellElement): string => {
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

const parseProductRow = (row: HTMLTableRowElement, firstLevelClass: string): RecommendedProduct | null => {
  const cells = Array.from(row.cells)
  if (cells.length === 0) return null

  // Legacy table has two structures depending on whether the row is "first-level".
  const isFirstLevelRow = row.classList.contains(firstLevelClass)
  const imageCell = isFirstLevelRow ? cells[1] : cells[0]
  const nameCell = isFirstLevelRow ? cells[2] : cells[1]
  const efficacyCell = isFirstLevelRow ? cells[3] : cells[2]
  const priceCell = isFirstLevelRow ? cells[4] : cells[3]

  const name = normalizeText(nameCell?.textContent)
  if (!name) return null

  return {
    name,
    efficacy: normalizeText(efficacyCell?.textContent),
    price: normalizeText(priceCell?.textContent) || '-',
    image: extractImageUrl(imageCell),
  }
}

export function useExtractRecommendedProducts(
  options: UseExtractRecommendedProductsOptions = {}
): UseExtractRecommendedProductsResult {
  const {
    tableSelector = DEFAULT_TABLE_SELECTOR,
    firstLevelClass = DEFAULT_FIRST_LEVEL_CLASS,
    enabled = true,
    onProductsLoaded,
  } = options

  const [products, setProducts] = useState<RecommendedProduct[]>([])
  const [loading, setLoading] = useState<boolean>(enabled)
  const [error, setError] = useState<string | null>(null)
  const retryTimeoutRef = useRef<number | null>(null)
  const retryAttemptsRef = useRef(0)
  const extractProductsRef = useRef<() => void>(() => {})

  const clearPendingRetry = () => {
    if (retryTimeoutRef.current !== null) {
      clearTimeout(retryTimeoutRef.current)
      retryTimeoutRef.current = null
    }
  }

  const extractProducts = useCallback(() => {
    if (!enabled) return
    if (typeof document === 'undefined') {
      clearPendingRetry()
      retryAttemptsRef.current = 0
      setProducts([])
      setError('No se puede extraer contenido del DOM en este entorno.')
      setLoading(false)
      return
    }

    try {
      // Global query across the full document (no visibility filtering).
      let tableBody = document.querySelector(tableSelector) as HTMLElement | null

      // Si no lo encuentra en el selector específico, buscar globalmente
      if (!tableBody) {
        console.warn(`[useExtractRecommendedProducts] Selector no encontrado: ${tableSelector}`)
        tableBody = document.body.querySelector('.recommended_scheme_Table_table-body')
        console.log('[useExtractRecommendedProducts] Búsqueda global:', !!tableBody)
      }

      if (!tableBody) {
        if (retryAttemptsRef.current < MAX_TABLE_RETRIES) {
          retryAttemptsRef.current += 1
          console.log(
            `[useExtractRecommendedProducts] ⏳ Reintentando... (${retryAttemptsRef.current}/${MAX_TABLE_RETRIES})`
          )
          setLoading(true)
          setError(null)
          clearPendingRetry()
          retryTimeoutRef.current = window.setTimeout(() => {
            extractProductsRef.current()
          }, RETRY_DELAY_MS)
          return
        }

        console.error(
          `[useExtractRecommendedProducts] ❌ Tabla no encontrada después de ${MAX_TABLE_RETRIES} intentos`
        )
        clearPendingRetry()
        setProducts([])
        setError('No se encontro la tabla de soluciones recomendadas en la pagina.')
        setLoading(false)
        return
      }

      console.log(
        `[useExtractRecommendedProducts] ✅ Tabla encontrada${retryAttemptsRef.current > 0 ? ` en intento ${retryAttemptsRef.current + 1}` : ''}`
      )

      clearPendingRetry()
      retryAttemptsRef.current = 0

      const rows = Array.from(tableBody.querySelectorAll('tr')) as HTMLTableRowElement[]
      const parsedProducts = rows
        .map((row) => parseProductRow(row, firstLevelClass))
        .filter((row): row is RecommendedProduct => row !== null)

      const dedupedProducts = new Map<string, RecommendedProduct>()
      parsedProducts.forEach((product) => {
        const key = `${normalizeText(product.name)}::${normalizeText(product.efficacy)}::${normalizeText(product.price)}`
        if (!dedupedProducts.has(key)) {
          dedupedProducts.set(key, product)
        }
      })

      const finalProducts = Array.from(dedupedProducts.values())
      setProducts(finalProducts)
      setError(null)
      setLoading(false)

      // Notify parent component if callback is provided
      if (onProductsLoaded) {
        onProductsLoaded(finalProducts)
      }
    } catch (exception) {
      clearPendingRetry()
      retryAttemptsRef.current = 0
      setProducts([])
      setError(exception instanceof Error ? exception.message : 'Error desconocido al extraer soluciones recomendadas.')
      setLoading(false)
    }
  }, [enabled, firstLevelClass, tableSelector])

  useEffect(() => {
    extractProductsRef.current = extractProducts
  }, [extractProducts])

  useEffect(() => {
    if (!enabled) {
      clearPendingRetry()
      retryAttemptsRef.current = 0
      const disabledTimeoutId = setTimeout(() => {
        setLoading(false)
        setError(null)
      }, 0)
      return () => clearTimeout(disabledTimeoutId)
    }

    if (typeof document === 'undefined') {
      clearPendingRetry()
      retryAttemptsRef.current = 0
      const noDomTimeoutId = setTimeout(() => {
        setLoading(false)
        setError('No se puede observar cambios del DOM en este entorno.')
      }, 0)
      return () => clearTimeout(noDomTimeoutId)
    }

    let frameId: number | null = null
    let observedTableBody: Element | null = null

    const scheduleExtraction = () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId)
      }
      frameId = window.requestAnimationFrame(() => {
        extractProducts()
      })
    }

    const tableObserver = new MutationObserver(() => {
      scheduleExtraction()
    })

    const attachTableObserver = () => {
      const currentTableBody = document.querySelector(tableSelector)
      if (currentTableBody === observedTableBody) return

      tableObserver.disconnect()
      observedTableBody = currentTableBody

      if (observedTableBody) {
        // Observe data updates inside the legacy table body.
        tableObserver.observe(observedTableBody, {
          childList: true,
          subtree: true,
          characterData: true,
          attributes: true,
        })
      }
    }

    const rootObserver = new MutationObserver(() => {
      // Re-attach observer if table body gets recreated by legacy scripts.
      attachTableObserver()
      scheduleExtraction()
    })

    attachTableObserver()
    scheduleExtraction()

    if (document.body) {
      rootObserver.observe(document.body, {
        childList: true,
        subtree: true,
      })
    }

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId)
      }
      clearPendingRetry()
      retryAttemptsRef.current = 0
      tableObserver.disconnect()
      rootObserver.disconnect()
    }
  }, [enabled, extractProducts, tableSelector])

  return {
    products,
    loading,
    error,
    refresh: extractProducts,
  }
}
