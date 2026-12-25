'use client'

import { useState } from 'react'
import { markNotificationRead } from './actions'
import { acceptMeeting, declineMeeting, cancelMeeting, rateMeeting } from '@/app/profile/actions'
import { maskName } from '@/lib/maskName'

interface MeetingInfo {
  id: string
  room_id: string
  status: string
  preferred_date: string | null
  preferred_time: string | null
  message: string | null
  family_member: string | null
  other_name: string
  already_rated: boolean
}

export interface InboxItem {
  id: string
  message: string
  type: string
  read: boolean
  created_at: string
  meeting: MeetingInfo | null
}

const c = { navy: '#0f6b6b', navyMid: '#0f6b6b', goldLight: '#c9a84c', ivory: '#f5f0e6', ivoryDim: '#bdb5a6', border: '#d8e6e4' }

function formatTimestamp(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export default function Inbox({ items }: { items: InboxItem[] }) {
  const [open, setOpen] = useState(false)
  const [list, setList] = useState(items)

  const unreadCount = list.filter((n) => !n.read).length

  async function dismiss(id: string) {
    await markNotificationRead(id)
    setList((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  // Closing the inbox means the user has seen everything currently listed —
  // clear the unread badge instead of requiring a click on every row.
  function closeInbox() {
    setOpen(false)
    const unread = list.filter((n) => !n.read)
    if (unread.length === 0) return
    setList((prev) => prev.map((n) => ({ ...n, read: true })))
    unread.forEach((n) => { markNotificationRead(n.id) })
  }

  if (list.length === 0) return null

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.9rem', background: 'transparent', border: `1px solid ${c.border}`, color: '#1f2929', fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', fontWeight: 600, borderRadius: '8px', cursor: 'pointer', flexShrink: 0 }}
      >
        Inbox
        {unreadCount > 0 && (
          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: '20px', height: '20px', padding: '0 0.35rem', borderRadius: '999px', background: '#0f6b6b', color: '#fff', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 800 }}>
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          onClick={closeInbox}
          style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(15,107,107,0.6)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '3rem 1rem 2rem', overflowY: 'auto' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: '720px', background: '#fff', border: `1px solid ${c.border}`, borderRadius: '14px', boxShadow: '0 16px 48px rgba(0,0,0,0.6)', overflow: 'hidden' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.1rem 1.5rem', borderBottom: `1px solid ${c.border}` }}>
              <p style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.5rem', fontWeight: 600, color: '#1f2929', margin: 0 }}>
                Inbox
              </p>
              <button onClick={closeInbox} aria-label="Close" style={{ background: 'none', border: 'none', color: '#536262', fontSize: '1.5rem', lineHeight: 1, cursor: 'pointer' }}>×</button>
            </div>
            <div style={{ maxHeight: '82vh', overflowY: 'auto', padding: '1rem' }}>
              {list.map((item) => (
                <InboxRow key={item.id} item={item} onDismiss={dismiss} />
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function StarRating({ meetingId, alreadyRated }: { meetingId: string; alreadyRated: boolean }) {
  const [rated, setRated] = useState(alreadyRated)
  const [saved, setSaved] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [selected, setSelected] = useState(0)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  if (rated) {
    return (
      <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1rem', color: '#536262', margin: '0.75rem 0 0', textAlign: 'center' }}>
        {'★'.repeat(saved || 5)} Thank you for your feedback.
      </p>
    )
  }

  async function handleSubmit() {
    if (!selected) return
    setSaving(true)
    try {
      await rateMeeting(meetingId, selected, note || undefined)
      setSaved(selected)
      setRated(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ marginTop: '0.75rem' }}>
      <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', textTransform: 'none', color: '#536262', margin: '0 0 0.5rem', textAlign: 'center' }}>
        How did the meeting go?
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem', marginBottom: selected ? '0.75rem' : 0 }}>
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            onClick={() => !saving && setSelected(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            disabled={saving}
            style={{ background: 'none', border: 'none', cursor: saving ? 'default' : 'pointer', padding: '0.1rem', fontSize: '1.6rem', lineHeight: 1, color: star <= (hovered || selected) ? '#7d590f' : '#536262', transition: 'color 0.1s' }}
          >
            ★
          </button>
        ))}
      </div>
      {selected > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Add a note (optional)…"
            rows={2}
            style={{ width: '100%', padding: '0.55rem 0.75rem', background: '#f1f7f6', border: '1px solid #d8e6e4', color: '#1f2929', fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem', borderRadius: '6px', outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
          />
          <button
            onClick={handleSubmit}
            disabled={saving}
            style={{ alignSelf: 'center', padding: '0.55rem 1.5rem', background: '#0f6b6b', color: '#fff', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', border: 'none', borderRadius: '6px', cursor: saving ? 'default' : 'pointer', opacity: saving ? 0.7 : 1 }}
          >
            {saving ? 'Saving…' : 'Submit Feedback'}
          </button>
        </div>
      )}
    </div>
  )
}

function CancelButton({ meetingId, onCancelled }: { meetingId: string; onCancelled: () => void }) {
  const [confirm, setConfirm] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  if (confirm) {
    return (
      <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'rgba(248,113,113,0.05)', border: '1px solid #d8e6e4', borderRadius: '6px', textAlign: 'center' }}>
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem', color: '#1f2929', margin: '0 0 0.6rem' }}>
          Are you sure you want to cancel this meeting?
        </p>
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
          <button
            onClick={async () => {
              setCancelling(true)
              try { await cancelMeeting(meetingId); onCancelled() }
              finally { setCancelling(false) }
            }}
            disabled={cancelling}
            style={{ padding: '0.5rem 1.25rem', background: 'rgba(248,113,113,0.15)', border: '1px solid #d8e6e4', color: '#b3261e', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', borderRadius: '4px', cursor: cancelling ? 'default' : 'pointer', opacity: cancelling ? 0.7 : 1 }}>
            {cancelling ? 'Cancelling…' : 'Yes, cancel'}
          </button>
          <button
            onClick={() => setConfirm(false)}
            style={{ padding: '0.5rem 1.25rem', background: 'transparent', border: `1px solid ${c.border}`, color: '#536262', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', textTransform: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Keep
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ marginTop: '0.6rem', textAlign: 'center' }}>
      <button
        onClick={() => setConfirm(true)}
        style={{ background: 'none', border: 'none', padding: '0.25rem 0', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', textTransform: 'none', color: '#7d590f', cursor: 'pointer', textDecoration: 'underline' }}>
        Cancel this meeting
      </button>
    </div>
  )
}

function InboxRow({ item, onDismiss }: { item: InboxItem; onDismiss: (id: string) => void }) {
  const [meeting, setMeeting] = useState(item.meeting)
  const [loading, setLoading] = useState<'accept' | 'decline' | null>(null)
  const [myFamilyMember, setMyFamilyMember] = useState('')
  const [myMessage, setMyMessage] = useState('')

  async function handleAccept() {
    if (!meeting) return
    setLoading('accept')
    try { await acceptMeeting(meeting.id, myFamilyMember, myMessage); setMeeting({ ...meeting, status: 'accepted' }) }
    finally { setLoading(null) }
  }

  async function handleDecline() {
    if (!meeting) return
    setLoading('decline')
    try { await declineMeeting(meeting.id); setMeeting({ ...meeting, status: 'declined' }) }
    finally { setLoading(null) }
  }

  const dateStr = meeting?.preferred_date
    ? new Date(meeting.preferred_date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
    : null

  const meetingUrl = meeting ? `https://meet.jit.si/ArrangeMarriage-${meeting.room_id}` : ''

  const isConcluded = (() => {
    if (!meeting?.preferred_date) return false
    const end = new Date(meeting.preferred_date)
    end.setHours(23, 59, 59, 999)
    return end < new Date()
  })()

  const inputStyle: React.CSSProperties = { width: '100%', padding: '0.6rem 0.7rem', background: '#fff', border: `1px solid #d8e6e4`, color: '#1f2929', fontFamily: 'var(--font-text), sans-serif', fontSize: '1.05rem', borderRadius: '4px', outline: 'none', boxSizing: 'border-box' }
  const labelStyle: React.CSSProperties = { display: 'block', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', color: '#536262', marginBottom: '0.35rem' }

  return (
    <div style={{ position: 'relative', background: 'rgba(201,168,76,0.06)', border: `1px solid ${c.border}`, borderRadius: '10px', padding: '1.25rem 1.5rem', marginBottom: '0.75rem', opacity: item.read ? 0.6 : 1 }}>
      {!item.read && (
        <button onClick={() => onDismiss(item.id)} aria-label="Mark as read"
          style={{ position: 'absolute', top: '0.75rem', right: '0.9rem', background: 'none', border: 'none', color: '#536262', fontSize: '1.3rem', lineHeight: 1, cursor: 'pointer' }}>×</button>
      )}

      <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#536262', margin: '0 0 0.6rem', letterSpacing: '0' }}>
        {formatTimestamp(item.created_at)}
      </p>

      {meeting && item.type === 'video_meeting_request' ? (
        <div style={{ paddingRight: '1.25rem' }}>
          <p style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.25rem', fontWeight: 600, color: '#1f2929', margin: '0 0 0.4rem' }}>
            <span style={{ fontStyle: 'normal' }}>{maskName(meeting.other_name)}</span> requested a video meeting
          </p>
          {dateStr && (
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.95rem', color: '#7d590f', margin: '0 0 0.25rem', letterSpacing: '0' }}>
              {dateStr}{meeting.preferred_time ? ` at ${meeting.preferred_time}` : ''}
            </p>
          )}
          {meeting.family_member && (
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.95rem', color: '#1f2929', margin: '0 0 0.25rem', letterSpacing: '0' }}>
              Joining: {meeting.family_member}
            </p>
          )}
          {meeting.message && (
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1.15rem', color: '#1f2929', margin: '0.5rem 0 0', lineHeight: 1.5 }}>
              &ldquo;{meeting.message}&rdquo;
            </p>
          )}

          {meeting.status === 'pending' && (
            <div style={{ marginTop: '1rem' }}>
              <div style={{ marginBottom: '0.6rem' }}>
                <label style={labelStyle}>My Family Member Joining (optional)</label>
                <input type="text" value={myFamilyMember} onChange={e => setMyFamilyMember(e.target.value)} placeholder="e.g. My Mom, My Dad, My Sister" style={inputStyle} />
              </div>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={labelStyle}>Message (optional)</label>
                <textarea value={myMessage} onChange={e => setMyMessage(e.target.value)} placeholder="A note for them…" rows={2}
                  style={{ ...inputStyle, fontStyle: 'normal', resize: 'none' }} />
              </div>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button onClick={handleAccept} disabled={!!loading}
                  style={{ flex: 1, padding: '0.75rem', background: `#0f6b6b`, color: '#fff', border: 'none', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', cursor: loading ? 'default' : 'pointer', borderRadius: '4px', opacity: loading ? 0.7 : 1 }}>
                  {loading === 'accept' ? 'Accepting…' : '✓ Accept'}
                </button>
                <button onClick={handleDecline} disabled={!!loading}
                  style={{ flex: 1, padding: '0.75rem', background: 'transparent', border: '1px solid #d8e6e4', color: '#b3261e', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', cursor: loading ? 'default' : 'pointer', borderRadius: '4px', opacity: loading ? 0.7 : 1 }}>
                  {loading === 'decline' ? 'Declining…' : '✕ Decline'}
                </button>
              </div>
            </div>
          )}

          {meeting.status === 'accepted' && (
            isConcluded ? (
              <>
                <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1.05rem', color: '#536262', margin: '0.75rem 0 0', textAlign: 'center' }}>
                  This meeting has concluded.
                </p>
                <StarRating meetingId={meeting.id} alreadyRated={meeting.already_rated} />
              </>
            ) : (
              <>
                <div style={{ marginTop: '1rem' }}>
                  <a href={meetingUrl} target="_blank" rel="noopener noreferrer"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem', background: `#fff`, color: '#1f2929', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', textDecoration: 'none', borderRadius: '4px' }}>
                    Join Video Meeting
                  </a>
                  <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '0.9rem', color: '#536262', margin: '0.6rem 0 0', lineHeight: 1.6, textAlign: 'center' }}>
                    You may share this link with family members who would like to join the call:
                    <br />
                    <span style={{ fontFamily: 'monospace', fontSize: '0.8125rem', color: '#7d590f', wordBreak: 'break-all', fontStyle: 'normal' }}>{meetingUrl}</span>
                  </p>
                </div>
                <CancelButton meetingId={meeting.id} onCancelled={() => setMeeting({ ...meeting!, status: 'cancelled' })} />
              </>
            )
          )}

          {meeting.status === 'cancelled' && (
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1.05rem', color: '#536262', margin: '0.6rem 0 0' }}>
              This meeting was cancelled. Your meeting slot has been returned.
            </p>
          )}

          {meeting.status === 'declined' && (
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1.05rem', color: '#b3261e', margin: '0.6rem 0 0' }}>
              You declined this meeting.
            </p>
          )}
        </div>
      ) : meeting && item.type === 'meeting_accepted' ? (
        <div style={{ paddingRight: '1.25rem' }}>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.15rem', color: '#1f2929', lineHeight: 1.6, margin: '0 0 0.75rem' }}>
            {item.message}
          </p>
          {meeting.status === 'accepted' && (
            isConcluded ? (
              <>
                <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1.05rem', color: '#536262', margin: 0, textAlign: 'center' }}>
                  This meeting has concluded.
                </p>
                <StarRating meetingId={meeting.id} alreadyRated={meeting.already_rated} />
              </>
            ) : (
              <>
                <div>
                  <a href={meetingUrl} target="_blank" rel="noopener noreferrer"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem', background: `#fff`, color: '#1f2929', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', textDecoration: 'none', borderRadius: '4px' }}>
                    Join Video Meeting
                  </a>
                  <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '0.9rem', color: '#536262', margin: '0.6rem 0 0', lineHeight: 1.6, textAlign: 'center' }}>
                    You may share this link with family members who would like to join the call:
                    <br />
                    <span style={{ fontFamily: 'monospace', fontSize: '0.8125rem', color: '#7d590f', wordBreak: 'break-all', fontStyle: 'normal' }}>{meetingUrl}</span>
                  </p>
                </div>
                <CancelButton meetingId={meeting.id} onCancelled={() => setMeeting({ ...meeting!, status: 'cancelled' })} />
              </>
            )
          )}
          {meeting.status === 'cancelled' && (
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1.05rem', color: '#536262', margin: 0 }}>
              This meeting was cancelled. Your meeting slot has been returned.
            </p>
          )}
        </div>
      ) : (
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1.15rem', color: '#1f2929', lineHeight: 1.6, margin: 0, paddingRight: '1.25rem' }}>
          {item.message}
        </p>
      )}
    </div>
  )
}
