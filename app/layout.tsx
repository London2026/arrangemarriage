import 'lenis/dist/lenis.css'
import './globals.css'
import type { Metadata } from 'next'
import { Mukta, Tiro_Devanagari_Hindi } from 'next/font/google'
import IdleTimeout from '@/components/IdleTimeout'
import Petals from '@/components/Petals'
import SmoothScroll from '@/components/SmoothScroll'

const text = Mukta({ subsets: ['latin', 'devanagari'], weight: ['400', '600', '700'], variable: '--font-text', display: 'swap' })
const display = Tiro_Devanagari_Hindi({ subsets: ['latin', 'devanagari'], weight: '400', variable: '--font-display', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL('https://www.arrangemarriage.co.in'),
  title: {
    default: 'Arrange Marriage | Indian Matrimony – Find Your Life Partner',
    template: '%s | Arrange Marriage',
  },
  description: 'India\'s privacy-first matrimony platform. Meet verified, educated Indian singles across all communities — Hindu, Muslim, Sikh, Christian and more. Join free.',
  keywords: ['arrange marriage', 'Indian matrimony', 'arranged marriage India', 'matrimonial site India', 'Hindu matrimony', 'Muslim matrimony', 'NRI matrimony', 'Indian matchmaking'],
  authors: [{ name: 'Arrange Marriage' }],
  openGraph: {
    type: 'website',
    siteName: 'Arrange Marriage',
    locale: 'en_IN',
    url: 'https://www.arrangemarriage.co.in',
    title: 'Arrange Marriage | Indian Matrimony – Find Your Life Partner',
    description: 'India\'s privacy-first matrimony platform. Verified profiles, secure video meetings, all communities welcome. Join free.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Indian Matrimony – Arrange Marriage' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Arrange Marriage | Indian Matrimony',
    description: 'India\'s privacy-first matrimony platform. Verified profiles, all communities welcome.',
    images: ['/og-image.png'],
  },
  robots: { index: true, follow: true },
  alternates: { canonical: 'https://www.arrangemarriage.co.in' },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${text.variable} ${display.variable} ${text.className} antialiased min-h-screen`}>
        <SmoothScroll />
        <IdleTimeout />
        <Petals />
        {children}
      </body>
    </html>
  )
}