'use client'

import { useState } from 'react'
import { requestVideoMeeting } from './actions'
import { maskName } from '@/lib/maskName'

export interface Viewer {
  id: string
  full_name: string
  age: number
  city: string
  religion: string
  thumbnail_url: string | null
  meeting_room_id: string | null
  revealed_at: string
}

const c = { navy: '#0f6b6b', navyMid: '#0a4f4f', gold: '#8b6914', goldLight: '#c9a84c', sepia: '#5a6e82', ivory: '#f5f0e6', ivoryDim: '#bdb5a6', border: '#d8e6e4' }

export default function RevealedByCard({ viewer }: { viewer: Viewer }) {
  const [roomId, setRoomId] = useState<string | null>(viewer.meeting_room_id)
  const [requesting, setRequesting] = useState(false)
  const [error, setError] = useState('')

  async function handleRequest() {
    setRequesting(true)
    setError('')
    try {
      await requestVideoMeeting(viewer.id, '', '', "I'd love to connect with you!")
      setRoomId('pending')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setRequesting(false)
    }
  }

  const meetingUrl = roomId && roomId !== 'pending' ? `https://meet.jit.si/ArrangeMarriage-${roomId}` : null

  return (
    <div style={{ background: '#fff', border: `1px solid ${c.border}`, borderRadius: '10px', overflow: 'hidden' }}>
      {/* Thumbnail */}
      <div style={{ aspectRatio: '4/3', backgroundColor: '#fff', position: 'relative', overflow: 'hidden' }}>
        {viewer.thumbnail_url ? (
          <img src={viewer.thumbnail_url} alt={viewer.full_name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', color: '#7d590f' }}>
            No photo
          </div>
        )}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '0.6rem 0.75rem', background: 'linear-gradient(to top, rgba(15,107,107,0.95), transparent)' }}>
          <p style={{ fontFamily: 'var(--font-display), serif', fontSize: '0.9rem', fontWeight: 600, color: '#1f2929', margin: '0 0 0.1rem' }}>
            {maskName(viewer.full_name)}
          </p>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#536262', margin: 0 }}>
            {viewer.age} · {viewer.city}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: '0.75rem' }}>
        <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0', padding: '0.2rem 0.5rem', background: 'rgba(201,168,76,0.08)', border: `1px solid #d8e6e4`, borderRadius: '20px', color: '#7d590f', display: 'inline-block', marginBottom: '0.6rem' }}>
          {viewer.religion}
        </span>

        {error && <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#b3261e', marginBottom: '0.4rem' }}>{error}</p>}

        {roomId === 'pending' ? (
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '0.85rem', color: '#536262', textAlign: 'center', margin: 0 }}>
            Request sent — awaiting confirmation
          </p>
        ) : meetingUrl ? (
          <a href={meetingUrl} target="_blank" rel="noopener noreferrer"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', padding: '0.5rem', background: `#fff`, color: '#1f2929', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', textDecoration: 'none', borderRadius: '4px' }}>
            Join Meeting
          </a>
        ) : (
          <button onClick={handleRequest} disabled={requesting}
            style={{ width: '100%', padding: '0.5rem', background: 'transparent', border: `1px solid #d8e6e4`, color: '#7d590f', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', cursor: requesting ? 'default' : 'pointer', borderRadius: '4px', opacity: requesting ? 0.6 : 1 }}>
            {requesting ? 'Requesting…' : 'Request Meeting'}
          </button>
        )}
      </div>
    </div>
  )
}
