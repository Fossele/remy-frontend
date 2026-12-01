import { Navigate, Outlet } from 'react-router-dom'

function hasSelectedNeighborhood() {
  const saved = localStorage.getItem('selectedNeighborhood')
  if (!saved) return false
  try {
    const neighborhood = JSON.parse(saved) as { id?: unknown; name?: unknown; location?: unknown }
    return typeof neighborhood.id === 'string'
      && typeof neighborhood.name === 'string'
      && typeof neighborhood.location === 'string'
  } catch {
    localStorage.removeItem('selectedNeighborhood')
    return false
  }
}

export function RequireMembership() {
  if (sessionStorage.getItem('pendingNeighborhood')) {
    return <Navigate to="/membership/pending" replace />
  }

  return hasSelectedNeighborhood()
    ? <Outlet />
    : <Navigate to="/neighborhoods" replace />
}
