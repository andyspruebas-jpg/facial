/**
 * Recommended products configuration
 * Static data for products shown in TAB 2 (Análisis de la piel)
 */

export interface RecommendedProduct {
  name: string
  efficacy: string
  price: string
  image: string
}

export const RECOMMENDED_PRODUCTS: RecommendedProduct[] = [
  {
    name: 'PROTECTOR SOLAR TEA-TRICA MILK 50ML',
    efficacy: 'Calmante|Hidratación|Protector solar|Control del aceite',
    price: '-',
    image:
      'https://android-cfy-images-usa.oss-accelerate.aliyuncs.com/0784565c-7337-43c8-9fdc-355d2ac51e72/src/f8873395-b322-4868-c515-d6ab5ba02ed7descarga%20(4).jpg',
  },
  {
    name: 'CREMA PARA MANCHAS TEA TRICA 20ML',
    efficacy: 'Anti - Envejecimiento|Control del aceite|Hidratación|Calmante',
    price: '-',
    image:
      'https://android-cfy-images-usa.oss-accelerate.aliyuncs.com/0784565c-7337-43c8-9fdc-355d2ac51e72/src/67933ebc-9169-b83e-8117-05e3e224dff7descarga%20(3).jpg',
  },
  // TODO: Agregar los 9 productos restantes aquí con la misma estructura
  // {
  //   name: 'PRODUCTO 3',
  //   efficacy: 'Eficacia 1|Eficacia 2',
  //   price: '-',
  //   image: 'https://...'
  // },
]
