import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Account Suspended — Arrange Marriage',
  robots: { index: false, follow: false },
}

const c = {
  navy: '#0d1f3c', gold: '#c9a84c', ivory: '#f5f0e6', ivoryDim: '#bdb5a6',
}

export default function SuspendedPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#f2f5fa', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: '480px', width: '100%', background: '#f2f5fa', border: '1px solid #dce1ec', borderRadius: '16px', padding: '2.5rem 2rem', textAlign: 'center' }}>
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: '#7d590f', margin: '0 0 1.25rem' }}>
          Arrange Marriage
        </p>
        <h1 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.6rem', color: '#1d2236', margin: '0 0 0.75rem', fontWeight: 600 }}>
          Account Suspended
        </h1>
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.1rem', color: '#545a6e', lineHeight: 1.7, margin: '0 0 1.5rem' }}>
          Your account has been suspended by the Arrange Marriage team due to a violation of our community guidelines.
        </p>
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem', color: '#545a6e', lineHeight: 1.7, margin: '0 0 2rem' }}>
          If you believe this is an error, please contact us at{' '}
          <a href="mailto:support@arrangemarriage.co.in" style={{ color: '#7d590f', textDecoration: 'underline' }}>
            support@arrangemarriage.co.in
          </a>
        </p>
        <Link href="/contact" style={{ display: 'inline-block', padding: '0.75rem 2rem', background: '#fff', color: '#1d2236', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', textDecoration: 'none', borderRadius: '6px' }}>
          Contact Support
        </Link>
      </div>
    </div>
  )
}
