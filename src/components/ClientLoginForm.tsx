import { useState } from 'react'
import { redirectAfterLogin } from '../utils/redirect'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

interface Props {
  loginType: 'branch' | 'central' | 'cxo'
  onLoginTypeChange: (type: 'branch' | 'central' | 'cxo') => void
  accent: string
  accentDark: string
}

export default function ClientLoginForm({ loginType, accent, accentDark }: Props) {
  const [email, setEmail]       = useState(loginType === 'cxo' ? 'cxo@tradenxt.com' : '')
  const [password, setPassword] = useState(loginType === 'cxo' ? 'cxo123' : '')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError]       = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({})
  const [loading, setLoading]   = useState(false)

  // CXO setup
  const [cxoStep, setCxoStep] = useState<'credentials' | 'setup'>('credentials')
  const [companyName, setCompanyName] = useState('Acme Corporation')
  const [businessUnits, setBusinessUnits] = useState(['North Division', 'South Division'])

  const accentLight = accent === '#a855f7' ? 'rgba(168,85,247,0.09)' : 'rgba(37,99,235,0.08)'
  const isCxo = loginType === 'cxo'

  const addBU = () => setBusinessUnits(prev => [...prev, ''])
  const removeBU = (i: number) => setBusinessUnits(prev => prev.filter((_, idx) => idx !== i))
  const updateBU = (i: number, val: string) => {
    setBusinessUnits(prev => prev.map((v, idx) => idx === i ? val : v))
    setFieldErrors(prev => { const n = { ...prev }; delete n[`bu_${i}`]; return n })
  }

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const errs: Record<string, string> = {}
    if (!email.trim()) errs.email = 'Email address is required'
    if (!password)     errs.password = 'Password is required'
    if (Object.keys(errs).length) { setFieldErrors(errs); return }
    setFieldErrors({})

    if (email === 'cxo@tradenxt.com' && password === 'cxo123') {
      setCxoStep('setup')
    } else {
      setError('Invalid CXO credentials')
    }
  }

  const handleSetupSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const errs: Record<string, string> = {}
    if (!companyName.trim()) errs.companyName = 'Company name is required'
    businessUnits.forEach((bu, i) => {
      if (!bu.trim()) errs[`bu_${i}`] = 'Business unit name is required'
    })
    if (Object.keys(errs).length) { setFieldErrors(errs); return }
    setFieldErrors({})

    const config = btoa(JSON.stringify({
      companyName: companyName.trim(),
      businessUnits: businessUnits.map(b => b.trim()).filter(Boolean),
    }))
    const webUrl = import.meta.env.VITE_WEB_URL || 'http://localhost:5173'
    window.location.href = `${webUrl}/cxodashboard?config=${config}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const errs: Record<string, string> = {}
    if (!email.trim()) errs.email = 'Email address is required'
    if (!password)     errs.password = 'Password is required'
    if (Object.keys(errs).length) { setFieldErrors(errs); return }
    setFieldErrors({})
    setLoading(true)

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, loginType }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || data.error || 'Login failed')

      const user  = data.user
      const token = data.accessToken || data.token

      if (user.role !== 'central_admin' && user.role !== 'branch_admin') {
        setError('This account does not have client portal access.')
        return
      }

      const authUser = {
        ...user,
        userType:          user.userType          || user.role,
        branchId:          user.branchId          || null,
        canApproveOrders:  user.canApproveOrders  || false,
        canCreateBranches: user.canCreateBranches || false,
        byvEnabled:        user.byvEnabled        || false,
      }

      redirectAfterLogin(user.role, token, authUser)

    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  // ── CXO Setup Step ──────────────────────────────────────────────────────
  if (isCxo && cxoStep === 'setup') {
    return (
      <form onSubmit={handleSetupSubmit} noValidate>
        <style>{`
          .cf-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
          .cf-label { font-size: 11px; font-weight: 600; color: #374151; letter-spacing: 0.3px; }
          .cf-input {
            width: 100%; padding: 11px 14px; border-radius: 10px;
            border: 1.5px solid #e2e8f0; font-size: 13px; color: #0f172a;
            outline: none; background: #f8fafc;
            transition: border-color 0.25s, box-shadow 0.25s, background 0.25s;
            font-family: inherit;
          }
          .cf-input:focus { background: #fff; }
          .cf-field-err { font-size: 11px; color: #dc2626; display: flex; align-items: center; gap: 4px; margin-top: 2px; }
          .cf-error {
            padding: 11px 14px; border-radius: 10px;
            background: #fef2f2; border: 1px solid #fecaca;
            color: #dc2626; font-size: 12px; margin-bottom: 16px;
            display: flex; align-items: flex-start; gap: 8px;
          }
          .cf-btn {
            width: 100%; padding: 12px; border-radius: 10px; border: none; cursor: pointer;
            color: #fff; font-size: 13px; font-weight: 700;
            display: flex; align-items: center; justify-content: center; gap: 8px;
            transition: opacity 0.2s, transform 0.2s;
            font-family: inherit;
          }
          .cf-btn:hover:not(:disabled) { opacity: 0.92; transform: translateY(-1px); }
          .cf-btn:disabled { opacity: 0.55; cursor: not-allowed; }
        `}</style>

        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
          <button
            type="button"
            onClick={() => { setCxoStep('credentials'); setFieldErrors({}) }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 4, color: '#94a3b8', fontSize: 12 }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back
          </button>
          <div style={{ flex: 1, height: 2, borderRadius: 2, background: '#f1f5f9', overflow: 'hidden' }}>
            <div style={{ width: '100%', height: '100%', background: accent, borderRadius: 2 }} />
          </div>
          <span style={{ fontSize: 11, color: accent, fontWeight: 700 }}>Step 2 of 2</span>
        </div>

        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>Configure Your Dashboard</h3>
          <p style={{ fontSize: 11, color: '#64748b' }}>Set your company name and define business units to track.</p>
        </div>

        {/* Company Name */}
        <div className="cf-field">
          <label className="cf-label">Company Name <span style={{ color: accent }}>*</span></label>
          <input
            type="text"
            value={companyName}
            onChange={e => { setCompanyName(e.target.value); setFieldErrors(p => { const n = { ...p }; delete n.companyName; return n }) }}
            placeholder="e.g. Acme Corporation"
            className="cf-input"
            style={{
              borderColor: fieldErrors.companyName ? '#dc2626' : companyName ? accent : undefined,
              boxShadow: fieldErrors.companyName ? '0 0 0 3px rgba(220,38,38,0.1)' : companyName ? `0 0 0 3px ${accentLight}` : undefined,
            }}
          />
          {fieldErrors.companyName && <span className="cf-field-err">⚠ {fieldErrors.companyName}</span>}
        </div>

        {/* Business Units */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <label className="cf-label" style={{ marginBottom: 0 }}>Business Units <span style={{ color: accent }}>*</span></label>
            <span style={{ fontSize: 10, color: '#94a3b8' }}>Min. 2 required</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {businessUnits.map((bu, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ position: 'relative' }}>
                    <span style={{
                      position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                      fontSize: 11, fontWeight: 700, color: accent, minWidth: 18
                    }}>BU{i + 1}</span>
                    <input
                      type="text"
                      value={bu}
                      onChange={e => updateBU(i, e.target.value)}
                      placeholder={`e.g. ${['North Region', 'South Region', 'East Division', 'West Division', 'Corporate'][i] || `Unit ${i + 1}`}`}
                      className="cf-input"
                      style={{
                        paddingLeft: 42,
                        borderColor: fieldErrors[`bu_${i}`] ? '#dc2626' : bu ? accent : undefined,
                        boxShadow: fieldErrors[`bu_${i}`] ? '0 0 0 3px rgba(220,38,38,0.1)' : bu ? `0 0 0 3px ${accentLight}` : undefined,
                      }}
                    />
                  </div>
                  {fieldErrors[`bu_${i}`] && <span className="cf-field-err">⚠ {fieldErrors[`bu_${i}`]}</span>}
                </div>
                {businessUnits.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeBU(i)}
                    style={{
                      marginTop: 8, width: 32, height: 32, borderRadius: 8, border: '1.5px solid #fecaca',
                      background: '#fef2f2', color: '#dc2626', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Add BU button */}
          <button
            type="button"
            onClick={addBU}
            style={{
              marginTop: 10, width: '100%', padding: '9px 14px', borderRadius: 10,
              border: `1.5px dashed ${accent}66`, background: `${accent}08`,
              color: accent, fontSize: 12, fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              transition: 'background 0.2s, border-color 0.2s', fontFamily: 'inherit'
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = `${accent}14`; (e.currentTarget as HTMLButtonElement).style.borderColor = accent }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = `${accent}08`; (e.currentTarget as HTMLButtonElement).style.borderColor = `${accent}66` }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Business Unit
          </button>
        </div>

        {error && (
          <div className="cf-error">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}>
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
          </div>
        )}

        <button
          type="submit"
          className="cf-btn"
          style={{ background: `linear-gradient(135deg, ${accent} 0%, ${accentDark} 100%)`, boxShadow: `0 4px 14px ${accent}55`, marginTop: 4 }}
        >
          Launch CXO Dashboard
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
          </svg>
        </button>
      </form>
    )
  }

  // ── CXO Credentials Step (or non-CXO form) ───────────────────────────────
  const onSubmit = isCxo ? handleCredentialsSubmit : handleSubmit

  return (
    <form onSubmit={onSubmit} noValidate>
      <style>{`
        .cf-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
        .cf-label { font-size: 11px; font-weight: 600; color: #374151; letter-spacing: 0.3px; }
        .cf-input {
          width: 100%;
          padding: 11px 14px;
          border-radius: 10px;
          border: 1.5px solid #e2e8f0;
          font-size: 13px;
          color: #0f172a;
          outline: none;
          background: #f8fafc;
          transition: border-color 0.25s, box-shadow 0.25s, background 0.25s;
          font-family: inherit;
        }
        .cf-input:focus { background: #fff; }
        .cf-input-wrap { position: relative; }
        .cf-input-pw { padding-right: 44px; }
        .cf-eye {
          position: absolute; right: 13px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; padding: 0; color: #94a3b8;
          display: flex; align-items: center;
          transition: color 0.2s;
        }
        .cf-eye:hover { color: #64748b; }
        .cf-field-err { font-size: 11px; color: #dc2626; display: flex; align-items: center; gap: 4px; margin-top: 2px; }
        .cf-error {
          padding: 11px 14px; border-radius: 10px;
          background: #fef2f2; border: 1px solid #fecaca;
          color: #dc2626; font-size: 12px; margin-bottom: 16px;
          display: flex; align-items: flex-start; gap: 8px;
          animation: cf-shake 0.4s ease;
        }
        @keyframes cf-shake {
          0%,100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .cf-btn {
          width: 100%; padding: 12px;
          border-radius: 10px; border: none; cursor: pointer;
          color: #fff; font-size: 13px; font-weight: 700;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: opacity 0.2s, transform 0.2s, box-shadow 0.2s;
          font-family: inherit;
        }
        .cf-btn:hover:not(:disabled) { opacity: 0.92; transform: translateY(-1px); }
        .cf-btn:active:not(:disabled) { transform: translateY(0); }
        .cf-btn:disabled { opacity: 0.55; cursor: not-allowed; }
        .cf-spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff; border-radius: 50%;
          animation: cf-spin 0.7s linear infinite;
        }
        @keyframes cf-spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* CXO step indicator */}
      {isCxo && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
          <div style={{ flex: 1, height: 2, borderRadius: 2, background: '#f1f5f9', overflow: 'hidden' }}>
            <div style={{ width: '50%', height: '100%', background: accent, borderRadius: 2 }} />
          </div>
          <span style={{ fontSize: 11, color: accent, fontWeight: 700 }}>Step 1 of 2</span>
        </div>
      )}

      {/* Email */}
      <div className="cf-field">
        <label className="cf-label">Email Address</label>
        <input
          type="email"
          value={email}
          onChange={e => { setEmail(e.target.value); setFieldErrors(p => ({ ...p, email: undefined })) }}
          placeholder="you@company.com"
          className="cf-input"
          style={{
            borderColor: fieldErrors.email ? '#dc2626' : email ? accent : undefined,
            boxShadow: fieldErrors.email ? '0 0 0 3px rgba(220,38,38,0.1)' : email ? `0 0 0 3px ${accentLight}` : undefined,
          }}
        />
        {fieldErrors.email && <span className="cf-field-err">⚠ {fieldErrors.email}</span>}
      </div>

      {/* Password */}
      <div className="cf-field">
        <label className="cf-label">Password</label>
        <div className="cf-input-wrap">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: undefined })) }}
            placeholder="••••••••"
            className="cf-input cf-input-pw"
            style={{
              borderColor: fieldErrors.password ? '#dc2626' : password ? accent : undefined,
              boxShadow: fieldErrors.password ? '0 0 0 3px rgba(220,38,38,0.1)' : password ? `0 0 0 3px ${accentLight}` : undefined,
            }}
          />
          <button type="button" className="cf-eye" onClick={() => setShowPassword(p => !p)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {showPassword ? (
                <>
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </>
              ) : (
                <>
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </>
              )}
            </svg>
          </button>
        </div>
        {fieldErrors.password && <span className="cf-field-err">⚠ {fieldErrors.password}</span>}
      </div>

      {/* Server error */}
      {error && (
        <div className="cf-error">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}>
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          {error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="cf-btn"
        style={{
          background: `linear-gradient(135deg, ${accent} 0%, ${accentDark} 100%)`,
          boxShadow: `0 4px 14px ${accent}55`,
          marginTop: 4,
        }}
      >
        {loading ? <span className="cf-spinner" /> : (isCxo ? 'Continue' : 'Sign In')}
        {!loading && (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
          </svg>
        )}
      </button>

      {/* Forgot + Register — hidden for CXO */}
      {!isCxo && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
          <a href="/forgot-password" style={{ fontSize: 12, color: accent, fontWeight: 600, textDecoration: 'none' }}
            onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
            onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}>
            Forgot password?
          </a>
          <a href="/register" style={{ fontSize: 12, color: '#64748b', fontWeight: 500, textDecoration: 'none' }}
            onMouseEnter={e => (e.currentTarget.style.color = accent)}
            onMouseLeave={e => (e.currentTarget.style.color = '#64748b')}>
            New here? <strong style={{ color: accent }}>Register</strong>
          </a>
        </div>
      )}
    </form>
  )
}
