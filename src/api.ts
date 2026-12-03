import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'
export const WS_URL = import.meta.env.VITE_WS_URL || `${API_URL}/chatt`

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
  async (error: AxiosError) => {
    const config = error.config as RetriableRequestConfig | undefined
    const url = config?.url ?? ''
    const isAuthRequest = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh', '/api/auth/logout']
      .some((path) => url.includes(path))
    if (error.response?.status !== 401 || !config || config._retry || isAuthRequest) {
      return Promise.reject(error)
    }

    const refreshToken = sessionStorage.getItem('refreshToken')
    if (!refreshToken) {
      clearSession()
      return Promise.reject(error)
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
        return Promise.reject(refreshError)
      })
      .finally(() => { refreshRequest = null })

    try {
      const accessToken = await refreshRequest
      config.headers.Authorization = `Bearer ${accessToken}`
      return await api.request(config)
    } catch (refreshError) {
      return Promise.reject(refreshError)
    }
  },
)
