import { Site } from '@/components/Site'
import { media } from '@/lib/asset'
import { BRAND, PIECES } from '@/lib/content'

// Only pieces that can really be ordered are described to search engines.
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', name: BRAND.name, email: BRAND.email, telephone: `+${BRAND.whatsapp}`, sameAs: [`https://instagram.com/${BRAND.instagram}`] },
    ...PIECES.filter((p) => p.available).map((p) => ({
      '@type': 'Product',
      name: p.name,
      description: p.description,
      brand: { '@type': 'Brand', name: BRAND.name },
      offers: { '@type': 'Offer', price: p.price, priceCurrency: 'INR', availability: 'https://schema.org/MadeToOrder' },
    })),
  ],
}

export default function Page() {
  return (
    <>
      <link rel="preload" as="image" href={media('hero-day.webp')} media="(min-aspect-ratio: 4/5)" />
      <link rel="preload" as="image" href={media('heroP-day.webp')} media="(max-aspect-ratio: 4/5)" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Site />
    </>
  )
}
