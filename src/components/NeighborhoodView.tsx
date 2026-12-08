import { useEffect, useState } from 'react'
import { PlusIcon } from '@phosphor-icons/react'
import { api } from '../api'
import { getErrorMessage } from '../features/auth/authService'
import type { Neighborhood, NeighborhoodMembershipRecord, PendingMembership } from '../types'

type PendingReviewState =
  | { neighborhoodId: string; permission: 'granted'; members: PendingMembership[]; error: string }
  | { neighborhoodId: string; permission: 'denied' }
  | { neighborhoodId: string; permission: 'error'; error: string }

export function NeighborhoodView({ onCreateChannel, neighborhood }: {
  onCreateChannel: () => void
  neighborhood?: Neighborhood
}) {
  const [pendingReview, setPendingReview] = useState<PendingReviewState | null>(null)
  const [verifyingMemberId, setVerifyingMemberId] = useState('')
  const [verificationError, setVerificationError] = useState('')
  const [verificationSuccess, setVerificationSuccess] = useState(false)
  const neighborhoodId = neighborhood?.id
  const currentPendingReview = pendingReview?.neighborhoodId === neighborhoodId ? pendingReview : null
  const checkingPermissions = Boolean(neighborhoodId && !currentPendingReview)

  useEffect(() => {
    if (!neighborhoodId) return

    let active = true
    void (async () => {
      try {
        const { data: memberships } = await api.get<NeighborhoodMembershipRecord[]>('/api/neighborhoods/mine')
        if (!active) return
        const membership = memberships.find((item) => item.neighborhood.id === neighborhoodId)?.membership
        const canReview = membership?.status === 'VERIFIED'
          && ['ADMIN', 'MODERATOR'].includes(membership.role)
        if (!canReview) {
          setPendingReview({ neighborhoodId, permission: 'denied' })
          return
        }

        try {
          const { data: members } = await api.get<PendingMembership[]>(
            `/api/neighborhoods/${encodeURIComponent(neighborhoodId)}/members/pending`,
          )
          if (active) setPendingReview({ neighborhoodId, permission: 'granted', members, error: '' })
        } catch (error) {
          if (active) {
            setPendingReview({
              neighborhoodId,
              permission: 'granted',
              members: [],
              error: getErrorMessage(
                error,
                'We couldn’t load pending members. Check your neighborhood permissions and try again.',
              ),
            })
          }
        }
      } catch (error) {
        if (active) {
          setPendingReview({
            neighborhoodId,
            permission: 'error',
            error: getErrorMessage(error, 'We couldn’t confirm your neighborhood permissions.'),
          })
        }
      }
    })()
    return () => { active = false }
  }, [neighborhoodId])

  const verifyMember = async (userId: string) => {
    if (!neighborhood) return
    setVerifyingMemberId(userId)
    setVerificationError('')
    setVerificationSuccess(false)
    try {
      await api.post(
        `/api/neighborhoods/${encodeURIComponent(neighborhood.id)}/members/${encodeURIComponent(userId)}/verify`,
      )
      setPendingReview((state) => state?.neighborhoodId === neighborhood.id && state.permission === 'granted'
        ? { ...state, members: state.members.filter((member) => member.userId !== userId) }
        : state)
      setVerificationSuccess(true)
    } catch (error) {
      setVerificationError(getErrorMessage(
        error,
        'We couldn’t verify this member. Check your neighborhood permissions and try again.',
      ))
    } finally {
      setVerifyingMemberId('')
    }
  }

  return (
    <div className="page-content">
      <div className="neighborhood-page">
        <section className="section-card">
          <h2>{neighborhood?.name ?? 'Neighborhood'}</h2>
          <p>{neighborhood?.location ?? 'Select a neighborhood to view its details.'}</p>
          {neighborhood?.description && <p style={{ marginTop: 12 }}>{neighborhood.description}</p>}
        </section>
        <aside className="section-card">
          <h2>Neighborhood channels</h2>
          <p>Create a channel for a neighborhood topic or announcement.</p>
          <div style={{ marginTop: 24 }}>
            <button className="button primary" type="button" onClick={onCreateChannel}><PlusIcon size={17} /> Create channel</button>
          </div>
        </aside>
        {neighborhood && (
          <>
            {checkingPermissions && <p className="section-card" role="status">Checking neighborhood permissions…</p>}
            {currentPendingReview?.permission === 'error' && (
              <p className="section-card text-sm text-[#8f321d]" role="alert">{currentPendingReview.error} Membership requests are hidden.</p>
            )}
            {currentPendingReview?.permission === 'granted' && (
              <section className="section-card">
                <h2>Pending membership requests</h2>
                {verificationError && <p className="mt-3 text-sm text-[#8f321d]" role="alert">{verificationError}</p>}
                {verificationSuccess && <p className="mt-3 text-sm text-[#245b3a]" role="status">Member verified. They can now access neighborhood channels and funds.</p>}
                {currentPendingReview.error && <p className="mt-3 text-sm text-[#8f321d]" role="alert">{currentPendingReview.error}</p>}
                {!currentPendingReview.error && currentPendingReview.members.length === 0 && (
                  <p className="mt-3 text-sm text-[#806f61]">There are no pending membership requests.</p>
                )}
                {!currentPendingReview.error && currentPendingReview.members.length > 0 && (
                  <ul className="mt-4 space-y-3">
                    {currentPendingReview.members.map((member) => (
                      <li className="flex flex-wrap items-center justify-between gap-3" key={member.id}>
                        <div className="min-w-0">
                          <p className="text-sm font-medium">Username: {member.username}</p>
                          <p className="text-sm text-[#806f61]">Role: {member.role}</p>
                        </div>
                        <button
                          className="button primary"
                          type="button"
                          disabled={Boolean(verifyingMemberId)}
                          onClick={() => void verifyMember(member.userId)}
                        >
                          {verifyingMemberId === member.userId ? 'Verifying…' : 'Verify member'}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  )
}
