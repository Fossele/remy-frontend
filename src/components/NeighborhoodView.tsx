import { useState, type FormEvent } from 'react'
import { PlusIcon } from '@phosphor-icons/react'
import { api } from '../api'
import { getErrorMessage } from '../features/auth/authService'
import type { Neighborhood } from '../types'

export function NeighborhoodView({ onCreateChannel, neighborhood }: {
  onCreateChannel: () => void
  neighborhood?: Neighborhood
}) {
  const [memberId, setMemberId] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [verificationError, setVerificationError] = useState('')
  const [verificationSuccess, setVerificationSuccess] = useState(false)

  const verifyMember = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!neighborhood || !memberId.trim()) return
    setVerifying(true)
    setVerificationError('')
    setVerificationSuccess(false)
    try {
      await api.post(
        `/api/neighborhoods/${encodeURIComponent(neighborhood.id)}/members/${encodeURIComponent(memberId.trim())}/verify`,
      )
      setVerificationSuccess(true)
      setMemberId('')
    } catch (error) {
      setVerificationError(getErrorMessage(
        error,
        'We couldn’t verify this member. Check the member ID and your neighborhood permissions.',
      ))
    } finally {
      setVerifying(false)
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
          <section className="section-card">
            <h2>Verify a pending member</h2>
            <p>The current API doesn’t provide a pending-member list, so you need the member ID to verify them.</p>
            {verificationError && <p className="mt-3 text-sm text-[#8f321d]" role="alert">{verificationError}</p>}
            {verificationSuccess && <p className="mt-3 text-sm text-[#245b3a]" role="status">Member verified. They can now access neighborhood channels and funds.</p>}
            <form className="mt-4 flex flex-wrap gap-2" onSubmit={(event) => void verifyMember(event)}>
              <input
                className="min-w-0 flex-1 rounded-lg border border-[#eadbc4] bg-white px-3"
                aria-label="Pending member ID"
                placeholder="Member ID"
                required
                value={memberId}
                onChange={(event) => setMemberId(event.target.value)}
              />
              <button className="button primary" type="submit" disabled={verifying || !memberId.trim()}>
                {verifying ? 'Verifying…' : 'Verify member'}
              </button>
            </form>
          </section>
        )}
      </div>
    </div>
  )
}
