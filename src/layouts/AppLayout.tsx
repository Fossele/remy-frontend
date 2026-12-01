import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { ChannelForm, FinancialForm, Modal } from '../components/AppModals'
import type { ModalType } from '../components/AppModals'
import type { Destination, Neighborhood } from '../types'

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
  const [modal, setModal] = useState<ModalType>(null)
  const [channelModal, setChannelModal] = useState(false)
  const neighborhood = (location.state?.createdNeighborhood as Neighborhood | undefined) ?? getSavedNeighborhood()
  const activeNeighborhood = neighborhood ?? undefined

  const destination: Destination =
    location.pathname === '/neighborhood' ? 'neighborhood'
      : location.pathname === '/funds' ? 'funds'
        : 'chats'

  const closeModal = () => {
    setModal(null)
    setChannelModal(false)
  }

  return (
    <AppShell destination={destination} neighborhood={activeNeighborhood} onAccount={() => setModal('auth')}>
      <Outlet context={{
        neighborhood: activeNeighborhood,
        openChannelModal: () => setChannelModal(true),
        openContributeModal: () => setModal('contribute'),
        openWithdrawModal: () => setModal('withdraw'),
      }} />

      {(modal || channelModal) && (
        <Modal
          title={channelModal ? 'Create channel' : modal === 'contribute' ? 'Contribute to fund' : 'Account'}
          onClose={closeModal}
        >
          {channelModal ? (
            <ChannelForm onClose={closeModal} />
          ) : modal === 'contribute' ? (
            <FinancialForm type="contribute" onClose={closeModal} />
          ) : modal === 'withdraw' ? (
            <FinancialForm type="withdraw" onClose={closeModal} />
          ) : (
            <div className="flex items-center justify-end">
              <button className="button" type="button" onClick={closeModal}>Close account</button>
            </div>
          )}
        </Modal>
      )}
    </AppShell>
  )
}
