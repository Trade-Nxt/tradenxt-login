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

  const params = new URLSearchParams({ role })
  if (user) {
    params.set('user', btoa(JSON.stringify(user)))
  }

  // Vendor still uses server JWT — pass token for vendor portal
  // Web portal (central/branch admin) uses Cognito token via Amplify — no token in URL needed
  if (role === 'vendor') {
    params.set('token', token)
  }

  const landingPath = role === 'vendor' ? '/login' : '/home'
  window.location.href = `${baseUrl}${landingPath}?${params.toString()}`
}
