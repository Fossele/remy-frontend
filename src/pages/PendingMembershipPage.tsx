import { useState } from 'react'
import { CheckCircleIcon, ClockIcon, SignOutIcon } from '@phosphor-icons/react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { getErrorMessage, signOut } from '../features/auth/authService'
import type { Neighborhood } from '../types'

function readPendingNeighborhood(): Neighborhood | null {
  const value = sessionStorage.getItem('pendingNeighborhood')
  if (!value) return null
  try {
    return JSON.parse(value) as Neighborhood
  } catch {
    sessionStorage.removeItem('pendingNeighborhood')
    return null
  }
}

export function PendingMembershipPage() {
  const [neighborhood] = useState(readPendingNeighborhood)
  const [signingOut, setSigningOut] = useState(false)
  const navigate = useNavigate()

  if (!neighborhood) return <Navigate to="/neighborhoods" replace />

  const handleSignOut = async () => {
    setSigningOut(true)
    let logoutError = ''
    try {
      await signOut()
    } catch (error) {
      logoutError = getErrorMessage(error, 'The server could not confirm sign out. Your local session has been cleared.')
    } finally {
      navigate('/login', { replace: true, state: logoutError ? { logoutError } : undefined })
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-[#FEF3E2] px-4 py-8">
      <section className="w-full max-w-xl rounded-2xl border border-[#eadbc4] bg-[#fffaf2] p-6 text-center shadow-[0_10px_30px_rgba(75,48,22,0.08)] sm:p-8">
        <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#f7dfb9] text-[#2A1A0E]"><ClockIcon size={31} weight="duotone" /></div>
        <p className="mt-5 text-sm font-extrabold uppercase tracking-[0.14em] text-[#D4621A]">Membership status</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#2A1A0E]">Waiting for verification</h1>
        <p className="mt-3 leading-relaxed text-[#675849]">
          Your request to join <strong>{neighborhood.name}</strong> is pending. A verified neighborhood administrator or moderator needs to verify your membership.
        </p>
        <div className="mt-6 rounded-xl bg-[#f7e6c9] p-4 text-left">
          <p className="font-bold text-[#2A1A0E]">{neighborhood.name}</p>
          <p className="mt-1 text-sm text-[#675849]">{neighborhood.location}</p>
          <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-[#4c3928]">
            <CheckCircleIcon className="mt-0.5 shrink-0" size={18} />
            Chat channels and community funds will be available after verification.
          </p>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-[#806f61]">
          Your request was accepted by Remy. This page shows the submitted status; the current API does not provide a membership-status refresh endpoint.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link className="button" to="/neighborhoods">Browse neighborhoods</Link>
          <button className="button" type="button" disabled={signingOut} onClick={() => void handleSignOut()}>
            <SignOutIcon size={17} />{signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </section>
    </main>
  )
}
