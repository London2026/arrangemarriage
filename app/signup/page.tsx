'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { hasFirstAndLastName } from '@/lib/maskName'
import { isOldEnough, MINIMUM_AGE } from '@/lib/age'

const c = {
  cream: '#f1f7f6', navy: '#0f6b6b', navyMid: '#0a4f4f',
  burgundy: '#0f6b6b', gold: '#8b6914', goldLight: '#c9a84c',
  sepia: '#5a6e82', border: '#d8e6e4', rose: '#9e2a2b',
}

const STYLE = `
  .auth-page { min-height:100dvh; background:#f1f7f6; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:2rem 1rem; box-sizing:border-box; }
  .auth-logo-wrap { background:#fff; border:2px solid #d8e6e4; border-radius:14px; width:190px; height:190px; display:inline-flex; align-items:center; justify-content:center; box-shadow:0 2px 18px rgba(15,107,107,0.09); margin-bottom:1.25rem; }
  .auth-logo { max-width:174px; max-height:174px; width:auto; height:auto; object-fit:contain; display:block; }
  .auth-card { width:100%; max-width:420px; background:#fff; border-radius:10px; box-shadow:0 16px 60px rgba(15,107,107,0.12); border:1px solid #d8e6e4; overflow:hidden; }
  .auth-card-head { padding:1.8rem 2rem 1.4rem; border-bottom:1px solid #d8e6e4; text-align:center; background:#f1f7f6; }
  .auth-card-body { padding:1.75rem 2rem; }
  .auth-lbl { display:block; font-family:var(--font-text), sans-serif; font-size:0.8125rem; font-weight:600; letter-spacing:0; text-transform:none; color:#536262; margin-bottom:0.45rem; }
  .auth-inp { width:100%; padding:0.8rem 0.9rem; border:1px solid #d8e6e4; background:#f1f7f6; color:#0f6b6b; font-size:1rem; font-family:var(--font-text), sans-serif; outline:none; border-radius:4px; box-sizing:border-box; transition:border-color 0.2s; }
  .auth-code-inp { font-size:2rem; text-align:center; letter-spacing:0; font-family:"Courier New",monospace; font-weight:700; padding:0.9rem; }
  .auth-btn { width:100%; padding:0.9rem; border:none; border-radius:4px; font-family:var(--font-text), sans-serif; font-size:0.8125rem; font-weight:600; letter-spacing:0; text-transform:none; cursor:pointer; transition:background 0.2s; }
  .auth-footer { margin-top:1rem; font-family:var(--font-text), sans-serif; font-size:0.8125rem; letter-spacing:0; color:#536262; text-align:center; }
  .auth-link-row { text-align:center; margin-top:1.25rem; }
  .auth-link-row p { font-family:var(--font-text), sans-serif; font-size:1rem; color:#536262; margin:0; }
  .auth-sub-btns { text-align:center; margin-top:1.25rem; display:flex; flex-direction:column; gap:0.5rem; }
  .auth-sub-btn { font-family:var(--font-text), sans-serif; font-size:0.8125rem; letter-spacing:0; background:none; border:none; cursor:pointer; text-decoration:underline; padding:0.25rem 0; }
  @media (max-width:600px) {
    .auth-page { justify-content:flex-start; padding-top:1.25rem; padding-bottom:1.5rem; }
    .auth-logo-wrap { width:150px !important; height:150px !important; margin-bottom:1rem !important; }
    .auth-logo { max-width:136px !important; max-height:136px !important; height:auto !important; }
    .auth-card-head { padding:1.25rem 1rem 1rem !important; }
    .auth-card-body { padding:1.25rem 1rem !important; }
    .auth-card-head h2 { font-size:1.4rem !important; }
    .auth-code-inp { font-size:1.6rem !important; letter-spacing:0 !important; }
    .auth-btn { font-size:0.8125rem !important; padding:0.85rem !important; }
    .auth-sub-btn { font-size:0.8125rem !important; padding:0.4rem 0 !important; }
  }
`

