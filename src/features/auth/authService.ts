import axios from 'axios'
import { api } from '../../api'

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
}

function saveTokens(tokens: AuthTokens) {
  localStorage.setItem('accessToken', tokens.accessToken)
  localStorage.setItem('refreshToken', tokens.refreshToken)
}

export async function signIn(payload: SignInPayload): Promise<AuthTokens> {
  const { data } = await api.post<AuthTokens>('/api/auth/login', payload)
  saveTokens(data)
  return data
}

export async function registerUser(payload: RegisterPayload): Promise<void> {
  await api.post('/api/auth/register', payload)
}

export function getErrorMessage(error: unknown, fallback: string): string {
  return axios.isAxiosError(error) && typeof error.response?.data === 'string'
    ? error.response.data
    : fallback
}
