import { useState } from 'react'
import { ArrowLeftIcon, MapPinIcon, ShieldCheckIcon } from '@phosphor-icons/react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { getErrorMessage } from '../features/auth/authService'
import { useNeighborhoods } from '../hooks/useNeighborhoods'

export function NeighborhoodDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { neighborhoods, membershipStatusByNeighborhood, loading, error, reload } = useNeighborhoods()
  const [joining, setJoining] = useState(false)
  const [joinError, setJoinError] = useState('')
  const neighborhood = neighborhoods.find((item) => item.id === id)
  const membershipStatus = membershipStatusByNeighborhood[id]

  const joinNeighborhood = async () => {
    if (!neighborhood || joining) return
    setJoining(true)
    setJoinError('')
    try {
      await api.post(`/api/neighborhoods/${encodeURIComponent(neighborhood.id)}/join`)
      sessionStorage.setItem('pendingNeighborhood', JSON.stringify(neighborhood))
      navigate('/membership/pending')
    } catch (requestError) {
      setJoinError(getErrorMessage(requestError, 'We couldn’t send your join request. Try again.'))
    } finally {
      setJoining(false)
    }
  }

  if (loading) return <JourneyMessage message="Loading neighborhood details…" />
  if (error) {
    return (
      <JourneyMessage message={error}>
        <button className="button primary" type="button" onClick={() => void reload()}>Try again</button>
      </JourneyMessage>
    )
  }
  if (!neighborhood) {
    return <JourneyMessage message="This neighborhood isn’t available. It may have been removed or the link may be incorrect."><Link className="button primary" to="/neighborhoods">Browse neighborhoods</Link></JourneyMessage>
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-[#FEF3E2] px-4 py-8">
      <article className="w-full max-w-2xl rounded-2xl border border-[#eadbc4] bg-[#fffaf2] p-6 shadow-[0_10px_30px_rgba(75,48,22,0.08)] sm:p-8">
        <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#675849]" to="/neighborhoods"><ArrowLeftIcon size={18} /> Back to neighborhoods</Link>
        <div className="mt-7 flex items-start gap-4">
          <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#f7dfb9] text-[#2A1A0E]"><MapPinIcon size={25} weight="fill" /></div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#2A1A0E] sm:text-3xl">{neighborhood.name}</h1>
            <p className="mt-2 text-sm text-[#806f61]">{neighborhood.location}</p>
          </div>
        </div>
        <p className="mt-6 leading-relaxed text-[#675849]">{neighborhood.description}</p>

        <div className="mt-6 flex gap-3 rounded-xl bg-[#f7e6c9] p-4">
          <ShieldCheckIcon className="mt-0.5 shrink-0 text-[#2A1A0E]" size={20} />
          <p className="text-sm leading-relaxed text-[#4c3928]">
            {membershipStatus === 'VERIFIED'
              ? 'Your verified membership gives you access to neighborhood chat and funds.'
              : membershipStatus === 'PENDING'
                ? 'Your request is waiting for an administrator or moderator to verify your membership.'
                : 'Joining sends a request for verification. Chat and fund features become available after an administrator or moderator verifies your membership.'}
          </p>
        </div>

        {joinError && <p className="mt-4 rounded-lg bg-[#fbe8e2] p-3 text-sm text-[#8f321d]" role="alert">{joinError}</p>}
        {membershipStatus === 'VERIFIED' ? (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <p className="rounded-lg bg-[#e8f3e8] p-3 text-sm text-[#245b3a]" role="status">You’re already a verified member of this neighborhood.</p>
            <button
              className="button primary"
              type="button"
              onClick={() => {
                localStorage.setItem('selectedNeighborhood', JSON.stringify(neighborhood))
                navigate('/chats')
              }}
            >
              Open neighborhood chat
            </button>
          </div>
        ) : membershipStatus === 'PENDING' ? (
          <p className="mt-6 rounded-lg bg-[#f7e6c9] p-3 text-sm text-[#675849]" role="status">Your request to join is pending verification.</p>
        ) : (
          <button className="button primary mt-6 w-full sm:w-auto" type="button" disabled={joining} onClick={() => void joinNeighborhood()}>
            {joining ? 'Sending request…' : 'Request to join'}
          </button>
        )}
      </article>
    </main>
  )
}

function JourneyMessage({ message, children }: { message: string; children?: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#FEF3E2] px-4 py-8">
      <section className="w-full max-w-lg rounded-2xl border border-[#eadbc4] bg-[#fffaf2] p-8 text-center">
        <p className="leading-relaxed text-[#675849]" role="status">{message}</p>
        {children && <div className="mt-5 flex justify-center">{children}</div>}
      </section>
    </main>
  )
}
