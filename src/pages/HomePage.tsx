import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, useInView } from 'framer-motion'
import { ArrowRight, Wind, Gauge, BookOpen, Compass, ChevronDown, Send, Wrench, Activity, Sparkles } from 'lucide-react'
import { aircraft } from '../data/content'
import { api } from '../lib/api'
import { onImageError } from '../lib/images'
import { useAuth } from '../context/authStore'
import './HomePage.css'

function Reveal({ children, delay = 0, y = 40, className = '' }: { children: React.ReactNode; delay?: number; y?: number; className?: string }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <motion.div ref={ref} className={className}
      initial={{ opacity: 0, y }} animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  )
}

const offers = [
  { icon: Wind, title: 'Visualize Airflow', desc: 'See how air moves over wings and through a turbofan engine with interactive particle flow animations.' },
  { icon: Compass, title: 'Explore Aircraft', desc: 'Browse real aircraft models grouped by category — from airliners to fighters, helicopters to UAVs.' },
  { icon: Gauge, title: 'Calculate Mechanics', desc: 'Use live formulas for lift, drag, thrust, Mach number, and force projection with adjustable inputs.' },
  { icon: BookOpen, title: 'Learn by Doing', desc: 'Click parts, change conditions, and watch the physics respond — built for aerospace engineering students.' },
]

const steps = [
  { num: '01', title: 'Open & explore', desc: 'Start instantly in demo mode, or sign in from the menu if you want an account.' },
  { num: '02', title: 'Explore & interact', desc: 'Pick an aircraft from the catalog, open the Experience, and click engine/airframe parts.' },
  { num: '03', title: 'Understand the math', desc: 'Read the mechanics and run live calculations alongside the visuals.' },
]

