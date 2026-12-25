'use client'

import { useRef, useState } from 'react'

const c = { navy: '#0f6b6b', gold: '#8b6914', goldLight: '#c9a84c', sepia: '#5a6e82', textMid: '#2c4a6e', green: '#16a34a' }

const COUNTRIES = [
  'United Kingdom','United States','Canada','Australia','India','Pakistan','Bangladesh',
  'Sri Lanka','Nepal','UAE','Qatar','Kuwait','Bahrain','Oman','Saudi Arabia',
  'Germany','France','Italy','Spain','Netherlands','Belgium','Sweden','Norway',
  'Denmark','Finland','Switzerland','Austria','Ireland','New Zealand','Singapore',
  'Malaysia','South Africa','Kenya','Nigeria','Ghana','Zimbabwe','Uganda','Tanzania',
  'Afghanistan','Albania','Algeria','Angola','Argentina','Armenia','Azerbaijan',
  'Bahamas','Bolivia','Bosnia','Botswana','Brazil','Bulgaria','Cambodia','Cameroon',
  'Chile','China','Colombia','Croatia','Cuba','Cyprus','Czech Republic','DR Congo',
  'Ecuador','Egypt','Ethiopia','Fiji','Georgia','Greece','Guatemala','Hungary',
  'Indonesia','Iran','Iraq','Israel','Jamaica','Japan','Jordan','Kazakhstan',
  'Kosovo','Kyrgyzstan','Laos','Latvia','Lebanon','Libya','Lithuania','Luxembourg',
  'Madagascar','Malawi','Maldives','Malta','Mexico','Moldova','Mongolia','Montenegro',
  'Morocco','Mozambique','Myanmar','Namibia','North Macedonia','Panama','Papua New Guinea',
  'Paraguay','Peru','Philippines','Poland','Portugal','Romania','Russia','Rwanda',
  'Senegal','Serbia','Sierra Leone','Slovakia','Slovenia','Somalia','South Korea',
  'Sudan','Syria','Taiwan','Tajikistan','Thailand','Tunisia','Turkey','Turkmenistan',
  'Ukraine','Uruguay','Uzbekistan','Venezuela','Vietnam','Yemen','Zambia','Other',
].sort()

interface Props {
  idCountry: string
  idFile: File | null
  onIdChange: (country: string, file: File | null) => void
}

