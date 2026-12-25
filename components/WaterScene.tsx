'use client'

import { useEffect, useRef } from 'react'
import styles from './WaterScene.module.css'

/* A flamingo wading in shallow water. Decorative only: hidden from screen readers,
   never catches a click, and stands still for visitors who prefer reduced motion. */

const HIP = { x: 100, y: 138 }
const GROUND = 246
const THIGH = 58
const SHIN = 62
const CYCLE = 2.4       // seconds for one full stride
const PLANTED = 0.62    // share of the stride each foot spends on the bed
const REACH = 26
const SPEED = (REACH * 2) / (PLANTED * CYCLE) // body speed that keeps a planted foot still

const smooth = (t: number) => t * t * (3 - 2 * t)

/** Where a foot is at a point in the stride. */
function foot(phase: number) {
  const p = ((phase % 1) + 1) % 1
  if (p < PLANTED) return { x: REACH - (p / PLANTED) * REACH * 2, y: GROUND, lift: 0 }
  const t = (p - PLANTED) / (1 - PLANTED)
  const lift = Math.sin(Math.PI * t)
  return { x: -REACH + smooth(t) * REACH * 2, y: GROUND - lift * 30, lift }
}

/** Two-bone leg. A flamingo's visible middle joint is its ankle, so it bends backwards. */
function leg(fx: number, fy: number) {
  const dy = fy - HIP.y
  const length = Math.hypot(fx, dy)
  const d = Math.min(length, THIGH + SHIN - 0.5)
  const ux = fx / length, uy = dy / length
  const a = (THIGH * THIGH - SHIN * SHIN + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(THIGH * THIGH - a * a, 0))
  return {
    joint: [HIP.x + a * ux - h * uy, HIP.y + a * uy + h * ux],
    end: [HIP.x + d * ux, HIP.y + d * uy],
  }
}

/** Neck and head, from upright (dip = 0) to feeding with the bill in the water (dip = 1). */
function neck(dip: number, sway: number) {
  const mix = (a: number, b: number) => a + (b - a) * dip
  const c1 = [mix(166, 178), mix(100, 96)]
  const c2 = [mix(112, 190), mix(74, 150)]
  const end = [mix(146, 172) + sway, mix(40, 208)]
  return {
    path: `M128 112 C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${end[0]} ${end[1]}`,
    head: `translate(${end[0]} ${end[1]}) rotate(${mix(0, 96)})`,
  }
}

