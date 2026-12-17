import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Mail, MessageSquare, BookOpen, Wrench, Send, ShieldCheck, Sparkles } from 'lucide-react'
import { faqs } from '../data/content'
import { api } from '../lib/api'
import { useAuth } from '../context/authStore'
import './HelpPage.css'

export default function HelpPage() {
  const { user } = useAuth()
  const [open, setOpen] = useState<number | null>(0)
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', topic: '', message: '' })

  return (
    <div className="help page-pad-top">
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Help & support</p>
          <h1 className="display page-title">How can we help you<br /><span className="text-accent">take off?</span></h1>
          <p className="page-lead">Find handling guides, answers to common questions, and a help desk to reach us directly.</p>
        </div>
      </section>

      <section className="section-pad" style={{paddingTop: 56}}>
        <div className="container help-layout">
          <div className="help-main">
            <div className="help-block">
              <div className="help-block-head">
                <div className="help-block-icon"><Wrench size={22} /></div>
                <div>
                  <p className="eyebrow">Handling menu</p>
                  <h2 className="display help-block-title">How to use AeroLab</h2>
                </div>
              </div>
              <div className="guide-grid">
                {[
                  { title: 'Sign in with OTP', text: 'On the login page, enter your email and press "Send OTP". Check your mail for the 6-digit code, enter it, and you will be verified into the studio. (If SMTP is not configured in demo mode, the code appears in the server console.)' },
                  { title: 'Navigate with the menu', text: 'Use the 3-dash menu (top right) to open Discover, Experience, Help, and About. The top bar also gives quick access to key sections.' },
                  { title: 'Discover aircraft models', text: 'Open Discover to browse aircraft grouped by category. Use AI search to type a name, special feature, or detail (e.g., "delta wing fighter", "twin engine turboprop") and AeroLab will match models.' },
                  { title: 'Use the Experience lab', text: 'In Experience, rotate the 3D aircraft model and click highlighted parts (Fan, Compressor, Combustor, Turbine, Nozzle, Wing) to see how they work. Airflow animation changes by engine type.' },
                  { title: 'Read the mechanics sidebar', text: 'The right sidebar has 3 menus. In Calculations, pick a formula to see the formula, derivation, YouTube derivation video link, final answer, and how it works. Adjust inputs to update results live.' },
                  { title: 'Get help anytime', text: 'Return to this Help page for FAQs or use the AI help desk form below to send a message and get an answer.' },
                ].map((g, i) => (
                  <div className="guide-card glass" key={i}>
                    <span className="guide-num display">0{i+1}</span>
                    <h3 className="display guide-title">{g.title}</h3>
                    <p className="guide-text">{g.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="help-block" id="faqs">
              <div className="help-block-head">
                <div className="help-block-icon"><BookOpen size={22} /></div>
                <div>
                  <p className="eyebrow">FAQs</p>
                  <h2 className="display help-block-title">Frequently asked questions</h2>
                </div>
              </div>
              <div className="faq-list">
                {faqs.map((f, i) => {
                  const isOpen = open === i
                  return (
                    <div className={`faq-item ${isOpen ? 'open' : ''}`} key={i}>
                      <button className="faq-q" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
                        <span>{f.q}</span>
                        <ChevronDown size={20} className="faq-chev" />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div className="faq-a"
                            initial={{height:0, opacity:0}} animate={{height:'auto', opacity:1}} exit={{height:0, opacity:0}} transition={{duration:0.28}}>
                            <div className="faq-a-inner">{f.a}</div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <aside className="help-aside" id="contact">
            <div className="help-contact glass">
              <div className="help-contact-head">
                <div className="help-block-icon"><MessageSquare size={22} /></div>
                <div>
                  <h2 className="display help-contact-title">Help desk</h2>
                  <p className="help-contact-sub">Send us a message and get an AI-assisted answer.</p>
                </div>
              </div>
              {sent ? (
                <div className="help-sent">
                  <ShieldCheck size={28} />
                  <h3 className="display">Message received</h3>
                  <p>Thanks for reaching out. The AeroLab help desk received your message.</p>
                  {answer && (
                    <div className="glass" style={{marginTop:14, padding:14, textAlign:'left'}}>
                      <div style={{display:'flex', gap:8, alignItems:'center', marginBottom:8, color:'var(--accent)'}}><Sparkles size={16} /><strong>AI Help Desk Answer</strong></div>
                      <p style={{whiteSpace:'pre-wrap', lineHeight:1.7, fontSize:14}}>{answer}</p>
                    </div>
                  )}
                  <button className="btn btn-ghost" onClick={() => { setSent(false); setAnswer(''); setError(''); }} style={{marginTop:14}}>Send another</button>
                </div>
              ) : (
                <form className="help-form" onSubmit={async (e) => {
                  e.preventDefault();
                  setLoading(true); setError('');
                  try {
                    const r = await api.help(form);
                    setAnswer(r.answer || 'Message received.');
                    setSent(true);
                  } catch (err: any) {
                    setError(err?.message || 'Could not send message. Is the backend running?');
                  } finally { setLoading(false); }
                }}>
                  <div className="field">
                    <label htmlFor="name">Name</label>
                    <input id="name" placeholder="Your name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} required />
                  </div>
                  <div className="field">
                    <label htmlFor="email">Email</label>
                    <input id="email" type="email" placeholder="you@university.edu" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} required />
                  </div>
                  <div className="field">
                    <label htmlFor="topic">Topic</label>
                    <input id="topic" placeholder="e.g. Login / Experience / Calculations" value={form.topic} onChange={e=>setForm({...form, topic:e.target.value})} />
                  </div>
                  <div className="field">
                    <label htmlFor="msg">Message</label>
                    <textarea id="msg" rows={5} placeholder="Describe your issue or question..." value={form.message} onChange={e=>setForm({...form, message:e.target.value})} required />
                  </div>
                  {error && <p style={{color:'#ff9aa8', fontSize:13}}>{error}</p>}
                  <button type="submit" className="btn btn-primary" style={{width:'100%', justifyContent:'center'}} disabled={loading}>{loading ? 'Sending...' : 'Send to help desk'} <Send size={16} /></button>
                  <p className="form-note">AI-powered help desk. Messages are also stored for support follow-up.</p>
                </form>
              )}
              <div className="help-contact-alt">
                <Mail size={16} />
                <span>Or email: <strong>support@aerolab.edu</strong> (placeholder)</span>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}
