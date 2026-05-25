import { useState } from 'react'

const API_BASE = import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE_URL
const WEB_URL  = import.meta.env.VITE_WEB_URL || 'http://localhost:5173'

export default function ClientLoginForm() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [loginType, setLoginType] = useState<'branch' | 'central'>('branch')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Step 1: Call the same login endpoint tradenxt-web uses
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

      // Guard: only central_admin or branch_admin allowed through this form
      if (user.role !== 'central_admin' && user.role !== 'branch_admin') {
        setError('This account does not have client portal access.')
        return
      }

      // Step 2: Build the user object exactly as tradenxt-web's authStore.login() does
      const authUser = {
        ...user,
        userType:          user.userType          || user.role,
        branchId:          user.branchId          || null,
        canApproveOrders:  user.canApproveOrders  || false,
        canCreateBranches: user.canCreateBranches || false,
        byvEnabled:        user.byvEnabled        || false,
      }

      // Step 3: Write directly into tradenxt-web's Zustand persist storage format.
      // Key: 'auth-storage' (from authStore persist name: 'auth-storage')
      // Shape: { state: { user, token, isAuthenticated }, version: 0 }
      // This is identical to what tradenxt-web's authStore.login() produces via set().
      const authState = {
        state: {
          user:            authUser,
          token:           token,
          isAuthenticated: true,
        },
        version: 0,
      }

      // Step 4: Write to all three keys tradenxt-web reads from
      localStorage.setItem('auth-storage', JSON.stringify(authState))
      localStorage.setItem('authToken', token)
      localStorage.setItem('user', JSON.stringify(authUser))

      // Step 5: Hard redirect to tradenxt-web/home with token in URL so
      // processIncomingToken also runs as a safety net on the other origin.
      // tradenxt-web is on a different origin (port 5173) so its localStorage
      // is separate — the writes above only affect port 5175's localStorage.
      // The URL params carry the auth state across the origin boundary.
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
    <div style={styles.wrapper}>
      <p style={styles.subtitle}>
        Log in as <strong>{loginType === 'branch' ? 'Branch Admin' : 'Central Admin'}</strong>
      </p>

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.field}>
          <label style={styles.label}>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder={loginType === 'branch' ? 'branch@company.com' : 'admin@company.com'}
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

        <button
          type="submit"
          disabled={loading}
          style={loading ? { ...styles.btn, ...styles.btnDisabled } : styles.btn}
        >
          {loading ? <span style={styles.spinner} /> : 'Sign In'}
        </button>

        <div style={styles.divider}>
          <div style={styles.dividerLine} />
          <span style={styles.dividerText}>OR</span>
          <div style={styles.dividerLine} />
        </div>

        <button type="button" onClick={switchType} style={styles.switchBtn}>
          {loginType === 'branch' ? 'Login as Central Admin' : 'Login as Branch Admin'}
        </button>
      </form>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper:      { display: 'flex', flexDirection: 'column', gap: 16 },
  subtitle:     { fontSize: 14, color: '#535862', textAlign: 'center', margin: 0 },
  form:         { display: 'flex', flexDirection: 'column', gap: 16 },
  field:        { display: 'flex', flexDirection: 'column', gap: 6 },
  label:        { fontSize: 13, fontWeight: 600, color: '#374151' },
  input: {
    padding: '11px 14px', borderRadius: 8, border: '1.5px solid #e2e8f0',
    fontSize: 14, color: '#1e293b', outline: 'none', transition: 'border-color 0.2s',
    background: '#f9fafb',
  },
  inputFocus: {
    padding: '11px 14px', borderRadius: 8, border: '1.5px solid #3b82f6',
    fontSize: 14, color: '#1e293b', outline: 'none', background: '#fff',
  },
  error: {
    padding: '10px 14px', borderRadius: 8, background: '#fef2f2',
    border: '1px solid #fecaca', color: '#dc2626', fontSize: 13,
  },
  btn: {
    padding: '13px', borderRadius: 8, border: 'none', cursor: 'pointer',
    background: '#3b82f6', color: '#fff', fontWeight: 700, fontSize: 15,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 0.2s',
  },
  btnDisabled:  { opacity: 0.6, cursor: 'not-allowed' },
  spinner: {
    width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff', borderRadius: '50%',
    animation: 'spin 0.7s linear infinite', display: 'inline-block',
  },
  divider:      { display: 'flex', alignItems: 'center', gap: 8 },
  dividerLine:  { flex: 1, height: 1, background: '#e4e4e4' },
  dividerText:  { fontSize: 12, fontWeight: 500, color: '#9e9e9e' },
  switchBtn: {
    padding: '11px', borderRadius: 8, border: '1px solid #e5e5e5',
    background: '#fff', color: '#414651', fontWeight: 500, fontSize: 14,
    cursor: 'pointer', transition: 'background 0.2s',
  },
}
