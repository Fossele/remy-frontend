import { ApiError, api } from '../../api'

export type AuthTokens = {
  accessToken: string
  refreshToken: string
}

export type SignInPayload = {
  username: string
  password: string
}

export type RegisterPayload = {
  displayName: string
  username: string
  email: string
  password: string
  phoneNumber?: string
}

function saveTokens(tokens: AuthTokens) {
  sessionStorage.setItem('accessToken', tokens.accessToken)
  sessionStorage.setItem('refreshToken', tokens.refreshToken)
  const userId = getTokenUserId(tokens.accessToken)
  if (userId) sessionStorage.setItem('userId', userId)
  else sessionStorage.removeItem('userId')
}

function getTokenUserId(token: string): string | undefined {
  try {
    const payload = token.split('.')[1]
    if (!payload) return undefined
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    const claims = JSON.parse(atob(normalized)) as { sub?: unknown; userId?: unknown; id?: unknown }
    const subject = claims.sub ?? claims.userId ?? claims.id
    return typeof subject === 'string' ? subject : undefined
  } catch {
    return undefined
  }
}

export async function signIn(payload: SignInPayload): Promise<AuthTokens> {
  const { data } = await api.post<AuthTokens>('/api/auth/login', payload)
  saveTokens(data)
  return data
}

export async function registerUser(payload: RegisterPayload): Promise<void> {
  const { phoneNumber, ...requiredFields } = payload
  const normalizedPhoneNumber = phoneNumber?.trim()
  await api.post('/api/auth/register', {
    ...requiredFields,
    ...(normalizedPhoneNumber ? { phoneNumber: normalizedPhoneNumber } : {}),
  })
}

export async function signOut(): Promise<void> {
  const refreshToken = sessionStorage.getItem('refreshToken')
  try {
    if (refreshToken) await api.post('/api/auth/logout', { refreshToken })
  } finally {
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('refreshToken')
    sessionStorage.removeItem('userId')
    sessionStorage.removeItem('pendingNeighborhood')
    localStorage.removeItem('selectedNeighborhood')
  }
}

export function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError && error.status !== 0 ? error.message : fallback
}

export function getFieldErrors(error: unknown): Record<string, string> {
  return error instanceof ApiError ? error.errors : {}
}
