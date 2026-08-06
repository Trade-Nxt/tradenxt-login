import { useState, useEffect } from 'react'
import VendorLoginForm from '../components/VendorLoginForm'
import ClientLoginForm from '../components/ClientLoginForm'
import tradenxtLogo from '../assets/tradenxt-logo.svg'
import tradenxtLogoDark from '../assets/tradenxt-logo-white.svg'

import awsLogo from '../assets/aws.png'

// ── Slide data ──────────────────────────────────────────────────────────────
const SLIDES = [
  {
    icon: '🚀',
    title: 'Indirect Omnichannel B2B Procurement',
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
  const [loginType, setLoginType] = useState<'branch' | 'central' | 'cxo'>(() => {
    const p = new URLSearchParams(window.location.search)
    const lt = p.get('loginType')
    return lt === 'branch' ? 'branch' : lt === 'cxo' ? 'cxo' : 'central'
  })
  const [displayedLoginType, setDisplayedLoginType] = useState<'branch' | 'central' | 'cxo'>(() => {
    const p = new URLSearchParams(window.location.search)
    const lt = p.get('loginType')
    return lt === 'branch' ? 'branch' : lt === 'cxo' ? 'cxo' : 'central'
  })
  const [loginTypeFading, setLoginTypeFading] = useState(false)
  const [cxoMode, setCxoMode] = useState<'company' | 'customer'>('company')
  const handleCxoModeChange = (m: 'company' | 'customer') => {
    if (m === cxoMode) return
    setLoginTypeFading(true)
    setTimeout(() => {
      setCxoMode(m)
      setLoginTypeFading(false)
    }, 220)
  }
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
    }, 5500)
    return () => clearInterval(t)
  }, [slide])

  const goToSlide = (i: number) => {
    if (i === slide) return
    setSlideAnim(false)
    setTimeout(() => { setSlide(i); setSlideAnim(true) }, 350)
  }

  const isCxo         = activeTab === 'client' && displayedLoginType === 'cxo' && cxoMode === 'company'
  const isCustomerCxo = activeTab === 'client' && displayedLoginType === 'cxo' && cxoMode === 'customer'
  const isCentral = activeTab === 'client' && displayedLoginType === 'central'
  const isVendor  = activeTab === 'vendor'

  const handleLoginTypeChange = (t: 'branch' | 'central' | 'cxo') => {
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
  const accent     = isVendor ? '#f59e0b' : isCustomerCxo ? '#166534' : isCxo ? '#ea580c' : isCentral ? '#a855f7' : '#2563eb'
  const accentDark = isVendor ? '#d97706' : isCustomerCxo ? '#14532d' : isCxo ? '#c2410c' : isCentral ? '#9333ea' : '#1d4ed8'

  return (
    <div style={{ height: '100dvh', width: '100vw', display: 'flex', fontFamily: "'Inter', -apple-system, sans-serif", overflow: 'auto' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100dvh; width: 100vw; overflow: auto; margin: 0; padding: 0; }

        .lp-left {
          flex: 65;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: 20px 48px 24px;
          position: relative;
          overflow: hidden;
          height: 100%;
          text-align: center;
          gap: 28px;
        }
        .lp-bg {
          position: absolute;
          inset: 0;
          transition: opacity 0.75s cubic-bezier(0.4,0,0.2,1);
          pointer-events: none;
        }
        .lp-bg-branch  { background: #020617; }
        .lp-bg-central { background: #0a0010; }
        .lp-bg-cxo     { background: #1a0a00; }
        .lp-bg-vendor  { background: #0f0800; }
        .lp-bg-customer { background: #001a00; }

        /* Abstract geometric overlays */
        .lp-abstract {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          transition: opacity 0.75s cubic-bezier(0.4,0,0.2,1);
        }
        .lp-abstract svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }
        .lp-right {
          flex: 35;
          min-width: 0;
          background: #fff;
          display: flex;
          flex-direction: column;
          height: 100%;
          overflow: auto;
        }
        .lp-right-inner {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          font-size: 0.8em;
        }
        .lp-tab-header { padding: 22px clamp(12px, 4vw, 38px) 0; width: 100%; text-align: center; }
        .lp-footer { padding: 12px clamp(12px, 4vw, 38px); border-top: 1px solid #f1f5f9; display: flex; align-items: center; justify-content: center; width: 100%; }
        .lp-contact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; align-items: start; margin-bottom: 16px; }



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
          overflow: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 clamp(12px, 4vw, 38px);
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
          .lp-right { width: 100%; min-width: 0; overflow-x: hidden; }
          .lp-right-inner { font-size: 0.7em; overflow-x: hidden; }
          .rp-scroll { padding: 0 16px; overflow-x: hidden; }
        }
        @media (max-width: 480px) {
          .lp-right-inner { font-size: 0.6em; }
          .lp-tab-header { padding: 12px 12px 0; }
          .rp-scroll { padding: 0 12px; }
          .lp-footer { padding: 8px 12px; }
        }
        /* ── Landscape phones ── */
        @media (max-height: 600px) {
          .rp-scroll { align-items: flex-start; padding-top: 12px; }
        }
      `}</style>

      {/* ── LEFT PANEL ─────────────────────────────────────────────────── */}
      <div className="lp-left">
        {/* Background layers — opacity crossfade for smooth transition */}
        <div className="lp-bg lp-bg-branch"  style={{ opacity: !isVendor && !isCentral && !isCxo && !isCustomerCxo ? 1 : 0 }} />
        <div className="lp-bg lp-bg-central" style={{ opacity: isCentral ? 1 : 0 }} />
        <div className="lp-bg lp-bg-cxo"     style={{ opacity: isCxo ? 1 : 0 }} />
        <div className="lp-bg lp-bg-customer" style={{ opacity: isCustomerCxo ? 1 : 0 }} />
        <div className="lp-bg lp-bg-vendor"  style={{ opacity: isVendor ? 1 : 0 }} />

        {/* Orbs */}
        <div className="orb orb-a" style={{ background: isVendor ? '#fbbf24' : isCustomerCxo ? '#4ade80' : isCxo ? '#fb923c' : isCentral ? '#d946ef' : '#60a5fa' }} />
        <div className="orb orb-b" style={{ background: isVendor ? '#d97706' : isCustomerCxo ? '#16a34a' : isCxo ? '#c2410c' : isCentral ? '#9333ea' : '#1e40af' }} />
        <div className="orb orb-c" style={{ background: isVendor ? '#f59e0b' : isCustomerCxo ? '#22c55e' : isCxo ? '#ea580c' : isCentral ? '#7e22ce' : '#3b82f6' }} />

        {/* Abstract geometric shard designs */}
        <div className="lp-abstract" style={{ opacity: !isVendor && !isCentral && !isCxo && !isCustomerCxo ? 1 : 0 }}>
          <svg viewBox="0 0 800 900" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="b1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#1e3a8a" /><stop offset="100%" stopColor="#2563eb" /></linearGradient>
              <linearGradient id="b2" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stopColor="#1d4ed8" /><stop offset="100%" stopColor="#60a5fa" /></linearGradient>
              <linearGradient id="b3" x1="50%" y1="0%" x2="50%" y2="100%"><stop offset="0%" stopColor="#3b82f6" /><stop offset="100%" stopColor="#1e40af" /></linearGradient>
            </defs>
            <polygon points="0,0 350,0 150,400" fill="url(#b1)" opacity="0.5" />
            <polygon points="200,0 800,0 800,350 400,250" fill="url(#b2)" opacity="0.35" />
            <polygon points="0,300 300,500 0,700" fill="url(#b3)" opacity="0.4" />
            <polygon points="500,200 800,100 800,550 600,450" fill="url(#b1)" opacity="0.3" />
            <polygon points="100,600 450,500 350,900 0,900" fill="url(#b2)" opacity="0.45" />
            <polygon points="400,600 800,500 800,900 550,900" fill="url(#b3)" opacity="0.4" />
            <polygon points="250,200 500,100 450,400 200,350" fill="url(#b1)" opacity="0.2" />
            <polygon points="600,400 750,350 800,600 650,550" fill="url(#b2)" opacity="0.25" />
            {/* Edge highlights */}
            <line x1="0" y1="0" x2="150" y2="400" stroke="rgba(96,165,250,0.4)" strokeWidth="1" />
            <line x1="350" y1="0" x2="150" y2="400" stroke="rgba(96,165,250,0.3)" strokeWidth="1" />
            <line x1="200" y1="0" x2="400" y2="250" stroke="rgba(147,197,253,0.25)" strokeWidth="1" />
            <line x1="500" y1="200" x2="600" y2="450" stroke="rgba(96,165,250,0.3)" strokeWidth="1" />
            <line x1="100" y1="600" x2="350" y2="900" stroke="rgba(147,197,253,0.3)" strokeWidth="1" />
            <line x1="400" y1="600" x2="550" y2="900" stroke="rgba(96,165,250,0.25)" strokeWidth="1" />
          </svg>
        </div>
        <div className="lp-abstract" style={{ opacity: isCentral ? 1 : 0 }}>
          <svg viewBox="0 0 800 900" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="p1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#3b0070" /><stop offset="100%" stopColor="#7c3aed" /></linearGradient>
              <linearGradient id="p2" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stopColor="#6b21a8" /><stop offset="100%" stopColor="#a855f7" /></linearGradient>
              <linearGradient id="p3" x1="50%" y1="0%" x2="50%" y2="100%"><stop offset="0%" stopColor="#9333ea" /><stop offset="100%" stopColor="#581c87" /></linearGradient>
            </defs>
            <polygon points="0,0 350,0 150,400" fill="url(#p1)" opacity="0.5" />
            <polygon points="200,0 800,0 800,350 400,250" fill="url(#p2)" opacity="0.35" />
            <polygon points="0,300 300,500 0,700" fill="url(#p3)" opacity="0.4" />
            <polygon points="500,200 800,100 800,550 600,450" fill="url(#p1)" opacity="0.3" />
            <polygon points="100,600 450,500 350,900 0,900" fill="url(#p2)" opacity="0.45" />
            <polygon points="400,600 800,500 800,900 550,900" fill="url(#p3)" opacity="0.4" />
            <polygon points="250,200 500,100 450,400 200,350" fill="url(#p1)" opacity="0.2" />
            <polygon points="600,400 750,350 800,600 650,550" fill="url(#p2)" opacity="0.25" />
            {/* Edge highlights */}
            <line x1="0" y1="0" x2="150" y2="400" stroke="rgba(192,132,252,0.4)" strokeWidth="1" />
            <line x1="350" y1="0" x2="150" y2="400" stroke="rgba(192,132,252,0.3)" strokeWidth="1" />
            <line x1="200" y1="0" x2="400" y2="250" stroke="rgba(216,180,254,0.25)" strokeWidth="1" />
            <line x1="500" y1="200" x2="600" y2="450" stroke="rgba(192,132,252,0.3)" strokeWidth="1" />
            <line x1="100" y1="600" x2="350" y2="900" stroke="rgba(216,180,254,0.3)" strokeWidth="1" />
            <line x1="400" y1="600" x2="550" y2="900" stroke="rgba(192,132,252,0.25)" strokeWidth="1" />
          </svg>
        </div>
        <div className="lp-abstract" style={{ opacity: isCxo ? 1 : 0 }}>
          <svg viewBox="0 0 800 900" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#431407" /><stop offset="100%" stopColor="#c2410c" /></linearGradient>
              <linearGradient id="g2" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stopColor="#9a3412" /><stop offset="100%" stopColor="#fb923c" /></linearGradient>
              <linearGradient id="g3" x1="50%" y1="0%" x2="50%" y2="100%"><stop offset="0%" stopColor="#ea580c" /><stop offset="100%" stopColor="#7c2d12" /></linearGradient>
            </defs>
            <polygon points="0,0 350,0 150,400" fill="url(#g1)" opacity="0.5" />
            <polygon points="200,0 800,0 800,350 400,250" fill="url(#g2)" opacity="0.35" />
            <polygon points="0,300 300,500 0,700" fill="url(#g3)" opacity="0.4" />
            <polygon points="500,200 800,100 800,550 600,450" fill="url(#g1)" opacity="0.3" />
            <polygon points="100,600 450,500 350,900 0,900" fill="url(#g2)" opacity="0.45" />
            <polygon points="400,600 800,500 800,900 550,900" fill="url(#g3)" opacity="0.4" />
            <polygon points="250,200 500,100 450,400 200,350" fill="url(#g1)" opacity="0.2" />
            <polygon points="600,400 750,350 800,600 650,550" fill="url(#g2)" opacity="0.25" />
            <line x1="0" y1="0" x2="150" y2="400" stroke="rgba(251,146,60,0.4)" strokeWidth="1" />
            <line x1="350" y1="0" x2="150" y2="400" stroke="rgba(251,146,60,0.3)" strokeWidth="1" />
            <line x1="200" y1="0" x2="400" y2="250" stroke="rgba(254,215,170,0.25)" strokeWidth="1" />
            <line x1="500" y1="200" x2="600" y2="450" stroke="rgba(251,146,60,0.3)" strokeWidth="1" />
            <line x1="100" y1="600" x2="350" y2="900" stroke="rgba(254,215,170,0.3)" strokeWidth="1" />
            <line x1="400" y1="600" x2="550" y2="900" stroke="rgba(251,146,60,0.25)" strokeWidth="1" />
          </svg>
        </div>

        <div className="lp-abstract" style={{ opacity: isCustomerCxo ? 1 : 0 }}>
          <svg viewBox="0 0 800 900" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="gr1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#052e16" /><stop offset="100%" stopColor="#16a34a" /></linearGradient>
              <linearGradient id="gr2" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stopColor="#14532d" /><stop offset="100%" stopColor="#4ade80" /></linearGradient>
              <linearGradient id="gr3" x1="50%" y1="0%" x2="50%" y2="100%"><stop offset="0%" stopColor="#22c55e" /><stop offset="100%" stopColor="#166534" /></linearGradient>
            </defs>
            <polygon points="0,0 350,0 150,400" fill="url(#gr1)" opacity="0.5" />
            <polygon points="200,0 800,0 800,350 400,250" fill="url(#gr2)" opacity="0.35" />
            <polygon points="0,300 300,500 0,700" fill="url(#gr3)" opacity="0.4" />
            <polygon points="500,200 800,100 800,550 600,450" fill="url(#gr1)" opacity="0.3" />
            <polygon points="100,600 450,500 350,900 0,900" fill="url(#gr2)" opacity="0.45" />
            <polygon points="400,600 800,500 800,900 550,900" fill="url(#gr3)" opacity="0.4" />
            <line x1="0" y1="0" x2="150" y2="400" stroke="rgba(74,222,128,0.4)" strokeWidth="1" />
            <line x1="350" y1="0" x2="150" y2="400" stroke="rgba(74,222,128,0.3)" strokeWidth="1" />
            <line x1="100" y1="600" x2="350" y2="900" stroke="rgba(134,239,172,0.3)" strokeWidth="1" />
            <line x1="400" y1="600" x2="550" y2="900" stroke="rgba(74,222,128,0.25)" strokeWidth="1" />
          </svg>
        </div>
        <div className="lp-abstract" style={{ opacity: isVendor ? 1 : 0 }}>
          <svg viewBox="0 0 800 900" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="y1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#78350f" /><stop offset="100%" stopColor="#d97706" /></linearGradient>
              <linearGradient id="y2" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stopColor="#b45309" /><stop offset="100%" stopColor="#f59e0b" /></linearGradient>
              <linearGradient id="y3" x1="50%" y1="0%" x2="50%" y2="100%"><stop offset="0%" stopColor="#d97706" /><stop offset="100%" stopColor="#92400e" /></linearGradient>
            </defs>
            <polygon points="0,0 350,0 150,400" fill="url(#y1)" opacity="0.5" />
            <polygon points="200,0 800,0 800,350 400,250" fill="url(#y2)" opacity="0.35" />
            <polygon points="0,300 300,500 0,700" fill="url(#y3)" opacity="0.4" />
            <polygon points="500,200 800,100 800,550 600,450" fill="url(#y1)" opacity="0.3" />
            <polygon points="100,600 450,500 350,900 0,900" fill="url(#y2)" opacity="0.45" />
            <polygon points="400,600 800,500 800,900 550,900" fill="url(#y3)" opacity="0.4" />
            <polygon points="250,200 500,100 450,400 200,350" fill="url(#y1)" opacity="0.2" />
            <polygon points="600,400 750,350 800,600 650,550" fill="url(#y2)" opacity="0.25" />
            <line x1="0" y1="0" x2="150" y2="400" stroke="rgba(252,211,77,0.4)" strokeWidth="1" />
            <line x1="350" y1="0" x2="150" y2="400" stroke="rgba(252,211,77,0.3)" strokeWidth="1" />
            <line x1="200" y1="0" x2="400" y2="250" stroke="rgba(253,230,138,0.25)" strokeWidth="1" />
            <line x1="500" y1="200" x2="600" y2="450" stroke="rgba(252,211,77,0.3)" strokeWidth="1" />
            <line x1="100" y1="600" x2="350" y2="900" stroke="rgba(253,230,138,0.3)" strokeWidth="1" />
            <line x1="400" y1="600" x2="550" y2="900" stroke="rgba(252,211,77,0.25)" strokeWidth="1" />
          </svg>
        </div>

        {/* Top — logos */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', marginTop: -280 }}>
          <img src={tradenxtLogo} alt="TradeNXT™" style={{ height: 120 }} />
        </div>

        {/* Middle — slide content (compact fixed height) */}
        <div style={{ position: 'relative', zIndex: 1, width: '100%', padding: '12px 0 10px', fontSize: '0.7em', display: 'flex', justifyContent: 'center', marginTop: 70 }}>
          <div style={{ width: '100%' }}>
            <div className={slideAnim ? 'slide-enter' : 'slide-exit'}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12, justifyContent: 'center' }}>
                <span style={{ fontSize: 34, lineHeight: 1 }}>{SLIDES[slide].icon}</span>
                <h2 style={{ fontSize: 'clamp(15px, 1.75vw, 24px)' as any, fontWeight: 800, color: '#fff', lineHeight: 1.2, letterSpacing: '-0.4px' }}>
                  {SLIDES[slide].title}
                </h2>
              </div>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)', lineHeight: 1.65, marginBottom: 16, maxWidth: 600, margin: '0 auto 16px' }}>
                {SLIDES[slide].body}
              </p>
              <div className="stat-pill" style={{ display: 'inline-flex', margin: '0 auto' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: isVendor ? '#fbbf24' : isCustomerCxo ? '#4ade80' : isCxo ? '#fb923c' : isCentral ? '#e879f9' : '#93c5fd', display: 'inline-block' }} />
                {SLIDES[slide].tag}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom — dots */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'center' }}>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            {SLIDES.map((_, i) => (
              <button key={i} onClick={() => goToSlide(i)} style={{ width: i === slide ? 24 : 8, height: 8, borderRadius: 4, border: 'none', cursor: 'pointer', background: i === slide ? '#fff' : 'rgba(255,255,255,0.35)', transition: 'all 0.4s ease', padding: 0 }} />
            ))}
          </div>
        </div>

        {/* Certifications + Footer — stuck to bottom */}
        <div style={{ position: 'absolute', bottom: 12, left: 0, right: 0, zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Divider */}
          <div style={{ height: 1, width: '80%', background: 'rgba(255,255,255,0.15)', marginBottom: 18 }} />

          {/* ── CERTIFICATIONS ── */}
          <div style={{ marginBottom: 0, transform: 'scale(0.7)', transformOrigin: 'top center' }}>
            <div style={{ fontSize: 15.5, color: '#fff', fontWeight: 800, letterSpacing: '1.8px', textTransform: 'uppercase', marginBottom: 14 }}>Certifications &amp; Recognition</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'center' }}>
              {[{ label: 'ISO 9001', file: '/certs/iso-9001.pdf' }, { label: 'ISO/IEC 27001', file: '/certs/iso-27001.pdf' }, { label: 'ISO/IEC 42001', file: '/certs/iso-42001.pdf' }].map(c => (
                <a key={c.label} href={c.file} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(74,222,128,0.18)', border: '1.5px solid rgba(74,222,128,0.6)', borderRadius: 22, padding: '7px 17px', whiteSpace: 'nowrap', textDecoration: 'none', cursor: 'pointer', transition: 'background 0.2s' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>
                  </svg>
                  <span style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>{c.label}</span>
                </a>
              ))}
              <a href="/certs/dpiit.pdf" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(251,191,36,0.18)', border: '1.5px solid rgba(251,191,36,0.6)', borderRadius: 22, padding: '7px 17px', whiteSpace: 'nowrap', textDecoration: 'none', cursor: 'pointer', transition: 'background 0.2s' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
                <span style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>DPIIT</span>
                <span style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.75)', fontWeight: 500 }}>DIPP218010</span>
              </a>
            </div>
          </div>

          {/* Footer */}
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '90%' }}>
            <span>© 2026 ProcurAI Technologies Pvt. Ltd.</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              Powered by <img src={awsLogo} alt="AWS" style={{ height: 30 }} />
            </span>
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL ────────────────────────────────────────────────── */}
      <div className="lp-right">
        <div className="lp-right-inner">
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
          <div style={{ width: '100%', maxWidth: 360, transform: 'scale(0.9)', transformOrigin: 'center center' }}>
            <div className={`form-fade ${(formFading || loginTypeFading) ? 'form-fade-out' : 'form-fade-in'}`}>
            {/* Welcome heading */}
            <div style={{ marginBottom: 28, textAlign: 'center', width: '120%', marginLeft: '-10%' }}>
              <h1 style={{ fontSize: 'clamp(24px, 5vw, 34px)', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.4px', marginBottom: 6, whiteSpace: 'nowrap' }}>
                Welcome to TradeNXT ™ 🚀
              </h1>
              <p style={{ fontSize: 13, color: '#64748b' }}>
                India's Omnichannel B2B Procurement<br/>Aggregator Platform
              </p>
            </div>

            {/* Mode pill — only for client */}
            {displayedTab === 'client' && (
              <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
                {(['central', 'branch', 'cxo'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => handleLoginTypeChange(t)}
                    style={{
                      flex: 1,
                      padding: '8px 0',
                      borderRadius: 10,
                      border: `1.5px solid ${loginType === t ? accent : '#e2e8f0'}`,
                      background: loginType === t ? (isCxo ? 'rgba(234,88,12,0.08)' : isCentral ? 'rgba(168,85,247,0.08)' : 'rgba(37,99,235,0.06)') : '#fff',
                      color: loginType === t ? accent : '#94a3b8',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    {t === 'central' ? '🏛 Central Admin' : t === 'branch' ? '🏢 Branch Admin' : '📊 CXO'}
                  </button>
                ))}
              </div>
            )}

            {/* Form */}
            {displayedTab === 'vendor'
              ? <VendorLoginForm />
              : <ClientLoginForm loginType={displayedLoginType} onLoginTypeChange={handleLoginTypeChange} accent={accent} accentDark={accentDark} cxoMode={cxoMode} onCxoModeChange={handleCxoModeChange} />
            }

            {/* Role info cards */}
            <div style={{ marginTop: 24, borderTop: `1.5px solid ${accent}22`, paddingTop: 16 }}>
              {displayedTab === 'vendor' ? (
                <>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#0f172a', marginBottom: 8, letterSpacing: '0.2px' }}>🏪 Vendor Portal — What you can do</div>
                  {[
                    { icon: '📋', title: 'View Purchase Orders', desc: 'Access all POs raised by client branches.' },
                    { icon: '📦', title: 'Manage Fulfillment', desc: 'Accept, dispatch and track orders.' },
                    { icon: '💰', title: 'Rate Cards & Pricing', desc: 'View pre-negotiated rate cards.' },
                    { icon: '📊', title: 'Performance Dashboard', desc: 'Track SLA and delivery scores.' },
                    { icon: '🔔', title: 'Notifications', desc: 'Instant alerts on orders & approvals.' },
                  ].map(({ icon, title, desc }) => (
                    <div key={title} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, padding: '6px 10px', borderRadius: 8, background: '#f8fafc' }}>
                      <span style={{ fontSize: 14, flexShrink: 0 }}>{icon}</span>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 600, color: '#1e293b' }}>{title}</span>
                        <span style={{ fontSize: 10, color: '#94a3b8' }}>{desc}</span>
                      </div>
                    </div>
                  ))}
                </>
              ) : displayedLoginType === 'cxo' ? (
                <>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#0f172a', marginBottom: 8, letterSpacing: '0.2px' }}>📊 CXO Dashboard — What you can do</div>
                  {[
                    { icon: '📈', title: 'Procurement Cockpit', desc: 'Bird\'s-eye view of all spend & budgets.' },
                    { icon: '🏢', title: 'Multi-Brand Overview', desc: 'Compare performance across business units.' },
                    { icon: '⚠️', title: 'Risk & Alerts', desc: 'Actionable watchlist for approvals & overruns.' },
                    { icon: '🔄', title: 'Order Lifecycle', desc: 'Track fulfilment stages & bottlenecks.' },
                  ].map(({ icon, title, desc }) => (
                    <div key={title} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, padding: '6px 10px', borderRadius: 8, background: '#f8fafc' }}>
                      <span style={{ fontSize: 14, flexShrink: 0 }}>{icon}</span>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 600, color: '#1e293b' }}>{title}</span>
                        <span style={{ fontSize: 10, color: '#94a3b8' }}>{desc}</span>
                      </div>
                    </div>
                  ))}
                </>
              ) : displayedLoginType === 'central' ? (
                <>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#0f172a', marginBottom: 8, letterSpacing: '0.2px' }}>🏛 Central Admin — What you can do</div>
                  {[
                    { icon: '🏢', title: 'Manage All Branches', desc: 'Oversee all locations from one place.' },
                    { icon: '👥', title: 'User & Role Management', desc: 'Assign roles and control access.' },
                    { icon: '💳', title: 'Budget & Policy Control', desc: 'Set limits and approval thresholds.' },
                    { icon: '📊', title: 'Organisation Analytics', desc: 'Full visibility across all branches.' },
                  ].map(({ icon, title, desc }) => (
                    <div key={title} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, padding: '6px 10px', borderRadius: 8, background: '#f8fafc' }}>
                      <span style={{ fontSize: 14, flexShrink: 0 }}>{icon}</span>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 600, color: '#1e293b' }}>{title}</span>
                        <span style={{ fontSize: 10, color: '#94a3b8' }}>{desc}</span>
                      </div>
                    </div>
                  ))}
                </>
              ) : (
                <>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#0f172a', marginBottom: 8, letterSpacing: '0.2px' }}>🏢 Branch Admin — What you can do</div>
                  {[
                    { icon: '🛒', title: 'Place & Manage Orders', desc: 'Raise POs within approved budgets.' },
                    { icon: '👤', title: 'Branch User Management', desc: 'Manage users for your branch.' },
                    { icon: '✅', title: 'Order Approvals', desc: 'Review and approve branch orders.' },
                    { icon: '📈', title: 'Branch Reports', desc: 'Track spend and vendor performance.' },
                  ].map(({ icon, title, desc }) => (
                    <div key={title} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, padding: '6px 10px', borderRadius: 8, background: '#f8fafc' }}>
                      <span style={{ fontSize: 14, flexShrink: 0 }}>{icon}</span>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 600, color: '#1e293b' }}>{title}</span>
                        <span style={{ fontSize: 10, color: '#94a3b8' }}>{desc}</span>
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
        <div className="lp-footer" style={{ flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 500 }}>TradeNXT™ - A ProcurAI Technologies' Initiative</span>
          <a
            href="mailto:support@tradenxt.com"
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: accent, textDecoration: 'none', fontWeight: 500 }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
            </svg>
            support@tradenxt.com
          </a>
        </div>
        </div>
      </div>
    </div>
  )
}
