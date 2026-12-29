'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { UsageStats } from '@/lib/usageStats'

interface MeetingStats {
  requested: number
  accepted: number
  declined: number
  waiting: number
}

interface ConnectionStats {
  liked: number
  mutual: number
  saved: number
  viewedMe: number
}

interface AuthUser {
  id: string
  name: string
  plan: string
  stats: MeetingStats
  connections: ConnectionStats
  usage: UsageStats | null
}

const c = {
  nav: 'rgba(7,17,31,0.96)',
  border: '#d8e6e4',
  ivory: '#f5f0e6',
  ivoryDim: '#bdb5a6',
  gold: '#c9a84c',
  navy: '#0f6b6b',
  sepia: '#5a6e82',
}

export default function Navigation() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [open, setOpen] = useState(false)
  const dropRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    const supabase = createClient()

    async function loadUser(userId: string, email?: string, fullName?: string) {
      const [profileRes, meetingsRes, savedRes, likedRes, likedMeRes, viewedMeRes, usageRes] = await Promise.all([
        supabase.from('profiles').select('full_name, plan').eq('id', userId).maybeSingle(),
        supabase.from('video_meetings')
          .select('status, requester_id')
          .or(`requester_id.eq.${userId},recipient_id.eq.${userId}`),
        supabase.from('saved_profiles').select('saved_profile_id').eq('user_id', userId),
        supabase.from('profile_likes').select('liked_id').eq('liker_id', userId),
        supabase.from('profile_likes').select('liker_id').eq('liked_id', userId),
        supabase.from('photo_reveals').select('viewer_id').eq('viewed_id', userId),
        fetch('/api/usage-stats').then(r => r.ok ? r.json() : null).catch(() => null),
      ])

      const profile = profileRes.data
      const meetings = meetingsRes.data ?? []

      const myRequests = meetings.filter(m => m.requester_id === userId)
      const stats: MeetingStats = {
        requested: myRequests.length,
        accepted:  meetings.filter(m => m.status === 'accepted').length,
        declined:  meetings.filter(m => m.status === 'declined').length,
        waiting:   myRequests.filter(m => m.status === 'pending').length,
      }

      const likedIds = new Set((likedRes.data ?? []).map(l => l.liked_id))
      const likedMeIds = new Set((likedMeRes.data ?? []).map(l => l.liker_id))
      const connections: ConnectionStats = {
        liked:    likedIds.size,
        mutual:   [...likedIds].filter(id => likedMeIds.has(id)).length,
        saved:    (savedRes.data ?? []).length,
        viewedMe: (viewedMeRes.data ?? []).length,
      }

      setUser({
        id: userId,
        name: profile?.full_name || fullName || email?.split('@')[0] || 'Member',
        plan: profile?.plan || 'free',
        stats,
        connections,
        usage: usageRes?.ok ? (usageRes.stats as UsageStats) : null,
      })
    }

    // 1. Immediate check via getSession (reads local cookies — no server round-trip)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadUser(session.user.id, session.user.email, session.user.user_metadata?.full_name)
      }
    })

    // 2. Subscribe for future changes (sign in / sign out)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadUser(session.user.id, session.user.email, session.user.user_metadata?.full_name)
      } else {
        setUser(null)
      }
    })

    // Close dropdown on outside click
    function handleClick(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)

    return () => {
      subscription.unsubscribe()
      document.removeEventListener('mousedown', handleClick)
    }
  }, [])

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    setUser(null)
    router.push('/')
  }

  const planLabel = user?.plan === 'standard' ? 'Premium' : user?.plan === 'starter' ? 'Starter' : 'Free'

  const initials = user?.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() ?? ''

  return (
    <nav className="am-glass" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, background: '#fff', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', borderBottom: `1px solid ${c.border}` }}>
      <style>{`
        .nav-bar { height: 80px; }
        .nav-logo-box { display: inline-flex; align-items: center; flex-shrink: 0; }
        .nav-logo-box img { height: 56px; width: auto; display: block; }
        .nav-user-group { gap: 1.25rem; }
        .nav-text-links { display: flex; align-items: center; gap: 1.25rem; }
        @media (max-width: 600px) {
          .nav-bar { height: 64px; }
          .nav-logo-box img { height: 42px; }
          .nav-user-group { gap: 0.6rem; }
        }
        .nav-user-group a { white-space: nowrap; }
        @media (max-width: 360px) { .nav-bar { padding: 0 0.75rem !important; } .nav-logo-box img { height: 34px !important; } .nav-user-group a { font-size: 0.9375rem !important; } }
        @media (max-width: 640px) {
          .nav-text-links { display: none; }
        }
      `}</style>
      <div className="nav-bar" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

        {/* Logo */}
        <Link href="/" style={{ textDecoration: 'none', display: 'inline-block' }}>
          <div className="nav-logo-box">
            <img src="/home/logo.webp" alt="Arrange Marriage" />
          </div>
        </Link>

        {user ? (
          /* ── Logged-in nav ── */
          <div className="nav-user-group" style={{ display: 'flex', alignItems: 'center' }}>
            <div className="nav-text-links">
              <Link href="/discover" style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.0625rem', fontWeight: 600, color: '#1f2929', textDecoration: 'none', letterSpacing: '0' }}>Discover</Link>
              <Link href="/blog"     style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.0625rem', fontWeight: 600, color: '#1f2929', textDecoration: 'none', letterSpacing: '0' }}>Blog</Link>
              <Link href="/profile"  style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.0625rem', fontWeight: 600, color: '#1f2929', textDecoration: 'none', letterSpacing: '0' }}>My Profile</Link>
            </div>

            {/* User dropdown */}
            <div ref={dropRef} style={{ position: 'relative' }}>
              <button onClick={() => setOpen(o => !o)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(201,168,76,0.08)', border: `1px solid ${c.border}`, borderRadius: '24px', padding: '0.3rem 0.75rem 0.3rem 0.3rem', cursor: 'pointer', transition: 'background 0.2s', minHeight: '44px' }}>
                {/* Avatar */}
                <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: '#9c1260', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display), serif', fontSize: '0.8125rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                  {initials}
                </div>
                <span style={{ fontFamily: 'var(--font-display), serif', fontStyle: 'normal', fontSize: '0.9rem', color: '#1f2929' }}>
                  {user.name.split(' ')[0]}
                </span>
                <span style={{ color: '#536262', fontSize: '0.8125rem' }}>▾</span>
              </button>

              {/* Dropdown panel */}
              {open && (
                <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 'min(310px, calc(100vw - 1.5rem))', maxHeight: 'calc(100dvh - 90px)', background: '#fff', border: `1px solid ${c.border}`, borderRadius: '12px', boxShadow: '0 16px 48px rgba(0,0,0,0.6)', overflowY: 'auto', overflowX: 'hidden', zIndex: 200 }}>

                  {/* Profile header */}
                  <div style={{ padding: '1.25rem 1.4rem', background: '#4b2a63' }}>
                    <p style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.2rem', fontWeight: 600, color: '#fff', margin: '0 0 0.35rem' }}>{user.name}</p>
                    <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', padding: '0.22rem 0.7rem', background: '#f7dc97', color: '#4b2a63', borderRadius: '20px' }}>
                      {planLabel} Plan
                    </span>
                  </div>

                  {/* Plan usage — likes, photo reveals, meetings, trial countdown */}
                  {user.usage && (
                    <div style={{ padding: '1rem 1.4rem', borderBottom: `1px solid ${c.border}` }}>
                      <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: '#9c1260', margin: '0 0 0.75rem' }}>Plan Usage</p>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.05rem', color: '#536262' }}>
                          {user.usage.trialActive ? 'Trial Likes' : 'Likes this month'}
                        </span>
                        <span style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', fontWeight: 600, color: user.usage.likesLeft === 0 ? '#b3261e' : '#9d2f5b' }}>
                          {user.usage.likesLeft} / {user.usage.likesTotal}
                        </span>
                      </div>

                      {(user.usage.trialActive ? user.usage.revealsTotal > 0 : user.usage.likesTotal > 0) && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                          <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.05rem', color: '#536262' }}>
                            {user.usage.trialActive ? 'Trial Photo Reveals' : 'Photo Reveals'}
                          </span>
                          <span style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', fontWeight: 600, color: user.usage.trialActive && user.usage.revealsLeft === 0 ? '#b3261e' : '#0f6b6b' }}>
                            {user.usage.trialActive ? `${user.usage.revealsLeft} / ${user.usage.revealsTotal}` : 'Unlimited'}
                          </span>
                        </div>
                      )}

                      {user.usage.meetingsTotal > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                          <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.05rem', color: '#536262' }}>
                            {user.usage.trialActive ? 'Trial Meetings' : 'Meetings'}
                          </span>
                          <span style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', fontWeight: 600, color: user.usage.meetingsLeft === 0 ? '#b3261e' : '#1b6e3c' }}>
                            {user.usage.meetingsLeft} remaining
                          </span>
                        </div>
                      )}

                      {user.usage.trialActive && user.usage.trialDaysLeft > 0 && (
                        <div style={{ marginTop: '0.6rem', padding: '0.6rem 0.75rem', background: '#fff', border: '1px solid rgba(80,200,100,0.22)', borderRadius: '8px' }}>
                          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', color: '#536262', margin: 0 }}>
                            {user.usage.trialDaysLeft} day{user.usage.trialDaysLeft !== 1 ? 's' : ''} left in free trial
                          </p>
                        </div>
                      )}

                      {!user.usage.trialActive && user.usage.likesTotal === 0 && (
                        <div style={{ marginTop: '0.6rem', padding: '0.6rem 0.75rem', background: 'rgba(248,113,113,0.06)', border: '1px solid #d8e6e4', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <div>
                            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', color: '#b3261e', margin: 0 }}>
                              Free trial ended
                            </p>
                          </div>
                          <Link href="/pricing" onClick={() => setOpen(false)}
                            style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: '#1f2929', background: '#fff', padding: '0.4rem 0.9rem', borderRadius: '6px', textDecoration: 'none', flexShrink: 0 }}>
                            Upgrade →
                          </Link>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Meeting stats */}
                  <div style={{ padding: '1rem 1.4rem', borderBottom: `1px solid ${c.border}` }}>
                    <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: '#9c1260', margin: '0 0 0.75rem' }}>Meeting Activity</p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    {[
                      { label: 'Requests Sent',         value: user.stats.requested, color: '#0f6b6b', tint: '#e4f3f1' },
                      { label: 'Accepted',              value: user.stats.accepted,  color: '#1b6e3c', tint: '#e9f5ea' },
                      { label: 'Declined',              value: user.stats.declined,  color: '#9c1260', tint: '#f1ebf8' },
                      { label: 'Awaiting Confirmation', value: user.stats.waiting,   color: '#4b2a63', tint: '#f1ebf8' },
                    ].map(stat => (
                      <div key={stat.label} style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem', padding: '0.55rem 0.7rem', borderRadius: '10px', background: stat.tint }}>
                        <span style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.4rem', fontWeight: 700, color: stat.color }}>{stat.value}</span>
                        <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.875rem', lineHeight: 1.25, color: '#1f2929' }}>{stat.label}</span>
                      </div>
                    ))}
                    </div>
                  </div>

                  {/* Connections */}
                  <div style={{ padding: '1rem 1.4rem', borderBottom: `1px solid ${c.border}` }}>
                    <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: '#9c1260', margin: '0 0 0.75rem' }}>Connections</p>
                    {[
                      { label: 'Profiles Liked',   value: user.connections.liked,    color: '#9c1260', tint: '#f1ebf8' },
                      { label: 'Mutual Likes',      value: user.connections.mutual,   color: '#1b6e3c', tint: '#e9f5ea' },
                      { label: '★ Profiles Saved',     value: user.connections.saved,    color: '#4b2a63', tint: '#f1ebf8', href: '/discover?view=saved' },
                      { label: 'Viewed My Photo',   value: user.connections.viewedMe, color: '#0f6b6b', tint: '#e4f3f1', href: '/discover?view=viewedme' },
                    ].map(stat => {
                      // Clickable rows get extra vertical padding for a comfortable touch target on mobile
                      const rowStyle: CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', padding: '0.5rem 0.7rem', borderRadius: '10px', background: stat.tint, textDecoration: 'none' }
                      const content = (
                        <>
                          <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.05rem', color: '#536262' }}>{stat.label}</span>
                          <span style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', fontWeight: 600, color: stat.color, minWidth: '24px', textAlign: 'right', flexShrink: 0 }}>{stat.value}</span>
                        </>
                      )
                      return stat.href ? (
                        <Link key={stat.label} href={stat.href} onClick={() => setOpen(false)} style={rowStyle}>{content}</Link>
                      ) : (
                        <div key={stat.label} style={rowStyle}>{content}</div>
                      )
                    })}
                  </div>

                  {/* Actions */}
                  <div style={{ padding: '0.85rem 1.4rem', display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                    <Link href="/profile" onClick={() => setOpen(false)}
                      style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', color: '#536262', textDecoration: 'none', padding: '0.55rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      My Profile
                    </Link>
                    <Link href="/pricing" onClick={() => setOpen(false)}
                      style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', color: '#536262', textDecoration: 'none', padding: '0.55rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      Upgrade Plan
                    </Link>
                    {user.plan !== 'free' && (
                      <BillingButton onClose={() => setOpen(false)} />
                    )}
                    <a href="/contact" onClick={() => setOpen(false)}
                      style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', color: '#536262', textDecoration: 'none', padding: '0.55rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      Help &amp; Support
                    </a>
                    <div style={{ height: '1px', background: `1px solid ${c.border}`, margin: '0.25rem 0', opacity: 0.3 }} />
                    <button onClick={handleSignOut}
                      style={{ textAlign: 'left', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', color: '#b3261e', background: 'none', border: 'none', cursor: 'pointer', padding: '0.55rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      → Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ── Guest nav ── */
          <div className="nav-user-group" style={{ display: 'flex', alignItems: 'center' }}>
            <div className="nav-text-links">
              <Link href="/discover" style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.0625rem', fontWeight: 600, color: '#1f2929', textDecoration: 'none', letterSpacing: '0' }}>Discover</Link>
              <Link href="/blog"     style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.0625rem', fontWeight: 600, color: '#1f2929', textDecoration: 'none', letterSpacing: '0' }}>Blog</Link>
              <Link href="/pricing"  style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.0625rem', fontWeight: 600, color: '#1f2929', textDecoration: 'none', letterSpacing: '0' }}>Pricing</Link>
            </div>
            <Link href="/login"    style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.0625rem', fontWeight: 600, color: '#1f2929', textDecoration: 'none', letterSpacing: '0' }}>Sign In</Link>
            <Link href="/signup"
              style={{ padding: '0.5rem 1.25rem', background: '#0f6b6b', color: '#fff', fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', borderRadius: '4px', textDecoration: 'none' }}>
              Get Started
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}

function BillingButton({ onClose }: { onClose: () => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState(false)

  async function cancelPlan() {
    if (!confirmed) { setConfirmed(true); return }
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/cancel-razorpay-subscription', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Could not cancel.'); setLoading(false); return }
      onClose()
      window.location.href = '/pricing'
    } catch {
      setError('Could not cancel subscription.')
      setLoading(false)
    }
  }

  return (
    <div>
      <button onClick={cancelPlan} disabled={loading}
        style={{ textAlign: 'left', width: '100%', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', color: confirmed ? '#b3261e' : '#7d590f', background: 'none', border: 'none', cursor: loading ? 'default' : 'pointer', padding: '0.55rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: loading ? 0.7 : 1 }}>
        {loading ? 'Cancelling…' : confirmed ? 'Confirm Cancel?' : 'Cancel Plan'}
      </button>
      {error && <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#b3261e', margin: '0 0 0.25rem' }}>{error}</p>}
    </div>
  )
}
