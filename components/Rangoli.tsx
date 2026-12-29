'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import styles from './Rangoli.module.css'

const GOLD = '#e8990c', TEAL = '#0f6b6b', PLUM = '#4b2a63'
const LIGHT = ['#f7dc97', '#ffb42a', '#ffffff'] // for dark page backgrounds
const round = (n: number) => Math.round(n * 100) / 100

/** A rangoli drawn from rings of petals and dots. Each ring turns on its own. */
function Mandala({ className, colours = [PLUM, GOLD, TEAL] }: { className: string; colours?: string[] }) {
  const rings = [
    { n: 24, from: 74, to: 96, w: 8 },
    { n: 16, from: 48, to: 70, w: 11 },
    { n: 12, from: 24, to: 44, w: 10 },
    { n: 8, from: 6, to: 21, w: 8 },
  ]
  return (
    <svg className={className} viewBox="-100 -100 200 200" aria-hidden="true">
      {rings.map((r, i) => (
        <g key={i} className="ring">
          {Array.from({ length: r.n }, (_, k) => {
            const mid = -(r.from + r.to) / 2
            return (
              <g key={k} transform={`rotate(${round(k * 360 / r.n)})`}>
                <path d={`M0 ${-r.from} Q${r.w} ${mid} 0 ${-r.to} Q${-r.w} ${mid} 0 ${-r.from}Z`}
                  fill={colours[i % colours.length]} fillOpacity={0.3} stroke={colours[i % colours.length]} strokeWidth={0.9} />
                <circle cy={-r.to - 2.5} r={1.5} fill={colours[(i + 1) % colours.length]} />
              </g>
            )
          })}
        </g>
      ))}
      <circle r={4} fill={colours[1]} />
    </svg>
  )
}

/** Turns the rings of every rangoli inside `root`, and lets it breathe. Still for reduced motion. */
function useTurning() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      root.current?.querySelectorAll('svg').forEach((svg, s) => {
        svg.querySelectorAll('.ring').forEach((ring, i) => {
          gsap.to(ring, { rotation: (i + s) % 2 ? -360 : 360, svgOrigin: '0 0', duration: 40 - i * 7, ease: 'none', repeat: -1 })
        })
        gsap.to(svg, { scale: 1.08, duration: 5 + s, ease: 'sine.inOut', yoyo: true, repeat: -1 })
      })
    })
    return () => media.revert()
  }, [])
  return root
}

/** Page background: large rangoli at the edges, behind everything. */
export default function RangoliBackdrop({ dark = false }: { dark?: boolean }) {
  const root = useTurning()
  return (
    <div ref={root} className={dark ? `${styles.backdrop} ${styles.dark}` : styles.backdrop} aria-hidden="true">
      <Mandala className={styles.left} colours={dark ? LIGHT : undefined} />
      <Mandala className={styles.right} colours={dark ? LIGHT : [TEAL, GOLD, PLUM]} />
      <Mandala className={styles.low} colours={dark ? LIGHT : [GOLD, PLUM, TEAL]} />
    </div>
  )
}

/** A light rangoli for the empty side of a dark panel. */
export function RangoliAccent() {
  const root = useTurning()
  return (
    <div ref={root} className={styles.accent} aria-hidden="true">
      <Mandala className={styles.fill} colours={['#f7dc97', '#ffffff', '#ffb42a', '#f7dc97']} />
    </div>
  )
}
