import { useState, useEffect } from 'react'
import VendorLoginForm from '../components/VendorLoginForm'
import ClientLoginForm from '../components/ClientLoginForm'
import tradenxtLogo from '../assets/tradenxt-logo.svg'
import tradenxtLogoDark from '../assets/tradenxt-logo-white.svg'
import procuraiLogo from '../assets/procurai-logo.png'
import awsLogo from '../assets/aws-logo.svg'

// ── Slide data ──────────────────────────────────────────────────────────────
const SLIDES = [
  {
    icon: '🚀',
    title: 'India\'s #1 B2B Procurement Platform',
    body: 'TradeNXT™ eliminates fragmented vendor management, budget overruns, and manual order chaos — delivering zero-inventory, back-to-back fulfilment with full auditability.',
    tag: 'Zero Inventory · Back-to-Back Fulfillment · Zero Leakage',
  },
  {
    icon: '🏢',
    title: 'Multi-Branch. One Platform.',
    body: 'Central admins set budgets & policies. Branch admins execute. Every rupee tracked, every order audited — across all locations in real time.',
    tag: 'Centralised Control · Branch Autonomy · Real-time Visibility',
  },
  {
    icon: '🤝',
    title: 'Verified Vendor Network',
    body: 'Access a curated network of verified vendors with pre-negotiated rate cards. Compare prices, track SLA performance, and auto-route orders to the best vendor.',
    tag: 'Rate Cards · Vendor Comparison · Auto-Routing',
  },
  {
    icon: '📊',
    title: 'Smart Analytics & Reporting',
    body: 'Real-time dashboards on spend patterns, vendor scorecards, and order fulfilment. Export custom reports and share insights with leadership — instantly.',
    tag: 'Spend Analytics · Vendor Scorecards · Custom Reports',
  },
]

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<'client' | 'vendor'>(() => {
    const p = new URLSearchParams(window.location.search)
    return p.get('tab') === 'vendor' ? 'vendor' : 'client'
  })
  const [displayedTab, setDisplayedTab] = useState<'client' | 'vendor'>(() => {
    const p = new URLSearchParams(window.location.search)
    return p.get('tab') === 'vendor' ? 'vendor' : 'client'
  })
  const [formFading, setFormFading] = useState(false)
  const [loginType, setLoginType] = useState<'branch' | 'central'>(() => {
    const p = new URLSearchParams(window.location.search)
    return p.get('loginType') === 'branch' ? 'branch' : 'central'
  })
  const [displayedLoginType, setDisplayedLoginType] = useState<'branch' | 'central'>(() => {
    const p = new URLSearchParams(window.location.search)
    return p.get('loginType') === 'branch' ? 'branch' : 'central'
  })
  const [loginTypeFading, setLoginTypeFading] = useState(false)
  const [slide, setSlide] = useState(0)
  const [slideAnim, setSlideAnim] = useState(true)

  // Auto-advance slides
  useEffect(() => {
    const t = setInterval(() => {
      setSlideAnim(false)
      setTimeout(() => {
        setSlide(s => (s + 1) % SLIDES.length)
        setSlideAnim(true)
      }, 350)
    }, 4500)
    return () => clearInterval(t)
  }, [])

  const goToSlide = (i: number) => {
    if (i === slide) return
    setSlideAnim(false)
    setTimeout(() => { setSlide(i); setSlideAnim(true) }, 350)
  }

  const isCentral = activeTab === 'client' && displayedLoginType === 'central'
  const isVendor  = activeTab === 'vendor'

  const handleLoginTypeChange = (t: 'branch' | 'central') => {
    if (t === loginType) return
    setLoginTypeFading(true)
    setTimeout(() => {
      setLoginType(t)
      setDisplayedLoginType(t)
      setLoginTypeFading(false)
    }, 220)
  }

  const handleTabChange = (tab: 'client' | 'vendor') => {
    if (tab === activeTab) return
    setFormFading(true)
    setTimeout(() => {
      setActiveTab(tab)
      setDisplayedTab(tab)
      setFormFading(false)
    }, 220)
  }

  // Accent colours driven by mode
  const accent     = isVendor ? '#f59e0b' : isCentral ? '#a855f7' : '#2563eb'
  const accentDark = isVendor ? '#d97706' : isCentral ? '#9333ea' : '#1d4ed8'

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'Inter', -apple-system, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .lp-left {
          flex: 6;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px 48px 24px;
          position: relative;
          overflow: hidden;
          min-height: 100vh;
          text-align: left;
          align-items: flex-start;
        }
        .lp-bg {
          position: absolute;
          inset: 0;
          transition: opacity 0.75s cubic-bezier(0.4,0,0.2,1);
          pointer-events: none;
        }
        .lp-bg-branch  { background: linear-gradient(160deg,#020617 0%,#0c1a4a 15%,#1e3a8a 35%,#1d4ed8 60%,#2563eb 80%,#60a5fa 100%); }
        .lp-bg-central { background: linear-gradient(160deg,#0d0015 0%,#1e0035 20%,#3b0070 45%,#6b21a8 70%,#9333ea 100%); }
        .lp-bg-vendor  { background: linear-gradient(160deg,#1a0a00 0%,#78350f 20%,#b45309 45%,#d97706 70%,#f59e0b 85%,#fbbf24 100%); }
        .lp-right {
          flex: 4;
          min-width: 420px;
          background: #fff;
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }
        .lp-tab-header { padding: 28px clamp(16px, 5vw, 48px) 0; }
        .lp-footer { padding: 16px clamp(16px, 5vw, 48px); border-top: 1px solid #f1f5f9; display: flex; align-items: center; justify-content: space-between; }
        .lp-contact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; align-items: start; margin-bottom: 16px; }

        /* orbs */
        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          pointer-events: none;
          transition: background 0.75s ease;
        }
        .orb-a { width: 420px; height: 420px; top: -120px; left: -100px; opacity: 0.35; }
        .orb-b { width: 320px; height: 320px; bottom: -80px; right: -60px; opacity: 0.25; }
        .orb-c { width: 200px; height: 200px; top: 45%; left: 55%; opacity: 0.2; }

        /* slide */
        .slide-enter { opacity: 1; transform: translateY(0); transition: opacity 0.4s ease, transform 0.4s ease; }
        .slide-exit  { opacity: 0; transform: translateY(12px); }

        /* stat pills */
        .stat-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.2);
          border-radius: 100px;
          padding: 6px 14px;
          font-size: 11px;
          color: rgba(255,255,255,0.9);
          font-weight: 500;
          backdrop-filter: blur(8px);
        }

        /* tabs */
        .tab-row {
          display: flex;
          border-bottom: 1px solid #f0f0f0;
        }
        .tab-btn {
          flex: 1;
          padding: 14px;
          border: none;
          background: transparent;
          font-size: 12px;
          font-weight: 600;
          color: #9ca3af;
          cursor: pointer;
          position: relative;
          transition: color 0.3s;
        }
        .tab-btn.active { color: var(--tab-accent); }
        .tab-underline {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 2.5px;
          border-radius: 2px 2px 0 0;
          transition: background 0.5s ease;
        }

        /* right scroll area */
        .rp-scroll {
          flex: 1;
          overflow-y: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px clamp(16px, 5vw, 48px);
        }
        .rp-scroll::-webkit-scrollbar { width: 4px; }
        .rp-scroll::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 4px; }

        /* feature grid */
        .feat-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-top: 28px;
        }
        .feat-card {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 12px;
          padding: 14px 16px;
          backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          gap: 12px;
          transition: background 0.25s, border-color 0.25s;
        }
        .feat-card:hover {
          background: rgba(255,255,255,0.11);
          border-color: rgba(255,255,255,0.22);
        }
        .feat-icon {
          width: 36px; height: 36px;
          border-radius: 9px;
          background: rgba(255,255,255,0.12);
          display: flex; align-items: center; justify-content: center;
          font-size: 17px;
          flex-shrink: 0;
        }
        .feat-label { font-size: 12px; font-weight: 600; color: #fff; line-height: 1.3; }
        .feat-sub   { font-size: 10px; color: rgba(255,255,255,0.5); margin-top: 2px; }

        .form-fade { transition: opacity 0.22s ease, transform 0.22s ease; }
        .form-fade-out { opacity: 0; transform: translateY(8px); }
        .form-fade-in  { opacity: 1; transform: translateY(0); }

        /* ── Tablet: left panel visible but narrow ── */
        @media (max-width: 1200px) {
          .lp-left { padding: 16px 28px 20px; }
          .lp-contact-grid { grid-template-columns: 1fr; gap: 20px; }
        }
        /* ── Mobile: hide left panel ── */
        @media (max-width: 900px) {
          .lp-left { display: none; }
          .lp-right { width: 100%; min-width: 0; }
        }
        /* ── Landscape phones ── */
        @media (max-height: 600px) {
          .rp-scroll { align-items: flex-start; padding-top: 12px; }
        }
      `}</style>

      {/* ── LEFT PANEL ─────────────────────────────────────────────────── */}
      <div className="lp-left">
        {/* Background layers — opacity crossfade for smooth transition */}
        <div className="lp-bg lp-bg-branch"  style={{ opacity: !isVendor && !isCentral ? 1 : 0 }} />
        <div className="lp-bg lp-bg-central" style={{ opacity: isCentral ? 1 : 0 }} />
        <div className="lp-bg lp-bg-vendor"  style={{ opacity: isVendor ? 1 : 0 }} />

        {/* Orbs */}
        <div className="orb orb-a" style={{ background: isVendor ? '#fbbf24' : isCentral ? '#d946ef' : '#60a5fa' }} />
        <div className="orb orb-b" style={{ background: isVendor ? '#d97706' : isCentral ? '#9333ea' : '#1e40af' }} />
        <div className="orb orb-c" style={{ background: isVendor ? '#f59e0b' : isCentral ? '#7e22ce' : '#3b82f6' }} />

        {/* Top — logos */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src={tradenxtLogo} alt="TradeNXT™" style={{ height: 72 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.9)', fontWeight: 700, letterSpacing: '0.5px' }}>TradeNXT™</span>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', fontWeight: 400 }}>B2B Procurement Platform</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src={procuraiLogo} alt="ProcurAI" style={{ height: 56 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.9)', fontWeight: 700, letterSpacing: '0.3px' }}>ProcurAI</span>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', fontWeight: 400 }}>Future Agentics</span>
            </div>
          </div>
        </div>

        {/* Middle — slide content (compact fixed height) */}
        <div style={{ position: 'relative', zIndex: 1, width: '100%', padding: '12px 0 10px' }}>
          <div style={{ width: '100%' }}>
            <div className={slideAnim ? 'slide-enter' : 'slide-exit'}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                <span style={{ fontSize: 48, lineHeight: 1 }}>{SLIDES[slide].icon}</span>
                <h2 style={{ fontSize: 'clamp(22px, 2.5vw, 34px)' as any, fontWeight: 800, color: '#fff', lineHeight: 1.2, letterSpacing: '-0.4px' }}>
                  {SLIDES[slide].title}
                </h2>
              </div>
              <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.75)', lineHeight: 1.65, marginBottom: 16, maxWidth: 480 }}>
                {SLIDES[slide].body}
              </p>
              <div className="stat-pill">
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: isVendor ? '#fbbf24' : isCentral ? '#e879f9' : '#93c5fd', display: 'inline-block' }} />
                {SLIDES[slide].tag}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom — dots + info footer */}
        <div style={{ position: 'relative', zIndex: 1, width: '100%' }}>
          {/* Slide dots */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {SLIDES.map((_, i) => (
              <button key={i} onClick={() => goToSlide(i)} style={{ width: i === slide ? 24 : 8, height: 8, borderRadius: 4, border: 'none', cursor: 'pointer', background: i === slide ? '#fff' : 'rgba(255,255,255,0.35)', transition: 'all 0.4s ease', padding: 0 }} />
            ))}
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: 'rgba(255,255,255,0.15)', marginBottom: 18 }} />

          {/* ── CERTIFICATIONS ── */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 15.5, color: '#fff', fontWeight: 800, letterSpacing: '1.8px', textTransform: 'uppercase', marginBottom: 14 }}>Certifications &amp; Recognition</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              {['ISO 9001', 'ISO/IEC 27001', 'ISO/IEC 42001'].map(c => (
                <span key={c} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(74,222,128,0.18)', border: '1.5px solid rgba(74,222,128,0.6)', borderRadius: 22, padding: '7px 17px', whiteSpace: 'nowrap' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>
                  </svg>
                  <span style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>{c}</span>
                </span>
              ))}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(251,191,36,0.18)', border: '1.5px solid rgba(251,191,36,0.6)', borderRadius: 22, padding: '7px 17px', whiteSpace: 'nowrap' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
                <span style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>DPIIT</span>
                <span style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.75)', fontWeight: 500 }}>DIPP218010</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(99,102,241,0.2)', border: '1.5px solid rgba(99,102,241,0.6)', borderRadius: 22, padding: '7px 17px', whiteSpace: 'nowrap' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a5b4fc" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>
                </svg>
                <span style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>GeM Seller</span>
                <span style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.75)', fontWeight: 500, fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 130 }}>Q6L5260014415833</span>
              </span>
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: 'rgba(255,255,255,0.12)', marginBottom: 20 }} />

          {/* ── CONTACT + AWS equal 2-col grid ── */}
          <div className="lp-contact-grid">

            {/* Contact */}
            <div>
              <div style={{ fontSize: 15.5, color: '#fff', fontWeight: 800, letterSpacing: '1.8px', textTransform: 'uppercase', marginBottom: 14 }}>Get in Touch</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  <a href="mailto:tradenxt@procurai.tech" style={{ fontSize: 16, fontWeight: 700, color: '#fff', textDecoration: 'none' }}>tradenxt@procurai.tech</a>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                  <a href="https://tradenxt.procurai.tech" style={{ fontSize: 16, fontWeight: 600, color: '#fff', textDecoration: 'none' }}>tradenxt.procurai.tech</a>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.82a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  <span style={{ fontSize: 16, color: '#fff', fontWeight: 600 }}>+91-8884020208 · +91-9999870121</span>
                </div>
              </div>
              <button
                onClick={() => window.open('mailto:tradenxt@procurai.tech')}
                style={{
                  marginTop: 16,
                  background: accent,
                  border: 'none',
                  borderRadius: 9,
                  padding: '11px 28px',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 800,
                  letterSpacing: '1.2px',
                  cursor: 'pointer',
                  textTransform: 'uppercase',
                  boxShadow: `0 4px 18px ${accent}66`,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${accent}88` }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = `0 4px 18px ${accent}66` }}
              >
                Contact Us
              </button>
            </div>

            {/* AWS Infrastructure */}
            <div>
              <div style={{ fontSize: 15.5, color: '#fff', fontWeight: 800, letterSpacing: '1.8px', textTransform: 'uppercase', marginBottom: 14 }}>Infrastructure</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <span style={{ fontSize: 16, color: '#fff', fontWeight: 600 }}>Powered by</span>
                <div style={{ background: '#fff', borderRadius: 7, padding: '5px 12px', display: 'flex', alignItems: 'center' }}>
                  <img src={awsLogo} alt="AWS" style={{ height: 35 }} />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[{ e: '☁️', t: 'AWS Software Partner' }, { e: '🤖', t: 'Full-Stack AI-Native' }, { e: '🔒', t: 'Enterprise-grade Security' }].map(({ e, t }) => (
                  <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 17 }}>{e}</span>
                    <span style={{ fontSize: 16, fontWeight: 600, color: '#fff' }}>{t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>
            © 2026 ProcurAI Technologies Pvt. Ltd. · TradeNXT™ is a registered trademark.
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL ────────────────────────────────────────────────── */}
      <div className="lp-right">
        {/* Tabs */}
        <div className="lp-tab-header">
          <div className="tab-row" style={{ '--tab-accent': accent } as any}>
            <button
              className={`tab-btn ${activeTab === 'client' ? 'active' : ''}`}
              onClick={() => handleTabChange('client')}
            >
              Client Login
              {activeTab === 'client' && (
                <div className="tab-underline" style={{ background: accent }} />
              )}
            </button>
            <button
              className={`tab-btn ${activeTab === 'vendor' ? 'active' : ''}`}
              onClick={() => handleTabChange('vendor')}
            >
              Vendor Login
              {activeTab === 'vendor' && (
                <div className="tab-underline" style={{ background: accent }} />
              )}
            </button>
          </div>
        </div>

        {/* Scrollable form area */}
        <div className="rp-scroll">
          <div style={{ width: '100%', maxWidth: 360 }}>
            <div className={`form-fade ${(formFading || loginTypeFading) ? 'form-fade-out' : 'form-fade-in'}`}>
            {/* Welcome heading */}
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.4px', marginBottom: 6 }}>
                Welcome back 👋
              </h1>
              <p style={{ fontSize: 13, color: '#64748b' }}>
                {displayedTab === 'vendor'
                  ? 'Sign in to your vendor portal'
                  : <>Sign in as <strong style={{ color: accent }}>{displayedLoginType === 'central' ? 'Central Admin' : 'Branch Admin'}</strong></>
                }
              </p>
            </div>

            {/* Mode pill — only for client */}
            {displayedTab === 'client' && (
              <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
                {(['central', 'branch'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => handleLoginTypeChange(t)}
                    style={{
                      flex: 1,
                      padding: '8px 0',
                      borderRadius: 10,
                      border: `1.5px solid ${loginType === t ? accent : '#e2e8f0'}`,
                      background: loginType === t ? (isCentral ? 'rgba(168,85,247,0.08)' : 'rgba(37,99,235,0.06)') : '#fff',
                      color: loginType === t ? accent : '#94a3b8',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    {t === 'central' ? '🏛 Central Admin' : '🏢 Branch Admin'}
                  </button>
                ))}
              </div>
            )}

            {/* Form */}
            {displayedTab === 'vendor'
              ? <VendorLoginForm />
              : <ClientLoginForm loginType={displayedLoginType} onLoginTypeChange={handleLoginTypeChange} accent={accent} accentDark={accentDark} />
            }

            {/* Role info cards */}
            <div style={{ marginTop: 28, borderTop: `1.5px solid ${accent}22`, paddingTop: 20 }}>
              {displayedTab === 'vendor' ? (
                <>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', marginBottom: 10, letterSpacing: '0.2px' }}>🏪 Vendor Portal — What you can do</div>
                  {[
                    { icon: '📋', title: 'View Purchase Orders', desc: 'Access all POs raised by client branches in real time.' },
                    { icon: '📦', title: 'Manage Fulfillment', desc: 'Accept, dispatch and track orders end-to-end.' },
                    { icon: '💰', title: 'Rate Cards & Pricing', desc: 'View your pre-negotiated rate cards and pricing agreements.' },
                    { icon: '📊', title: 'Performance Dashboard', desc: 'Track SLA compliance, delivery scores and payment status.' },
                    { icon: '🔔', title: 'Notifications & Alerts', desc: 'Get instant alerts on new orders, approvals and escalations.' },
                  ].map(({ icon, title, desc }) => (
                    <div key={title} style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                      <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{icon}</span>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b' }}>{title}</div>
                        <div style={{ fontSize: 11, color: '#64748b', marginTop: 2, lineHeight: 1.5 }}>{desc}</div>
                      </div>
                    </div>
                  ))}
                </>
              ) : displayedLoginType === 'central' ? (
                <>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', marginBottom: 10, letterSpacing: '0.2px' }}>🏛 Central Admin — What you can do</div>
                  {[
                    { icon: '🏢', title: 'Manage All Branches', desc: 'Create, configure and oversee all branch locations from one place.' },
                    { icon: '👥', title: 'User & Role Management', desc: 'Add users, assign roles and control access across the organisation.' },
                    { icon: '💳', title: 'Budget & Policy Control', desc: 'Set spending limits, approval thresholds and procurement policies.' },
                    { icon: '📊', title: 'Organisation-wide Analytics', desc: 'Full visibility into spend, orders and vendor SLAs across all branches.' },
                  ].map(({ icon, title, desc }) => (
                    <div key={title} style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                      <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{icon}</span>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b' }}>{title}</div>
                        <div style={{ fontSize: 11, color: '#64748b', marginTop: 2, lineHeight: 1.5 }}>{desc}</div>
                      </div>
                    </div>
                  ))}
                </>
              ) : (
                <>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', marginBottom: 10, letterSpacing: '0.2px' }}>🏢 Branch Admin — What you can do</div>
                  {[
                    { icon: '🛒', title: 'Place & Manage Orders', desc: 'Raise purchase orders for your branch within approved budgets.' },
                    { icon: '👤', title: 'Branch User Management', desc: 'Add and manage users specific to your branch location.' },
                    { icon: '✅', title: 'Order Approvals', desc: 'Review and approve orders raised by branch users.' },
                    { icon: '📈', title: 'Branch-level Reports', desc: 'Track spend, order history and vendor performance for your branch.' },
                  ].map(({ icon, title, desc }) => (
                    <div key={title} style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                      <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{icon}</span>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b' }}>{title}</div>
                        <div style={{ fontSize: 11, color: '#64748b', marginTop: 2, lineHeight: 1.5 }}>{desc}</div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="lp-footer">
          <a
            href="mailto:support@tradenxt.com"
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: accent, textDecoration: 'none', fontWeight: 500 }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
            </svg>
            support@tradenxt.com
          </a>
          <span style={{ fontSize: 11, color: '#cbd5e1' }}>© 2026 ProcurAI Technologies</span>
        </div>
      </div>
    </div>
  )
}
