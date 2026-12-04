import axios, { type InternalAxiosRequestConfig } from 'axios'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'
export const WS_URL = import.meta.env.VITE_WS_URL || (import.meta.env.DEV ? '/chatt' : `${API_URL}/chatt`)

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export class ApiError extends Error {
  readonly status: number
  readonly errors: Record<string, string>

  constructor(status: number, problem?: unknown) {
    const data = typeof problem === 'string' ? { detail: problem } : isRecord(problem) ? problem : {}
    const detail = typeof data.detail === 'string' ? data.detail : ''
    const title = typeof data.title === 'string' ? data.title : ''
    super(detail || title || `Request failed (${status})`)
    this.name = 'ApiError'
    this.status = status
    this.errors = isRecord(data.errors)
      ? Object.fromEntries(Object.entries(data.errors).filter((entry): entry is [string, string] => typeof entry[1] === 'string'))
      : {}
  }
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (axios.isAxiosError(error)) {
    return new ApiError(error.response?.status ?? 0, error.response?.data)
  }
  return new ApiError(0)
}

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

type AuthTokens = { accessToken: string; refreshToken: string }
type RetriableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean }

let refreshRequest: Promise<string> | null = null

function clearSession() {
  sessionStorage.removeItem('accessToken')
  sessionStorage.removeItem('refreshToken')
  sessionStorage.removeItem('userId')
  window.dispatchEvent(new Event('remy:session-expired'))
}

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) return Promise.reject(error)
    const config = error.config as RetriableRequestConfig | undefined
    const url = config?.url ?? ''
    const isAuthRequest = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh', '/api/auth/logout']
      .some((path) => url.includes(path))
    if (error.response?.status !== 401 || !config || config._retry || isAuthRequest) {
      return Promise.reject(toApiError(error))
    }

    const refreshToken = sessionStorage.getItem('refreshToken')
    if (!refreshToken) {
      clearSession()
      return Promise.reject(toApiError(error))
    }

    config._retry = true
    refreshRequest ??= axios.post<AuthTokens>(`${API_URL}/api/auth/refresh`, { refreshToken })
      .then(({ data }) => {
        sessionStorage.setItem('accessToken', data.accessToken)
        sessionStorage.setItem('refreshToken', data.refreshToken)
        return data.accessToken
      })
      .catch((refreshError: unknown) => {
        clearSession()
        return Promise.reject(toApiError(refreshError))
      })
      .finally(() => { refreshRequest = null })

    try {
      const accessToken = await refreshRequest
      config.headers.Authorization = `Bearer ${accessToken}`
      return await api.request(config)
    } catch (refreshError) {
      return Promise.reject(toApiError(refreshError))
    }
  },
)
