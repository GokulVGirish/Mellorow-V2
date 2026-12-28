import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Manrope, Poiret_One } from 'next/font/google'
import type { ReactNode } from 'react'
import './globals.css'

const display = Cormorant_Garamond({ subsets: ['latin', 'latin-ext'], weight: ['300', '400'], style: ['normal', 'italic'], variable: '--font-display', display: 'swap' })
const sans = Manrope({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-sans', display: 'swap' })
const deco = Poiret_One({ subsets: ['latin', 'latin-ext'], weight: '400', variable: '--font-deco', display: 'swap' })

const url = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: 'Mellorow — Handmade Candles & Craft',
  description: 'Hand-poured candles and handmade craft pieces that make your days softer, warmer and more intentional. Made slowly, in small batches, in India.',
  alternates: { canonical: '/' },
  openGraph: { title: 'Mellorow — Handmade Candles & Craft', description: 'The day can wait. Hand-poured candles and handmade craft, made slowly.', type: 'website', siteName: 'Mellorow', locale: 'en_IN' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = { themeColor: '#EADFCB', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-light="day" className={`${display.variable} ${sans.variable} ${deco.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
