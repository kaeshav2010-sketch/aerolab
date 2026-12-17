import { motion } from 'framer-motion'
import { Mail, MapPin, GraduationCap, Plane, Wind, Gauge, Target, Heart } from 'lucide-react'
import './AboutPage.css'

export default function AboutPage() {
  return (
    <div className="about page-pad-top">
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">About AeroLab</p>
          <h1 className="display page-title">Built to make aircraft<br /><span className="text-accent">mechanics click.</span></h1>
          <p className="page-lead">AeroLab is an interactive learning platform for aerospace engineering students — designed to turn complex airflow and propulsion concepts into clear, visual, hands-on understanding.</p>
        </div>
      </section>

      <section className="section-pad" style={{paddingTop: 56}}>
        <div className="container about-layout">
          <div className="about-main">
            <motion.div className="about-card glass" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{duration:0.6}}>
              <p className="eyebrow">Our mission</p>
              <h2 className="display about-card-title">Learn the physics. <span className="text-accent">See the physics.</span></h2>
              <p className="about-text">
                Aerospace concepts like airflow, thrust generation, and force balance can feel abstract when they live only in equations. AeroLab bridges that gap by pairing visual simulations with real mechanics calculations.
              </p>
              <p className="about-text">
                Whether you're studying how a turbofan compresses air, why lift changes with angle of attack, or how thrust balances drag — AeroLab gives you a place to explore, experiment, and understand.
              </p>
              <div className="about-pillars">
                <div className="pillar"><Target size={20} /><div><h3 className="display">Purpose</h3><p>Make aircraft mechanics intuitive for students through interactive learning.</p></div></div>
                <div className="pillar"><GraduationCap size={20} /><div><h3 className="display">For students</h3><p>Built for aerospace engineering students who want to see concepts, not just read them.</p></div></div>
                <div className="pillar"><Heart size={20} /><div><h3 className="display">Learning-first</h3><p>Clear visuals, honest formulas, and hands-on exploration — no fluff.</p></div></div>
              </div>
            </motion.div>

            <motion.div className="about-card glass" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{duration:0.6, delay:0.1}}>
              <p className="eyebrow">What you'll find here</p>
              <h2 className="display about-card-title">Three ways to learn.</h2>
              <div className="about-features">
                <div className="about-feat">
                  <div className="about-feat-icon"><Plane size={22} /></div>
                  <div><h3 className="display">Discover</h3><p>Explore aircraft models grouped by category with specs and propulsion details.</p></div>
                </div>
                <div className="about-feat">
                  <div className="about-feat-icon"><Wind size={22} /></div>
                  <div><h3 className="display">Experience</h3><p>Interact with engine parts and watch airflow animations that explain how each component works.</p></div>
                </div>
                <div className="about-feat">
                  <div className="about-feat-icon"><Gauge size={22} /></div>
                  <div><h3 className="display">Calculate</h3><p>Use live mechanics calculators for airflow, force projection, and supporting performance values.</p></div>
                </div>
              </div>
            </motion.div>
          </div>

          <aside className="about-aside">
            <motion.div className="creator-card glass" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{duration:0.6, delay:0.15}}>
              <p className="eyebrow">Creator</p>
              <div className="creator-avatar display">K</div>
              <p className="display" style={{marginBottom:4, color:'var(--accent)', fontWeight:800, fontSize:'clamp(18px,2.2vw,28px)', letterSpacing:'0.06em', lineHeight:1}}>KAESHAV B</p>
              <h2 className="display creator-name" style={{fontSize:'clamp(30px,4vw,44px)'}}>AeroLab Creator</h2>
              <p className="creator-role">Aerospace Learning Project</p>
              <p className="creator-bio">
                AeroLab was created to give aerospace students a visual, interactive way to understand aircraft mechanics — from airflow over wings to the inner working of a turbofan engine.
              </p>
              <div className="creator-details">
                <div className="creator-detail"><Mail size={16} /><span>mark.aerolabs@gmail.com</span></div>
                <div className="creator-detail"><Mail size={16} /><span>Recovery: mark.aerolabs@gmail.com</span></div>
                <div className="creator-detail"><Mail size={16} /><span>Contact: kaeshav2010@gmail.com</span></div>
                <div className="creator-detail"><MapPin size={16} /><span>India</span></div>
                <div className="creator-detail"><GraduationCap size={16} /><span>Built for aerospace engineering students</span></div>
              </div>
              <div className="creator-note">
                <p><strong>Note:</strong> You can replace these creator details with your real name, email, and profile before deploying.</p>
              </div>
            </motion.div>

            <div className="about-meta glass">
              <h3 className="display about-meta-title">Website info</h3>
              <div className="about-meta-row"><span>Platform</span><strong>AeroLab v1.0</strong></div>
              <div className="about-meta-row"><span>Focus</span><strong>Aircraft mechanics & airflow</strong></div>
              <div className="about-meta-row"><span>Built with</span><strong>React + interactive visuals</strong></div>
              <div className="about-meta-row"><span>Audience</span><strong>Aerospace engineering students</strong></div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}
