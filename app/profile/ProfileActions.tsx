'use client'

import { useState } from 'react'
import { deleteProfile } from './actions'

const c = {
  gold: '#c9a84c', ivory: '#f5f0e6', ivoryDim: '#bdb5a6',
  border: '#d8e6e4', navy: '#0f6b6b',
}

interface Props {
  plan: string | null
  hasSubscription: boolean
}

export default function ProfileActions({ plan, hasSubscription }: Props) {
  const [cancelStep, setCancelStep]   = useState<'idle' | 'confirm' | 'loading' | 'done'>('idle')
  const [deleteStep, setDeleteStep]   = useState<'idle' | 'confirm' | 'loading'>('idle')
  const [cancelError, setCancelError] = useState('')
  const [deleteError, setDeleteError] = useState('')

  const planLabel = plan === 'standard' ? 'Standard' : plan === 'starter' ? 'Starter' : 'Free'

  async function handleCancelSubscription() {
    setCancelStep('loading')
    setCancelError('')
    try {
      const res = await fetch('/api/cancel-razorpay-subscription', { method: 'POST' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error ?? 'Something went wrong')
      }
      setCancelStep('done')
    } catch (err: unknown) {
      setCancelError(err instanceof Error ? err.message : 'Something went wrong')
      setCancelStep('confirm')
    }
  }

  async function handleDeleteProfile() {
    setDeleteStep('loading')
    setDeleteError('')
    try {
      await deleteProfile()
      // deleteProfile calls redirect('/') — the above line should not return
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : 'Something went wrong')
      setDeleteStep('confirm')
    }
  }

  const divider = <div style={{ height: '1px', background: 'rgba(201,168,76,0.08)', margin: '1.25rem 0' }} />

  return (
    <div style={{ background: '#f1f7f6', border: `1px solid ${c.border}`, borderRadius: '12px', padding: '1.5rem 1.75rem', marginBottom: '2.5rem' }}>

      <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: '#7d590f', margin: '0 0 1.25rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
        Account Settings
      </p>

      {/* Cancel Subscription */}
      {hasSubscription && plan !== 'free' && (
        <>
          {cancelStep === 'idle' && (
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
              <div>
                <p style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1f2929', margin: '0 0 0.3rem' }}>Cancel Subscription</p>
                <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1rem', color: '#536262', margin: 0, lineHeight: 1.6 }}>
                  Your {planLabel} Plan will remain active until the end of the current billing period, after which your account will revert to the free plan.
                </p>
              </div>
              <button
                onClick={() => setCancelStep('confirm')}
                style={{ flexShrink: 0, padding: '0.6rem 1.25rem', background: 'rgba(201,168,76,0.08)', border: `1px solid #d8e6e4`, color: '#7d590f', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', borderRadius: '6px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                Cancel Plan
              </button>
            </div>
          )}

          {cancelStep === 'confirm' && (
            <div style={{ background: 'rgba(201,168,76,0.04)', border: '1px solid #d8e6e4', borderRadius: '8px', padding: '1.1rem 1.25rem' }}>
              <p style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1f2929', margin: '0 0 0.4rem' }}>Are you sure you wish to cancel?</p>
              <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1rem', color: '#536262', margin: '0 0 1rem', lineHeight: 1.6 }}>
                Your {planLabel} Plan will continue until the end of your current billing period. After that, your account will move to our free membership. You are always welcome to resubscribe at any time.
              </p>
              {cancelError && <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#b3261e', margin: '0 0 0.75rem' }}>{cancelError}</p>}
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  onClick={handleCancelSubscription}
                  style={{ padding: '0.6rem 1.25rem', background: 'rgba(201,168,76,0.12)', border: `1px solid #d8e6e4`, color: '#7d590f', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                  Yes, Cancel Subscription
                </button>
                <button
                  onClick={() => setCancelStep('idle')}
                  style={{ padding: '0.6rem 1.25rem', background: 'transparent', border: `1px solid ${c.border}`, color: '#536262', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', textTransform: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                  Keep My Plan
                </button>
              </div>
            </div>
          )}

          {cancelStep === 'loading' && (
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1rem', color: '#536262' }}>Cancelling your subscription…</p>
          )}

          {cancelStep === 'done' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span style={{ color: '#1b6e3c', fontSize: '1.2rem' }}>✓</span>
              <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1rem', color: '#1b6e3c', margin: 0, lineHeight: 1.6 }}>
                Your subscription has been cancelled. You will retain access to your {planLabel} Plan until the end of your current billing period. We wish you all the very best on your journey.
              </p>
            </div>
          )}

          {divider}
        </>
      )}

      {/* Delete Profile */}
      {deleteStep === 'idle' && (
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <p style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1f2929', margin: '0 0 0.3rem' }}>Delete My Profile</p>
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1rem', color: '#536262', margin: 0, lineHeight: 1.6 }}>
              Permanently remove your profile, all photos, voice recordings, and personal data from Arrange Marriage. This action cannot be undone.
            </p>
          </div>
          <button
            onClick={() => setDeleteStep('confirm')}
            style={{ flexShrink: 0, padding: '0.6rem 1.25rem', background: 'rgba(248,113,113,0.06)', border: '1px solid #d8e6e4', color: '#b3261e', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', borderRadius: '6px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
            Delete Profile
          </button>
        </div>
      )}

      {deleteStep === 'confirm' && (
        <div style={{ background: 'rgba(248,113,113,0.04)', border: '1px solid #d8e6e4', borderRadius: '8px', padding: '1.1rem 1.25rem' }}>
          <p style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1f2929', margin: '0 0 0.4rem' }}>
            We are sorry to see you go
          </p>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1rem', color: '#536262', margin: '0 0 0.5rem', lineHeight: 1.7 }}>
            If you have found your life partner — congratulations from the entire Arrange Marriage family! We wish you a lifetime of joy and togetherness.
          </p>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem', color: '#b3261e', margin: '0 0 1rem', lineHeight: 1.6 }}>
            Deleting your profile is permanent. All your photos, voice recordings, meeting history, and personal data will be removed immediately and cannot be recovered.
          </p>
          {deleteError && <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#b3261e', margin: '0 0 0.75rem' }}>{deleteError}</p>}
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              onClick={handleDeleteProfile}
              style={{ padding: '0.6rem 1.25rem', background: 'rgba(248,113,113,0.12)', border: '1px solid #d8e6e4', color: '#b3261e', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', borderRadius: '6px', cursor: 'pointer' }}>
              Yes, Delete My Profile
            </button>
            <button
              onClick={() => setDeleteStep('idle')}
              style={{ padding: '0.6rem 1.25rem', background: 'transparent', border: `1px solid ${c.border}`, color: '#536262', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', textTransform: 'none', borderRadius: '6px', cursor: 'pointer' }}>
              Keep My Profile
            </button>
          </div>
        </div>
      )}

      {deleteStep === 'loading' && (
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1rem', color: '#536262' }}>
          Deleting your profile… please wait.
        </p>
      )}
    </div>
  )
}
