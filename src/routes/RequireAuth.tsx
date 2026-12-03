import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'

export function RequireAuth() {
  const location = useLocation()
  const [sessionExpired, setSessionExpired] = useState(false)

  useEffect(() => {
    const handleExpiredSession = () => setSessionExpired(true)
    window.addEventListener('remy:session-expired', handleExpiredSession)
    return () => window.removeEventListener('remy:session-expired', handleExpiredSession)
  }, [])

  return sessionStorage.getItem('accessToken') && !sessionExpired
    ? <Outlet />
    : <Navigate to="/login" replace state={{ from: location }} />
}
