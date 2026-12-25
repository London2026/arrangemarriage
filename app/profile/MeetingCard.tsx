'use client'

import { useState } from 'react'
import { acceptMeeting, declineMeeting, cancelMeeting, rescheduleMeeting } from './actions'
import { maskName, firstNameOnly } from '@/lib/maskName'

interface Props {
  meeting: {
    id: string
    room_id: string
    other_name: string
    status: string
    created_at: string
    i_requested: boolean
    preferred_date?: string | null
    preferred_time?: string | null
    message?: string | null
    family_member?: string | null
    acceptor_family_member?: string | null
    acceptor_message?: string | null
  }
}

const c = { navy: '#0f6b6b', gold: '#8b6914', goldLight: '#c9a84c', sepia: '#5a6e82', ivory: '#f5f0e6', ivoryDim: '#bdb5a6', border: '#d8e6e4' }

export default function MeetingCard({ meeting }: Props) {
  const [status, setStatus] = useState(meeting.status)
  const [loading, setLoading] = useState<'accept' | 'decline' | 'cancel' | 'reschedule' | null>(null)
  const [myFamilyMember, setMyFamilyMember] = useState('')
  const [myMessage, setMyMessage] = useState('')
  const [acceptorFamilyMember, setAcceptorFamilyMember] = useState(meeting.acceptor_family_member ?? '')
  const [acceptorMessage, setAcceptorMessage] = useState(meeting.acceptor_message ?? '')
  const [preferredDate, setPreferredDate] = useState(meeting.preferred_date ?? '')
  const [preferredTime, setPreferredTime] = useState(meeting.preferred_time ?? '')
  const [showReschedule, setShowReschedule] = useState(false)
  const [newDate, setNewDate] = useState('')
  const [newTime, setNewTime] = useState('')
  const [error, setError] = useState('')

  const meetingUrl = `https://meet.jit.si/ArrangeMarriage-${meeting.room_id}`

  const dateStr = preferredDate
    ? new Date(preferredDate).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
    : null

  async function handleCancel() {
    if (!confirm('Cancel this video meeting? The other member will be notified, and your meeting slot will be returned.')) return
    setLoading('cancel'); setError('')
    try { await cancelMeeting(meeting.id); setStatus('cancelled') }
    catch (err) { setError(err instanceof Error ? err.message : 'Failed to cancel') }
    finally { setLoading(null) }
  }

  async function handleReschedule() {
    if (!newDate || !newTime) { setError('Please choose a new date and time.'); return }
    setLoading('reschedule'); setError('')
    try {
      await rescheduleMeeting(meeting.id, newDate, newTime)
      setPreferredDate(newDate)
      setPreferredTime(newTime)
      setShowReschedule(false)
      setNewDate(''); setNewTime('')
    }
    catch (err) { setError(err instanceof Error ? err.message : 'Failed to reschedule') }
    finally { setLoading(null) }
  }

  const timeAgo = (() => {
    const diff = Date.now() - new Date(meeting.created_at).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    return `${Math.floor(hrs / 24)}d ago`
  })()

  async function handleAccept() {
    setLoading('accept')
    try {
      await acceptMeeting(meeting.id, myFamilyMember, myMessage)
      setStatus('accepted')
      setAcceptorFamilyMember(myFamilyMember)
      setAcceptorMessage(myMessage)
    }
    finally { setLoading(null) }
  }

  async function handleDecline() {
    setLoading('decline')
    try { await declineMeeting(meeting.id); setStatus('declined') }
    finally { setLoading(null) }
  }

  const statusColor = status === 'accepted' ? '#1b6e3c' : status === 'declined' || status === 'cancelled' ? '#b3261e' : '#7d590f'

  return (
    <div style={{ background: '#fff', border: `1px solid ${c.border}`, borderRadius: '10px', padding: '1.1rem 1.25rem', marginBottom: '0.75rem' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <div>
          <p style={{ fontFamily: 'var(--font-display), serif', fontSize: '1rem', fontWeight: 600, color: '#1f2929', margin: '0 0 0.15rem' }}>
            {meeting.i_requested ? `You invited ` : `Invited by `}
            <span style={{ fontStyle: 'normal' }}>{maskName(meeting.other_name)}</span>
          </p>
          {dateStr && (
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#7d590f', margin: '0 0 0.15rem', letterSpacing: '0' }}>
              {dateStr}{preferredTime ? ` at ${preferredTime}` : ''}
            </p>
          )}
          {meeting.family_member && (
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#536262', margin: '0 0 0.15rem', letterSpacing: '0' }}>
              Joining: {meeting.family_member}
            </p>
          )}
          {meeting.message && (
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '0.9rem', color: '#536262', margin: '0.15rem 0 0' }}>
              &ldquo;{meeting.message}&rdquo;
            </p>
          )}
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: statusColor }}>
            {status}
          </span>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#536262', margin: '0.15rem 0 0' }}>{timeAgo}</p>
        </div>
      </div>

      {/* Actions */}
      {status === 'pending' && !meeting.i_requested && (
        <div style={{ marginTop: '0.75rem' }}>
          <div style={{ marginBottom: '0.5rem' }}>
            <label style={{ display: 'block', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', color: '#536262', marginBottom: '0.3rem' }}>My Family Member Joining (optional)</label>
            <input type="text" value={myFamilyMember} onChange={e => setMyFamilyMember(e.target.value)} placeholder="e.g. My Mom, My Dad, My Sister"
              style={{ width: '100%', padding: '0.5rem', background: '#fff', border: `1px solid #d8e6e4`, color: '#1f2929', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.9rem', borderRadius: '4px', outline: 'none', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '0.5rem' }}>
            <label style={{ display: 'block', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', color: '#536262', marginBottom: '0.3rem' }}>Message (optional)</label>
            <textarea value={myMessage} onChange={e => setMyMessage(e.target.value)} placeholder="A note for them…" rows={2}
              style={{ width: '100%', padding: '0.5rem', background: '#fff', border: `1px solid #d8e6e4`, color: '#1f2929', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.95rem', fontStyle: 'normal', borderRadius: '4px', outline: 'none', resize: 'none', boxSizing: 'border-box' }} />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={handleAccept} disabled={!!loading}
              style={{ flex: 1, padding: '0.6rem', background: `#0f6b6b`, color: '#fff', border: 'none', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', cursor: loading ? 'default' : 'pointer', borderRadius: '4px', opacity: loading ? 0.7 : 1 }}>
              {loading === 'accept' ? 'Accepting…' : '✓ Accept'}
            </button>
            <button onClick={handleDecline} disabled={!!loading}
              style={{ flex: 1, padding: '0.6rem', background: 'transparent', border: '1px solid #d8e6e4', color: '#b3261e', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', cursor: loading ? 'default' : 'pointer', borderRadius: '4px', opacity: loading ? 0.7 : 1 }}>
              {loading === 'decline' ? 'Declining…' : '✕ Decline'}
            </button>
          </div>
        </div>
      )}

      {status === 'pending' && meeting.i_requested && (
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '0.9rem', color: '#536262', margin: '0.5rem 0 0', textAlign: 'center' }}>
          Awaiting response from {firstNameOnly(meeting.other_name)}…
        </p>
      )}

      {status === 'accepted' && (acceptorFamilyMember || acceptorMessage) && (
        <div style={{ marginTop: '0.75rem', padding: '0.6rem 0.75rem', background: 'rgba(201,168,76,0.05)', border: `1px solid ${c.border}`, borderRadius: '6px' }}>
          {acceptorFamilyMember && (
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#536262', margin: '0 0 0.15rem', letterSpacing: '0' }}>
              {meeting.i_requested ? `${firstNameOnly(meeting.other_name)} is bringing` : 'You added'}: {acceptorFamilyMember}
            </p>
          )}
          {acceptorMessage && (
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '0.9rem', color: '#536262', margin: 0 }}>
              &ldquo;{acceptorMessage}&rdquo;
            </p>
          )}
        </div>
      )}

      {status === 'accepted' && (
        <a href={meetingUrl} target="_blank" rel="noopener noreferrer"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '0.75rem', padding: '0.65rem', background: `#fff`, color: '#1f2929', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', textDecoration: 'none', borderRadius: '4px', boxShadow: '0 4px 16px rgba(201,168,76,0.25)' }}>
          Join Video Meeting
        </a>
      )}

      {status === 'accepted' && !showReschedule && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
          <button onClick={() => { setShowReschedule(true); setNewDate(preferredDate); setNewTime(preferredTime) }} disabled={!!loading}
            style={{ flex: '1 1 110px', minWidth: '110px', padding: '0.55rem', background: 'transparent', border: `1px solid ${c.border}`, color: '#7d590f', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', cursor: loading ? 'default' : 'pointer', borderRadius: '4px' }}>
            Change Time
          </button>
          <button onClick={handleCancel} disabled={!!loading}
            style={{ flex: '1 1 110px', minWidth: '110px', padding: '0.55rem', background: 'transparent', border: '1px solid #d8e6e4', color: '#b3261e', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', cursor: loading ? 'default' : 'pointer', borderRadius: '4px', opacity: loading ? 0.7 : 1 }}>
            {loading === 'cancel' ? 'Cancelling…' : '✕ Cancel Meeting'}
          </button>
        </div>
      )}

      {status === 'accepted' && showReschedule && (
        <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'rgba(201,168,76,0.05)', border: `1px solid ${c.border}`, borderRadius: '6px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <input type="date" value={newDate} onChange={e => setNewDate(e.target.value)}
              style={{ flex: '1 1 130px', minWidth: '130px', padding: '0.5rem', background: '#fff', border: `1px solid #d8e6e4`, color: '#1f2929', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.9rem', borderRadius: '4px', outline: 'none', colorScheme: 'dark' }} />
            <input type="time" value={newTime} onChange={e => setNewTime(e.target.value)}
              style={{ flex: '1 1 130px', minWidth: '130px', padding: '0.5rem', background: '#fff', border: `1px solid #d8e6e4`, color: '#1f2929', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.9rem', borderRadius: '4px', outline: 'none', colorScheme: 'dark' }} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button onClick={handleReschedule} disabled={!!loading}
              style={{ flex: '1 1 110px', minWidth: '110px', padding: '0.55rem', background: `#0f6b6b`, color: '#fff', border: 'none', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', cursor: loading ? 'default' : 'pointer', borderRadius: '4px', opacity: loading ? 0.7 : 1 }}>
              {loading === 'reschedule' ? 'Saving…' : 'Save New Time'}
            </button>
            <button onClick={() => { setShowReschedule(false); setError('') }} disabled={!!loading}
              style={{ flex: '1 1 110px', minWidth: '110px', padding: '0.55rem', background: 'transparent', border: `1px solid ${c.border}`, color: '#536262', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', cursor: loading ? 'default' : 'pointer', borderRadius: '4px' }}>
              Nevermind
            </button>
          </div>
        </div>
      )}

      {error && (
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.85rem', color: '#b3261e', margin: '0.5rem 0 0', textAlign: 'center' }}>
          {error}
        </p>
      )}

      {status === 'declined' && (
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '0.9rem', color: '#b3261e', margin: '0.5rem 0 0', textAlign: 'center' }}>
          This meeting was declined.
        </p>
      )}

      {status === 'cancelled' && (
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '0.9rem', color: '#b3261e', margin: '0.5rem 0 0', textAlign: 'center' }}>
          This meeting was cancelled. Your meeting slot has been returned.
        </p>
      )}
    </div>
  )
}
