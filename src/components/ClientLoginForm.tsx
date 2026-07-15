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
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError]       = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [loading, setLoading]   = useState(false)

  const accentLight = accent === '#a855f7' ? 'rgba(168,85,247,0.09)' : 'rgba(37,99,235,0.08)'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const errs: { email?: string; password?: string } = {}
    if (!email.trim()) errs.email = 'Email address is required'
    if (!password)     errs.password = 'Password is required'
    if (Object.keys(errs).length) { setFieldErrors(errs); return }
    setFieldErrors({})
    setLoading(true)

    try {
      // CXO hardcoded login — no backend call
      if (loginType === 'cxo') {
        if (email === 'cxo@tradenxt.com' && password === 'cxo123') {
          const webUrl = import.meta.env.VITE_WEB_URL || 'http://localhost:5173'
          window.location.href = `${webUrl}/cxodashboard`
          return
        } else {
          throw new Error('Invalid CXO credentials')
        }
      }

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

  return (
    <form onSubmit={handleSubmit} noValidate>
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
        {loading ? <span className="cf-spinner" /> : 'Sign In'}
        {!loading && (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
          </svg>
        )}
      </button>

      {/* Forgot + Register */}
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
    </form>
  )
}
