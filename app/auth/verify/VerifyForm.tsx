'use client'

import { useRef, useState, ClipboardEvent, KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

interface Props { email?: string; phone?: string; name?: string; type: string }

const c = {
  cream: '#f1f7f6',
  navy: '#0f6b6b',
  navyMid: '#0a4f4f',
  burgundy: '#0f6b6b',
  gold: '#8b6914',
  goldLight: '#c9a84c',
  sepia: '#5a6e82',
  border: '#d8e6e4',
}

export default function VerifyForm({ email, phone, name, type }: Props) {
  const [digits, setDigits] = useState<string[]>(Array(8).fill(''))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resent, setResent] = useState(false)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])
  const router = useRouter()

  const destination = email ?? phone ?? ''
  const masked = email
    ? email.replace(/(.{2}).*(@.*)/, '$1•••$2')
    : phone ? phone.replace(/(\+\d{2})\d+(\d{4})/, '$1•••••$2') : ''

  function handleChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return
    const next = [...digits]
    next[index] = value.slice(-1)
    setDigits(next)
    setError('')
    if (value && index < 7) inputRefs.current[index + 1]?.focus()
    if (next.every((d) => d !== '')) handleVerify(next.join(''))
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) inputRefs.current[index - 1]?.focus()
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 8)
    if (!pasted) return
    const next = [...digits]
    pasted.split('').forEach((ch, i) => { next[i] = ch })
    setDigits(next)
    inputRefs.current[Math.min(pasted.length, 7)]?.focus()
    if (pasted.length === 8) handleVerify(pasted)
  }

  async function handleVerify(code: string) {
    setLoading(true)
    setError('')
    const supabase = createClient()
    try {
      let result
      if (email) result = await supabase.auth.verifyOtp({ email, token: code, type: 'email' })
      else if (phone) result = await supabase.auth.verifyOtp({ phone, token: code, type: 'sms' })
      else throw new Error('No contact provided')
      if (result?.error) throw result.error
      router.push(type === 'signup' ? '/pricing' : '/discover')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid code. Please try again.')
      setDigits(Array(8).fill(''))
      inputRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    const supabase = createClient()
    if (email) await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: type === 'signup' } })
    else if (phone) await supabase.auth.signInWithOtp({ phone })
    setResent(true)
    setDigits(Array(8).fill(''))
    inputRefs.current[0]?.focus()
    setTimeout(() => setResent(false), 4000)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f1f7f6', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>

      {/* Brand */}
      <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <h1 style={{ fontFamily: 'var(--font-display), serif', fontSize: '2.4rem', fontWeight: 700, color: '#0f6b6b', margin: '0 0 0.3rem', letterSpacing: '0' }}>
            Arrange Marriage
          </h1>
        </Link>
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', textTransform: 'none', color: '#7d590f', margin: 0 }}>
          Your Perfect Match Awaits
        </p>
      </div>

      {/* Card */}
      <div style={{ width: '100%', maxWidth: '440px', background: '#fff', borderRadius: '10px', boxShadow: '0 16px 60px rgba(15,107,107,0.12)', border: `1px solid ${c.border}`, overflow: 'hidden' }}>

        {/* Card header */}
        <div style={{ padding: '1.8rem 2rem 1.4rem', borderBottom: `1px solid ${c.border}`, textAlign: 'center', background: '#f1f7f6' }}>
          <h2 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.6rem', fontWeight: 600, color: '#0f6b6b', margin: '0 0 0.2rem' }}>
            Check Your {email ? 'Inbox' : 'Messages'}
          </h2>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem', color: '#536262', margin: '0 0 0.25rem', fontStyle: 'normal' }}>
            We sent a 8-digit code to
          </p>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', fontWeight: 600, color: '#0f6b6b', margin: 0 }}>
            {masked || destination}
          </p>
        </div>

        {/* OTP input */}
        <div style={{ padding: '1.75rem clamp(0.75rem, 4vw, 2rem)' }}>
          <div style={{ display: 'flex', gap: 'clamp(0.25rem, 1.4vw, 0.5rem)', justifyContent: 'center', marginBottom: '1.25rem' }}>
            {digits.map((digit, i) => (
              <input key={i}
                ref={(el) => { inputRefs.current[i] = el }}
                type="text" inputMode="numeric" maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={handlePaste}
                disabled={loading}
                style={{ flex: '1 1 0', minWidth: 0, maxWidth: '46px', padding: 0, height: '54px', textAlign: 'center', fontSize: '1.4rem', fontWeight: 600, fontFamily: 'var(--font-display), serif', border: `1px solid ${digit ? c.burgundy : '#d8e6e4'}`, background: '#f1f7f6', color: '#0f6b6b', borderRadius: '6px', outline: 'none', transition: 'border-color 0.2s' }}
                onFocus={(e) => (e.target.style.borderColor = c.burgundy)}
                onBlur={(e) => (e.target.style.borderColor = digit ? c.burgundy : 'rgba(15,107,107,0.18)')} />
            ))}
          </div>

          {loading && <p style={{ textAlign: 'center', color: '#536262', fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', marginBottom: '0.75rem' }}>Verifying…</p>}

          {error && (
            <div style={{ background: 'rgba(158,42,43,0.07)', border: '1px solid #d8e6e4', borderRadius: '4px', padding: '0.65rem 0.9rem', marginBottom: '1rem', color: '#b3261e', fontSize: '0.85rem', textAlign: 'center', fontFamily: 'var(--font-text), sans-serif' }}>
              {error}
            </div>
          )}

          {resent && (
            <p style={{ textAlign: 'center', color: '#2e7d32', fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', marginBottom: '0.75rem' }}>
              ✓ A new code has been sent
            </p>
          )}

          <div style={{ borderTop: `1px solid ${c.border}`, paddingTop: '1.25rem', textAlign: 'center' }}>
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem', color: '#536262', margin: '0 0 0.5rem' }}>
              Didn&apos;t receive it?{' '}
              <button onClick={handleResend} style={{ background: 'none', border: 'none', color: '#0f6b6b', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem' }}>
                Resend code
              </button>
            </p>
            <Link href={type === 'signup' ? '/signup' : '/login'} style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', color: '#536262', textDecoration: 'none' }}>
              ← Go back
            </Link>
          </div>
        </div>
      </div>

      <p style={{ marginTop: '1.25rem', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', color: '#536262', textAlign: 'center' }}>
        By continuing you agree to our Terms &amp; Privacy Policy
      </p>
    </div>
  )
}
