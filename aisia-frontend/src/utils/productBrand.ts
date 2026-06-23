import { CANONICAL_BRANDS, CANONICAL_PRODUCT_BRAND_PAIRS, type CanonicalBrand } from './canonicalProductBrands'

const normalizeBrandText = (value: unknown): string =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim()

export const normalizeCanonicalProductName = (value: unknown): string =>
  normalizeBrandText(value).replace(/[^A-Z0-9]+/g, ' ').trim()

const firstText = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
    if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  }
  return ''
}

const BRAND_ALIASES = new Map<string, CanonicalBrand>([
  ['BOJ', 'BOJ'],
  ['TOCOBO', 'TOCOBO'],
  ['MEDICUBE', 'MEDICUBE'],
  ['HATHERINE', 'HATHERINE'],
  ['SKIN1004', 'SKIN 1004'],
  ['SKIN 1004', 'SKIN 1004'],
  ['SKIN-1004', 'SKIN 1004'],
])

const CANONICAL_PRODUCT_BRAND_MAP = new Map<string, CanonicalBrand>(
  CANONICAL_PRODUCT_BRAND_PAIRS.map(([name, brand]) => [normalizeCanonicalProductName(name), brand])
)

const BRAND_PATTERNS: Array<{ brand: CanonicalBrand; patterns: RegExp[] }> = [
  {
    brand: 'MEDICUBE',
    patterns: [
      /\bMEDICUBE\b/i,
      /\bPDRN\b/i,
      /\bCOLLAGEN\s+JELLY\b/i,
      /\bCAPSULE\s+TXA\b/i,
      /\bCAPSULE\s+VITAMIN\s+C\b/i,
      /\bCAPSULE\s+PDRN\b/i,
      /\bONE\s+DAY\b/i,
    ],
  },
  {
    brand: 'SKIN 1004',
    patterns: [
      /\bSKIN\s*1004\b/i,
      /\bCENTELLA\b/i,
      /\bPROBIO[\s-]*CICA\b/i,
      /\bHYALU[\s-]*CICA\b/i,
      /\bTEA[\s-]*TRICA\b/i,
      /\bPOREMIZING\b/i,
      /\bTONE\s+BRIGHTENING\b/i,
      /\bAIR\s+FIT\b/i,
    ],
  },
  {
    brand: 'HATHERINE',
    patterns: [
      /\bHATHERINE\b/i,
      /\bSPOT\s+CARE\b/i,
      /\bPARCHE\s+DE\s+NARIZ\b/i,
      /\bTEATREE\b/i,
    ],
  },
  {
    brand: 'BOJ',
    patterns: [
      /\bBOJ\b/i,
      /\bPROPOLEO\b/i,
      /\bPROP[OÓ]LEO\b/i,
      /\bGINSENG\b/i,
      /\bGREEN\s+PLUM\b/i,
      /\bRED\s+BEAN\b/i,
      /\bDYNASTY\b/i,
      /\bMUGORT\b/i,
      /\bARROZ\s*\+\s*PROBIOTICOS\b/i,
      /\bALPHA\s+ARBUTIN\b/i,
      /\bBABA\s+DE\s+CARACOL\b/i,
      /\bRETINAL\b/i,
    ],
  },
  {
    brand: 'TOCOBO',
    patterns: [
      /\bTOCOBO\b/i,
      /\bBIFIDA\b/i,
      /\bVITA\s+BERRY\b/i,
      /\bMULTICERAMIDAS\b/i,
      /\bSUAVE\s+ALGODON\b/i,
      /\bBLUR\s+FINISH\b/i,
      /\bVITA\s+PRIMER\b/i,
      /\bWATERPROOF\b/i,
      /\bAQUA\s+PAD\b/i,
      /\bCALMANTE\s+CICA\b/i,
      /\bOIL\s+4GR\b/i,
      /\bFLUSH\s+CHERRY\b/i,
      /\bBETTER\s+PINK\b/i,
      /\bBERRY\s+BRANDY\b/i,
      /\bBERRY\s+CANDY\b/i,
      /\bFROZEN\s+BERRY\b/i,
      /\bROSSY\s+GIRL\b/i,
      /\bCOLLAGENO\b/i,
      /\bCOLLAGEN\b/i,
      /\bLIMON\s+AHA\s+BHA\b/i,
      /\bARCILLA\s+DE\s+COCO\b/i,
      /\bARCILLA\b/i,
    ],
  },
]

export const canonicalizeBrand = (value: unknown): CanonicalBrand | '' => {
  const normalized = normalizeBrandText(value)
  if (!normalized) return ''

  const aliasMatch = BRAND_ALIASES.get(normalized)
  if (aliasMatch) return aliasMatch

  const compressed = normalized.replace(/[^A-Z0-9]+/g, '')
  return BRAND_ALIASES.get(compressed) || ''
}

export const isCanonicalBrand = (value: unknown): value is CanonicalBrand => {
  return Boolean(canonicalizeBrand(value))
}

export const findCanonicalBrandByName = (value: unknown): CanonicalBrand | '' => {
  const normalizedName = normalizeCanonicalProductName(value)
  if (!normalizedName) return ''
  return CANONICAL_PRODUCT_BRAND_MAP.get(normalizedName) || ''
}

export const getExplicitProductBrand = (product: Record<string, any> | null | undefined): CanonicalBrand | '' => {
  if (!product) return ''
  return canonicalizeBrand(firstText(product.brand, product.Brand, product.bz, product.Bz, product.ppmc, product.Ppmc))
}

export const getCanonicalBrands = (): readonly CanonicalBrand[] => CANONICAL_BRANDS

export const resolveProductBrand = (product: Record<string, any> | null | undefined): CanonicalBrand | '' => {
  if (!product) return ''

  const explicitBrand = getExplicitProductBrand(product)
  if (explicitBrand) return explicitBrand

  const name = firstText(product.name, product.cpmc, product.ProductName, product.productName, product.title, product.mc)
  const canonicalBrandByName = findCanonicalBrandByName(name)
  if (canonicalBrandByName) return canonicalBrandByName

  const description = firstText(product.description, product.cpgx, product.cpms, product.syff, product.summary)
  const combinedText = `${normalizeBrandText(name)} ${normalizeBrandText(description)}`

  for (const { brand, patterns } of BRAND_PATTERNS) {
    if (patterns.some((pattern) => pattern.test(combinedText))) {
      return brand
    }
  }

  const prefixedBrandMatch = description.match(/producto\s+(.+?)\s*-\s*/i)
  return canonicalizeBrand(prefixedBrandMatch?.[1])
}
