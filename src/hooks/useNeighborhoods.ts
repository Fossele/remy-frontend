import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import type { Neighborhood } from '../types'

function fetchNeighborhoods() {
  return api.get<Neighborhood[]>('/api/neighborhoods').then(({ data }) => data)
}

export function useNeighborhoods() {
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setNeighborhoods(await fetchNeighborhoods())
    } catch {
      setError('We couldn’t load neighborhoods. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetchNeighborhoods()
      .then((items) => {
        if (active) setNeighborhoods(items)
      })
      .catch(() => {
        if (active) setError('We couldn’t load neighborhoods. Check your connection and try again.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  return { neighborhoods, loading, error, reload: load }
}
