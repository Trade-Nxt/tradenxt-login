import { useState } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''
const WEB_URL  = import.meta.env.VITE_WEB_URL || 'http://localhost:5173'

export default function ClientLoginForm() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [loginType, setLoginType] = useState<'branch' | 'central'>('branch')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || data.error || 'Login failed')
      }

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

      const authState = {
        state: {
          user:            authUser,
          token:           token,
          isAuthenticated: true,
        },
        version: 0,
      }

      localStorage.setItem('auth-storage', JSON.stringify(authState))
      localStorage.setItem('authToken', token)
      localStorage.setItem('user', JSON.stringify(authUser))

      const params = new URLSearchParams({ token, role: authUser.role })
      params.set('user', btoa(JSON.stringify(authUser)))
      window.location.href = `${WEB_URL}/home?${params.toString()}`

    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  const switchType = () => {
    setLoginType(prev => prev === 'branch' ? 'central' : 'branch')
    setEmail('')
    setPassword('')
    setError('')
  }

  return (
    <form onSubmit={handleSubmit}>
      <style>{`
        .client-form { display: flex; flex-direction: column; gap: 16px; }
        .client-subtitle {
          font-size: 14px;
          color: #535862;
          text-align: center;
          margin: 0;
        }
        .client-field { display: flex; flex-direction: column; gap: 6px; }
        .client-label { font-size: 13px; font-weight: 600; color: #374151; }
        .client-input {
          padding: 12px 14px;
          border-radius: 10px;
          border: 1.5px solid #e2e8f0;
          font-size: 14px;
          color: #1e293b;
          outline: none;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          background: #f9fafb;
        }
        .client-input:focus {
          border-color: #2563eb;
          background: #fff;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1);
        }
        .client-error {
          padding: 10px 14px;
          border-radius: 10px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #dc2626;
          font-size: 13px;
          animation: shake 0.4s ease-in-out;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .client-btn {
          padding: 14px;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%);
          color: #fff;
          font-weight: 700;
          font-size: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 15px rgba(37, 99, 235, 0.3);
        }
        .client-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(37, 99, 235, 0.4);
        }
        .client-btn:active:not(:disabled) {
          transform: translateY(0);
        }
        .client-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
        .client-spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          display: inline-block;
        }
        .client-divider {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .client-divider-line { flex: 1; height: 1px; background: #e4e4e4; }
        .client-divider-text { font-size: 12px; font-weight: 500; color: #9e9e9e; }
        .client-switch-btn {
          padding: 12px;
          border-radius: 10px;
          border: 1.5px solid #e5e7eb;
          background: #fff;
          color: #414651;
          font-weight: 500;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          width: 100%;
        }
        .client-switch-btn:hover {
          border-color: #2563eb;
          color: #2563eb;
          background: #eff6ff;
        }
        .client-input-wrap {
          position: relative;
        }
        .client-input-pw {
          width: 100%;
          padding-right: 42px;
        }
        .eye-btn {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          font-size: 16px;
          padding: 0;
          line-height: 1;
        }
      `}</style>

      <div className="client-form">
        <p className="client-subtitle">
          Log in as <strong>{loginType === 'branch' ? 'Branch Admin' : 'Central Admin'}</strong>
        </p>

        <div className="client-field">
          <label className="client-label">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder={loginType === 'branch' ? 'branch@company.com' : 'admin@company.com'}
            required
            className="client-input"
          />
        </div>
        <div className="client-field">
          <label className="client-label">Password</label>
          <div className="client-input-wrap">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="client-input client-input-pw"
            />
            <button type="button" className="eye-btn" onClick={() => setShowPassword(p => !p)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {showPassword ? (
                  <>
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </>
                ) : (
                  <>
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>

        {error && <div className="client-error">{error}</div>}

        <button type="submit" disabled={loading} className="client-btn">
          {loading ? <span className="client-spinner" /> : 'Sign In'}
        </button>

        <div className="client-divider">
          <div className="client-divider-line" />
          <span className="client-divider-text">OR</span>
          <div className="client-divider-line" />
        </div>

        <button type="button" onClick={switchType} className="client-switch-btn">
          {loginType === 'branch' ? 'Login as Central Admin' : 'Login as Branch Admin'}
        </button>
      </div>
    </form>
  )
}
