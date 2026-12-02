import { Navigate, Route, Routes, useOutletContext } from 'react-router-dom'
import { AuthPage } from '../features/auth/AuthPage'
import { AppLayout } from '../layouts/AppLayout'
import { ChatView } from '../components/ChatView'
import { NeighborhoodView } from '../components/NeighborhoodView'
import { FundsView } from '../components/FundsView'
import { channels } from '../data/remy'
import { useChat } from '../hooks/useChat'
import { NotFoundPage } from '../pages/NotFoundPage'
import { NotConnectedPage } from '../pages/NotConnectedPage'
import { NeighborhoodDiscoveryPage } from '../pages/NeighborhoodDiscoveryPage'
import { NeighborhoodDetailPage } from '../pages/NeighborhoodDetailPage'
import { NeighborhoodCreatePage } from '../pages/NeighborhoodCreatePage'
import { PendingMembershipPage } from '../pages/PendingMembershipPage'
import { RequireAuth } from './RequireAuth'
import { RequireMembership } from './RequireMembership'
import type { Neighborhood } from '../types'

type PageContext = {
  openChannelModal: () => void
  openContributeModal: () => void
  openWithdrawModal: () => void
  neighborhood?: Neighborhood
}

function ChatsPage() {
  const chat = useChat()
  const context = useOutletContext<PageContext>()

  return (
    <ChatView
      channels={channels}
      messages={chat.messages}
      draft={chat.draft}
      onDraftChange={chat.setDraft}
      onSend={chat.sendMessage}
      onCreateChannel={context.openChannelModal}
    />
  )
}

function NeighborhoodPage() {
  const context = useOutletContext<PageContext>()
  return <NeighborhoodView onCreateChannel={context.openChannelModal} neighborhood={context.neighborhood} />
}

function FundsPage() {
  const context = useOutletContext<PageContext>()
  return <FundsView onContribute={context.openContributeModal} onWithdraw={context.openWithdrawModal} />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage initialMode="signin" />} />
      <Route path="/signup" element={<AuthPage initialMode="register" />} />
      <Route path="/not-connected" element={<NotConnectedPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/" element={<Navigate to="/neighborhoods" replace />} />
        <Route path="/neighborhoods" element={<NeighborhoodDiscoveryPage />} />
        <Route path="/neighborhoods/create" element={<NeighborhoodCreatePage />} />
        <Route path="/neighborhoods/:id" element={<NeighborhoodDetailPage />} />
        <Route path="/membership/pending" element={<PendingMembershipPage />} />
        <Route element={<RequireMembership />}>
          <Route element={<AppLayout />}>
            <Route path="/chats" element={<ChatsPage />} />
            <Route path="/neighborhood" element={<NeighborhoodPage />} />
            <Route path="/funds" element={<FundsPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