export default function WaterScene() {
  const scene = useRef<HTMLDivElement>(null)
  const bird = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const box = scene.current, svg = bird.current
    if (!box || !svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const q = (s: string) => svg.querySelector<SVGElement>(s)!
    const legs = [q('[data-leg="far"]'), q('[data-leg="near"]')]
    const necks = svg.querySelectorAll('[data-neck]')
    const head = q('[data-head]'), body = q('[data-body]'), ripples = q('[data-ripples]')

    // beside the form on wide screens, the whole width on phones
    const lane = () => {
      const w = svg.clientWidth, full = box.clientWidth
      const right = full >= 900 ? full / 2 - 250 - w : full - w
      return Math.max(right, 40)
    }

    let x = 0, dir = 1, turn = 1, time = 0, dip = 0, clock = 0, last = 0, frame = 0

    const draw = (now: number) => {
      const dt = Math.min((now - (last || now)) / 1000, 0.05)
      last = now
      clock += dt

      // walks for 9 seconds, then stops to feed for 4
      const feeding = clock % 13 > 9
      dip += ((feeding ? 1 : 0) - dip) * Math.min(dt * 2.6, 1)
      const walking = !feeding && dip < 0.08

      // turning round: the bird narrows, flips and opens out again
      turn += (dir - turn) * Math.min(dt * 6, 1)

      if (walking) {
        time += dt
        x += dir * SPEED * (svg.clientHeight / 260) * dt
        const max = lane()
        if (x > max) { x = max; dir = -1 }
        if (x < 0) { x = 0; dir = 1 }
      }

      const phase = time / CYCLE
      legs.forEach((el, i) => {
        const f = foot(phase + i * 0.5)
        const l = leg(f.x, f.y)
        el.querySelector('polyline')!.setAttribute('points', `${HIP.x},${HIP.y} ${l.joint[0]},${l.joint[1]} ${l.end[0]},${l.end[1]}`)
        el.querySelector('circle')!.setAttribute('cx', String(l.joint[0]))
        el.querySelector('circle')!.setAttribute('cy', String(l.joint[1]))
        el.querySelector('path')!.setAttribute('transform', `translate(${l.end[0]} ${l.end[1]}) rotate(${f.lift * 38})`)
      })

      const bob = Math.sin(phase * Math.PI * 4) * (walking ? 1.6 : 0)
      body.setAttribute('transform', `translate(0 ${bob})`)
      const n = neck(dip, walking ? Math.sin(phase * Math.PI * 4) * 3 : Math.sin(clock * 9) * 3 * dip)
      necks.forEach(el => el.setAttribute('d', n.path))
      head.setAttribute('transform', n.head)
      ripples.setAttribute('opacity', String(walking ? 0.9 : 0.5 + dip * 0.4))

      svg.style.transform = `translateX(${x}px) scaleX(${turn})`
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])

  // the pose drawn before the script runs, and the still pose for reduced motion
  const still = neck(0, 0)
  const stand = [leg(-6, GROUND), leg(12, GROUND)]

  return (
    <div ref={scene} className={styles.scene} aria-hidden="true">
      <Wave className={styles.back} fill="#bfe3e0" d="M0 40 Q150 18 300 40 T600 40 T900 40 T1200 40 V200 H0Z" />
      <svg ref={bird} className={styles.bird} viewBox="0 0 220 260">
        <defs>
          <linearGradient id="fl-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffc4bd" /><stop offset="0.55" stopColor="#fb9c99" /><stop offset="1" stopColor="#ee7b83" />
          </linearGradient>
          <linearGradient id="fl-wing" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffa9a0" /><stop offset="1" stopColor="#e9606f" />
          </linearGradient>
        </defs>

        {stand.map((l, i) => (
          <g key={i} data-leg={i ? 'near' : 'far'} stroke={i ? '#ec8790' : '#d57680'} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points={`${HIP.x},${HIP.y} ${l.joint[0]},${l.joint[1]} ${l.end[0]},${l.end[1]}`} strokeWidth="4.4" />
            <circle cx={l.joint[0]} cy={l.joint[1]} r="3.6" fill={i ? '#ec8790' : '#d57680'} stroke="none" />
            <path d="M0 0 L15 3 M0 0 L11 6 M0 0 L-5 3" strokeWidth="2.6" transform={`translate(${l.end[0]} ${l.end[1]})`} />
          </g>
        ))}

        <g data-body>
          {/* neck: a darker edge under a lighter core gives it roundness */}
          <path data-neck d={still.path} fill="none" stroke="#f08a8d" strokeWidth="12" strokeLinecap="round" />
          <path data-neck d={still.path} fill="none" stroke="#fdaea9" strokeWidth="7" strokeLinecap="round" />

          {/* tail, body, breast */}
          <path d="M64 112 C40 118 24 134 14 152 C34 146 52 146 70 138Z" fill="#f4838a" />
          <path d="M48 120 C62 92 104 90 130 102 C146 110 146 130 128 141 C106 154 70 150 48 134 C42 130 43 124 48 120Z" fill="url(#fl-body)" />
          {/* folded wing with its feather tips */}
          <path d="M62 114 C80 99 116 101 132 116 C118 134 84 140 52 142 C38 146 28 150 20 153 C30 138 44 122 62 114Z" fill="url(#fl-wing)" />
          <path d="M70 122 C86 118 104 119 118 122 M60 131 C76 129 94 130 106 129 M54 138 C66 138 78 137 90 135" fill="none" stroke="#ffc9c2" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M52 142 C42 143 30 148 17 156 C30 155 40 152 52 148 L62 141Z" fill="#3a2b30" />

          <g data-head transform={still.head}>
            <ellipse cx="3" cy="-1" rx="11" ry="9" fill="#fdaea9" />
            {/* the bent bill, pale at the base and black at the hooked tip */}
            <path d="M11 -6 C22 -7 29 -2 30 8 L24 9 C22 3 17 1 11 4Z" fill="#fbe3da" />
            <path d="M30 8 C31 15 29 21 25 26 C23 20 23 14 24 9Z" fill="#2b2326" />
            <circle cx="6" cy="-3" r="2.3" fill="#f6c945" />
            <circle cx="6.4" cy="-3" r="1.1" fill="#1d1a1b" />
          </g>
        </g>

        <g data-ripples fill="none" stroke="#fff" strokeWidth="1.6">
          {[0, 1, 2].map(i => (
            <ellipse key={i} className={styles.ripple} cx="104" cy="236" rx="34" ry="5" style={{ animationDelay: `${i * 0.8}s` }} />
          ))}
        </g>
      </svg>
      <Wave className={styles.front} fill="#7cc4c0" d="M0 40 Q150 62 300 40 T600 40 T900 40 T1200 40 V200 H0Z" />
      <Wave className={styles.deep} fill="#4aa5a3" d="M0 40 Q150 20 300 40 T600 40 T900 40 T1200 40 V200 H0Z" />
    </div>
  )
}

/** One band of water: two copies side by side, sliding by one copy so the loop has no seam. */
function Wave({ className, fill, d }: { className: string; fill: string; d: string }) {
  return (
    <div className={`${styles.wave} ${className}`}>
      {[0, 1].map(i => (
        <svg key={i} viewBox="0 0 1200 200" preserveAspectRatio="none"><path d={d} fill={fill} /></svg>
      ))}
    </div>
  )
}
