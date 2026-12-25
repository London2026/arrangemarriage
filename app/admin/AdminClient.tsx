'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { verifyMember, rejectMemberId, saveCrmStatus, saveCrmNote, updateTicketStatus, saveTicketNote, updateReportStatus, saveReportNote, suspendMember, unsuspendMember, updateMemberProfile, deleteMemberProfile } from './actions'

const c = {
  navy: '#0d1f3c', navy2: '#122d52', navy3: '#1a3a6b',
  gold: '#c9a84c', gold2: '#e8c96b',
  text: '#e8e3d8', text2: 'rgba(232,227,216,0.65)', text3: 'rgba(232,227,216,0.35)',
  border: '#dce1ec', border2: 'rgba(201,168,76,0.08)',
  card: 'rgba(255,255,255,0.04)', card2: 'rgba(255,255,255,0.07)',
  green: '#2e7d52', amber: '#c97a2e', rose: '#9e2a2b',
}

type Tab = 'dashboard' | 'members' | 'meetings' | 'reveals' | 'subscriptions' | 'id_verification' | 'analytics' | 'crm' | 'tickets' | 'reports'

interface IdVerification {
  id: string
  full_name: string
  id_country: string
  doc_url: string | null
  created_at: string
}

interface CountItem { label: string; count: number }

interface Props {
  adminRole: 'owner' | 'support'
  stats: { totalMembers: number; newThisWeek: number; activeSubscribers: number; revealsToday: number; revealsThisMonth: number; pendingMeetings: number; meetingsThisMonth: number; meetingsBooked: number; openTickets: number; openReports: number; suspendedMembers: number }
  members: Record<string, unknown>[]
  meetings: Record<string, unknown>[]
  reveals: Record<string, unknown>[]
  ratings: Record<string, unknown>[]
  planCounts: Record<string, number>
  idVerifications: IdVerification[]
  earnings: { daily: number; weekly: number; monthly: number; yearly: number }
  locationCounts: CountItem[]
  casteCounts: CountItem[]
  religionCounts: CountItem[]
  tickets: Record<string, unknown>[]
  reports: Record<string, unknown>[]
  defaultTab?: Tab
}

const TABS: { id: Tab; icon: string; label: string }[] = [
  { id: 'dashboard',       icon: '◼',  label: 'Dashboard' },
  { id: 'members',         icon: '', label: 'Members' },
  { id: 'crm',             icon: '', label: 'CRM' },
  { id: 'tickets',         icon: '', label: 'Tickets' },
  { id: 'meetings',        icon: '', label: 'Meetings' },
  { id: 'reveals',         icon: '', label: 'Reveals' },
  { id: 'subscriptions',   icon: '', label: 'Subscriptions' },
  { id: 'analytics',       icon: '', label: 'Analytics' },
  { id: 'id_verification', icon: '', label: 'ID Verify' },
  { id: 'reports',         icon: '',  label: 'Reports' },
]

function rupees(n: number) {
  return '₹' + n.toLocaleString('en-IN')
}

function fmt(dateStr: string) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function planBadge(plan: string) {
  const styles: Record<string, { bg: string; color: string }> = {
    free:     { bg: 'rgba(232,227,216,0.08)', color: '#545a6e' },
    starter:  { bg: 'rgba(201,168,76,0.15)',  color: '#7d590f'  },
    standard: { bg: 'rgba(46,125,82,0.2)',    color: '#1b6e3c' },
  }
  const s = styles[plan] ?? styles.free
  return (
    <span style={{ padding: '0.2rem 0.6rem', borderRadius: 20, fontSize: '0.8125rem', fontWeight: 700,
      letterSpacing: '0', textTransform: 'none', background: s.bg, color: s.color }}>
      {plan ?? 'free'}
    </span>
  )
}

function statusBadge(status: string) {
  const map: Record<string, { bg: string; color: string }> = {
    pending:   { bg: 'rgba(201,122,46,0.2)',  color: '#7d590f' },
    accepted:  { bg: 'rgba(46,125,82,0.2)',   color: '#1b6e3c' },
    declined:  { bg: 'rgba(158,42,43,0.2)',   color: '#b3261e' },
    cancelled: { bg: 'rgba(120,120,120,0.15)', color: '#545a6e' },
  }
  const s = map[status] ?? map.pending
  return (
    <span style={{ padding: '0.2rem 0.6rem', borderRadius: 20, fontSize: '0.8125rem', fontWeight: 700,
      letterSpacing: '0', textTransform: 'none', background: s.bg, color: s.color }}>
      {status}
    </span>
  )
}

function StatCard({ icon, label, value, sub }: { icon: string; label: string; value: number | string; sub?: string }) {
  return (
    <div style={{ background: '#fff', border: `1px solid ${c.border}`, borderRadius: 8, padding: '1.25rem 1.5rem' }}>
      <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{icon}</div>
      <div style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0',
        textTransform: 'none', color: '#545a6e', marginBottom: '0.3rem' }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-display), serif', fontSize: '2.2rem', fontWeight: 700,
        color: '#7d590f', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: '0.8125rem', color: '#545a6e', marginTop: '0.3rem' }}>{sub}</div>}
    </div>
  )
}

function BarChart({ data, color }: { data: CountItem[]; color: string }) {
  if (data.length === 0) {
    return <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', color: '#545a6e' }}>No data yet</p>
  }
  const max = Math.max(...data.map(d => d.count))
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
      {data.map(d => (
        <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: 150, flexShrink: 0, fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem',
            color: '#545a6e', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={d.label}>{d.label}</div>
          <div style={{ flex: 1, background: '#fff', borderRadius: 4, height: 18, overflow: 'hidden' }}>
            <div style={{ width: `${(d.count / max) * 100}%`, minWidth: 4, background: color, height: '100%', borderRadius: 4 }} />
          </div>
          <div style={{ width: 28, textAlign: 'right', fontFamily: 'var(--font-display), serif', fontSize: '0.85rem',
            fontWeight: 700, color: '#7d590f', flexShrink: 0 }}>{d.count}</div>
        </div>
      ))}
    </div>
  )
}

const th: React.CSSProperties = {
  fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700,
  letterSpacing: '0', textTransform: 'none', color: '#545a6e',
  padding: '0.75rem 1rem', textAlign: 'left', borderBottom: `1px solid ${c.border2}`,
  whiteSpace: 'nowrap',
}
const td: React.CSSProperties = {
  padding: '0.75rem 1rem', fontSize: '0.82rem', color: '#545a6e',
  borderBottom: `1px solid ${c.border2}`, whiteSpace: 'nowrap',
}

const SUPPORT_TABS: Tab[] = ['dashboard', 'members', 'crm', 'tickets', 'reports', 'id_verification']

