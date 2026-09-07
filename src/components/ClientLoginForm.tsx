import { useState } from 'react'
import { signIn, signOut, confirmSignIn, fetchAuthSession } from 'aws-amplify/auth'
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

const DEMO_CXO_CREDS: Record<string, string> = {
  'cxo@tradenxt.in': '__client__',
  'hdfccxo@tradenxt.in': 'HDFC Bank',
  'axiscxo@tradenxt.in': 'Axis Bank',
  'bobcxo@tradenxt.in': 'Bank of Baroda',
  'sbicxo@tradenxt.in': 'SBI Bank',
  'pnbcxo@tradenxt.in': 'Punjab National Bank',
}
const DEMO_CXO_PASSWORD = 'password123'

export default function ClientLoginForm({ loginType, accent, accentDark, cxoMode = 'company', onCxoModeChange }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({})
  const [loading, setLoading] = useState(false)

  // New password required state
  const [newPasswordRequired, setNewPasswordRequired] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [newPasswordError, setNewPasswordError] = useState('')
  const [isSettingPassword, setIsSettingPassword] = useState(false)

  const isCxo = loginType === 'cxo'
  const activeAccent = isCxo && cxoMode === 'customer' ? '#166534' : accent
  const activeAccentDark = isCxo && cxoMode === 'customer' ? '#14532d' : accentDark
  const accentLight = `${activeAccent}18`

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!email.trim()) errs.email = 'Email address is required'
    if (!password) errs.password = 'Password is required'
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  // Fetch server JWT after Cognito confirms identity
  const fetchServerToken = async (emailVal: string, cognitoToken: string) => {
    const res = await fetch(`${API_BASE}/auth/cognito-login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${cognitoToken}`,
      },
      body: JSON.stringify({ email: emailVal }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Login failed')
    return data
  }

  const handleCxoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!validate()) return
    const webUrl = import.meta.env.VITE_WEB_URL || 'http://localhost:5173'
    const emailKey = email.trim().toLowerCase()

    if (password === DEMO_CXO_PASSWORD && emailKey in DEMO_CXO_CREDS) {
      const bu = DEMO_CXO_CREDS[emailKey]
      if (bu === '__client__') {
        window.location.href = `${webUrl}/cxodashboard`
      } else {
        window.location.href = `${webUrl}/customerdashboard?bu=${encodeURIComponent(bu)}`
      }
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/auth/cxo-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailKey, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || data.error || 'Invalid credentials')
      if (data.loginType === 'client') {
        window.location.href = `${webUrl}/${data.clientHandle}/cxoclientdashboard`
      } else {
        window.location.href = `${webUrl}/customerdashboard?bu=${encodeURIComponent(data.companyName)}`
      }
    } catch (err: any) {
      setError(err.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!validate()) return
    setLoading(true)

    try {
      await signOut().catch(() => {})
      const result = await signIn({ username: email.trim().toLowerCase(), password })

      if (result.nextStep?.signInStep === 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED') {
        setNewPasswordRequired(true)
        setLoading(false)
        return
      }

      // Cognito auth succeeded — get server JWT
      const session = await fetchAuthSession()
      const cognitoToken = session.tokens?.accessToken?.toString() || ''
      const data = await fetchServerToken(email.trim().toLowerCase(), cognitoToken)

      // Validate role matches selected login type
      const expectedRole = loginType === 'central' ? 'central_admin' : 'branch_admin'
      if (data.user.role !== expectedRole) {
        const label = loginType === 'central' ? 'Central Admin' : 'Branch Admin'
        setError(`This account is not a ${label}. Please use the correct login type.`)
        setLoading(false)
        return
      }

      redirectAfterLogin(data.user.role, data.accessToken, {
        ...data.user,
        userType: data.user.userType || data.user.role,
        branchId: data.user.branchId || null,
        canApproveOrders: data.user.canApproveOrders || false,
        canCreateBranches: data.user.canCreateBranches || false,
        byvEnabled: data.user.byvEnabled || false,
      })
    } catch (err: any) {
      // Cognito failed — try legacy MongoDB login (for users not yet migrated)
      if (err.name === 'NotAuthorizedException' || err.name === 'UserNotFoundException') {
        try {
          const res = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email.trim().toLowerCase(), password, loginType }),
          })
          const data = await res.json()
          if (!res.ok) throw new Error(data.message || data.error || 'Invalid credentials')
          if (data.user.role !== 'central_admin' && data.user.role !== 'branch_admin') {
            setError('This account does not have client portal access.')
            return
          }
          redirectAfterLogin(data.user.role, data.accessToken || data.token, {
            ...data.user,
            userType: data.user.userType || data.user.role,
            branchId: data.user.branchId || null,
            canApproveOrders: data.user.canApproveOrders || false,
            canCreateBranches: data.user.canCreateBranches || false,
            byvEnabled: data.user.byvEnabled || false,
          })
        } catch (legacyErr: any) {
          setError(legacyErr.message || 'Invalid credentials')
        }
      } else {
        const msg = err.message || ''
        if (msg.includes('Incorrect username or password') || msg.includes('NotAuthorizedException')) {
          setError('Incorrect email or password.')
        } else if (msg.includes('User is not confirmed')) {
          setError('Account not confirmed. Check your email.')
        } else {
          setError('Login failed. Please check your credentials.')
        }
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSetNewPassword = async () => {
    setNewPasswordError('')
    if (newPassword.length < 8) {
      setNewPasswordError('Password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setNewPasswordError('Passwords do not match.')
      return
    }
    setIsSettingPassword(true)
    try {
      await confirmSignIn({ challengeResponse: newPassword })
      const session = await fetchAuthSession()
      const cognitoToken = session.tokens?.accessToken?.toString() || ''
      const data = await fetchServerToken(email.trim().toLowerCase(), cognitoToken)

      // Validate role matches selected login type
      const expectedRole = loginType === 'central' ? 'central_admin' : 'branch_admin'
      if (data.user.role !== expectedRole) {
        const label = loginType === 'central' ? 'Central Admin' : 'Branch Admin'
        setNewPasswordError(`This account is not a ${label}. Please use the correct login type.`)
        return
      }

      redirectAfterLogin(data.user.role, data.accessToken, {
        ...data.user,
        userType: data.user.userType || data.user.role,
        branchId: data.user.branchId || null,
        canApproveOrders: data.user.canApproveOrders || false,
        canCreateBranches: data.user.canCreateBranches || false,
        byvEnabled: data.user.byvEnabled || false,
      })
    } catch (err: any) {
      setNewPasswordError(err.message || 'Failed to set new password.')
    } finally {
      setIsSettingPassword(false)
    }
  }

  return (
    <>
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
        .cf-info { padding: 10px 14px; border-radius: 10px; background: #eff6ff; border: 1px solid #bfdbfe; color: #1d4ed8; font-size: 12px; margin-bottom: 16px; }
      `}</style>

      {newPasswordRequired ? (
        /* ── Set New Password ── */
        <div>
          <div className="cf-info">
            Security upgrade: please set a new password to continue.
          </div>
          <div className="cf-field">
            <label className="cf-label">New Password</label>
            <div className="cf-input-wrap">
              <input
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Min. 8 characters"
                className="cf-input cf-input-pw"
                style={{ borderColor: newPassword ? activeAccent : undefined, boxShadow: newPassword ? `0 0 0 3px ${accentLight}` : undefined }}
              />
              <button type="button" className="cf-eye" onClick={() => setShowNewPassword(p => !p)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {showNewPassword ? (<><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></>) : (<><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>)}
                </svg>
              </button>
            </div>
          </div>
          <div className="cf-field">
            <label className="cf-label">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSetNewPassword()}
              placeholder="Re-enter new password"
              className="cf-input"
              style={{ borderColor: confirmPassword ? activeAccent : undefined, boxShadow: confirmPassword ? `0 0 0 3px ${accentLight}` : undefined }}
            />
          </div>
          {newPasswordError && (
            <div className="cf-error">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}>
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {newPasswordError}
            </div>
          )}
          <button
            type="button"
            disabled={isSettingPassword}
            onClick={handleSetNewPassword}
            className="cf-btn"
            style={{ background: `linear-gradient(135deg, ${activeAccent} 0%, ${activeAccentDark} 100%)`, boxShadow: `0 4px 14px ${activeAccent}55` }}
          >
            {isSettingPassword ? <span className="cf-spinner" /> : <>Set Password & Sign In <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></>}
          </button>
        </div>
      ) : (
        /* ── Normal Login ── */
        <form onSubmit={isCxo ? handleCxoSubmit : handleSubmit} noValidate>
          <div className="cf-field">
            <label className="cf-label">Email Address</label>
            <input type="email" value={email}
              onChange={e => { setEmail(e.target.value); setFieldErrors(p => ({ ...p, email: undefined })) }}
              placeholder={isCxo ? 'cxo@company.com' : 'you@company.com'}
              className="cf-input"
              style={{ borderColor: fieldErrors.email ? '#dc2626' : email ? activeAccent : undefined, boxShadow: fieldErrors.email ? '0 0 0 3px rgba(220,38,38,0.1)' : email ? `0 0 0 3px ${accentLight}` : undefined }}
            />
            {fieldErrors.email && <span className="cf-field-err">⚠ {fieldErrors.email}</span>}
          </div>

          <div className="cf-field">
            <label className="cf-label">Password</label>
            <div className="cf-input-wrap">
              <input type={showPassword ? 'text' : 'password'} value={password}
                onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: undefined })) }}
                placeholder="••••••••" className="cf-input cf-input-pw"
                style={{ borderColor: fieldErrors.password ? '#dc2626' : password ? activeAccent : undefined, boxShadow: fieldErrors.password ? '0 0 0 3px rgba(220,38,38,0.1)' : password ? `0 0 0 3px ${accentLight}` : undefined }}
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
        </form>
      )}
    </>
  )
}
