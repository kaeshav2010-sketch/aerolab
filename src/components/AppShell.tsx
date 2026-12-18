import { useState, useEffect } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X, Compass, HelpCircle, Info, Home, Wind, LogOut, User, Shield, LogIn } from 'lucide-react'
import { useAuth } from '../context/authStore'
import './AppShell.css'

const FOOTER_YEAR = new Date().getFullYear()

const baseNavItems = [
  { to: '/', label: 'Home', icon: Home, note: 'Back to the flight deck' },
  { to: '/discover', label: 'Discover', icon: Compass, note: 'Aircraft models by category' },
  { to: '/experience', label: 'Experience', icon: Wind, note: 'Airflow & engine interaction' },
  { to: '/help', label: 'Help', icon: HelpCircle, note: 'Handling guide, FAQs & help desk' },
  { to: '/about', label: 'About', icon: Info, note: 'Creator & website info' },
]

export default function AppShell() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { user, logout } = useAuth()
  const loc = useLocation()
  const nav = useNavigate()
  const navItems = user?.role === 'creator'
    ? [...baseNavItems, { to: '/admin', label: 'Admin', icon: Shield, note: 'Creator-only usage dashboard' }, { to: '/login', label: 'Account', icon: LogIn, note: 'You are signed in' }]
    : user
      ? [...baseNavItems, { to: '/login', label: 'Account', icon: LogIn, note: 'Manage your sign-in' }]
      : [...baseNavItems, { to: '/login', label: 'Login', icon: LogIn, note: 'Sign in or create an account' }]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const handleLogout = () => { logout(); nav('/') }

  return (
    <div className="app-shell">
      <header className={`topbar ${scrolled ? 'scrolled' : ''} ${loc.pathname === '/' ? 'home' : ''}`}>
        <div className="topbar-inner">
          <NavLink to="/" className="brand" aria-label="AeroLab home">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="28" height="28" fill="none"><path d="M4 16h24M16 4l10 12L16 28 6 16 16 4z" stroke="currentColor" strokeWidth="1.5"/><circle cx="16" cy="16" r="3" fill="currentColor"/></svg>
            </span>
            <span className="brand-name display">AERO<span className="brand-accent">LAB</span></span>
          </NavLink>

          <nav className="topnav-links" aria-label="Primary">
            <NavLink to="/discover" className={({isActive}) => isActive ? 'tnl active' : 'tnl'}>Discover</NavLink>
            <NavLink to="/experience" className={({isActive}) => isActive ? 'tnl active' : 'tnl'}>Experience</NavLink>
            <NavLink to="/help" className={({isActive}) => isActive ? 'tnl active' : 'tnl'}>Help</NavLink>
          </nav>

          <div className="topbar-right">
            {user ? (
              <div className="user-pill" title={user?.email}>
                <User size={14} />
                <span className="user-pill-name">{user?.name?.split(' ')[0] || 'Student'}</span>
              </div>
            ) : (
              <NavLink to="/login" className="user-pill" title="Sign in">
                <LogIn size={14} />
                <span className="user-pill-name">Login</span>
              </NavLink>
            )}
            <button className="menu-btn" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="main-menu">
              <span className="menu-btn-label">Menu</span>
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div className="menu-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setOpen(false)} />
            <motion.aside id="main-menu" className="menu-drawer" role="dialog" aria-modal="true" aria-label="Site menu"
              initial={{x: '100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'tween', duration:0.35, ease:[0.22,1,0.36,1]}}>
              <div className="menu-drawer-head">
                <span className="eyebrow">Navigation</span>
                <button className="menu-close" onClick={() => setOpen(false)} aria-label="Close menu"><X size={22} /></button>
              </div>
              <div className="menu-drawer-body">
                <p className="menu-kicker display">Where do you want to <span className="text-accent">fly</span>?</p>
                <nav className="menu-nav" aria-label="Main menu">
                  {navItems.map((item, i) => {
                    const Icon = item.icon
                    return (
                      <motion.div key={item.to} initial={{opacity:0, x:24}} animate={{opacity:1, x:0}} transition={{delay: 0.05 + i*0.04}}>
                        <NavLink to={item.to} className={({isActive}) => `menu-link ${isActive ? 'active' : ''}`} onClick={() => setOpen(false)}>
                          <span className="menu-link-icon"><Icon size={20} /></span>
                          <span className="menu-link-text">
                            <span className="menu-link-label display">{item.label}</span>
                            <span className="menu-link-note">{item.note}</span>
                          </span>
                          <span className="menu-link-arrow" aria-hidden="true">↗</span>
                        </NavLink>
                      </motion.div>
                    )
                  })}
                </nav>
                <div className="menu-drawer-foot">
                  {user ? (
                    <>
                      <div className="menu-user">
                        <div className="menu-user-avatar">{(user?.name || 'S').charAt(0)}</div>
                        <div>
                          <div className="menu-user-name">{user?.name}</div>
                          <div className="menu-user-email">{user?.email}</div>
                        </div>
                      </div>
                      <button className="menu-logout" onClick={handleLogout}><LogOut size={16} /> Sign out</button>
                    </>
                  ) : (
                    <>
                      <div className="menu-user">
                        <div className="menu-user-avatar">G</div>
                        <div>
                          <div className="menu-user-name">Demo guest</div>
                          <div className="menu-user-email">Sign in to save your account</div>
                        </div>
                      </div>
                      <NavLink className="menu-logout" to="/login" onClick={() => setOpen(false)}><LogIn size={16} /> Log in / Create account</NavLink>
                    </>
                  )}
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="page-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <div className="brand-name display" style={{fontSize:22}}>AERO<span className="brand-accent">LAB</span></div>
            <p className="footer-tag">An interactive learning studio for aerospace engineering students.</p>
          </div>
          <div className="footer-cols">
            <div className="footer-col">
              <p className="footer-head">Explore</p>
              <NavLink to="/discover">Discover Models</NavLink>
              <NavLink to="/experience">Airflow Experience</NavLink>
              <NavLink to="/">Home</NavLink>
            </div>
            <div className="footer-col">
              <p className="footer-head">Support</p>
              <NavLink to="/help">Help & FAQs</NavLink>
              <NavLink to="/help#contact">Contact Help Desk</NavLink>
              <NavLink to="/about">About & Creator</NavLink>
            </div>
            <div className="footer-col">
              <p className="footer-head">Focus</p>
              <span>Airflow Mechanics</span>
              <span>Propulsion Systems</span>
              <span>Flight Forces</span>
            </div>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {FOOTER_YEAR} AeroLab. Built for learning.</span>
          <span className="footer-bottom-note">Lift · Thrust · Drag · Weight</span>
        </div>
      </footer>
    </div>
  )
}
