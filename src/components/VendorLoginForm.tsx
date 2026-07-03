import { useState } from 'react'
import { loginUser } from '../api/auth'
import { redirectAfterLogin } from '../utils/redirect'

const ACCENT      = '#f59e0b'
const ACCENT_DARK = '#d97706'
const ACCENT_LIGHT = 'rgba(245,158,11,0.08)'

export default function VendorLoginForm() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError]       = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string }>({})
  const [loading, setLoading]   = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const errs: { username?: string; password?: string } = {}
    if (!username.trim()) errs.username = 'Username is required'
    if (!password)        errs.password = 'Password is required'
    if (Object.keys(errs).length) { setFieldErrors(errs); return }
    setFieldErrors({})
    setLoading(true)
    try {
      const res = await loginUser(username, password, 'vendor')
      if (res.user.role !== 'vendor') {
        setError('This account does not have vendor portal access.')
        return
      }
      const token = res.token || res.accessToken
      redirectAfterLogin(res.user.role, token, res.user)
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <style>{`
        .vf-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
        .vf-label { font-size: 11px; font-weight: 600; color: #374151; letter-spacing: 0.3px; }
        .vf-input {
          width: 100%; padding: 11px 14px;
          border-radius: 10px; border: 1.5px solid #e2e8f0;
          font-size: 13px; color: #0f172a; outline: none;
          background: #f8fafc; font-family: inherit;
          transition: border-color 0.25s, box-shadow 0.25s, background 0.25s;
        }
        .vf-input:focus { background: #fff; }
        .vf-input-wrap { position: relative; }
        .vf-input-pw { padding-right: 44px; }
        .vf-eye {
          position: absolute; right: 13px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; padding: 0; color: #94a3b8;
          display: flex; align-items: center; transition: color 0.2s;
        }
        .vf-eye:hover { color: #64748b; }
        .vf-field-err { font-size: 11px; color: #dc2626; display: flex; align-items: center; gap: 4px; margin-top: 2px; }
        .vf-error {
          padding: 11px 14px; border-radius: 10px;
          background: #fef2f2; border: 1px solid #fecaca;
          color: #dc2626; font-size: 12px; margin-bottom: 16px;
          display: flex; align-items: flex-start; gap: 8px;
          animation: vf-shake 0.4s ease;
        }
        @keyframes vf-shake {
          0%,100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .vf-btn {
          width: 100%; padding: 12px;
          border-radius: 10px; border: none; cursor: pointer;
          color: #000; font-size: 13px; font-weight: 700;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%);
          box-shadow: 0 4px 14px rgba(245,158,11,0.4);
          transition: opacity 0.2s, transform 0.2s;
          font-family: inherit; margin-top: 4px;
        }
        .vf-btn:hover:not(:disabled) { opacity: 0.92; transform: translateY(-1px); }
        .vf-btn:active:not(:disabled) { transform: translateY(0); }
        .vf-btn:disabled { opacity: 0.55; cursor: not-allowed; }
        .vf-spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(0,0,0,0.2);
          border-top-color: #000; border-radius: 50%;
          animation: vf-spin 0.7s linear infinite;
        }
        @keyframes vf-spin { to { transform: rotate(360deg); } }
        .vf-hint { font-size: 12px; color: #94a3b8; text-align: center; margin-top: 20px; }
        .vf-link { color: #d97706; font-weight: 600; text-decoration: none; }
        .vf-link:hover { text-decoration: underline; }
      `}</style>

      {/* Username */}
      <div className="vf-field">
        <label className="vf-label">Username</label>
        <input
          type="text"
          value={username}
          onChange={e => { setUsername(e.target.value); setFieldErrors(p => ({ ...p, username: undefined })) }}
          placeholder="e.g. clientname-ven0001"
          className="vf-input"
          style={{
            borderColor: fieldErrors.username ? '#dc2626' : username ? ACCENT : undefined,
            boxShadow: fieldErrors.username ? '0 0 0 3px rgba(220,38,38,0.1)' : username ? `0 0 0 3px ${ACCENT_LIGHT}` : undefined,
          }}
        />
        {fieldErrors.username && <span className="vf-field-err">⚠ {fieldErrors.username}</span>}
      </div>

      {/* Password */}
      <div className="vf-field">
        <label className="vf-label">Password</label>
        <div className="vf-input-wrap">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: undefined })) }}
            placeholder="••••••••"
            className="vf-input vf-input-pw"
            style={{
              borderColor: fieldErrors.password ? '#dc2626' : password ? ACCENT : undefined,
              boxShadow: fieldErrors.password ? '0 0 0 3px rgba(220,38,38,0.1)' : password ? `0 0 0 3px ${ACCENT_LIGHT}` : undefined,
            }}
          />
          <button type="button" className="vf-eye" onClick={() => setShowPassword(p => !p)}>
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
        {fieldErrors.password && <span className="vf-field-err">⚠ {fieldErrors.password}</span>}
      </div>

      {/* Server error */}
      {error && (
        <div className="vf-error">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}>
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          {error}
        </div>
      )}

      {/* Submit */}
      <button type="submit" disabled={loading} className="vf-btn">
        {loading ? <span className="vf-spinner" /> : (
          <>
            Sign In
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
            </svg>
          </>
        )}
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
        <a href="/forgot-password" style={{ fontSize: 12, color: ACCENT, fontWeight: 600, textDecoration: 'none' }}
          onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
          onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}>
          Forgot password?
        </a>
        <a href={`${import.meta.env.VITE_VENDOR_URL || 'http://localhost:5174'}/request-onboarding`} style={{ fontSize: 12, color: '#64748b', fontWeight: 500, textDecoration: 'none' }}
          onMouseEnter={e => (e.currentTarget.style.color = ACCENT)}
          onMouseLeave={e => (e.currentTarget.style.color = '#64748b')}>
          New vendor? <strong style={{ color: ACCENT }}>Request Onboarding →</strong>
        </a>
      </div>
    </form>
  )
}
