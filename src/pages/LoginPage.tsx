import { useState, useRef, useEffect } from 'react'
import VendorLoginForm from '../components/VendorLoginForm'
import ClientLoginForm from '../components/ClientLoginForm'
import tradenxtLogo from '../assets/tradenxt-logo.svg'

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<'vendor' | 'client'>('client')
  const [formHeight, setFormHeight] = useState<number | undefined>(undefined)
  const [fading, setFading] = useState(false)
  const [displayedTab, setDisplayedTab] = useState<'vendor' | 'client'>('client')
  const formRef = useRef<HTMLDivElement>(null)

  const isVendor = activeTab === 'vendor'

  // Measure form height after displayed tab changes
  useEffect(() => {
    if (formRef.current) {
      setFormHeight(formRef.current.scrollHeight)
    }
  }, [displayedTab])

  const handleTabChange = (tab: 'vendor' | 'client') => {
    if (tab === activeTab) return
    setActiveTab(tab)
    // Fade out current form
    setFading(true)
    setTimeout(() => {
      // Switch displayed form and fade in
      setDisplayedTab(tab)
      setFading(false)
    }, 250)
  }

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }

        @keyframes float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -20px) scale(1.05); }
          66% { transform: translate(-20px, 15px) scale(0.95); }
        }

        @keyframes pulse-glow {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
        }

        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .login-page {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px 16px;
          position: relative;
          overflow: hidden;
        }

        /* Two background layers for smooth gradient crossfade */
        .bg-layer {
          position: absolute;
          inset: 0;
          transition: opacity 1s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .bg-client {
          background: linear-gradient(160deg, #3b82f6 0%, #2563eb 20%, #1e40af 40%, #1e3a8a 60%, #172554 80%, #0f172a 100%);
        }
        .bg-vendor {
          background: linear-gradient(135deg, #fde68a 0%, #fbbf24 25%, #f59e0b 50%, #d97706 75%, #b45309 100%);
        }

        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(60px);
          pointer-events: none;
          transition: background 1.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .orb-1 {
          width: 300px;
          height: 300px;
          top: -80px;
          left: -80px;
          animation: float 8s ease-in-out infinite;
        }
        .is-vendor .orb-1 { background: rgba(251, 191, 36, 0.4); }
        .is-client .orb-1 { background: rgba(59, 130, 246, 0.3); }

        .orb-2 {
          width: 400px;
          height: 400px;
          bottom: -120px;
          right: -100px;
          animation: float 10s ease-in-out infinite reverse;
        }
        .is-vendor .orb-2 { background: rgba(217, 119, 6, 0.3); }
        .is-client .orb-2 { background: rgba(30, 64, 175, 0.3); }

        .orb-3 {
          width: 200px;
          height: 200px;
          top: 50%;
          left: 60%;
          animation: pulse-glow 6s ease-in-out infinite;
        }
        .is-vendor .orb-3 { background: rgba(245, 158, 11, 0.25); }
        .is-client .orb-3 { background: rgba(96, 165, 250, 0.2); }

        .orb-4 {
          width: 150px;
          height: 150px;
          top: 30%;
          right: 15%;
          animation: float 12s ease-in-out infinite 2s;
        }
        .is-vendor .orb-4 { background: rgba(252, 211, 77, 0.3); }
        .is-client .orb-4 { background: rgba(37, 99, 235, 0.25); }

        .particle {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          animation: float 15s ease-in-out infinite;
          transition: background 1.2s ease;
        }
        .is-vendor .particle { background: rgba(255,255,255,0.15); }
        .is-client .particle { background: rgba(255,255,255,0.08); }

        .login-container {
          width: 100%;
          max-width: 380px;
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
          z-index: 1;
          animation: slide-up 0.6s ease-out;
        }

        .login-header {
          text-align: center;
          margin-bottom: 22px;
        }

        .logo-wrap {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 14px;
          background: #000;
          border-radius: 16px;
          padding: 15px 30px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.3);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .logo-wrap:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 40px rgba(0,0,0,0.4);
        }

        .login-title {
          font-size: 23px;
          font-weight: 700;
          margin: 0 0 6px;
          transition: color 1s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .is-vendor .login-title { color: #000; }
        .is-client .login-title { color: #fff; }

        .login-subtitle {
          font-size: 12px;
          margin: 0;
          transition: color 1s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .is-vendor .login-subtitle { color: rgba(0,0,0,0.7); }
        .is-client .login-subtitle { color: rgba(255,255,255,0.8); }

        .login-initiative {
          font-size: 13px;
          font-weight: 400;
          margin: 4px 0 6px;
          transition: color 1s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .is-vendor .login-initiative { color: rgba(0,0,0,0.7); }
        .is-client .login-initiative { color: rgba(255,255,255,0.8); }

        .login-card {
          background: rgba(255, 255, 255, 0.97);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          width: 100%;
          box-shadow: 0 25px 60px rgba(0,0,0,0.15);
          overflow: hidden;
          transition: box-shadow 0.3s ease;
        }
        .login-card:hover {
          box-shadow: 0 30px 70px rgba(0,0,0,0.2);
        }

        .tabs {
          display: flex;
          border-bottom: 1px solid #e5e7eb;
          position: relative;
        }

        .tab-indicator {
          position: absolute;
          bottom: 0;
          height: 3px;
          width: 50%;
          border-radius: 3px 3px 0 0;
          transition: left 0.5s cubic-bezier(0.4, 0, 0.2, 1), background 0.5s ease;
        }
        .is-vendor .tab-indicator {
          background: linear-gradient(90deg, #f59e0b, #d97706);
          left: 50%;
        }
        .is-client .tab-indicator {
          background: linear-gradient(90deg, #3b82f6, #2563eb);
          left: 0;
        }

        .tab-btn {
          flex: 1;
          padding: 13px;
          border: none;
          background: transparent;
          font-size: 12px;
          font-weight: 600;
          color: #9ca3af;
          cursor: pointer;
          transition: color 0.4s ease;
          position: relative;
          z-index: 1;
        }
        .tab-btn:hover { color: #6b7280; }
        .is-vendor .tab-btn.active { color: #d97706; }
        .is-client .tab-btn.active { color: #2563eb; }

        .form-wrap {
          padding: 24px 22px;
          overflow: hidden;
          transition: height 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .form-inner {
          transition: opacity 0.25s ease, transform 0.25s ease;
        }
        .form-inner.fading {
          opacity: 0;
          transform: translateY(6px);
        }
        .form-inner.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .login-footer {
          margin-top: 18px;
          font-size: 11px;
          text-align: center;
          transition: color 1s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .is-vendor .login-footer { color: rgba(0,0,0,0.5); }
        .is-client .login-footer { color: rgba(255,255,255,0.6); }
      `}</style>

      <div className="login-page">
        {/* Background layers — crossfade via opacity */}
        <div className="bg-layer bg-client" style={{ opacity: isVendor ? 0 : 1 }} />
        <div className="bg-layer bg-vendor" style={{ opacity: isVendor ? 1 : 0 }} />

        {/* Orbs & particles */}
        <div className={isVendor ? 'is-vendor' : 'is-client'} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
          <div className="orb orb-4" />
          <div className="particle" style={{ width: 8, height: 8, top: '20%', left: '25%', animationDelay: '0s' }} />
          <div className="particle" style={{ width: 6, height: 6, top: '60%', left: '15%', animationDelay: '3s' }} />
          <div className="particle" style={{ width: 10, height: 10, top: '40%', right: '20%', animationDelay: '6s' }} />
          <div className="particle" style={{ width: 5, height: 5, top: '75%', right: '30%', animationDelay: '9s' }} />
          <div className="particle" style={{ width: 7, height: 7, top: '15%', right: '40%', animationDelay: '4s' }} />
        </div>

        <div className={`login-container ${isVendor ? 'is-vendor' : 'is-client'}`}>
          {/* Logo and Header */}
          <div className="login-header">
            <div className="logo-wrap">
              <img src={tradenxtLogo} alt="TradeNXT ™" style={{ height: 50, width: 'auto' }} />
            </div>
            <h1 className="login-title">Welcome to TradeNXT ™</h1>
            <p className="login-initiative">A ProcurAI Technologies' Initiative</p>
            <p className="login-subtitle">B2B Procurement Platform — Sign in to continue</p>
          </div>

          {/* Login Card */}
          <div className="login-card">
            {/* Tabs */}
            <div className="tabs">
              <button
                onClick={() => handleTabChange('client')}
                className={`tab-btn ${activeTab === 'client' ? 'active' : ''}`}
              >
                Client Login
              </button>
              <button
                onClick={() => handleTabChange('vendor')}
                className={`tab-btn ${activeTab === 'vendor' ? 'active' : ''}`}
              >
                Vendor Login
              </button>
              <div className="tab-indicator" />
            </div>

            {/* Form with animated height */}
            <div
              className="form-wrap"
              style={formHeight ? { height: formHeight + 64 } : undefined}
            >
              <div
                ref={formRef}
                className={`form-inner ${fading ? 'fading' : 'visible'}`}
              >
                {displayedTab === 'vendor' ? <VendorLoginForm /> : <ClientLoginForm />}
              </div>
            </div>
          </div>

          {/* Footer */}
          <p className="login-footer">© {new Date().getFullYear()} ProcurAI Technologies Pvt. Ltd. All rights reserved.</p>
        </div>
      </div>
    </>
  )
}
