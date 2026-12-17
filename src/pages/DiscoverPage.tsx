import { useMemo, useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, ArrowRight, Gauge, MapPin, Sparkles } from 'lucide-react'
import { aircraft as fallbackAircraft, categories as fallbackCategories } from '../data/content'
import type { Aircraft } from '../data/content'
import { api } from '../lib/api'
import { onImageError } from '../lib/images'
import './DiscoverPage.css'

type AnyAircraft = Aircraft & { engineType?: string; features?: string[]; matchReason?: string; score?: number }

export default function DiscoverPage() {
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [cat, setCat] = useState<(typeof fallbackCategories)[number]>('All')
  const [items, setItems] = useState<AnyAircraft[]>(fallbackAircraft as AnyAircraft[])
  const [cats, setCats] = useState<string[]>([...fallbackCategories])
  const [loading, setLoading] = useState(false)
  const [aiNote, setAiNote] = useState('')
  const [source, setSource] = useState('')
  const activeId = params.get('model')
  const active = (items.find(a => a.id === activeId) || fallbackAircraft.find(a => a.id === activeId) || null) as AnyAircraft | null

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }) }, [])

  // initial load
  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const r = await api.aircraft()
        if (!alive) return
        if (r?.results?.length) setItems(r.results)
        if (r?.categories?.length) setCats(['All', ...r.categories.filter(c => c !== 'All')])
      } catch { /* keep fallback */ }
    })()
    return () => { alive = false }
  }, [])

  const runSearch = async (query: string) => {
    const term = query.trim()
    setQ(term)
    if (!term) {
      setAiNote(''); setSource('');
      try { const r = await api.aircraft({ category: cat !== 'All' ? cat : undefined }); if (r?.results) setItems(r.results) } catch {}
      return
    }
    setLoading(true)
    try {
      const r = await api.searchAircraft(term)
      setItems((r.results || []) as AnyAircraft[])
      setAiNote(r.explanation || '')
      setSource(r.source || '')
    } catch {
      // local fallback filter
      const termL = term.toLowerCase()
      const local = (fallbackAircraft as AnyAircraft[]).filter(a => [a.name,a.category,a.manufacturer,a.role,a.engine,a.description,...(a.highlights||[])].join(' ').toLowerCase().includes(termL))
      setItems(local)
      setAiNote(local.length ? `Found ${local.length} local matches for "${term}".` : `No local match for "${term}". Try another name, feature, or detail.`)
      setSource('local-fallback')
    } finally { setLoading(false) }
  }

  const filtered = useMemo(() => {
    if (q) return items // search already applied
    const term = ''
    return items.filter(a => {
      const matchCat = cat === 'All' || a.category === cat
      const matchQ = !term
      return matchCat && matchQ
    })
  }, [items, cat, q])

  const grouped = useMemo(() => {
    const order = (cats.filter(c => c !== 'All') as Aircraft['category'][])
    const base = q ? filtered : filtered.filter(a => cat === 'All' || a.category === cat)
    const groups = order.map(c => ({ category: c, items: base.filter(a => a.category === c) })).filter(g => g.items.length > 0)
    // if search returned mixed/unknown cats keep them
    const known = new Set(groups.flatMap(g => g.items.map(i => i.id)))
    const rest = base.filter(a => !known.has(a.id))
    if (rest.length) groups.push({ category: 'Results' as any, items: rest })
    return groups
  }, [filtered, cats, cat, q])

  const openModel = (id: string) => { params.set('model', id); setParams(params) }
  const closeModel = () => { params.delete('model'); setParams(params) }

  const onCategory = async (c: string) => {
    setCat(c as any)
    if (q) return
    try {
      const r = await api.aircraft({ category: c })
      if (r?.results) setItems(r.results)
    } catch {
      setItems((fallbackAircraft as AnyAircraft[]).filter(a => c === 'All' || a.category === c))
    }
  }

  return (
    <div className="discover page-pad-top">
      <section className="disc-hero">
        <div className="container">
          <p className="eyebrow">Discover aircraft models</p>
          <h1 className="display disc-title">Explore aircraft.<br /><span className="text-accent">Understand their mechanics.</span></h1>
          <p className="disc-lead">Browse aircraft grouped by category. Search by aircraft name, special feature, or detail (e.g. "delta wing fighter", "twin engine turboprop") and the AeroLab AI engine will match models for you.</p>
          <div className="disc-controls">
            <form className="disc-search" onSubmit={(e) => { e.preventDefault(); runSearch(searchInput); }}>
              <Search size={18} />
              <input value={searchInput} onChange={e => setSearchInput(e.target.value)} placeholder="Search name, feature, or detail (e.g. supersonic fighter, A320, turboprop)..." aria-label="Search aircraft" />
              {searchInput && <button type="button" className="disc-clear" onClick={() => { setSearchInput(''); runSearch(''); }} aria-label="Clear search"><X size={16} /></button>}
              <button type="submit" className="btn btn-primary" style={{padding:'10px 14px', marginLeft:8, borderRadius:10}} disabled={loading}>{loading ? 'Searching...' : 'AI Search'}</button>
            </form>
            <div className="disc-filters">
              {cats.map(c => (
                <button key={c} className={`filter-pill ${cat === c ? 'active' : ''}`} onClick={() => onCategory(c)}>{c}</button>
              ))}
            </div>
            {aiNote && <div className="glass" style={{marginTop:12, padding:'10px 14px', display:'flex', gap:10, alignItems:'flex-start'}}>
              <Sparkles size={16} style={{marginTop:2, color:'var(--accent)'}} />
              <div style={{fontSize:14}}><strong style={{color:'var(--accent)'}}>AI search:</strong> {aiNote} {source && <span style={{opacity:.7}}>({source})</span>}</div>
            </div>}
          </div>
        </div>
      </section>

      <section className="disc-body section-pad" style={{paddingTop: 40}}>
        <div className="container">
          {grouped.length === 0 && <div className="disc-empty glass"><p>No aircraft match your search. Try a name (A320), a feature (delta wing), or a detail (twin-engine turboprop cargo).</p></div>}
          {grouped.map(group => (
            <div key={group.category} className="disc-group">
              <div className="disc-group-head">
                <h2 className="display disc-group-title">{group.category}</h2>
                <span className="disc-group-count">{group.items.length} model{group.items.length > 1 ? 's' : ''}</span>
              </div>
              <div className="disc-grid">
                {group.items.map((a, i) => (
                  <motion.button key={a.id} className="ac-card" onClick={() => openModel(a.id)}
                    initial={{opacity:0, y:20}} whileInView={{opacity:1, y:0}} viewport={{once:true, margin:'-40px'}}
                    transition={{duration:0.5, delay: i*0.04}}>
                    <div className="ac-img">
                      <img src={a.image} alt={a.name} loading="lazy" onError={onImageError} />
                      <div className="ac-img-overlay" />
                      <span className="tag accent ac-tag">{a.category}</span>
                    </div>
                    <div className="ac-body">
                      <p className="ac-maker">{a.manufacturer}</p>
                      <h3 className="display ac-name">{a.name}</h3>
                      <p className="ac-role">{a.role}</p>
                      <div className="ac-specs">
                        <span><Gauge size={13} /> {a.speed}</span>
                        <span><MapPin size={13} /> {a.range}</span>
                      </div>
                      {a.matchReason && q && <p style={{marginTop:8, fontSize:12, color:'var(--accent)'}}>Match: {a.matchReason}</p>}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {active && (
          <>
            <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={closeModel}>
              <motion.div className="modal" role="dialog" aria-modal="true" aria-label={active.name}
                initial={{opacity:0, y:30, scale:0.98}} animate={{opacity:1, y:0, scale:1}} exit={{opacity:0, y:20, scale:0.98}} transition={{duration:0.3}}
                onClick={e => e.stopPropagation()}>
                <button className="modal-close" onClick={closeModel} aria-label="Close"><X size={20} /></button>
              <div className="modal-media">
                <img src={active.image} alt={active.name} onError={onImageError} />
                <div className="modal-media-overlay" />
                <div className="modal-media-text">
                  <span className="tag accent">{active.category}</span>
                  <h2 className="display modal-title">{active.name}</h2>
                  <p className="modal-maker">{active.manufacturer} • {active.role}</p>
                </div>
              </div>
              <div className="modal-content">
                <p className="modal-desc">{active.description}</p>
                <div className="modal-spec-grid">
                  <div className="mspec"><span className="mspec-label">Engine</span><span className="mspec-val">{active.engine}</span></div>
                  <div className="mspec"><span className="mspec-label">Top speed</span><span className="mspec-val">{active.speed}</span></div>
                  <div className="mspec"><span className="mspec-label">Range</span><span className="mspec-val">{active.range}</span></div>
                  <div className="mspec"><span className="mspec-label">Category</span><span className="mspec-val">{active.category}</span></div>
                </div>
                <div className="modal-highlights">
                  {(active.highlights || []).map(h => <span key={h} className="tag">{h}</span>)}
                </div>
                {!!active.analysis?.length && (
                  <div className="modal-analysis">
                    <h3>Full analysis</h3>
                    {active.analysis.map(section => (
                      <div className="analysis-block" key={section.title}>
                        <strong>{section.title}</strong>
                        <p>{section.text}</p>
                      </div>
                    ))}
                  </div>
                )}
                <div className="modal-actions">
                  <Link to={`/experience?model=${active.id}`} className="btn btn-primary">View airflow & mechanics <ArrowRight size={18} /></Link>
                  <button className="btn btn-ghost" onClick={closeModel}>Close</button>
                </div>
              </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
