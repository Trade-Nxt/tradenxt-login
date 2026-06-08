const API_BASE = import.meta.env.VITE_API_BASE_URL ?? ''

export interface LoginResponse {
  success: boolean
  token: string
  accessToken: string
  user: {
    id: string
    name: string
    firstName: string
    lastName: string
    email: string
    role: string
    displayRole?: string
    userType?: string
    branchId?: string | null
    customerId?: string | null
    companyId?: string | null
    canApproveOrders?: boolean
    canCreateBranches?: boolean
    byvEnabled?: boolean
    vendorId?: string
  }
  message?: string
}

export interface VerifiedUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  userType: string
  customerId: string | null
  companyName: string | null
  isActive: boolean
}

export async function loginUser(identifier: string, password: string, loginType?: string): Promise<LoginResponse> {
  // If identifier doesn't contain @, send as username (vendor login)
  const body: Record<string, string> = { password };
  if (identifier.includes('@')) {
    body.email = identifier;
  } else {
    body.username = identifier;
  }
  if (loginType) body.loginType = loginType;

  const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.message || data.error || 'Login failed')
  }
  if (!data.token && data.accessToken) {
    data.token = data.accessToken
  }
  if (data.success === undefined) {
    data.success = true
  }
  return data
}

// Calls GET /api/v1/auth/verify-role with the JWT to get the live,
// admin-dashboard-verified user object from MongoDB.
export async function verifyUserFromServer(token: string): Promise<VerifiedUser> {
  const res = await fetch(`${API_BASE}/api/v1/auth/verify-role`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  })
  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.error || data.message || 'Verification failed')
  }
  return data.user as VerifiedUser
}
