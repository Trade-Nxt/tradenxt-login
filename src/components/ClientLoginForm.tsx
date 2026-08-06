import { useState } from 'react'
import { redirectAfterLogin } from '../utils/redirect'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

interface Props {
  loginType: 'branch' | 'central' | 'cxo'
  onLoginTypeChange: (type: 'branch' | 'central' | 'cxo') => void
  accent: string
  accentDark: string
  cxoMode?: 'company' | 'customer'
  onCxoModeChange?: (m: 'company' | 'customer') => void
}

const CUSTOMER_CREDS: Record<string, string> = {
  'hdfccxo@tradenxt.com': 'HDFC Bank',
  'axiscxo@tradenxt.com': 'Axis Bank',
  'bobcxo@tradenxt.com':  'Bank of Baroda',
  'sbicxo@tradenxt.com':  'SBI Bank',
  'pnbcxo@tradenxt.com':  'Punjab National Bank',
}

export default function ClientLoginForm({ loginType, accent, accentDark, cxoMode = 'company', onCxoModeChange }: Props) {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError]       = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({})
  const [loading, setLoading]   = useState(false)

  const isCxo = loginType === 'cxo'

  const activeAccent     = isCxo && cxoMode === 'customer' ? '#166534' : accent
  const activeAccentDark = isCxo && cxoMode === 'customer' ? '#14532d' : accentDark
  const accentLight      = `${activeAccent}18`

  const switchCxoMode = (m: 'company' | 'customer') => {
    onCxoModeChange?.(m)
    setEmail(''); setPassword(''); setError(''); setFieldErrors({})
  }

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!email.trim()) errs.email = 'Email address is required'
    if (!password)     errs.password = 'Password is required'
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleCxoSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!validate()) return
    const webUrl = import.meta.env.VITE_WEB_URL || 'http://localhost:5173'
    if (cxoMode === 'company') {
      if (email.trim() === 'cxo@tradenxt.com' && password === 'password123') {
        window.location.href = `${webUrl}/cxodashboard`
      } else {
        setError('Invalid Company CXO credentials')
      }
    } else {
      const bu = CUSTOMER_CREDS[email.toLowerCase().trim()]
      if (bu && password === 'password123') {
        window.location.href = `${webUrl}/customerdashboard?bu=${encodeURIComponent(bu)}`
      } else {
        setError('Invalid Customer credentials')
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!validate()) return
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
      redirectAfterLogin(user.role, token, {
        ...user,
        userType: user.userType || user.role,
        branchId: user.branchId || null,
        canApproveOrders: user.canApproveOrders || false,
        canCreateBranches: user.canCreateBranches || false,
        byvEnabled: user.byvEnabled || false,
      })
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={isCxo ? handleCxoSubmit : handleSubmit} noValidate>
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
        .cf-input-wrap { position: relative; }
        .cf-input-pw { padding-right: 44px; }
        .cf-eye {
          position: absolute; right: 13px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; padding: 0; color: #94a3b8;
          display: flex; align-items: center; transition: color 0.2s;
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
        @keyframes cf-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
        .cf-btn {
          width: 100%; padding: 12px; border-radius: 10px; border: none; cursor: pointer;
          color: #fff; font-size: 13px; font-weight: 700;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: opacity 0.2s, transform 0.2s, box-shadow 0.2s; font-family: inherit;
        }
        .cf-btn:hover:not(:disabled) { opacity: 0.92; transform: translateY(-1px); }
        .cf-btn:active:not(:disabled) { transform: translateY(0); }
        .cf-btn:disabled { opacity: 0.55; cursor: not-allowed; }
        .cf-spinner { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: cf-spin 0.7s linear infinite; }
        @keyframes cf-spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* CXO sub-tabs */}
      {isCxo && (
        <div style={{ display: 'flex', gap: 6, marginBottom: 20, background: '#f1f5f9', borderRadius: 10, padding: 4 }}>
          {(['company', 'customer'] as const).map(m => (
            <button key={m} type="button" onClick={() => switchCxoMode(m)} style={{
              flex: 1, padding: '7px 0', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: cxoMode === m ? '#fff' : 'transparent',
              color: cxoMode === m ? (m === 'company' ? accent : '#166534') : '#94a3b8',
              fontSize: 12, fontWeight: 700,
              boxShadow: cxoMode === m ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
              transition: 'all 0.2s',
            }}>
              {m === 'company' ? '🏛 Company Login' : '🏢 Customer Login'}
            </button>
          ))}
        </div>
      )}

      {/* Email */}
      <div className="cf-field">
        <label className="cf-label">Email Address</label>
        <input type="email" value={email}
          onChange={e => { setEmail(e.target.value); setFieldErrors(p => ({ ...p, email: undefined })) }}
          placeholder={isCxo && cxoMode === 'customer' ? 'hdfccxo@tradenxt.com' : 'you@company.com'}
          className="cf-input"
          style={{
            borderColor: fieldErrors.email ? '#dc2626' : email ? activeAccent : undefined,
            boxShadow: fieldErrors.email ? '0 0 0 3px rgba(220,38,38,0.1)' : email ? `0 0 0 3px ${accentLight}` : undefined,
          }}
        />
        {fieldErrors.email && <span className="cf-field-err">⚠ {fieldErrors.email}</span>}
      </div>

      {/* Password */}
      <div className="cf-field">
        <label className="cf-label">Password</label>
        <div className="cf-input-wrap">
          <input type={showPassword ? 'text' : 'password'} value={password}
            onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: undefined })) }}
            placeholder="••••••••" className="cf-input cf-input-pw"
            style={{
              borderColor: fieldErrors.password ? '#dc2626' : password ? activeAccent : undefined,
              boxShadow: fieldErrors.password ? '0 0 0 3px rgba(220,38,38,0.1)' : password ? `0 0 0 3px ${accentLight}` : undefined,
            }}
          />
          <button type="button" className="cf-eye" onClick={() => setShowPassword(p => !p)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {showPassword ? (<><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></>) : (<><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>)}
            </svg>
          </button>
        </div>
        {fieldErrors.password && <span className="cf-field-err">⚠ {fieldErrors.password}</span>}
      </div>

      {error && (
        <div className="cf-error">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}>
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          {error}
        </div>
      )}

      <button type="submit" disabled={loading} className="cf-btn" style={{
        background: `linear-gradient(135deg, ${activeAccent} 0%, ${activeAccentDark} 100%)`,
        boxShadow: `0 4px 14px ${activeAccent}55`, marginTop: 4,
      }}>
        {loading ? <span className="cf-spinner" /> : (isCxo ? 'Continue' : 'Sign In')}
        {!loading && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>}
      </button>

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