export default function HomePage() {
  const { user } = useAuth()
  const [aiDesc, setAiDesc] = useState<any>(null)
  const [help, setHelp] = useState({ name: user?.name || '', email: user?.email || '', message: '' })
  const [helpSent, setHelpSent] = useState(false)
  const [helpAnswer, setHelpAnswer] = useState('')
  const [helpLoading, setHelpLoading] = useState(false)
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 180])
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.08])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.2])
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, 120])

  const storyRef = useRef(null)
  const { scrollYProgress: storyP } = useScroll({ target: storyRef, offset: ['start end', 'end start'] })
  const planeX = useTransform(storyP, [0.1, 0.9], ['-5%', '75%'])
  const planeY = useTransform(storyP, [0.1, 0.5, 0.9], [40, -10, 30])

  useEffect(() => {
    let alive = true
    api.describe().then(r => { if (alive && r?.ai) setAiDesc(r.ai) }).catch(() => {})
    return () => { alive = false }
  }, [])

  return (
    <div className="home">
      {/* HERO */}
      <section className="hero" ref={heroRef}>
        <motion.div className="hero-bg" style={{ y: heroY, scale: heroScale }} aria-hidden="true">
          <img src="https://images.unsplash.com/photo-1474302770737-173ee21bab63?auto=format&fit=crop&w=1800&q=80" alt="" className="hero-bg-img" />
          <div className="hero-bg-overlay" />
        </motion.div>
        <div className="hero-wind" aria-hidden="true">
          <svg viewBox="0 0 1400 700" preserveAspectRatio="none">
            <path className="wind-line wl1" d="M-50 420 C 200 380, 400 260, 700 300 S 1100 480, 1450 360" />
            <path className="wind-line wl2" d="M-50 470 C 220 430, 420 320, 720 350 S 1120 520, 1450 410" />
            <path className="wind-line wl3" d="M-50 520 C 240 480, 440 380, 740 400 S 1140 560, 1450 460" />
            <path className="wind-line wl4" d="M-50 240 C 300 200, 520 160, 760 200 S 1120 280, 1450 220" />
          </svg>
        </div>
        <motion.div className="hero-content container" style={{ y: heroTextY, opacity: heroOpacity }}>
          <p className="eyebrow hero-eyebrow">The aircraft mechanics learning studio</p>
          <h1 className="display hero-title">
            <span className="hero-title-line">See how aircraft</span>
            <span className="hero-title-line hero-title-accent">really work.</span>
          </h1>
          <p className="hero-lead">
            AeroLab helps aerospace engineering students understand airflow, propulsion, and flight mechanics through interactive visuals and live calculations.
          </p>
          <div className="hero-actions">
            <Link to="/experience" className="btn btn-primary">Enter the Experience <ArrowRight size={18} /></Link>
            <Link to="/discover" className="btn btn-ghost">Discover Aircraft</Link>
          </div>
          <div className="hero-stats">
            <div className="hstat"><span className="hstat-num display">{aircraft.length}+</span><span className="hstat-label">Real aircraft models</span></div>
            <div className="hstat"><span className="hstat-num display">6</span><span className="hstat-label">Engine & airframe parts</span></div>
            <div className="hstat"><span className="hstat-num display">Live</span><span className="hstat-label">Mechanics calculations</span></div>
          </div>
        </motion.div>
        <div className="hero-scroll" aria-hidden="true">
          <span>Scroll to explore</span>
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}><ChevronDown size={18} /></motion.div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {Array.from({ length: 2 }).map((_, k) => (
            <div className="marquee-group" key={k}>
              <span>LIFT</span><span className="marquee-dot" /><span>THRUST</span><span className="marquee-dot" /><span>DRAG</span><span className="marquee-dot" /><span>WEIGHT</span><span className="marquee-dot" /><span>AIRFLOW</span><span className="marquee-dot" /><span>PROPULSION</span><span className="marquee-dot" /><span>BERNOULLI</span><span className="marquee-dot" /><span>NEWTON</span><span className="marquee-dot" />
            </div>
          ))}
        </div>
      </div>

      {/* WHAT THIS SITE OFFERS */}
      <section className="section-pad offers" id="about-site">
        <div className="container">
          <Reveal className="section-head">
            <p className="eyebrow">What AeroLab offers</p>
            <h2 className="display section-title">A complete studio for<br /><span className="text-accent">aircraft mechanics.</span></h2>
            <p className="section-lead">{aiDesc?.description || 'AeroLab is built to make complex aerospace concepts visual, interactive, and practical. Instead of only reading formulas, you can see the flow, touch the parts, and calculate the forces in real time.'}</p>
            {aiDesc?.headline && <p className="eyebrow" style={{marginTop:12, color:'var(--accent)'}}><Sparkles size={13} style={{verticalAlign:'middle'}} /> AI description: {aiDesc.headline}</p>}
          </Reveal>
          <div className="offers-grid">
            {offers.map((o, i) => {
              const Icon = o.icon
              return (
                <Reveal key={o.title} delay={i * 0.08}>
                  <div className="offer-card glass">
                    <div className="offer-icon"><Icon size={24} /></div>
                    <h3 className="display offer-title">{o.title}</h3>
                    <p className="offer-desc">{o.desc}</p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS - sticky scroll story */}
      <section className="story section-pad" ref={storyRef}>
        <div className="container story-layout">
          <div className="story-left">
            <Reveal>
              <p className="eyebrow">How it works</p>
              <h2 className="display section-title">Your path from<br />curiosity to <span className="text-accent">clarity.</span></h2>
              <p className="section-lead">A simple flow that takes you from login to real understanding of how aircraft systems behave.</p>
            </Reveal>
            <div className="steps">
              {steps.map((s, i) => (
                <Reveal key={s.num} delay={i * 0.1} className="step">
                  <div className="step-num display">{s.num}</div>
                  <div>
                    <h3 className="display step-title">{s.title}</h3>
                    <p className="step-desc">{s.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <div className="story-right">
            <div className="story-visual glass">
              <div className="story-visual-sky">
                <div className="story-cloud story-cloud-a" />
                <div className="story-cloud story-cloud-b" />
                <svg className="story-path-svg" viewBox="0 0 600 360" preserveAspectRatio="none">
                  <path d="M 20 280 C 120 260, 160 120, 280 140 S 420 300, 560 100" fill="none" stroke="rgba(79,209,255,0.25)" strokeWidth="2" strokeDasharray="8 10" />
                  <path d="M 20 280 C 120 260, 160 120, 280 140 S 420 300, 560 100" fill="none" stroke="url(#pathGrad)" strokeWidth="2.5" className="story-path-glow" />
                  <defs><linearGradient id="pathGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#4fd1ff" stopOpacity="0"/><stop offset="50%" stopColor="#4fd1ff"/><stop offset="100%" stopColor="#7cf7c5" stopOpacity="0.5"/></linearGradient></defs>
                </svg>
                <motion.div className="story-plane" style={{ left: planeX, top: planeY }} aria-hidden="true">
                  <svg viewBox="0 0 64 64" width="72" height="72" fill="none">
                    <g filter="url(#glow)"><path d="M6 36 L30 30 L28 14 L34 14 L40 30 L58 34 L58 38 L40 40 L34 54 L28 54 L30 40 Z" fill="#eaf4ff"/><path d="M18 36 L26 34 L26 38 Z" fill="#4fd1ff"/></g>
                    <defs><filter id="glow"><feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#4fd1ff" floodOpacity="0.7"/></filter></defs>
                  </svg>
                </motion.div>
                <div className="story-waypoint sw-1"><span className="sw-dot" />Login</div>
                <div className="story-waypoint sw-2"><span className="sw-dot" />Explore</div>
                <div className="story-waypoint sw-3"><span className="sw-dot" />Understand</div>
              </div>
              <div className="story-visual-caption">
                <Activity size={16} /> <span>Interactive learning journey</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MECHANICS PREVIEW */}
      <section className="section-pad mechanics-preview">
        <div className="container">
          <Reveal className="section-head center">
            <p className="eyebrow">Core mechanics you will master</p>
            <h2 className="display section-title">The forces that make<br /><span className="text-accent">flight possible.</span></h2>
          </Reveal>
          <div className="forces-layout">
            <Reveal className="forces-visual glass">
              <svg viewBox="0 0 600 420" className="forces-svg" aria-label="Diagram showing lift, weight, thrust, and drag on an aircraft">
                <defs>
                  <marker id="arr-b" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#4fd1ff"/></marker>
                  <marker id="arr-o" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#ffb86b"/></marker>
                  <marker id="arr-g" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#7cf7c5"/></marker>
                  <marker id="arr-r" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#ff8a9a"/></marker>
                </defs>
                <g transform="translate(300,210)">
                  <ellipse cx="0" cy="0" rx="150" ry="28" fill="#1a3a57" stroke="#6ea7ce" strokeWidth="1.5"/>
                  <path d="M-150 0 L-190 -18 L-190 18 Z" fill="#1a3a57" stroke="#6ea7ce" strokeWidth="1.5"/>
                  <path d="M130 -10 L175 -55 L190 -50 L160 0" fill="#234c6e" stroke="#6ea7ce" strokeWidth="1.2"/>
                  <path d="M130 10 L175 55 L190 50 L160 0" fill="#234c6e" stroke="#6ea7ce" strokeWidth="1.2"/>
                  <path d="M150 0 L190 0 L185 10 L150 8 Z" fill="#2a5a80" stroke="#6ea7ce"/>
                  <path d="M-30 -20 L-80 -120 L-20 -120 L30 -20 Z" fill="#2a5f86" stroke="#8cc4ea" strokeWidth="1.5" opacity="0.95"/>
                  <path d="M-30 20 L-80 120 L-20 120 L30 20 Z" fill="#2a5f86" stroke="#8cc4ea" strokeWidth="1.5" opacity="0.95"/>
                  <ellipse cx="-20" cy="-95" rx="28" ry="12" fill="#16324a" stroke="#8cc4ea"/>
                  <ellipse cx="-20" cy="95" rx="28" ry="12" fill="#16324a" stroke="#8cc4ea"/>
                  <line x1="0" y1="-30" x2="0" y2="-140" stroke="#4fd1ff" strokeWidth="3" markerEnd="url(#arr-b)" className="force-arrow fa-lift"/>
                  <text x="10" y="-145" fill="#4fd1ff" fontSize="18" fontWeight="700" fontFamily="Space Grotesk, sans-serif">LIFT</text>
                  <text x="10" y="-128" fill="#8ec9ea" fontSize="11" fontFamily="DM Sans, sans-serif">L = 1/2 rho V^2 S Cl</text>
                  <line x1="0" y1="30" x2="0" y2="140" stroke="#ffb86b" strokeWidth="3" markerEnd="url(#arr-o)" className="force-arrow fa-weight"/>
                  <text x="10" y="158" fill="#ffb86b" fontSize="18" fontWeight="700" fontFamily="Space Grotesk, sans-serif">WEIGHT</text>
                  <text x="10" y="175" fill="#e7c49a" fontSize="11" fontFamily="DM Sans, sans-serif">W = mg</text>
                  <line x1="155" y1="0" x2="260" y2="0" stroke="#7cf7c5" strokeWidth="3" markerEnd="url(#arr-g)" className="force-arrow fa-thrust"/>
                  <text x="200" y="-10" fill="#7cf7c5" fontSize="18" fontWeight="700" fontFamily="Space Grotesk, sans-serif">THRUST</text>
                  <text x="200" y="22" fill="#a7e8cc" fontSize="11" fontFamily="DM Sans, sans-serif">T = m_dot (Ve - V0)</text>
                  <line x1="-155" y1="0" x2="-255" y2="0" stroke="#ff8a9a" strokeWidth="3" markerEnd="url(#arr-r)" className="force-arrow fa-drag"/>
                  <text x="-270" y="-10" fill="#ff8a9a" fontSize="18" fontWeight="700" fontFamily="Space Grotesk, sans-serif" textAnchor="end">DRAG</text>
                  <text x="-200" y="22" fill="#f0b3bc" fontSize="11" fontFamily="DM Sans, sans-serif" textAnchor="end">D = 1/2 rho V^2 S Cd</text>
                </g>
                <g stroke="#7fc8f0" strokeWidth="1" fill="none" opacity="0.5">
                  <path d="M20 150 C 120 150, 180 130, 280 120 S 420 130, 580 110" />
                  <path d="M20 180 C 120 180, 200 165, 300 155 S 430 150, 580 145" />
                  <path d="M20 260 C 120 260, 200 275, 300 285 S 430 290, 580 295" />
                  <path d="M20 300 C 120 300, 180 320, 280 330 S 420 320, 580 340" />
                </g>
              </svg>
            </Reveal>
            <div className="forces-cards">
              {[
                { name: 'Lift', color: 'accent', formula: 'L = 1/2 rho V^2 S Cl', desc: 'Upward force generated as air flows faster over the curved upper wing surface, creating lower pressure above.' },
                { name: 'Drag', color: 'danger', formula: 'D = 1/2 rho V^2 S Cd', desc: 'Resistance opposing motion through air. Includes parasitic drag and lift-induced drag.' },
                { name: 'Thrust', color: 'green', formula: 'T = m_dot (Ve - V0)', desc: "Forward force produced by the engine by accelerating air mass backward (Newton's 3rd law)." },
                { name: 'Weight', color: 'warm', formula: 'W = m * g', desc: 'Downward gravitational force. In steady level flight, lift equals weight and thrust equals drag.' },
              ].map((f, i) => (
                <Reveal key={f.name} delay={i * 0.07}>
                  <div className="force-card glass">
                    <div className="force-card-top">
                      <span className={`tag ${f.color === 'danger' ? '' : f.color}`} style={f.color==='danger'?{color:'#ff9aa8', borderColor:'rgba(255,107,122,0.3)', background:'rgba(255,107,122,0.08)'}:{}}>{f.name}</span>
                      <span className="force-formula">{f.formula}</span>
                    </div>
                    <p className="force-desc">{f.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED AIRCRAFT TEASER */}
      <section className="section-pad featured">
        <div className="container">
          <Reveal className="section-head featured-head">
            <div>
              <p className="eyebrow">Discover aircraft models</p>
              <h2 className="display section-title">Explore machines that<br /><span className="text-accent">define flight.</span></h2>
            </div>
            <Link to="/discover" className="btn btn-ghost">View all models <ArrowRight size={18} /></Link>
          </Reveal>
          <div className="featured-grid">
            {aircraft.slice(0, 4).map((a, i) => (
              <Reveal key={a.id} delay={i * 0.08}>
                <Link to={`/discover?model=${a.id}`} className="feat-card">
                  <div className="feat-img-wrap">
                    <img src={a.image} alt={a.name} loading="lazy" onError={onImageError} />
                    <div className="feat-img-overlay" />
                    <span className="tag accent feat-tag">{a.category}</span>
                  </div>
                  <div className="feat-body">
                    <p className="feat-maker">{a.manufacturer}</p>
                    <h3 className="display feat-name">{a.name}</h3>
                    <p className="feat-desc">{a.role}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA / EXPERIENCE BANNER */}
      <section className="xp-banner">
        <div className="xp-banner-bg" aria-hidden="true">
          <img src="https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&w=1800&q=80" alt="" />
          <div className="xp-banner-overlay" />
        </div>
        <div className="container xp-banner-inner">
          <Reveal>
            <p className="eyebrow">Interactive experience</p>
            <h2 className="display xp-banner-title">Don't just read about airflow.<br /><span className="text-accent">Watch it happen.</span></h2>
            <p className="xp-banner-lead">Step into the Experience lab — a wide, immersive view where you can click every engine part, see airflow move in real time, and calculate the mechanics behind it.</p>
            <Link to="/experience" className="btn btn-primary">Launch Experience <ArrowRight size={18} /></Link>
          </Reveal>
        </div>
      </section>

      {/* HELP DESK - end of scroll */}
      <section className="section-pad help-desk" id="help-desk">
        <div className="container help-desk-layout">
          <Reveal className="help-desk-left">
            <p className="eyebrow">Help desk</p>
            <h2 className="display section-title">Need a hand?<br /><span className="text-accent">We're here.</span></h2>
            <p className="section-lead">Whether you're stuck on a concept, can't log in, or want to know how to use the experience lab — we've got you covered.</p>
            <div className="help-desk-points">
              <div className="hd-point"><Wrench size={20} /><div><h4 className="display">Handling guide</h4><p>Learn how to use Discover, the Experience controls, and the mechanics sidebar.</p></div></div>
              <div className="hd-point"><BookOpen size={20} /><div><h4 className="display">FAQs</h4><p>Quick answers about login, OTP, airflow visuals, and calculations.</p></div></div>
              <div className="hd-point"><Send size={20} /><div><h4 className="display">Direct support</h4><p>Send us a message and we'll point you in the right direction.</p></div></div>
            </div>
            <Link to="/help" className="btn btn-ghost" style={{marginTop:28}}>Go to Help Center <ArrowRight size={18} /></Link>
          </Reveal>
          <Reveal className="help-desk-right" delay={0.1}>
            {helpSent ? (
              <div className="glass" style={{padding:24}}>
                <h3 className="display help-form-title">Message received</h3>
                <p className="help-form-sub">The AeroLab AI help desk answered your message.</p>
                {helpAnswer && <p style={{whiteSpace:'pre-wrap', lineHeight:1.7, fontSize:14, marginTop:12, color:'#c8dcec'}}>{helpAnswer}</p>}
                <button type="button" className="btn btn-ghost" style={{marginTop:14}} onClick={() => { setHelpSent(false); setHelpAnswer('') }}>Send another</button>
              </div>
            ) : (
              <form className="help-form glass" onSubmit={async (e) => {
                e.preventDefault()
                setHelpLoading(true)
                try {
                  const r = await api.help({ ...help, topic: 'Home help desk' })
                  setHelpAnswer(r.answer || 'Message received.')
                  setHelpSent(true)
                } catch { setHelpAnswer('Could not send right now. Please try the Help page.') }
                finally { setHelpLoading(false) }
              }}>
                <h3 className="display help-form-title">Send a message</h3>
                <p className="help-form-sub">Our AI help desk will answer right away.</p>
                <div className="field">
                  <label htmlFor="hd-name">Name</label>
                  <input id="hd-name" placeholder="Your name" value={help.name} onChange={e=>setHelp({...help, name:e.target.value})} required />
                </div>
                <div className="field">
                  <label htmlFor="hd-email">Email</label>
                  <input id="hd-email" type="email" placeholder="you@university.edu" value={help.email} onChange={e=>setHelp({...help, email:e.target.value})} required />
                </div>
                <div className="field">
                  <label htmlFor="hd-msg">Message</label>
                  <textarea id="hd-msg" rows={4} placeholder="How can we help?" value={help.message} onChange={e=>setHelp({...help, message:e.target.value})} required />
                </div>
                <button type="submit" className="btn btn-primary" style={{width:'100%', justifyContent:'center'}} disabled={helpLoading}>{helpLoading ? 'Sending...' : 'Send message'} <Send size={16} /></button>
                <p className="help-form-note">AI-powered help desk. Messages are stored for support follow-up.</p>
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </div>
  )
}