export default function IdVerificationStep({ idCountry, idFile, onIdChange }: Props) {
  const [preview, setPreview] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null
    if (preview) URL.revokeObjectURL(preview)
    setPreview(f ? URL.createObjectURL(f) : null)
    onIdChange(idCountry, f)
  }

  const inp = { width: '100%', padding: '0.85rem 1rem', minHeight: '44px', border: '1px solid #d8e6e4', background: '#f1f7f6', color: '#0f6b6b', fontSize: '1.05rem', fontFamily: 'var(--font-text), sans-serif', outline: 'none', borderRadius: '4px', boxSizing: 'border-box' as const, transition: 'border-color 0.2s' }
  const label = { display: 'block', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', color: '#536262', marginBottom: '0.5rem' }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', margin: '0 0 0.5rem' }}>
        <h2 className="ob-step-h2" style={{ color: '#0f6b6b', margin: 0 }}>ID Verification</h2>
        <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', background: 'rgba(22,163,74,0.12)', color: c.green, border: '1px solid rgba(22,163,74,0.3)', borderRadius: '20px', padding: '0.2rem 0.7rem', flexShrink: 0 }}>
          Optional
        </span>
      </div>
      <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '1.05rem', color: '#536262', margin: '0 0 1rem' }}>
        You can skip this step and complete it later from your profile.
      </p>
      <div style={{ height: '1px', background: `linear-gradient(to right, ${c.gold}, transparent)`, marginBottom: '1.25rem' }} />

      {/* Green tick benefit */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', background: 'rgba(22,163,74,0.06)', border: '1px solid rgba(22,163,74,0.25)', borderRadius: '8px', padding: '1rem 1.1rem', marginBottom: '1rem' }}>
        <div>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: c.green, margin: '0 0 0.35rem' }}>
            Get a Verified Green Tick on your profile
          </p>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem', color: '#536262', margin: 0, lineHeight: 1.7 }}>
            Members who upload a valid ID document receive a <strong style={{ color: c.green }}>green verification tick ✓</strong> on their profile. This instantly increases trust and significantly improves your chances of receiving meeting requests — other members know you are exactly who you say you are.
          </p>
        </div>
      </div>

      {/* Video meeting notice */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem', background: '#f1f7f6', border: '1px solid #d8e6e4', borderRadius: '8px', padding: '1rem 1.1rem', marginBottom: '1.75rem' }}>
        <div>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: '#0f6b6b', margin: '0 0 0.35rem' }}>
            Required at the start of every video meeting
          </p>
          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem', color: '#536262', margin: 0, lineHeight: 1.7 }}>
            Please note: even if you do not upload your ID now, <strong>you will be required to show your valid photo ID</strong> (passport, Aadhaar, or driving licence) to the other person <strong>at the beginning of every video meeting</strong>. This protects all members and ensures every conversation is between verified individuals.
          </p>
        </div>
      </div>

      {/* Country */}
      <div style={{ marginBottom: '1.4rem' }}>
        <label style={label}>Country of ID document</label>
        <select
          value={idCountry}
          onChange={e => onIdChange(e.target.value, idFile)}
          style={{ ...inp, appearance: 'auto' }}
          onFocus={e => (e.target.style.borderColor = '#0f6b6b')}
          onBlur={e => (e.target.style.borderColor = 'rgba(15,107,107,0.18)')}
        >
          <option value="">Select country</option>
          {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Document upload */}
      <div style={{ marginBottom: '1rem' }}>
        <label style={label}>Upload ID document <span style={{ color: '#b3261e' }}>*</span></label>
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem', color: '#536262', margin: '0 0 0.75rem', lineHeight: 1.55 }}>
          Please upload a clear photo or scan of your passport, national ID card, or driving licence. Make sure all four corners are visible and the text is legible.
        </p>

        <button type="button" onClick={() => inputRef.current?.click()}
          style={{ width: '100%', minHeight: '140px', borderRadius: '8px', border: idFile ? '1px solid rgba(22,163,74,0.4)' : '1px dashed #d8e6e4', background: '#f1f7f6', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', overflow: 'hidden', padding: 0, position: 'relative' }}>
          {preview ? (
            <>
              <img src={preview} alt="ID preview" style={{ width: '100%', height: '160px', objectFit: 'cover', display: 'block' }} />
              <div style={{ position: 'absolute', bottom: '8px', right: '10px', background: 'rgba(22,163,74,0.9)', borderRadius: '4px', padding: '0.2rem 0.6rem', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, color: '#1f2929', letterSpacing: '0' }}>
                ✓ Uploaded
              </div>
            </>
          ) : (
            <>
              <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', fontWeight: 600, color: '#536262' }}>Tap to upload ID document</span>
              <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: 'rgba(90,110,130,0.6)' }}>Passport · National ID · Driving Licence</span>
            </>
          )}
        </button>
        <input ref={inputRef} type="file" accept="image/*,.pdf" style={{ display: 'none' }} onChange={handleFile} />
      </div>

      {/* Privacy note */}
      <div style={{ background: 'rgba(139,105,20,0.06)', border: '1px solid rgba(139,105,20,0.18)', borderRadius: '6px', padding: '0.75rem 1rem' }}>
        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', color: '#536262', margin: 0, lineHeight: 1.6 }}>
          <strong>Your document is private.</strong> It is only seen by the Arrange Marriage team for verification purposes and is never shared with other members.
        </p>
      </div>
    </div>
  )
}
