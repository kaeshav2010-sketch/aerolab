import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, ArrowRight, ShieldCheck, Plane, Wind, Gauge, Lock, User } from 'lucide-react'
import { useAuth } from '../context/authStore'
import './LoginPage.css'

const FOOTER_YEAR = new Date().getFullYear()

export default function LoginPage() {
  const { user, register, login, creatorLogin } = useAuth()
  const nav = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup' | 'creator'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  useEffect(() => { if (user) nav(user.role === 'creator' ? '/admin' : '/', { replace: true }) }, [user, nav])

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setInfo('')
    if (!validEmail) { setError('Enter a valid email address (any email type is allowed).'); return }
    if (mode !== 'creator' && password.length < 6) { setError('Password must be at least 6 characters.'); return }
    if (mode === 'creator' && !password) { setError('Enter creator password.'); return }
    setLoading(true)
    try {
      if (mode === 'signup') {
        await register({ name: name.trim() || undefined, email: email.trim(), password })
        nav('/', { replace: true })
      } else if (mode === 'login') {
        await login({ email: email.trim(), password })
        nav('/', { replace: true })
      } else {
        await creatorLogin(email.trim(), password)
        nav('/admin', { replace: true })
      }
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please try again.')
    } finally { setLoading(false) }
  }

  const switchMode = (next: 'login' | 'signup' | 'creator') => {
    setMode(next); setError(''); setInfo(''); setPassword('')
  }

  const title = mode === 'creator' ? 'Creator sign in' : mode === 'signup' ? 'Create your account' : 'Welcome back'
  const sub = mode === 'creator'
    ? 'Private access for the AeroLab creator/owner.'
    : mode === 'signup'
      ? 'New here? Create an account with any email address and a password to enter AeroLab.'
      : 'Already have an account? Log in with your email and password.'

  return (
    <div className="login-page">
      <div className="login-bg" aria-hidden="true">
        <div className="login-bg-image" />
        <div className="login-bg-overlay" />
        <div className="login-bg-grid" />
        <div className="login-orbit login-orbit-a" />
        <div className="login-orbit login-orbit-b" />
        <svg className="login-flow" viewBox="0 0 1200 800" preserveAspectRatio="none">
          <path d="M-50 520 C 200 480, 350 300, 600 340 S 950 560, 1250 420" />
          <path d="M-50 560 C 220 520, 360 360, 620 390 S 960 600, 1250 470" />
          <path d="M-50 600 C 240 560, 380 420, 640 440 S 980 640, 1250 520" />
          <path d="M-50 260 C 250 220, 420 180, 650 220 S 980 300, 1250 240" />
        </svg>
      </div>

      <header className="login-top">
        <div className="brand">
          <span className="brand-mark">
            <svg viewBox="0 0 32 32" width="28" height="28" fill="none"><path d="M4 16h24M16 4l10 12L16 28 6 16 16 4z" stroke="currentColor" strokeWidth="1.5"/><circle cx="16" cy="16" r="3" fill="currentColor"/></svg>
          </span>
          <span className="brand-name display">AERO<span className="brand-accent">LAB</span></span>
        </div>
        <div className="login-top-note">Aerospace Mechanics Learning Studio</div>
      </header>

      <div className="login-main">
        <motion.div className="login-hero-copy"
          initial={{opacity:0, y:24}} animate={{opacity:1, y:0}} transition={{duration:0.8, ease:[0.22,1,0.36,1]}}>
          <p className="eyebrow">For aerospace engineering students</p>
          <h1 className="display login-h1">
            Understand the <span className="text-accent">mechanics</span><br />behind flight.
          </h1>
          <p className="login-lead">
            Explore aircraft models, visualize airflow through engines, and master the calculations that make flight possible — all in one interactive studio.
          </p>
          <div className="login-points">
            <div className="login-point"><Wind size={18} /><span>Airflow & propulsion visuals</span></div>
            <div className="login-point"><Plane size={18} /><span>Aircraft model discovery</span></div>
            <div className="login-point"><Gauge size={18} /><span>Live mechanics calculations</span></div>
          </div>
        </motion.div>

        <motion.div className="login-card glass"
          initial={{opacity:0, y:24, scale:0.98}} animate={{opacity:1, y:0, scale:1}} transition={{duration:0.8, delay:0.15, ease:[0.22,1,0.36,1]}}>
          <div className="login-card-top">
            <div className="login-card-badge"><ShieldCheck size={16} /> {mode === 'creator' ? 'Creator access' : 'Student account access'}</div>
            <h2 className="display login-card-title">{title}</h2>
            <p className="login-card-sub">{sub}</p>
          </div>

          {mode !== 'creator' && (
            <div className="login-mode-toggle">
              <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Log in</button>
              <button type="button" className={mode === 'signup' ? 'active' : ''} onClick={() => switchMode('signup')}>Create account</button>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.form key={mode} className="login-form" onSubmit={submit}
              initial={{opacity:0, x:16}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-16}} transition={{duration:0.3}}>

              {mode === 'signup' && (
                <div className="field">
                  <label htmlFor="name">Full name (optional)</label>
                  <div className="input-wrap">
                    <User size={18} className="input-icon" />
                    <input id="name" type="text" placeholder="Your name" value={name}
                      onChange={e => setName(e.target.value)} autoComplete="name" />
                  </div>
                </div>
              )}

              <div className="field">
                <label htmlFor="email">{mode === 'creator' ? 'Creator email' : 'Email address'}</label>
                <div className="input-wrap">
                  <Mail size={18} className="input-icon" />
                  <input id="email" type="email" placeholder="you@example.com" value={email}
                    onChange={e => setEmail(e.target.value)} autoComplete="email" required />
                </div>
              </div>

              <div className="field">
                <label htmlFor="password">Password</label>
                <div className="input-wrap">
                  <Lock size={18} className="input-icon" />
                  <input id="password" type="password" placeholder={mode === 'signup' ? 'Create a password (min 6 chars)' : 'Your password'} value={password}
                    onChange={e => setPassword(e.target.value)} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required />
                </div>
                <span className="error">{error || '\u00A0'}</span>
              </div>

              {info && <div className="login-info">{info}</div>}

              <button type="submit" className="btn btn-primary login-submit" disabled={loading}>
                {loading ? <span className="spinner" /> : <>{mode === 'creator' ? 'Sign in as creator' : mode === 'signup' ? 'Create account' : 'Log in'} <ArrowRight size={18} /></>}
              </button>

              {mode !== 'creator' ? (
                <div className="login-otp-actions" style={{justifyContent:'space-between'}}>
                  <button type="button" className="link-btn" onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}>
                    {mode === 'login' ? 'New user? Create account' : 'Already have an account? Log in'}
                  </button>
                  <button type="button" className="link-btn" onClick={() => switchMode('creator')}>Creator sign in</button>
                </div>
              ) : (
                <div className="login-otp-actions">
                  <button type="button" className="link-btn" onClick={() => switchMode('login')}>Back to student login</button>
                </div>
              )}

              <p className="login-fine">Any email type is supported. Passwords are stored securely on the AeroLab server.</p>
            </motion.form>
          </AnimatePresence>
        </motion.div>
      </div>

      <div className="login-foot">
        <span>© {FOOTER_YEAR} AeroLab</span>
        <span className="login-foot-right">Built for the next generation of aerospace engineers</span>
      </div>
    </div>
  )
}