export default function SignupPage() {
  const [step, setStep] = useState<'details' | 'code'>('details')
  const [name, setName] = useState('')
  const [dob, setDob] = useState('')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const ref = params.get('ref')
    if (ref && /^[A-Z0-9]{10}$/i.test(ref)) localStorage.setItem('am_referral', ref.toUpperCase())
    if (params.get('error') === 'underage') {
      setError(`You must be at least ${MINIMUM_AGE} years old to create an account on Arrange Marriage.`)
    }
  }, [])

  async function sendCode(e: React.FormEvent) {
    e.preventDefault()
    if (!hasFirstAndLastName(name)) { setError('Please enter both your first and last name.'); return }
    if (!dob) { setError('Please enter your date of birth.'); return }
    if (!isOldEnough(dob)) { setError(`You must be at least ${MINIMUM_AGE} years old to create an account.`); return }
    if (!email.trim()) { setError('Please enter your email address.'); return }
    setLoading(true); setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true, data: { full_name: name.trim(), dob } },
    })
    setLoading(false)
    if (error) { setError(error.message); return }
    setStep('code')
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault()
    if (code.length !== 8) { setError('Please enter the full 8-digit code.'); return }
    setLoading(true); setError('')
    const supabase = createClient()
    const { data, error } = await supabase.auth.verifyOtp({
      email: email.trim(), token: code, type: 'email',
    })
    if (error) { setLoading(false); setError('Invalid or expired code. Please check your email and try again.'); return }
    if (data.user) {
      const ref = localStorage.getItem('am_referral')
      await supabase.auth.updateUser({ data: { full_name: name.trim(), ...(ref ? { am_referral: ref } : {}) } })
      if (ref) localStorage.removeItem('am_referral')
      router.push('/auth/redirect')
    }
  }

  const errBox = error ? (
    <div style={{ background: 'rgba(158,42,43,0.07)', border: '1px solid #d8e6e4', borderRadius: '4px', padding: '0.65rem 0.9rem', marginBottom: '1rem', color: '#b3261e', fontSize: '0.9rem', fontFamily: 'var(--font-text), sans-serif', textAlign: 'center' }}>
      {error}
    </div>
  ) : null

  if (step === 'code') {
    return (
      <div className="auth-page">
        <style>{STYLE}</style>
        <Link href="/" style={{ fontFamily:'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight:600, letterSpacing: '0', textTransform: 'none', color:'#536262', textDecoration:'underline', marginBottom:'0.85rem' }}>
          ← Home
        </Link>
        <Link href="/" style={{ display:'inline-block', marginBottom:'1.25rem' }}>
          <div style={{ background:'#fff', borderRadius:14, padding:'18px 32px', display:'inline-block', boxShadow:'0 2px 18px rgba(15,107,107,0.09)', cursor:'pointer' }}>
            <img src="/home/logo.webp" alt="Go to home page" style={{ width:'min(300px, 76vw)', height:'auto', objectFit:'contain', display:'block' }} />
          </div>
        </Link>
        <div className="auth-card">
          <div className="auth-card-head">
            <h2 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.5rem', fontWeight: 600, color: '#0f6b6b', margin: '0 0 0.2rem' }}>Enter your code</h2>
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.95rem', fontStyle: 'normal', color: '#536262', margin: 0 }}>
              We sent a 8-digit code to <strong style={{ color: '#0f6b6b', fontStyle: 'normal' }}>{email}</strong>
            </p>
          </div>
          <div className="auth-card-body">
            <div style={{ background: 'rgba(139,105,20,0.08)', border: '1px solid rgba(139,105,20,0.25)', borderRadius: '4px', padding: '0.65rem 0.9rem', marginBottom: '1.25rem', color: '#7d590f', fontSize: '0.85rem', fontFamily: 'var(--font-text), sans-serif', fontWeight: 600, textAlign: 'center' }}>
              Don&apos;t see it? Please check your Spam / Junk folder too.
            </div>
            <form onSubmit={verifyCode}>
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="auth-lbl">Verification Code</label>
                <input type="text" inputMode="numeric" maxLength={8} value={code} autoFocus
                  onChange={e => { setCode(e.target.value.replace(/\D/g, '').slice(0, 8)); setError('') }}
                  placeholder="00000000"
                  className="auth-inp auth-code-inp"
                  onFocus={e => (e.target.style.borderColor = '#0f6b6b')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(15,107,107,0.18)')} />
              </div>
              {errBox}
              <button type="submit" disabled={loading || code.length !== 8} className="auth-btn"
                style={{ background: (loading || code.length !== 8) ? '#5f8f8f' : '#0f6b6b', color: '#fff', cursor: (loading || code.length !== 8) ? 'default' : 'pointer' }}>
                {loading ? 'Verifying…' : 'Verify & Continue →'}
              </button>
            </form>
            <div className="auth-sub-btns">
              <button className="auth-sub-btn" style={{ color: '#0f6b6b' }} onClick={async () => {
                setError(''); setCode('')
                const supabase = createClient()
                await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true, data: { full_name: name.trim(), dob } } })
                setError('A new code has been sent to your email.')
              }}>Resend code</button>
              <button className="auth-sub-btn" style={{ color: '#536262' }}
                onClick={() => { setStep('details'); setCode(''); setError('') }}>
                ← Go back
              </button>
            </div>
          </div>
        </div>
        <p className="auth-footer">Check your spam folder if you don&apos;t see the email</p>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <style>{STYLE}</style>
      <Link href="/" style={{ fontFamily:'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight:600, letterSpacing: '0', textTransform: 'none', color:'#536262', textDecoration:'underline', marginBottom:'0.85rem' }}>
        ← Home
      </Link>
      <Link href="/" style={{ display:'inline-block', marginBottom:'1.25rem' }}>
        <div style={{ background:'#fff', borderRadius:14, padding:'18px 32px', display:'inline-block', boxShadow:'0 2px 18px rgba(15,107,107,0.09)', cursor:'pointer' }}>
          <img src="/home/logo.webp" alt="Go to home page" style={{ width:'min(300px, 76vw)', height:'auto', objectFit:'contain', display:'block' }} />
        </div>
      </Link>
      <div className="auth-card">
        <div className="auth-card-head">
          <h2 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.6rem', fontWeight: 600, color: '#0f6b6b', margin: '0 0 0.2rem' }}>Begin Your Journey</h2>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem', color: '#536262', margin: 0, fontStyle: 'normal' }}>Create your profile in minutes</p>
        </div>
        <div className="auth-card-body">
          <form onSubmit={sendCode}>
            <div style={{ marginBottom: '1.1rem' }}>
              <label className="auth-lbl">Your Name</label>
              <input type="text" value={name} required placeholder="First and last name" autoFocus
                onChange={e => { setName(e.target.value); setError('') }}
                className="auth-inp"
                onFocus={e => (e.target.style.borderColor = '#0f6b6b')}
                onBlur={e => (e.target.style.borderColor = 'rgba(15,107,107,0.18)')} />
            </div>
            <div style={{ marginBottom: '1.1rem' }}>
              <label className="auth-lbl">Date of Birth</label>
              <input type="date" value={dob} required
                max={new Date(Date.now() - MINIMUM_AGE * 365.25 * 86400000).toISOString().split('T')[0]}
                onChange={e => { setDob(e.target.value); setError('') }}
                className="auth-inp"
                onFocus={e => (e.target.style.borderColor = '#0f6b6b')}
                onBlur={e => (e.target.style.borderColor = 'rgba(15,107,107,0.18)')} />
              <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', fontStyle: 'normal', color: '#536262', margin: '0.35rem 0 0' }}>
                You must be {MINIMUM_AGE}+ to use Arrange Marriage.
              </p>
            </div>
            <div style={{ marginBottom: '1.25rem' }}>
              <label className="auth-lbl">Email Address</label>
              <input type="email" value={email} required placeholder="you@example.com"
                onChange={e => { setEmail(e.target.value); setError('') }}
                className="auth-inp"
                onFocus={e => (e.target.style.borderColor = '#0f6b6b')}
                onBlur={e => (e.target.style.borderColor = 'rgba(15,107,107,0.18)')} />
            </div>
            {errBox}
            <button type="submit" disabled={loading} className="auth-btn"
              style={{ background: loading ? '#5f8f8f' : '#0f6b6b', color: '#fff', cursor: loading ? 'default' : 'pointer' }}>
              {loading ? 'Sending…' : 'Send Verification Code →'}
            </button>
          </form>
          <div className="auth-link-row">
            <p>Already have an account?{' '}
              <Link href="/login" style={{ color: '#0f6b6b', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
            </p>
          </div>
        </div>
      </div>
      <p className="auth-footer">By continuing you agree to our Terms &amp; Privacy Policy</p>
    </div>
  )
}