export default function AdminClient({ adminRole, stats, members, meetings, reveals, ratings, planCounts, idVerifications, earnings, locationCounts, casteCounts, religionCounts, tickets: ticketsProp, reports: reportsProp, defaultTab }: Props) {
  const router = useRouter()
  const visibleTabs = adminRole === 'owner' ? TABS : TABS.filter(t => SUPPORT_TABS.includes(t.id))
  const [tab, setTab] = useState<Tab>(defaultTab ?? 'dashboard')
  const [idDocs, setIdDocs] = useState<IdVerification[]>(idVerifications)
  const [idAction, setIdAction] = useState<Record<string, 'verifying' | 'rejecting' | 'done'>>({})
  const [crmFilter, setCrmFilter] = useState<string>('all')
  const [crm, setCrm] = useState<Record<string, { status: string; notes: string; open: boolean }>>(() => {
    const init: Record<string, { status: string; notes: string; open: boolean }> = {}
    for (const m of members) {
      init[m.id as string] = {
        status: (m.crm_status as string) ?? 'new',
        notes:  (m.crm_notes  as string) ?? '',
        open: false,
      }
    }
    return init
  })
  const [ticketFilter, setTicketFilter] = useState<string>('open')
  const [ticketUi, setTicketUi] = useState<Record<string, { status: string; notes: string; open: boolean }>>(() => {
    const init: Record<string, { status: string; notes: string; open: boolean }> = {}
    for (const t of ticketsProp) {
      init[t.id as string] = {
        status: (t.status as string) ?? 'open',
        notes:  (t.admin_notes as string) ?? '',
        open: false,
      }
    }
    return init
  })
  const [reportFilter, setReportFilter] = useState<string>('open')
  const [reportUi, setReportUi] = useState<Record<string, { status: string; notes: string; open: boolean }>>(() => {
    const init: Record<string, { status: string; notes: string; open: boolean }> = {}
    for (const r of reportsProp) {
      init[r.id as string] = {
        status: (r.status as string) ?? 'open',
        notes:  (r.admin_notes as string) ?? '',
        open: false,
      }
    }
    return init
  })

  async function handleCrmStatus(id: string, status: string) {
    setCrm(d => ({ ...d, [id]: { ...d[id], status } }))
    await saveCrmStatus(id, status)
  }

  async function handleCrmNoteBlur(id: string, notes: string) {
    await saveCrmNote(id, notes)
  }

  async function handleTicketStatus(id: string, status: string) {
    setTicketUi(d => ({ ...d, [id]: { ...d[id], status } }))
    await updateTicketStatus(id, status)
  }

  async function handleTicketNoteBlur(id: string, notes: string) {
    await saveTicketNote(id, notes)
  }

  async function handleReportStatus(id: string, status: string) {
    setReportUi(d => ({ ...d, [id]: { ...d[id], status } }))
    await updateReportStatus(id, status)
  }

  async function handleReportNoteBlur(id: string, notes: string) {
    await saveReportNote(id, notes)
  }

  const [suspendedIds, setSuspendedIds] = useState<Set<string>>(() =>
    new Set((members as any[]).filter(m => m.suspended).map(m => m.id as string))
  )

  async function handleSuspend(profileId: string, suspend: boolean) {
    setSuspendedIds(prev => {
      const next = new Set(prev)
      if (suspend) next.add(profileId); else next.delete(profileId)
      return next
    })
    if (suspend) await suspendMember(profileId)
    else await unsuspendMember(profileId)
  }

  const [editOpen, setEditOpen] = useState<Record<string, boolean>>({})
  const [editForm, setEditForm] = useState<Record<string, Record<string, string>>>({})
  const [editSaving, setEditSaving] = useState<Record<string, boolean>>({})
  const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set())
  const [deleting, setDeleting] = useState<Record<string, boolean>>({})

  function toggleEdit(m: Record<string, unknown>) {
    const id = m.id as string
    if (!editOpen[id]) {
      setEditForm(f => ({ ...f, [id]: {
        full_name: (m.full_name as string) ?? '', age: m.age != null ? String(m.age) : '', gender: (m.gender as string) ?? '',
        city: (m.city as string) ?? '', country: (m.country as string) ?? '', religion: (m.religion as string) ?? '',
        caste: (m.caste as string) ?? '', mother_tongue: (m.mother_tongue as string) ?? '', education: (m.education as string) ?? '',
        occupation: (m.occupation as string) ?? '', phone: (m.phone as string) ?? '', marital_status: (m.marital_status as string) ?? '',
      } }))
    }
    setEditOpen(o => ({ ...o, [id]: !o[id] }))
  }

  async function handleSaveEdit(id: string) {
    const f = editForm[id]
    if (!f) return
    setEditSaving(s => ({ ...s, [id]: true }))
    try {
      await updateMemberProfile(id, {
        full_name: f.full_name || null,
        age: f.age ? parseInt(f.age, 10) : null,
        gender: f.gender || null,
        city: f.city || null,
        country: f.country || null,
        religion: f.religion || null,
        caste: f.caste || null,
        mother_tongue: f.mother_tongue || null,
        education: f.education || null,
        occupation: f.occupation || null,
        phone: f.phone || null,
        marital_status: f.marital_status || null,
      })
      setEditOpen(o => ({ ...o, [id]: false }))
      router.refresh()
    } finally {
      setEditSaving(s => ({ ...s, [id]: false }))
    }
  }

  async function handleDelete(profileId: string, name: string) {
    if (!confirm(`Permanently delete ${name || 'this member'}'s account?\n\nThis cannot be undone — their profile, photos, and login will be permanently removed.`)) return
    setDeleting(d => ({ ...d, [profileId]: true }))
    try {
      await deleteMemberProfile(profileId)
      setDeletedIds(prev => new Set(prev).add(profileId))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete member')
    } finally {
      setDeleting(d => { const n = { ...d }; delete n[profileId]; return n })
    }
  }

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
  }

  async function handleVerify(profileId: string) {
    setIdAction(p => ({ ...p, [profileId]: 'verifying' }))
    try {
      await verifyMember(profileId)
      setIdDocs(d => d.filter(x => x.id !== profileId))
    } finally {
      setIdAction(p => { const n = { ...p }; delete n[profileId]; return n })
    }
  }

  async function handleReject(profileId: string) {
    setIdAction(p => ({ ...p, [profileId]: 'rejecting' }))
    try {
      await rejectMemberId(profileId)
      setIdDocs(d => d.filter(x => x.id !== profileId))
    } finally {
      setIdAction(p => { const n = { ...p }; delete n[profileId]; return n })
    }
  }

  const sectionTitle = (title: string, count?: number) => (
    <div style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
        <h2 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.5rem', color: '#1d2236', margin: 0 }}>{title}</h2>
        {count !== undefined && (
          <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#545a6e',
            letterSpacing: '0', textTransform: 'none' }}>{count} records</span>
        )}
      </div>
      <div style={{ height: 1, background: `linear-gradient(to right, ${c.gold}, transparent)`, marginTop: '0.5rem' }} />
    </div>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#fff', color: '#1d2236' }}>
      <style>{`
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${c.border}; border-radius: 2px; }
        .admin-row:hover td { background: #fff; }
        @media (max-width: 768px) {
          .admin-sidebar { width: 56px !important; }
          .admin-sidebar .nav-label { display: none; }
          .admin-sidebar .brand-text { display: none; }
          .admin-main { margin-left: 56px !important; }
        }
      `}</style>

      {/* Sidebar */}
      <aside className="admin-sidebar" style={{ width: 220, minHeight: '100vh', background: '#f2f5fa',
        borderRight: `1px solid ${c.border}`, position: 'fixed', top: 0, left: 0, zIndex: 50,
        display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '1.5rem 1.25rem 1rem', borderBottom: `1px solid ${c.border}` }}>
          <span className="brand-text" style={{ fontFamily: 'var(--font-display), serif', fontStyle: 'normal',
            fontSize: '1.25rem', color: '#7d590f', display: 'block' }}>Arrange Marriage</span>
          <span className="brand-text" style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem',
            letterSpacing: '0', textTransform: 'none', color: '#545a6e' }}>Admin Panel</span>
        </div>
        <nav style={{ flex: 1, padding: '0.75rem 0' }}>
          {visibleTabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%',
                padding: '0.7rem 1.25rem', border: 'none', cursor: 'pointer',
                borderLeft: `2px solid ${tab === t.id ? c.gold : 'transparent'}`,
                background: tab === t.id ? 'rgba(201,168,76,0.06)' : 'transparent',
                color: tab === t.id ? '#7d590f' : '#545a6e',
                fontFamily: 'var(--font-text), sans-serif', fontSize: '0.82rem', fontWeight: 500,
                transition: 'all 0.15s', textAlign: 'left' }}>
              <span style={{ fontSize: '1rem', width: 18, textAlign: 'center', flexShrink: 0 }}>{t.icon}</span>
              <span className="nav-label" style={{ flex: 1 }}>{t.label}</span>
              {t.id === 'id_verification' && idDocs.length > 0 && (
                <span className="nav-label" style={{ minWidth: 20, height: 20, borderRadius: '50%', background: '#f59e0b', color: '#17264d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8125rem', fontWeight: 700, flexShrink: 0 }}>
                  {idDocs.length}
                </span>
              )}
              {t.id === 'tickets' && stats.openTickets > 0 && (
                <span className="nav-label" style={{ minWidth: 20, height: 20, borderRadius: '50%', background: '#3b82f6', color: '#1d2236', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8125rem', fontWeight: 700, flexShrink: 0 }}>
                  {stats.openTickets}
                </span>
              )}
              {t.id === 'reports' && stats.openReports > 0 && (
                <span className="nav-label" style={{ minWidth: 20, height: 20, borderRadius: '50%', background: '#ef4444', color: '#1d2236', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8125rem', fontWeight: 700, flexShrink: 0 }}>
                  {stats.openReports}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div style={{ padding: '1rem 1.25rem', borderTop: `1px solid ${c.border}`, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <a href="/discover" style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem',
            color: '#545a6e', textDecoration: 'none', letterSpacing: '0' }}>← Back to app</a>
          <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#b3261e', letterSpacing: '0' }}>
            <span>⎋</span> <span className="nav-label">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="admin-main" style={{ marginLeft: 220, flex: 1, padding: '2rem 2.5rem', minWidth: 0 }}>

        {/* ── DASHBOARD ── */}
        {tab === 'dashboard' && (
          <div>
            {sectionTitle('Dashboard')}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
              <StatCard icon="" label="Total Members"      value={stats.totalMembers}      sub="completed onboarding" />
              <StatCard icon="" label="New This Week"       value={stats.newThisWeek}       sub="joined last 7 days" />
              {adminRole === 'owner' && <StatCard icon="" label="Paid Subscribers"    value={stats.activeSubscribers} sub="starter + standard" />}
              <StatCard icon="" label="Reveals Today"       value={stats.revealsToday}      sub="face photos seen" />
              <StatCard icon="" label="Pending Meetings"    value={stats.pendingMeetings}   sub="awaiting response" />
              <StatCard icon="" label="ID Pending"          value={idDocs.length}           sub="awaiting verification" />
              <StatCard icon="" label="Open Tickets"       value={stats.openTickets}        sub="contact form messages" />
            </div>

            {/* Recent members */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1d2236',
                margin: '0 0 1rem' }}>Recent Members</h3>
              <div style={{ overflowX: 'auto', border: `1px solid ${c.border2}`, borderRadius: 6 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>{['Profile ID','Name','Age','Location','Plan','Joined'].map(h => <th key={h} style={th}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {members.filter(m => m.onboarding_complete).slice(0, 10).map((m: any) => (
                      <tr key={m.id} className="admin-row">
                        <td style={{ ...td, fontFamily: '"Courier New", monospace', color: '#7d590f', fontSize: '0.8125rem', letterSpacing: '0' }}>AM-{(m.id as string).slice(0, 8).toUpperCase()}</td>
                        <td style={td}>{m.full_name ?? '—'}</td>
                        <td style={td}>{m.age ?? '—'}</td>
                        <td style={td}>{[m.city, m.country].filter(Boolean).join(', ') || '—'}</td>
                        <td style={td}>{planBadge(m.plan ?? 'free')}</td>
                        <td style={td}>{fmt(m.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── MEMBERS ── */}
        {tab === 'members' && (
          <div>
            {sectionTitle('Members', members.filter((m: any) => m.onboarding_complete).length)}
            <div style={{ overflowX: 'auto', border: `1px solid ${c.border2}`, borderRadius: 6 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>{['Profile ID','Name','Age','Gender','Location','Religion','Plan','Phone','Joined','Status','Notes','Actions'].map(h => <th key={h} style={th}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {members.filter((m: any) => m.onboarding_complete && !deletedIds.has(m.id as string)).map((m: any) => {
                    const row = crm[m.id as string] ?? { status: 'new', notes: '', open: false }
                    const statusColour: Record<string, string> = {
                      new:       c.text3,
                      active:    '#1b6e3c',
                      follow_up: '#7d590f',
                      matched:   c.gold,
                      inactive:  '#6b7280',
                    }
                    return (
                      <>
                        <tr key={m.id} className="admin-row">
                          <td style={{ ...td, fontFamily: '"Courier New", monospace', color: '#7d590f', fontSize: '0.8125rem', letterSpacing: '0' }}>AM-{(m.id as string).slice(0, 8).toUpperCase()}</td>
                          <td style={{ ...td, color: '#1d2236', fontWeight: 500 }}>
                            {m.full_name ?? '—'}
                            {suspendedIds.has(m.id as string) && <span style={{ marginLeft: '0.4rem', fontSize: '0.8125rem', fontFamily: 'var(--font-text), sans-serif', fontWeight: 700, color: '#b3261e' }}>Suspended</span>}
                          </td>
                          <td style={td}>{m.age ?? '—'}</td>
                          <td style={td}>{m.gender ?? '—'}</td>
                          <td style={td}>{[m.city, m.country].filter(Boolean).join(', ') || '—'}</td>
                          <td style={td}>{m.religion ?? '—'}</td>
                          <td style={td}>{planBadge(m.plan ?? 'free')}</td>
                          <td style={td}>
                            <span style={{ color: m.phone ? '#1b6e3c' : '#545a6e', fontSize: '0.8125rem' }}>
                              {m.phone ? '✓ ' + m.phone : '—'}
                            </span>
                          </td>
                          <td style={td}>{fmt(m.created_at)}</td>
                          <td style={td}>
                            <select
                              value={row.status}
                              onChange={e => handleCrmStatus(m.id as string, e.target.value)}
                              style={{ background: '#f2f5fa', border: `1px solid ${statusColour[row.status] ?? c.border}`, color: statusColour[row.status] ?? '#545a6e', borderRadius: 4, fontSize: '0.8125rem', fontFamily: 'var(--font-text), sans-serif', fontWeight: 700, padding: '0.25rem 0.4rem', cursor: 'pointer', outline: 'none' }}>
                              <option value="new">New</option>
                              <option value="active">Active</option>
                              <option value="follow_up">Follow Up</option>
                              <option value="matched">Matched ✓</option>
                              <option value="inactive">Inactive</option>
                            </select>
                          </td>
                          <td style={td}>
                            <button
                              onClick={() => setCrm(d => ({ ...d, [m.id as string]: { ...d[m.id as string], open: !row.open } }))}
                              style={{ background: row.notes ? 'rgba(201,168,76,0.15)' : '#f2f5fa', border: `1px solid ${row.notes ? c.border : '#dce1ec'}`, borderRadius: 4, color: row.notes ? '#7d590f' : '#545a6e', cursor: 'pointer', fontSize: '0.8125rem', padding: '0.25rem 0.55rem', fontFamily: 'var(--font-text), sans-serif' }}>
                              {row.open ? '▲ hide' : row.notes ? 'note' : '+ note'}
                            </button>
                          </td>
                          <td style={td}>
                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                              <button onClick={() => toggleEdit(m)}
                                style={{ background: editOpen[m.id as string] ? 'rgba(201,168,76,0.15)' : '#f2f5fa', border: `1px solid ${editOpen[m.id as string] ? c.border : '#dce1ec'}`, borderRadius: 4, color: editOpen[m.id as string] ? '#7d590f' : '#545a6e', cursor: 'pointer', fontSize: '0.8125rem', padding: '0.25rem 0.55rem', fontFamily: 'var(--font-text), sans-serif' }}>
                                Edit
                              </button>
                              {adminRole === 'owner' && (
                                <button onClick={() => handleDelete(m.id as string, m.full_name as string)} disabled={!!deleting[m.id as string]}
                                  style={{ background: 'rgba(158,42,43,0.1)', border: '1px solid #dce1ec', borderRadius: 4, color: '#b3261e', cursor: deleting[m.id as string] ? 'default' : 'pointer', fontSize: '0.8125rem', padding: '0.25rem 0.55rem', fontFamily: 'var(--font-text), sans-serif', opacity: deleting[m.id as string] ? 0.6 : 1 }}>
                                  {deleting[m.id as string] ? 'Deleting…' : 'Delete'}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                        {row.open && (
                          <tr key={`notes-${m.id}`} style={{ background: '#f2f5fa' }}>
                            <td colSpan={12} style={{ padding: '0.6rem 1rem 0.75rem' }}>
                              <textarea
                                defaultValue={row.notes}
                                onBlur={e => {
                                  setCrm(d => ({ ...d, [m.id as string]: { ...d[m.id as string], notes: e.target.value } }))
                                  handleCrmNoteBlur(m.id as string, e.target.value)
                                }}
                                placeholder="Add a note about this member — follow-up reminders, conversation history, anything relevant…"
                                rows={2}
                                style={{ width: '100%', background: '#f2f5fa', border: `1px solid ${c.border}`, color: '#1d2236', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.82rem', lineHeight: 1.6, padding: '0.5rem 0.75rem', borderRadius: 4, resize: 'vertical', outline: 'none', boxSizing: 'border-box' }}
                              />
                              <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#545a6e', margin: '0.3rem 0 0' }}>Auto-saves when you click away</p>
                            </td>
                          </tr>
                        )}
                        {editOpen[m.id as string] && (() => {
                          const f = editForm[m.id as string] ?? {}
                          const fld = (key: string, label: string, placeholder = '') => (
                            <div key={key}>
                              <label style={{ display: 'block', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: '#545a6e', marginBottom: '0.25rem' }}>{label}</label>
                              <input value={f[key] ?? ''} placeholder={placeholder}
                                onChange={e => setEditForm(ef => ({ ...ef, [m.id as string]: { ...ef[m.id as string], [key]: e.target.value } }))}
                                style={{ width: '100%', background: '#f2f5fa', border: `1px solid ${c.border}`, color: '#1d2236', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', padding: '0.4rem 0.55rem', borderRadius: 4, outline: 'none', boxSizing: 'border-box' }} />
                            </div>
                          )
                          return (
                            <tr key={`edit-${m.id}`} style={{ background: 'rgba(201,168,76,0.04)' }}>
                              <td colSpan={12} style={{ padding: '0.9rem 1rem' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.6rem', marginBottom: '0.75rem' }}>
                                  {fld('full_name', 'Full Name')}
                                  {fld('age', 'Age')}
                                  {fld('gender', 'Gender', 'Man / Woman / Other')}
                                  {fld('city', 'City')}
                                  {fld('country', 'Country')}
                                  {fld('religion', 'Religion')}
                                  {fld('caste', 'Caste')}
                                  {fld('mother_tongue', 'Mother Tongue')}
                                  {fld('education', 'Education')}
                                  {fld('occupation', 'Occupation')}
                                  {fld('phone', 'Phone')}
                                  {fld('marital_status', 'Marital Status')}
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                  <button onClick={() => handleSaveEdit(m.id as string)} disabled={!!editSaving[m.id as string]}
                                    style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', padding: '0.4rem 0.9rem', borderRadius: 4, border: 'none', background: '#17264d', color: '#fff', cursor: editSaving[m.id as string] ? 'default' : 'pointer', opacity: editSaving[m.id as string] ? 0.7 : 1 }}>
                                    {editSaving[m.id as string] ? 'Saving…' : 'Save Changes'}
                                  </button>
                                  <button onClick={() => setEditOpen(o => ({ ...o, [m.id as string]: false }))}
                                    style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0', textTransform: 'none', padding: '0.4rem 0.9rem', borderRadius: 4, border: `1px solid ${c.border}`, background: 'transparent', color: '#545a6e', cursor: 'pointer' }}>
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )
                        })()}
                      </>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── CRM ── */}
        {tab === 'crm' && (() => {
          const crmStatuses = [
            { key: 'all',       label: 'All',        color: '#545a6e' },
            { key: 'follow_up', label: 'Follow Up',  color: '#7d590f' },
            { key: 'new',       label: 'New',        color: '#545a6e' },
            { key: 'active',    label: 'Active',     color: '#1b6e3c' },
            { key: 'matched',   label: 'Matched',    color: '#7d590f' },
            { key: 'inactive',  label: 'Inactive',   color: '#545a6e' },
          ]
          const statusColour: Record<string, string> = {
            new: c.text3, active: '#1b6e3c', follow_up: '#7d590f', matched: c.gold, inactive: '#6b7280',
          }
          const completedMembers = members.filter((m: any) => m.onboarding_complete)
          const statusCounts: Record<string, number> = { new: 0, active: 0, follow_up: 0, matched: 0, inactive: 0 }
          for (const m of completedMembers) {
            const s = (crm[m.id as string]?.status) ?? 'new'
            statusCounts[s] = (statusCounts[s] ?? 0) + 1
          }
          const filtered = crmFilter === 'all'
            ? completedMembers
            : completedMembers.filter((m: any) => (crm[m.id as string]?.status ?? 'new') === crmFilter)
          const sorted = [...filtered].sort((a: any, b: any) => {
            const order: Record<string, number> = { follow_up: 0, active: 1, new: 2, matched: 3, inactive: 4 }
            return (order[crm[a.id as string]?.status ?? 'new'] ?? 2) - (order[crm[b.id as string]?.status ?? 'new'] ?? 2)
          })
          return (
            <div>
              {sectionTitle('CRM — Member Pipeline')}

              {/* Status summary */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.75rem' }}>
                {[
                  { key: 'follow_up', label: 'Follow Up',  color: '#7d590f', icon: '' },
                  { key: 'active',    label: 'Active',     color: '#1b6e3c', icon: '' },
                  { key: 'new',       label: 'New',        color: '#545a6e',   icon: '' },
                  { key: 'matched',   label: 'Matched',    color: '#7d590f',    icon: '' },
                  { key: 'inactive',  label: 'Inactive',   color: '#545a6e', icon: '' },
                ].map(({ key, label, color, icon }) => (
                  <div key={key} onClick={() => setCrmFilter(key === crmFilter ? 'all' : key)}
                    style={{ background: crmFilter === key ? `${color}18` : '#fff', border: `1px solid ${crmFilter === key ? color : c.border2}`, borderRadius: 8, padding: '0.9rem 1rem', cursor: 'pointer', transition: 'all 0.15s' }}>
                    <div style={{ fontSize: '1.1rem', marginBottom: '0.3rem' }}>{icon}</div>
                    <div style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', textTransform: 'none', color: '#545a6e', marginBottom: '0.15rem' }}>{label}</div>
                    <div style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.8rem', fontWeight: 700, color, lineHeight: 1 }}>{statusCounts[key] ?? 0}</div>
                  </div>
                ))}
              </div>

              {/* Filter bar */}
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                {crmStatuses.map(s => (
                  <button key={s.key} onClick={() => setCrmFilter(s.key)}
                    style={{ padding: '0.35rem 0.9rem', borderRadius: 20, border: `1px solid ${crmFilter === s.key ? s.color : c.border2}`, background: crmFilter === s.key ? `${s.color}18` : 'transparent', color: crmFilter === s.key ? s.color : '#545a6e', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer', letterSpacing: '0', transition: 'all 0.15s' }}>
                    {s.label} {s.key !== 'all' && `(${statusCounts[s.key] ?? 0})`}
                  </button>
                ))}
              </div>

              {/* Member cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {sorted.map((m: any) => {
                  const row = crm[m.id as string] ?? { status: 'new', notes: '', open: false }
                  const isFollowUp = row.status === 'follow_up'
                  return (
                    <div key={m.id} style={{ background: isFollowUp ? 'rgba(251,191,36,0.05)' : '#fff', border: `1px solid ${isFollowUp ? '#dce1ec' : c.border2}`, borderRadius: 6, overflow: 'hidden' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem', flexWrap: 'wrap' }}>
                        <div style={{ fontFamily: '"Courier New", monospace', color: '#7d590f', fontSize: '0.8125rem', letterSpacing: '0', flexShrink: 0 }}>
                          AM-{(m.id as string).slice(0, 8).toUpperCase()}
                        </div>
                        <div style={{ flex: 1, minWidth: 120 }}>
                          <div style={{ fontFamily: 'var(--font-display), serif', fontSize: '0.95rem', color: '#1d2236', fontWeight: 600 }}>
                            {m.full_name ?? '—'}
                            {suspendedIds.has(m.id as string) && <span style={{ marginLeft: '0.5rem', fontSize: '0.8125rem', fontFamily: 'var(--font-text), sans-serif', fontWeight: 700, color: '#b3261e' }}>Suspended</span>}
                          </div>
                          <div style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#545a6e', marginTop: '0.1rem' }}>
                            {[m.age && `${m.age}y`, m.gender, m.city, m.religion].filter(Boolean).join(' · ')}
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          {m.phone && <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#1b6e3c' }}>{m.phone}</span>}
                          {planBadge(m.plan ?? 'free')}
                          <select
                            value={row.status}
                            onChange={e => handleCrmStatus(m.id as string, e.target.value)}
                            style={{ background: '#f2f5fa', border: `1px solid ${statusColour[row.status] ?? c.border}`, color: statusColour[row.status] ?? '#545a6e', borderRadius: 4, fontSize: '0.8125rem', fontFamily: 'var(--font-text), sans-serif', fontWeight: 700, padding: '0.25rem 0.4rem', cursor: 'pointer', outline: 'none' }}>
                            <option value="new">New</option>
                            <option value="active">Active</option>
                            <option value="follow_up">Follow Up</option>
                            <option value="matched">Matched ✓</option>
                            <option value="inactive">Inactive</option>
                          </select>
                          <button
                            onClick={() => setCrm(d => ({ ...d, [m.id as string]: { ...d[m.id as string], open: !row.open } }))}
                            style={{ background: row.notes ? 'rgba(201,168,76,0.15)' : '#f2f5fa', border: `1px solid ${row.notes ? c.border : '#dce1ec'}`, borderRadius: 4, color: row.notes ? '#7d590f' : '#545a6e', cursor: 'pointer', fontSize: '0.8125rem', padding: '0.25rem 0.55rem', fontFamily: 'var(--font-text), sans-serif' }}>
                            {row.open ? '▲' : row.notes ? 'note' : '+ note'}
                          </button>
                        </div>
                      </div>
                      {row.open && (
                        <div style={{ padding: '0.5rem 1rem 0.75rem', background: '#f2f5fa' }}>
                          <textarea
                            defaultValue={row.notes}
                            onBlur={e => {
                              setCrm(d => ({ ...d, [m.id as string]: { ...d[m.id as string], notes: e.target.value } }))
                              handleCrmNoteBlur(m.id as string, e.target.value)
                            }}
                            placeholder="Follow-up reminders, conversation history, anything relevant…"
                            rows={2}
                            style={{ width: '100%', background: '#f2f5fa', border: `1px solid ${c.border}`, color: '#1d2236', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.82rem', lineHeight: 1.6, padding: '0.5rem 0.75rem', borderRadius: 4, resize: 'vertical', outline: 'none', boxSizing: 'border-box' }}
                          />
                          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#545a6e', margin: '0.25rem 0 0' }}>Auto-saves when you click away</p>
                        </div>
                      )}
                    </div>
                  )
                })}
                {sorted.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '3rem', background: '#fff', border: `1px solid ${c.border2}`, borderRadius: 8 }}>
                    <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.85rem', color: '#545a6e', margin: 0 }}>No members in this category</p>
                  </div>
                )}
              </div>
            </div>
          )
        })()}

        {/* ── TICKETS ── */}
        {tab === 'tickets' && (() => {
          const ticketStatuses = [
            { key: 'open',        label: 'Open',        color: '#1d4ed8' },
            { key: 'in_progress', label: 'In Progress', color: '#7d590f' },
            { key: 'resolved',    label: 'Resolved',    color: '#1b6e3c' },
          ]
          const allTickets = ticketFilter === 'all'
            ? ticketsProp
            : ticketsProp.filter(t => (ticketUi[t.id as string]?.status ?? 'open') === ticketFilter)
          const openCount     = ticketsProp.filter(t => (ticketUi[t.id as string]?.status ?? 'open') === 'open').length
          const progressCount = ticketsProp.filter(t => (ticketUi[t.id as string]?.status ?? 'open') === 'in_progress').length
          const resolvedCount = ticketsProp.filter(t => (ticketUi[t.id as string]?.status ?? 'open') === 'resolved').length

          const ticketStatusColor: Record<string, string> = {
            open: '#3b82f6', in_progress: '#7d590f', resolved: '#1b6e3c',
          }

          return (
            <div>
              {sectionTitle('Support Tickets', ticketsProp.length)}

              {/* Summary */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
                {[
                  { key: 'open',        label: 'Open',        count: openCount,     color: '#1d4ed8', icon: '' },
                  { key: 'in_progress', label: 'In Progress', count: progressCount, color: '#7d590f', icon: '' },
                  { key: 'resolved',    label: 'Resolved',    count: resolvedCount, color: '#1b6e3c', icon: '' },
                ].map(({ key, label, count, color, icon }) => (
                  <div key={key} onClick={() => setTicketFilter(key === ticketFilter ? 'all' : key)}
                    style={{ background: ticketFilter === key ? `${color}18` : '#fff', border: `1px solid ${ticketFilter === key ? color : c.border2}`, borderRadius: 8, padding: '1rem', cursor: 'pointer', transition: 'all 0.15s' }}>
                    <div style={{ fontSize: '1.2rem', marginBottom: '0.3rem' }}>{icon}</div>
                    <div style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', textTransform: 'none', color: '#545a6e' }}>{label}</div>
                    <div style={{ fontFamily: 'var(--font-display), serif', fontSize: '2rem', fontWeight: 700, color, lineHeight: 1.1 }}>{count}</div>
                  </div>
                ))}
              </div>

              {/* Filter bar */}
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                <button onClick={() => setTicketFilter('all')}
                  style={{ padding: '0.35rem 0.9rem', borderRadius: 20, border: `1px solid ${ticketFilter === 'all' ? c.text2 : c.border2}`, background: ticketFilter === 'all' ? 'rgba(232,227,216,0.08)' : 'transparent', color: ticketFilter === 'all' ? '#545a6e' : '#545a6e', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer', letterSpacing: '0' }}>
                  All ({ticketsProp.length})
                </button>
                {ticketStatuses.map(s => (
                  <button key={s.key} onClick={() => setTicketFilter(s.key)}
                    style={{ padding: '0.35rem 0.9rem', borderRadius: 20, border: `1px solid ${ticketFilter === s.key ? s.color : c.border2}`, background: ticketFilter === s.key ? `${s.color}18` : 'transparent', color: ticketFilter === s.key ? s.color : '#545a6e', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer', letterSpacing: '0', transition: 'all 0.15s' }}>
                    {s.label}
                  </button>
                ))}
              </div>

              {/* Ticket list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {allTickets.map((t: any) => {
                  const ui = ticketUi[t.id as string] ?? { status: 'open', notes: '', open: false }
                  const statusColor = ticketStatusColor[ui.status] ?? '#3b82f6'
                  return (
                    <div key={t.id} style={{ background: '#fff', border: `1px solid ${ui.status === 'resolved' ? c.border2 : `${statusColor}30`}`, borderRadius: 8, overflow: 'hidden', opacity: ui.status === 'resolved' ? 0.65 : 1 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '0.9rem 1rem', cursor: 'pointer' }}
                        onClick={() => setTicketUi(d => ({ ...d, [t.id as string]: { ...d[t.id as string], open: !ui.open } }))}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                            <span style={{ fontFamily: 'var(--font-display), serif', fontSize: '0.95rem', color: '#1d2236', fontWeight: 600 }}>{t.name}</span>
                            <a href={`mailto:${t.email}`} onClick={e => e.stopPropagation()}
                              style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#1d4ed8', textDecoration: 'none' }}>{t.email}</a>
                          </div>
                          <div style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', color: '#545a6e', fontWeight: 500, marginBottom: '0.25rem' }}>
                            {t.subject || 'General Enquiry'}
                          </div>
                          <div style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#545a6e' }}>
                            {new Date(t.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                          <select
                            value={ui.status}
                            onClick={e => e.stopPropagation()}
                            onChange={e => { e.stopPropagation(); handleTicketStatus(t.id as string, e.target.value) }}
                            style={{ background: '#f2f5fa', border: `1px solid ${statusColor}`, color: statusColor, borderRadius: 4, fontSize: '0.8125rem', fontFamily: 'var(--font-text), sans-serif', fontWeight: 700, padding: '0.25rem 0.4rem', cursor: 'pointer', outline: 'none' }}>
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                          </select>
                          <span style={{ color: '#545a6e', fontSize: '0.8125rem' }}>{ui.open ? '▲' : '▼'}</span>
                        </div>
                      </div>

                      {ui.open && (
                        <div style={{ borderTop: `1px solid ${c.border2}`, padding: '0.9rem 1rem' }}>
                          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.82rem', color: '#545a6e', lineHeight: 1.8, whiteSpace: 'pre-wrap', margin: '0 0 1rem', background: '#f2f5fa', padding: '0.75rem', borderRadius: 4 }}>
                            {t.message}
                          </p>
                          <div style={{ marginBottom: '0.25rem' }}>
                            <label style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', textTransform: 'none', color: '#545a6e' }}>Admin Notes</label>
                          </div>
                          <textarea
                            defaultValue={ui.notes}
                            onBlur={e => {
                              setTicketUi(d => ({ ...d, [t.id as string]: { ...d[t.id as string], notes: e.target.value } }))
                              handleTicketNoteBlur(t.id as string, e.target.value)
                            }}
                            placeholder="Internal notes — follow-up actions, resolution steps, context…"
                            rows={2}
                            style={{ width: '100%', background: '#f2f5fa', border: `1px solid ${c.border}`, color: '#1d2236', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.82rem', lineHeight: 1.6, padding: '0.5rem 0.75rem', borderRadius: 4, resize: 'vertical', outline: 'none', boxSizing: 'border-box' }}
                          />
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.4rem' }}>
                            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#545a6e', margin: 0 }}>Auto-saves when you click away</p>
                            <a href={`mailto:${t.email}?subject=Re: ${encodeURIComponent(t.subject || 'Your enquiry')}`}
                              style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#7d590f', textDecoration: 'none', padding: '0.3rem 0.75rem', border: `1px solid ${c.border}`, borderRadius: 4 }}>
                              Reply by email ↗
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
                {allTickets.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#fff', border: `1px solid ${c.border2}`, borderRadius: 8 }}>
                    <p style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1d2236', margin: '0 0 0.4rem' }}>
                      {ticketFilter === 'open' ? 'No open tickets' : 'Nothing here'}
                    </p>
                    <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', color: '#545a6e', margin: 0 }}>Contact form submissions will appear here.</p>
                  </div>
                )}
              </div>
            </div>
          )
        })()}

        {/* ── REPORTS ── */}
        {tab === 'reports' && (() => {
          const filteredReports = reportFilter === 'all'
            ? reportsProp
            : reportsProp.filter(r => (reportUi[r.id as string]?.status ?? 'open') === reportFilter)
          const openCount       = reportsProp.filter(r => (reportUi[r.id as string]?.status ?? 'open') === 'open').length
          const reviewingCount  = reportsProp.filter(r => (reportUi[r.id as string]?.status ?? 'open') === 'reviewing').length
          const resolvedCount   = reportsProp.filter(r => (reportUi[r.id as string]?.status ?? 'open') === 'resolved').length
          return (
            <div>
              {sectionTitle('Profile Reports', reportsProp.length)}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                {[
                  { label: 'Open',      count: openCount,      color: '#ef4444' },
                  { label: 'Reviewing', count: reviewingCount, color: '#7d590f' },
                  { label: 'Resolved',  count: resolvedCount,  color: '#1b6e3c' },
                ].map(s => (
                  <div key={s.label} style={{ background: '#fff', border: `1px solid ${c.border2}`, borderRadius: 8, padding: '1rem', textAlign: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.8rem', fontWeight: 700, color: s.color }}>{s.count}</div>
                    <div style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', textTransform: 'none', color: '#545a6e', marginTop: '0.25rem' }}>{s.label}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                {['open', 'reviewing', 'resolved', 'all'].map(f => (
                  <button key={f} onClick={() => setReportFilter(f)}
                    style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', padding: '0.4rem 0.9rem', borderRadius: 20, border: `1px solid ${reportFilter === f ? c.gold : c.border2}`, background: reportFilter === f ? 'rgba(201,168,76,0.12)' : 'transparent', color: reportFilter === f ? '#7d590f' : '#545a6e', cursor: 'pointer' }}>
                    {f === 'all' ? `All (${reportsProp.length})` : f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {filteredReports.map((r: any) => {
                  const ui = reportUi[r.id] ?? { status: r.status ?? 'open', notes: r.admin_notes ?? '', open: false }
                  return (
                    <div key={r.id} style={{ background: '#fff', border: `1px solid ${c.border2}`, borderRadius: 8, overflow: 'hidden' }}>
                      <div style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap', cursor: 'pointer' }}
                        onClick={() => setReportUi(d => ({ ...d, [r.id]: { ...d[r.id], open: !d[r.id]?.open } }))}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
                            <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: '#b3261e', background: 'rgba(248,113,113,0.1)', border: '1px solid #dce1ec', padding: '0.15rem 0.5rem', borderRadius: 4 }}>
                              {r.reason}
                            </span>
                            <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#545a6e' }}>{fmt(r.created_at)}</span>
                          </div>
                          <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#545a6e', margin: 0 }}>
                            <strong style={{ color: '#1d2236' }}>{r.reporter_name}</strong> reported <strong style={{ color: '#1d2236' }}>{r.reported_name}</strong>
                            {suspendedIds.has(r.reported_id as string) && <span style={{ marginLeft: '0.5rem', fontSize: '0.8125rem', fontWeight: 700, color: '#b3261e' }}>Suspended</span>}
                          </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                          <select value={ui.status} onClick={e => e.stopPropagation()} onChange={e => handleReportStatus(r.id, e.target.value)}
                            style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', background: '#fff', border: `1px solid ${c.border}`, color: '#7d590f', borderRadius: 4, padding: '0.3rem 0.5rem', cursor: 'pointer' }}>
                            <option value="open">Open</option>
                            <option value="reviewing">Reviewing</option>
                            <option value="resolved">Resolved</option>
                          </select>
                          <span style={{ color: '#545a6e', fontSize: '0.8125rem' }}>{ui.open ? '▲' : '▼'}</span>
                        </div>
                      </div>
                      {ui.open && (
                        <div style={{ borderTop: `1px solid ${c.border2}`, padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                          {r.details && (
                            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem', color: '#545a6e', margin: 0, fontStyle: 'normal', lineHeight: 1.7 }}>
                              &ldquo;{r.details}&rdquo;
                            </p>
                          )}
                          <div>
                            <label style={{ display: 'block', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', color: '#545a6e', marginBottom: '0.35rem' }}>Admin Notes</label>
                            <textarea defaultValue={ui.notes} rows={2}
                              onBlur={e => handleReportNoteBlur(r.id, e.target.value)}
                              placeholder="Add internal notes…"
                              style={{ width: '100%', background: '#fff', border: `1px solid ${c.border}`, borderRadius: 6, color: '#1d2236', fontFamily: 'var(--font-text), sans-serif', fontSize: '1rem', padding: '0.5rem 0.75rem', resize: 'vertical', outline: 'none', boxSizing: 'border-box' }} />
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <a href={`/admin?tab=members`} target="_blank" rel="noopener noreferrer"
                              style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', padding: '0.4rem 0.9rem', borderRadius: 4, border: `1px solid ${c.border}`, color: '#545a6e', textDecoration: 'none', background: 'transparent' }}>
                              View in Members
                            </a>
                            {suspendedIds.has(r.reported_id as string) ? (
                              <button onClick={() => handleSuspend(r.reported_id as string, false)}
                                style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', padding: '0.4rem 0.9rem', borderRadius: 4, border: '1px solid rgba(74,222,128,0.4)', color: '#1b6e3c', background: 'rgba(74,222,128,0.08)', cursor: 'pointer' }}>
                                ✓ Unsuspend Member
                              </button>
                            ) : (
                              <button onClick={() => handleSuspend(r.reported_id as string, true)}
                                style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', padding: '0.4rem 0.9rem', borderRadius: 4, border: '1px solid #dce1ec', color: '#b3261e', background: 'rgba(248,113,113,0.08)', cursor: 'pointer' }}>
                                Suspend Member
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
                {filteredReports.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#fff', border: `1px solid ${c.border2}`, borderRadius: 8 }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}></div>
                    <p style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1d2236', margin: '0 0 0.4rem' }}>
                      {reportFilter === 'open' ? 'No open reports' : 'Nothing here'}
                    </p>
                    <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', color: '#545a6e', margin: 0 }}>Member profile reports will appear here.</p>
                  </div>
                )}
              </div>
            </div>
          )
        })()}

        {/* ── MEETINGS ── */}
        {tab === 'meetings' && (
          <div>
            {sectionTitle('Video Meetings', meetings.length)}
            <div style={{ overflowX: 'auto', border: `1px solid ${c.border2}`, borderRadius: 6, marginBottom: '2.5rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>{['Requester','Recipient','Status','Date','Time','Requested'].map(h => <th key={h} style={th}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {meetings.map((m: any) => (
                    <tr key={m.id} className="admin-row">
                      <td style={{ ...td, color: '#1d2236' }}>{m.requester_name}</td>
                      <td style={{ ...td, color: '#1d2236' }}>{m.recipient_name}</td>
                      <td style={td}>{statusBadge(m.status)}</td>
                      <td style={td}>{m.preferred_date ? fmt(m.preferred_date) : '—'}</td>
                      <td style={td}>{m.preferred_time ?? '—'}</td>
                      <td style={td}>{fmt(m.created_at)}</td>
                    </tr>
                  ))}
                  {meetings.length === 0 && (
                    <tr><td colSpan={6} style={{ ...td, textAlign: 'center', color: '#545a6e', padding: '2rem' }}>No meetings yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Meeting ratings — visible to admin only */}
            <h3 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1d2236', margin: '0 0 0.5rem' }}>
              Member Ratings
            </h3>
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#545a6e', margin: '0 0 1rem', lineHeight: 1.6 }}>
              Submitted privately by members after their meeting concluded. Not visible to other members.
            </p>
            {ratings.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', background: '#fff', border: `1px solid ${c.border2}`, borderRadius: 6 }}>
                <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', color: '#545a6e', margin: 0 }}>No ratings submitted yet</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto', border: `1px solid ${c.border2}`, borderRadius: 6 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>{['Rated by','Meeting','Meeting Date','Rating','Submitted'].map(h => <th key={h} style={th}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {(ratings as any[]).map(r => (
                      <tr key={r.id} className="admin-row">
                        <td style={{ ...td, color: '#1d2236' }}>{r.rater_name}</td>
                        <td style={td}>{r.meeting_requester} ↔ {r.meeting_recipient}</td>
                        <td style={td}>{r.meeting_date ? fmt(r.meeting_date) : '—'}</td>
                        <td style={td}>
                          <span style={{ color: '#7d590f', fontSize: '1rem', letterSpacing: '0' }}>
                            {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                          </span>
                          <span style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#545a6e', marginLeft: '0.4rem' }}>
                            ({r.rating}/5)
                          </span>
                        </td>
                        <td style={td}>{fmt(r.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── REVEALS ── */}
        {tab === 'reveals' && (
          <div>
            {sectionTitle('Photo Reveals', reveals.length)}
            <div style={{ overflowX: 'auto', border: `1px solid ${c.border2}`, borderRadius: 6 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>{['Viewer','Profile Revealed','Date & Time'].map(h => <th key={h} style={th}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {reveals.map((r: any) => (
                    <tr key={r.id} className="admin-row">
                      <td style={{ ...td, color: '#1d2236' }}>{r.viewer_name}</td>
                      <td style={{ ...td, color: '#1d2236' }}>{r.viewed_name}</td>
                      <td style={td}>
                        {new Date(r.revealed_at).toLocaleString('en-GB', {
                          day: 'numeric', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                  {reveals.length === 0 && (
                    <tr><td colSpan={3} style={{ ...td, textAlign: 'center', color: '#545a6e', padding: '2rem' }}>No reveals yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── ID VERIFICATION ── */}
        {tab === 'id_verification' && (
          <div>
            {sectionTitle('ID Verification', idDocs.length)}
            {idDocs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem 2rem', background: '#fff', border: `1px solid ${c.border2}`, borderRadius: 8 }}>
                <p style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.2rem', color: '#1d2236', margin: '0 0 0.4rem' }}>All clear</p>
                <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8rem', color: '#545a6e' }}>No pending ID verifications at this time.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {idDocs.map(doc => (
                  <div key={doc.id} style={{ background: '#fff', border: `1px solid ${c.border}`, borderRadius: 8, overflow: 'hidden' }}>
                    <div style={{ padding: '1.25rem 1.5rem', borderBottom: `1px solid ${c.border2}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                      <div>
                        <p style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1d2236', margin: '0 0 0.25rem' }}>{doc.full_name}</p>
                        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#545a6e', margin: 0, letterSpacing: '0' }}>
                          ID Country: <strong style={{ color: '#545a6e' }}>{doc.id_country}</strong> · Submitted: {fmt(doc.created_at)}
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleVerify(doc.id)} disabled={!!idAction[doc.id]}
                          style={{ padding: '0.5rem 1.25rem', background: 'rgba(46,125,82,0.2)', border: '1px solid #dce1ec', color: '#1b6e3c', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', borderRadius: 4, cursor: idAction[doc.id] ? 'default' : 'pointer', opacity: idAction[doc.id] ? 0.6 : 1 }}>
                          {idAction[doc.id] === 'verifying' ? 'Verifying…' : 'Verify'}
                        </button>
                        <button onClick={() => handleReject(doc.id)} disabled={!!idAction[doc.id]}
                          style={{ padding: '0.5rem 1.25rem', background: 'rgba(158,42,43,0.2)', border: '1px solid #dce1ec', color: '#b3261e', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0', textTransform: 'none', borderRadius: 4, cursor: idAction[doc.id] ? 'default' : 'pointer', opacity: idAction[doc.id] ? 0.6 : 1 }}>
                          {idAction[doc.id] === 'rejecting' ? 'Rejecting…' : 'Reject'}
                        </button>
                      </div>
                    </div>
                    {doc.doc_url ? (
                      <div style={{ padding: '1rem 1.5rem' }}>
                        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0', textTransform: 'none', color: '#545a6e', margin: '0 0 0.6rem' }}>ID Document</p>
                        <a href={doc.doc_url} target="_blank" rel="noopener noreferrer" style={{ display: 'block' }}>
                          <img src={doc.doc_url} alt="ID document" style={{ maxWidth: '480px', width: '100%', borderRadius: 4, border: `1px solid ${c.border2}`, display: 'block' }}
                            onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                        </a>
                        <a href={doc.doc_url} target="_blank" rel="noopener noreferrer"
                          style={{ display: 'inline-block', marginTop: '0.5rem', fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#7d590f', textDecoration: 'underline' }}>
                          Open in new tab ↗
                        </a>
                      </div>
                    ) : (
                      <div style={{ padding: '1rem 1.5rem' }}>
                        <p style={{ fontFamily: 'var(--font-text), sans-serif', fontStyle: 'normal', fontSize: '0.9rem', color: '#545a6e' }}>Document URL expired or unavailable. Reload the page to refresh.</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── SUBSCRIPTIONS ── */}
        {tab === 'subscriptions' && (
          <div>
            {sectionTitle('Subscriptions')}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
              {[
                { plan: 'free',     label: 'Free',     icon: '', color: '#545a6e' },
                { plan: 'starter',  label: 'Starter',  icon: '', color: '#7d590f'  },
                { plan: 'standard', label: 'Standard', icon: '', color: '#1b6e3c' },
              ].map(({ plan, label, icon, color }) => (
                <div key={plan} style={{ background: '#fff', border: `1px solid ${c.border}`, borderRadius: 8, padding: '1.5rem' }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{icon}</div>
                  <div style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', letterSpacing: '0',
                    textTransform: 'none', color: '#545a6e', marginBottom: '0.25rem' }}>{label}</div>
                  <div style={{ fontFamily: 'var(--font-display), serif', fontSize: '2.5rem',
                    fontWeight: 700, color, lineHeight: 1 }}>{planCounts[plan] ?? 0}</div>
                  <div style={{ fontSize: '0.8125rem', color: '#545a6e', marginTop: '0.3rem' }}>members</div>
                </div>
              ))}
            </div>

            <h3 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1d2236', margin: '0 0 1rem' }}>
              Member Plan Breakdown
            </h3>
            <div style={{ overflowX: 'auto', border: `1px solid ${c.border2}`, borderRadius: 6 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>{['Name','Location','Plan','Phone','Joined'].map(h => <th key={h} style={th}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {members.filter((m: any) => m.onboarding_complete).sort((a: any, b: any) => {
                    const order = { standard: 0, starter: 1, free: 2 }
                    return (order[a.plan as keyof typeof order] ?? 2) - (order[b.plan as keyof typeof order] ?? 2)
                  }).map((m: any) => (
                    <tr key={m.id} className="admin-row">
                      <td style={{ ...td, color: '#1d2236', fontWeight: 500 }}>{m.full_name ?? '—'}</td>
                      <td style={td}>{[m.city, m.country].filter(Boolean).join(', ') || '—'}</td>
                      <td style={td}>{planBadge(m.plan ?? 'free')}</td>
                      <td style={td}>
                        <span style={{ color: m.phone ? '#1b6e3c' : '#545a6e', fontSize: '0.8125rem' }}>
                          {m.phone ? '✓' : '—'}
                        </span>
                      </td>
                      <td style={td}>{fmt(m.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── ANALYTICS ── */}
        {tab === 'analytics' && (
          <div>
            {sectionTitle('Analytics')}

            {/* Platform Metrics */}
            <h3 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1d2236', margin: '0 0 1rem' }}>
              Platform Metrics — {new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
              <StatCard icon="" label="Free Members"       value={planCounts.free ?? 0}          sub="no subscription" />
              <StatCard icon="" label="Starter"             value={planCounts.starter ?? 0}       sub="₹350 / month" />
              <StatCard icon="" label="Standard"            value={planCounts.standard ?? 0}      sub="₹550 / month" />
              <StatCard icon="" label="Reveals This Month"  value={stats.revealsThisMonth}        sub="face photos seen" />
              <StatCard icon="" label="Meetings Requested"  value={stats.meetingsThisMonth}       sub="new this month" />
              <StatCard icon="" label="Meetings Accepted"   value={stats.meetingsBooked}          sub="all-time booked" />
              <StatCard icon=""  label="Reports Pending"     value={stats.openReports}             sub="awaiting action" />
              {stats.suspendedMembers > 0 && <StatCard icon="" label="Suspended"         value={stats.suspendedMembers}        sub="access blocked" />}
            </div>

            <h3 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1d2236', margin: '0 0 1rem' }}>
              Estimated Recurring Revenue
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginBottom: '0.75rem' }}>
              <StatCard icon="" label="Daily"   value={rupees(earnings.daily)} />
              <StatCard icon="" label="Weekly"  value={rupees(earnings.weekly)} />
              <StatCard icon="" label="Monthly" value={rupees(earnings.monthly)} />
              <StatCard icon="" label="Yearly"  value={rupees(earnings.yearly)} />
            </div>
            <p style={{ fontFamily: 'var(--font-text), sans-serif', fontSize: '0.8125rem', color: '#545a6e', margin: '0 0 2.5rem', lineHeight: 1.6 }}>
              Based on current active Starter (₹350/mo) and Standard (₹550/mo) subscribers, projected forward. Actual collections may vary with renewals and cancellations.
            </p>

            <h3 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1d2236', margin: '0 0 1rem' }}>
              Members by Location (City)
            </h3>
            <div style={{ background: '#fff', border: `1px solid ${c.border2}`, borderRadius: 8, padding: '1.25rem 1.5rem', marginBottom: '2.5rem' }}>
              <BarChart data={locationCounts} color={c.gold} />
            </div>

            <h3 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1d2236', margin: '0 0 1rem' }}>
              Members by Religion
            </h3>
            <div style={{ background: '#fff', border: `1px solid ${c.border2}`, borderRadius: 8, padding: '1.25rem 1.5rem', marginBottom: '2.5rem' }}>
              <BarChart data={religionCounts} color="#4ade80" />
            </div>

            <h3 style={{ fontFamily: 'var(--font-display), serif', fontSize: '1.1rem', color: '#1d2236', margin: '0 0 1rem' }}>
              Members by Caste
            </h3>
            <div style={{ background: '#fff', border: `1px solid ${c.border2}`, borderRadius: 8, padding: '1.25rem 1.5rem' }}>
              <BarChart data={casteCounts} color="#60a5fa" />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
