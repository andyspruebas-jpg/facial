import { Alert, Box, Button, Chip, Skeleton, Stack, Typography } from '@mui/material'
import RefreshIcon from '@mui/icons-material/Refresh'
import { useExtractRecommendedProducts } from '../hooks/useExtractRecommendedProducts'
import type { RecommendedProduct } from '../hooks/useExtractRecommendedProducts'
import '../styles/RecommendedSolutions.css'

interface RecommendedSolutionsProps {
  title?: string
  tableSelector?: string
  firstLevelClass?: string
  products?: RecommendedProduct[]
  loading?: boolean
  error?: string | null
  onRetry?: () => void
  className?: string
  emptyMessage?: string
  onProductsLoaded?: (products: RecommendedProduct[]) => void
}

const splitEfficacy = (efficacy: string): string[] =>
  efficacy
    .split('|')
    .map((item) => item.trim())
    .filter(Boolean)

const getInitials = (name: string): string => {
  const cleanName = name.trim()
  if (!cleanName) return 'PR'

  return cleanName
    .split(/\s+/)
    .slice(0, 2)
    .map((token) => token.charAt(0).toUpperCase())
    .join('')
}

export default function RecommendedSolutions({
  title = 'Solucion recomendada',
  tableSelector = '.recommended_scheme_Table_table-body',
  firstLevelClass = 'first-level',
  products,
  loading,
  error,
  onRetry,
  className,
  emptyMessage = 'No hay productos recomendados disponibles en este momento.',
  onProductsLoaded,
}: RecommendedSolutionsProps) {
  // If products are not provided from parent, extract directly from legacy DOM.
  const shouldAutoExtract = products === undefined
  const extracted = useExtractRecommendedProducts({
    tableSelector,
    firstLevelClass,
    enabled: shouldAutoExtract,
    onProductsLoaded,
  })

  const resolvedProducts = products ?? extracted.products
  const resolvedLoading = loading ?? extracted.loading
  const resolvedError = error ?? extracted.error
  const retry = onRetry ?? extracted.refresh

  const containerClassName = ['recommended-solutions', className].filter(Boolean).join(' ')

  if (resolvedLoading) {
    return (
      <section className={containerClassName}>
        <Typography variant="h5" className="recommended-solutions__title">
          {title}
        </Typography>
        <div className="recommended-solutions__grid">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="recommended-solutions__card" key={`loading-${index}`}>
              <Skeleton variant="rectangular" className="recommended-solutions__skeleton-image" />
              <Skeleton variant="text" height={28} />
              <Skeleton variant="text" />
              <Stack direction="row" spacing={1}>
                <Skeleton variant="rounded" width={72} height={24} />
                <Skeleton variant="rounded" width={86} height={24} />
              </Stack>
              <Skeleton variant="text" width="40%" />
            </div>
          ))}
        </div>
      </section>
    )
  }

  if (resolvedError) {
    return (
      <section className={containerClassName}>
        <Typography variant="h5" className="recommended-solutions__title">
          {title}
        </Typography>
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={retry} startIcon={<RefreshIcon />}>
              Reintentar
            </Button>
          }
        >
          {resolvedError}
        </Alert>
      </section>
    )
  }

  if (resolvedProducts.length === 0) {
    return (
      <section className={containerClassName}>
        <Typography variant="h5" className="recommended-solutions__title">
          {title}
        </Typography>
        <Alert severity="info">{emptyMessage}</Alert>
      </section>
    )
  }

  return (
    <section className={containerClassName}>
      <Typography variant="h5" className="recommended-solutions__title">
        {title}
      </Typography>

      <div className="recommended-solutions__grid">
        {resolvedProducts.map((product, index) => {
          // Legacy efficacy string arrives as "item1|item2|item3".
          const efficacyTags = splitEfficacy(product.efficacy)
          const cardKey = `${product.name}-${product.price}-${index}`

          return (
            <article className="recommended-solutions__card" key={cardKey}>
              <div className="recommended-solutions__image-wrap">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="recommended-solutions__image"
                    loading="lazy"
                  />
                ) : (
                  <Box className="recommended-solutions__image-fallback">{getInitials(product.name)}</Box>
                )}
              </div>

              <Typography className="recommended-solutions__name" title={product.name}>
                {product.name}
              </Typography>

              <div className="recommended-solutions__tags">
                {efficacyTags.length > 0 ? (
                  efficacyTags.map((tag) => (
                    <Chip key={`${cardKey}-${tag}`} size="small" label={tag} className="recommended-solutions__tag" />
                  ))
                ) : (
                  <Chip size="small" label="Sin eficacia declarada" className="recommended-solutions__tag" />
                )}
              </div>

              <Typography className="recommended-solutions__price">Precio: {product.price || '-'}</Typography>
            </article>
          )
        })}
      </div>
    </section>
  )
}
