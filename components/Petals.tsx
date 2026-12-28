'use client'

import { usePathname } from 'next/navigation'
import styles from './Petals.module.css'

// No petals on sign-in, sign-up, the blog, contact, legal text, the suspension notice, the staff panel
// or Discover, which has its own turning rangoli.
const QUIET = ['/login', '/signup', '/auth', '/blog', '/contact', '/terms', '/privacy', '/suspended', '/unsubscribe', '/admin', '/discover']
// Welcoming pages get a fuller shower; pages where members are busy get a few.
const BUSY = ['/profile', '/onboarding']

/** Rose petals that fall every few seconds, matching the home page. Decorative only. */
export default function Petals() {
  const path = usePathname()
  if (QUIET.some(p => path.startsWith(p))) return null
  const count = BUSY.some(p => path.startsWith(p)) ? 8 : 18

  return (
    <div className={styles.layer} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        // positions come from the index, so server and browser render the same markup
        <i
          key={i}
          className={styles.petal}
          style={{
            left: `${(i * 61 + 7) % 100}%`,
            animationDelay: `${((i * 37) % 30) / 10}s`,
            ['--drift' as string]: `${((i * 53) % 160) - 80}px`,
            ['--size' as string]: `${9 + ((i * 29) % 7)}px`,
          }}
        />
      ))}
    </div>
  )
}
