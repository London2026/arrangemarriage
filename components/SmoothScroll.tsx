'use client'

import { useEffect, useLayoutEffect } from 'react'
import { usePathname } from 'next/navigation'
import { ReactLenis, useLenis } from 'lenis/react'

/** Smooth wheel and trackpad scrolling. Touch stays native, and reduced motion turns it off. */
export default function SmoothScroll() {
  return (
    <>
      <ReactLenis root options={{ autoRaf: true, anchors: true, allowNestedScroll: true, stopInertiaOnNavigate: true }} />
      <StopOnNavigate />
    </>
  )
}

/** A page change must not inherit the glide from the last page. */
function StopOnNavigate() {
  const lenis = useLenis()
  const path = usePathname()
  useLayoutEffect(() => { lenis?.reset() }, [lenis, path])
  useEffect(() => {
    // iPhone only shows :active (the press feedback) once something listens for touches
    const touch = () => {}
    const back = () => lenis?.reset()
    document.addEventListener('touchstart', touch, { passive: true })
    window.addEventListener('popstate', back)
    return () => {
      document.removeEventListener('touchstart', touch)
      window.removeEventListener('popstate', back)
    }
  }, [lenis])
  return null
}
