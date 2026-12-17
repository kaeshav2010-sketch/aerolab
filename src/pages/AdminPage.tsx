import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, Users, RefreshCw, AlertCircle, Sparkles, Activity, MessageSquare } from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/authStore'
import './AdminPage.css'

type UserRow = { email: string; name: string; firstSeenAt: string; lastSeenAt: string; loginCount: number; lastIp?: string; userAgent?: string }
type DescriptionRow = { id: string; createdAt: string; headline?: string; description?: string; highlights?: string[]; source?: string }
type ActivityRow = { id: string; email: string; name: string; type: string; detail: string; meta?: Record<string, unknown>; createdAt: string }
type HelpRow = { id: string; name?: string; email?: string; topic?: string; message?: string; answer?: string; source?: string; createdAt: string }

export default function AdminPage() {
  const { user } = useAuth()
  const [rows, setRows] = useState<UserRow[]>([])
  const [descriptions, setDescriptions] = useState<DescriptionRow[]>([])
  const [activity, setActivity] = useState<ActivityRow[]>([])
  const [helpRequests, setHelpRequests] = useState<HelpRow[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true); setError('')
    try {
      const [users, generated, act] = await Promise.all([api.adminUsers(), api.adminDescriptions(), api.adminActivity()])
      setRows(users.users || [])
      setDescriptions(generated.descriptions || [])
      setActivity(act.activity || [])
      setHelpRequests(act.helpRequests || [])
    } catch (e: any) {
      setError(e?.message || 'Failed to load creator data. Creator access required.')
    } finally { setLoading(false) }
  }

  useEffect(() => { void Promise.resolve().then(load) }, [])

  if (user?.role !== 'creator') {
    return (
      <div className="admin page-pad-top">
        <div className="container" style={{padding:'60px 0'}}>
          <div className="glass" style={{padding:28, maxWidth:720}}>
            <p className="eyebrow">Creator only</p>
            <h1 className="display" style={{fontSize:40, margin:'12px 0'}}>Access restricted</h1>
            <p style={{color:'var(--muted)'}}>This page is only for the AeroLab creator. Sign in with the creator account to see who has used this app.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="admin page-pad-top">
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow"><Shield size={14} style={{verticalAlign:'middle'}} /> Creator dashboard</p>
          <h1 className="display page-title">Who used <span className="text-accent">AeroLab</span></h1>
          <p className="page-lead">Private view for the creator. This list shows users who have verified and signed in.</p>
        </div>
      </section>
      <section className="section-pad" style={{paddingTop:32}}>
        <div className="container">
          <div className="admin-bar">
            <div className="admin-stat glass"><Users size={18} /><span><strong>{rows.length}</strong> users</span></div>
            <button className="btn btn-ghost" onClick={load} disabled={loading}><RefreshCw size={16} /> {loading ? 'Refreshing...' : 'Refresh'}</button>
          </div>
          {error && <div className="glass" style={{padding:14, marginBottom:16, color:'#ffb3b3', display:'flex', gap:8, alignItems:'center'}}><AlertCircle size={16} />{error}</div>}
          <div className="admin-table-wrap glass">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Logins</th>
                  <th>First seen</th>
                  <th>Last seen</th>
                  <th>Last IP</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <motion.tr key={r.email} initial={{opacity:0}} animate={{opacity:1}}>
                    <td>{r.name}</td>
                    <td>{r.email}</td>
                    <td>{r.loginCount}</td>
                    <td>{new Date(r.firstSeenAt).toLocaleString()}</td>
                    <td>{new Date(r.lastSeenAt).toLocaleString()}</td>
                    <td style={{opacity:.75}}>{r.lastIp || '—'}</td>
                  </motion.tr>
                ))}
                {!rows.length && !loading && (
                  <tr><td colSpan={6} style={{padding:24, color:'var(--muted)'}}>No users have signed in yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <p style={{marginTop:14, color:'var(--muted)', fontSize:13}}>Privacy note: this data is visible only to the creator account ({user.email}).</p>
        </div>
      </section>

      <section className="section-pad" style={{paddingTop:24}}>
        <div className="container">
          <div className="disc-group-head">
            <h2 className="display disc-group-title"><Activity size={18} style={{verticalAlign:'middle'}} /> User activity</h2>
            <span className="disc-group-count">{activity.length} events</span>
          </div>
          <div className="admin-table-wrap glass">
            <table className="admin-table">
              <thead><tr><th>When</th><th>User</th><th>Type</th><th>What they tried</th></tr></thead>
              <tbody>
                {activity.map((a) => (
                  <motion.tr key={a.id} initial={{opacity:0}} animate={{opacity:1}}>
                    <td>{new Date(a.createdAt).toLocaleString()}</td>
                    <td>{a.name}<br /><span style={{opacity:.7, fontSize:12}}>{a.email}</span></td>
                    <td style={{textTransform:'capitalize'}}>{a.type}</td>
                    <td>{a.detail}</td>
                  </motion.tr>
                ))}
                {!activity.length && !loading && <tr><td colSpan={4} style={{padding:24, color:'var(--muted)'}}>No activity recorded yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section-pad" style={{paddingTop:24}}>
        <div className="container">
          <div className="disc-group-head">
            <h2 className="display disc-group-title"><MessageSquare size={18} style={{verticalAlign:'middle'}} /> Help desk requests</h2>
            <span className="disc-group-count">{helpRequests.length} requests</span>
          </div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:14}}>
            {helpRequests.map(h => (
              <motion.div key={h.id} className="glass" initial={{opacity:0}} animate={{opacity:1}} style={{padding:16}}>
                <p className="eyebrow">{h.topic || 'General'} · {new Date(h.createdAt).toLocaleString()}</p>
                <h3 className="display" style={{fontSize:18, margin:'8px 0'}}>{h.name || 'User'} <span style={{fontSize:12, color:'var(--muted)'}}>{h.email || ''}</span></h3>
                <p style={{color:'var(--muted)', fontSize:13, lineHeight:1.6}}><strong>Asked:</strong> {h.message || ''}</p>
                {h.answer && <p style={{color:'var(--text)', fontSize:12, lineHeight:1.6, marginTop:8, opacity:.85}}><strong>AI answer:</strong> {h.answer.slice(0, 220)}{h.answer.length > 220 ? '…' : ''}</p>}
              </motion.div>
            ))}
            {!helpRequests.length && !loading && <p style={{color:'var(--muted)'}}>No help desk requests yet.</p>}
          </div>
        </div>
      </section>

      <section className="section-pad" style={{paddingTop:24}}>
        <div className="container">
          <div className="disc-group-head">
            <h2 className="display disc-group-title"><Sparkles size={18} style={{verticalAlign:'middle'}} /> Generated descriptions</h2>
            <span className="disc-group-count">{descriptions.length} records</span>
          </div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:14}}>
            {descriptions.map(d => (
              <motion.div key={d.id} className="glass" initial={{opacity:0}} animate={{opacity:1}} style={{padding:16}}>
                <p className="eyebrow">{d.source || 'ai'} · {new Date(d.createdAt).toLocaleString()}</p>
                <h3 className="display" style={{fontSize:20, margin:'8px 0'}}>{d.headline || 'AeroLab description'}</h3>
                <p style={{color:'var(--muted)', fontSize:13, lineHeight:1.6}}>{d.description || 'No description text recorded.'}</p>
                {!!d.highlights?.length && <p style={{fontSize:12, color:'var(--accent)', marginTop:10}}>{d.highlights.join(' · ')}</p>}
              </motion.div>
            ))}
            {!descriptions.length && !loading && <p style={{color:'var(--muted)'}}>No generated descriptions yet.</p>}
          </div>
        </div>
      </section>
    </div>
  )
}
