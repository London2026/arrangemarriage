'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/discover', label: 'Discover' },
  { href: '/profile', label: 'Profile' },
  { href: '/pricing', label: 'Pricing' },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="am-glass" style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
      background: '#fff', backdropFilter: 'blur(12px)',
      borderTop: '1px solid #d8e6e4',
      display: 'flex', justifyContent: 'space-around', alignItems: 'center',
      padding: '0.6rem 0 0.75rem',
    }}>
      {navItems.map((item) => {
        const isActive = pathname === item.href
        return (
          <Link key={item.href} href={item.href} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem',
            padding: '0.6rem 1rem', minHeight: 44, justifyContent: 'center', borderRadius: '10px', textDecoration: 'none',
            color: isActive ? '#7d590f' : '#536262',
            transition: 'color 0.2s',
          }}>
            <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0' }}>
              {item.label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
