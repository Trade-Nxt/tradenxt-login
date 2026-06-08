import { useState } from 'react'
import { loginUser } from '../api/auth'
import { redirectAfterLogin } from '../utils/redirect'

export default function VendorLoginForm() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await loginUser(username, password, 'vendor')

      // Guard: only vendor role is allowed through this form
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
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.field}>
        <label style={styles.label}>Username</label>
        <input
          type="text"
          value={username}
          onChange={e => setUsername(e.target.value)}
          placeholder="e.g. clientname-ven0001"
          required
          style={styles.input}
          onFocus={e => Object.assign(e.target.style, styles.inputFocus)}
          onBlur={e => Object.assign(e.target.style, styles.input)}
        />
      </div>
      <div style={styles.field}>
        <label style={styles.label}>Password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          style={styles.input}
          onFocus={e => Object.assign(e.target.style, styles.inputFocus)}
          onBlur={e => Object.assign(e.target.style, styles.input)}
        />
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <button type="submit" disabled={loading} style={loading ? { ...styles.btn, ...styles.btnDisabled } : styles.btn}>
        {loading ? <span style={styles.spinner} /> : 'Sign In'}
      </button>

      <p style={styles.hint}>
        New vendor?{' '}
        <a href={`${import.meta.env.VITE_VENDOR_URL || ''}/request-onboarding`} style={styles.link}>
          Request Onboarding
        </a>
      </p>
    </form>
  )
}

const styles: Record<string, React.CSSProperties> = {
  form: { display: 'flex', flexDirection: 'column', gap: 18 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 13, fontWeight: 600, color: '#374151' },
  input: {
    padding: '11px 14px', borderRadius: 8, border: '1.5px solid #e2e8f0',
    fontSize: 14, color: '#1e293b', outline: 'none', transition: 'border-color 0.2s',
    background: '#f9fafb',
  },
  inputFocus: {
    padding: '11px 14px', borderRadius: 8, border: '1.5px solid #f59e0b',
    fontSize: 14, color: '#1e293b', outline: 'none', background: '#fff',
  },
  error: {
    padding: '10px 14px', borderRadius: 8, background: '#fef2f2',
    border: '1px solid #fecaca', color: '#dc2626', fontSize: 13,
  },
  btn: {
    padding: '13px', borderRadius: 8, border: 'none', cursor: 'pointer',
    background: '#f59e0b', color: '#000', fontWeight: 700, fontSize: 15,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 0.2s',
  },
  btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
  spinner: {
    width: 18, height: 18, border: '2px solid rgba(0,0,0,0.2)',
    borderTopColor: '#000', borderRadius: '50%',
    animation: 'spin 0.7s linear infinite', display: 'inline-block',
  },
  hint: { fontSize: 13, color: '#6b7280', textAlign: 'center', margin: 0 },
  link: { color: '#d97706', fontWeight: 600, textDecoration: 'none' },
}
