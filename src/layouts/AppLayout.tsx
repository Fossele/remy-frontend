import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { ChannelForm, Modal } from '../components/AppModals'
import { api } from '../api'
import { getErrorMessage, signOut as signOutUser } from '../features/auth/authService'
import type { CreateChannelPayload, Destination, Neighborhood } from '../types'

function getSavedNeighborhood(): Neighborhood | null {
  const saved = localStorage.getItem('selectedNeighborhood')
  if (!saved) return null
  try {
    return JSON.parse(saved) as Neighborhood
  } catch {
    localStorage.removeItem('selectedNeighborhood')
    return null
  }
}

export function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const [channelModal, setChannelModal] = useState(false)
  const [channelError, setChannelError] = useState('')
  const [channelRefreshKey, setChannelRefreshKey] = useState(0)
  const [accountModal, setAccountModal] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const neighborhood = (location.state?.createdNeighborhood as Neighborhood | undefined) ?? getSavedNeighborhood()
  const activeNeighborhood = neighborhood ?? undefined

  const destination: Destination =
    location.pathname === '/neighborhood' ? 'neighborhood'
      : location.pathname === '/funds' ? 'funds'
        : 'chats'

  const closeModal = () => {
    setChannelModal(false)
  }

  const createChannel = async (values: CreateChannelPayload) => {
    if (!activeNeighborhood) return
    setChannelError('')
    try {
      await api.post(
        `/api/neighborhoods/${encodeURIComponent(activeNeighborhood.id)}/channels`,
        values,
      )
      setChannelRefreshKey((key) => key + 1)
      closeModal()
    } catch (error) {
      setChannelError(getErrorMessage(error, 'We couldn’t create this channel. Check the details and try again.'))
    }
  }

  const signOut = async () => {
    setSigningOut(true)
    let logoutError = ''
    try {
      await signOutUser()
    } catch (error) {
      logoutError = getErrorMessage(error, 'The server could not confirm sign out. Your local session has been cleared.')
    } finally {
      navigate('/login', { replace: true, state: logoutError ? { logoutError } : undefined })
    }
  }

  return (
    <AppShell destination={destination} neighborhood={activeNeighborhood} onAccount={() => setAccountModal(true)}>
      <Outlet context={{
        neighborhood: activeNeighborhood,
        openChannelModal: () => setChannelModal(true),
        channelRefreshKey,
      }} />

      {channelModal && (
        <Modal title="Create channel" onClose={closeModal}>
          <ChannelForm onSubmit={createChannel} onClose={closeModal} errorMessage={channelError} />
        </Modal>
      )}
      {accountModal && (
        <Modal title="Account settings" onClose={() => setAccountModal(false)}>
          <p className="mb-4 text-sm text-[#806f61]">Signing out will end this session on this device.</p>
          <div className="modal-actions">
            <button className="button" type="button" onClick={() => setAccountModal(false)}>Cancel</button>
            <button className="button primary" type="button" disabled={signingOut} onClick={() => void signOut()}>
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </Modal>
      )}
    </AppShell>
  )
}
