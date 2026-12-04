import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import type { Neighborhood, NeighborhoodMembershipRecord } from '../types'

async function fetchNeighborhoodData() {
  const [{ data: neighborhoods }, { data: memberships }] = await Promise.all([
    api.get<Neighborhood[]>('/api/neighborhoods'),
    api.get<NeighborhoodMembershipRecord[]>('/api/neighborhoods/mine'),
  ])
  return {
    neighborhoods,
    membershipStatusByNeighborhood: Object.fromEntries(
      memberships.map(({ neighborhood, membership }) => [neighborhood.id, membership.status]),
    ),
  }
}

export function useNeighborhoods() {
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([])
  const [membershipStatusByNeighborhood, setMembershipStatusByNeighborhood] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchNeighborhoodData()
      setNeighborhoods(data.neighborhoods)
      setMembershipStatusByNeighborhood(data.membershipStatusByNeighborhood)
    } catch {
      setError('We couldn’t load neighborhoods. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetchNeighborhoodData()
      .then((data) => {
        if (active) {
          setNeighborhoods(data.neighborhoods)
          setMembershipStatusByNeighborhood(data.membershipStatusByNeighborhood)
        }
      })
      .catch(() => {
        if (active) setError('We couldn’t load neighborhoods. Check your connection and try again.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  return { neighborhoods, membershipStatusByNeighborhood, loading, error, reload: load }
}
