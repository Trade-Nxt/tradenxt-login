import { useState } from 'react'
import { loginUser } from '../api/auth'
import { redirectAfterLogin } from '../utils/redirect'

export default function VendorLoginForm() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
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
    <form onSubmit={handleSubmit}>
      <style>{`
        .vendor-form { display: flex; flex-direction: column; gap: 14px; }
        .vendor-field { display: flex; flex-direction: column; gap: 6px; }
        .vendor-label { font-size: 11px; font-weight: 600; color: #374151; }
        .vendor-input {
          padding: 10px 12px;
          border-radius: 10px;
          border: 1.5px solid #e2e8f0;
          font-size: 12px;
          color: #1e293b;
          outline: none;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          background: #f9fafb;
        }
        .vendor-input:focus {
          border-color: #f59e0b;
          background: #fff;
          box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.1);
        }
        .vendor-error {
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
        .vendor-btn {
          padding: 11px;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%);
          color: #000;
          font-weight: 700;
          font-size: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 15px rgba(245, 158, 11, 0.3);
        }
        .vendor-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(245, 158, 11, 0.4);
        }
        .vendor-btn:active:not(:disabled) {
          transform: translateY(0);
        }
        .vendor-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
        .vendor-spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(0,0,0,0.2);
          border-top-color: #000;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          display: inline-block;
        }
        .vendor-hint {
          font-size: 11px;
          color: #6b7280;
          text-align: center;
          margin: 0;
        }
        .vendor-link {
          color: #d97706;
          font-weight: 600;
          text-decoration: none;
          transition: color 0.2s;
        }
        .vendor-link:hover { color: #b45309; }
        .vendor-input-wrap {
          position: relative;
        }
        .vendor-input-pw {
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

      <div className="vendor-form">
        <div className="vendor-field">
          <label className="vendor-label">Username</label>
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="e.g. clientname-ven0001"
            required
            className="vendor-input"
          />
        </div>
        <div className="vendor-field">
          <label className="vendor-label">Password</label>
          <div className="vendor-input-wrap">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="vendor-input vendor-input-pw"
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

        {error && <div className="vendor-error">{error}</div>}

        <button type="submit" disabled={loading} className="vendor-btn">
          {loading ? <span className="vendor-spinner" /> : 'Sign In'}
        </button>

        <p className="vendor-hint">
          New vendor?{' '}
          <a href={`${import.meta.env.VITE_VENDOR_URL || ''}/request-onboarding`} className="vendor-link">
            Request Onboarding
          </a>
        </p>
      </div>
    </form>
  )
}
