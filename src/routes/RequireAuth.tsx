import { Navigate, Outlet, useLocation } from 'react-router-dom'

export function RequireAuth() {
  const location = useLocation()
  return localStorage.getItem('accessToken')
    ? <Outlet />
    : <Navigate to="/login" replace state={{ from: location }} />
}
