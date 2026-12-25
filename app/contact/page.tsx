'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import Footer from '@/components/Footer'

const c = {
  cream: '#f1f7f6', navy: '#0f6b6b', navyMid: '#0a4f4f',
  teal: '#0f6b6b', gold: '#9A7020', goldLight: '#D4A835',
  sepia: '#5A7870', border: '#d8e6e4', rose: '#C47820',
}

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
    setError('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please fill in all required fields.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Something went wrong')
      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inp = {
    width: '100%', padding: '0.85rem 1rem', minHeight: '44px',
    border: `1px solid ${c.border}`, borderRadius: '6px',
    background: '#f1f7f6', color: '#0f6b6b',
    fontSize: '1rem', fontFamily: 'var(--font-text), sans-serif',
    outline: 'none', boxSizing: 'border-box' as const,
    transition: 'border-color 0.2s',
  }

  const lbl = {
    display: 'block', fontFamily: 'var(--font-text), sans-serif',
    fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0',
    textTransform: 'none', color: '#0f6b6b', marginBottom: '0.4rem',
  }

  if (success) {
    return (
      <div style={{ minHeight: '100vh', background: '#f1f7f6', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-display), serif', fontSize: '2rem', color: '#0f6b6b', margin: '0 0 0.75rem' }}>Message Received</h1>
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.15rem', color: '#536262', maxWidth: '420px', lineHeight: 1.75 }}>
          Thank you for reaching out. We will get back to you at <strong style={{ color: '#0f6b6b' }}>{form.email}</strong> within 24 hours.
        </p>
        <Link href="/" style={{ marginTop: '2rem', display: 'inline-block', padding: '0.8rem 2.5rem', background: '#0f6b6b', color: '#fff', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', borderRadius: '6px', textDecoration: 'none' }}>
          Back to Home
        </Link>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f1f7f6', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '5rem 1rem 3rem' }}>

      {/* Logo */}
      <Link href="/" style={{ marginBottom: '2rem', display: 'block' }}>
        <Image src="/home/logo.webp" alt="Arrange Marriage" width={420} height={170} priority style={{ width: 'min(360px, 80vw)', height: 'auto', display: 'block', margin: '0 auto' }} />
      </Link>

      {/* Card */}
      <div style={{ width: '100%', maxWidth: '540px', background: '#fff', borderRadius: '12px', boxShadow: '0 16px 60px rgba(15,107,107,0.10)', border: `1px solid ${c.border}`, overflow: 'hidden' }}>

        {/* Header */}
        <div style={{ background: '#fff', padding: '1.75rem 2rem', textAlign: 'center' }}>
          <h1 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.6rem', fontWeight: 600, color: '#7d590f', margin: '0 0 0.2rem' }}>Get in Touch</h1>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem', color: '#536262', fontStyle: 'normal', margin: 0 }}>
            We typically respond within 24 hours
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '2rem' }}>
          <style>{`.contact-name-row{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1rem}@media(max-width:480px){.contact-name-row{grid-template-columns:1fr}}`}</style>
          <div className="contact-name-row">
            <div>
              <label style={lbl}>Your Name *</label>
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Arjun Sharma" required style={inp}
                onFocus={e => (e.target.style.borderColor = c.teal)}
                onBlur={e => (e.target.style.borderColor = `rgba(15,107,107,0.15)`)} />
            </div>
            <div>
              <label style={lbl}>Email Address *</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" required style={inp}
                onFocus={e => (e.target.style.borderColor = c.teal)}
                onBlur={e => (e.target.style.borderColor = `rgba(15,107,107,0.15)`)} />
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={lbl}>Subject</label>
            <input value={form.subject} onChange={e => set('subject', e.target.value)} placeholder="How can we help?" style={inp}
              onFocus={e => (e.target.style.borderColor = c.teal)}
              onBlur={e => (e.target.style.borderColor = `rgba(15,107,107,0.15)`)} />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={lbl}>Message *</label>
            <textarea value={form.message} onChange={e => set('message', e.target.value)} placeholder="Tell us how we can help you..." required rows={5}
              style={{ ...inp, resize: 'vertical', minHeight: '120px', fontFamily: 'var(--font-text), sans-serif' }}
              onFocus={e => (e.target.style.borderColor = c.teal)}
              onBlur={e => (e.target.style.borderColor = `rgba(15,107,107,0.15)`)} />
          </div>

          {error && (
            <div style={{ background: 'rgba(196,120,32,0.08)', border: '1px solid #d8e6e4', borderRadius: '6px', padding: '0.65rem 1rem', marginBottom: '1rem', color: '#b3261e', fontSize: '0.9rem', fontFamily: 'var(--font-text), sans-serif' }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} style={{ width: '100%', padding: '0.9rem', background: loading ? '#5f8f8f' : '#0f6b6b', color: '#fff', border: 'none', borderRadius: '6px', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', cursor: loading ? 'default' : 'pointer', transition: 'background 0.2s' }}>
            {loading ? 'Sending…' : 'Send Message →'}
          </button>
        </form>
      </div>

      <p style={{ marginTop: '1.5rem', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', color: '#536262', textAlign: 'center' }}>
        Or email us directly at{' '}
        <a href="mailto:hello@arrangemarriage.co.in" style={{ color: '#0f6b6b' }}>hello@arrangemarriage.co.in</a>
      </p>

      {/* Social media */}
      <div style={{ width: '100%', maxWidth: '540px', marginTop: '1.75rem' }}>
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: '#536262', textAlign: 'center', marginBottom: '0.75rem' }}>
          Follow Us
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {[
            { name: 'YouTube',   handle: '@ArrangeMarriage-co-in',      href: 'https://www.youtube.com/@ArrangeMarriage-co-in' },
            { name: 'Instagram', handle: '@arrange_marriage.co.in',      href: 'https://www.instagram.com/arrange_marriage.co.in?igsh=bDJrNzJheTI1Z3F4&utm_source=qr' },
            { name: 'Facebook',  handle: 'Arrange Marriage',             href: 'https://www.facebook.com/share/1BbJWLsPok/?mibextid=wwXIfr' },
          ].map(s => (
            <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem 1rem', background: '#f1f7f6', border: `1px solid ${c.border}`, borderRadius: '8px', textDecoration: 'none' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: c.teal, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ fontFamily: 'Arial,sans-serif', fontSize: '0.8125rem', fontWeight: 700, color: '#fff', letterSpacing: '0' }}>{s.name.slice(0, 2).toUpperCase()}</span>
              </div>
              <div>
                <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: '#0f6b6b', margin: '0 0 0.1rem' }}>{s.name}</p>
                <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.9rem', color: '#536262', margin: 0 }}>{s.handle}</p>
              </div>
              <span style={{ marginLeft: 'auto', color: '#0f6b6b', fontSize: '0.9rem', opacity: 0.5 }}>→</span>
            </a>
          ))}
        </div>
      </div>

      <Footer dark={false} />
    </div>
  )
}
