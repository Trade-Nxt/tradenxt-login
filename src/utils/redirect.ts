const ROLE_REDIRECT_MAP: Record<string, string> = {
  vendor:        import.meta.env.VITE_VENDOR_URL || 'http://localhost:5174',
  central_admin: import.meta.env.VITE_WEB_URL || 'http://localhost:5173',
  branch_admin:  import.meta.env.VITE_WEB_URL || 'http://localhost:5173',
  super_admin:   import.meta.env.VITE_DASHBOARD_URL || 'http://localhost:5176',
}

export function redirectAfterLogin(role: string, token: string, user?: any): void {
  const baseUrl = ROLE_REDIRECT_MAP[role]
  if (!baseUrl) {
    throw new Error(`Redirect URL not configured for role: ${role}`)
  }
  const params = new URLSearchParams({ token, role })
  if (user) {
    params.set('user', btoa(JSON.stringify(user)))
  }
  // vendor goes to /login — vendor portal's App.tsx useEffect ingests the
  // token then PublicRoute redirects to /dashboard.
  // client roles go to /home — processIncomingToken in tradenxt-web
  // writes auth state to localStorage then sets URL to /home before React mounts.
  const landingPath = role === 'vendor' ? '/login' : '/home'
  window.location.href = `${baseUrl}${landingPath}?${params.toString()}`
}
