import { Navigate, Route, Routes, useOutletContext } from 'react-router-dom'
import { AuthPage } from '../features/auth/AuthPage'
import { AppLayout } from '../layouts/AppLayout'
import { ChatView } from '../components/ChatView'
import { NeighborhoodView } from '../components/NeighborhoodView'
import { FundsView } from '../components/FundsView'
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
  channelRefreshKey: number
  neighborhood?: Neighborhood
}

function ChatsPage() {
  const context = useOutletContext<PageContext>()
  const chat = useChat(context.neighborhood?.id ?? '', context.channelRefreshKey)

  return (
    <ChatView
      channels={chat.channels}
      activeChannelId={chat.activeChannelId}
      onSelectChannel={chat.setActiveChannelId}
      messages={chat.messages}
      draft={chat.draft}
      onDraftChange={chat.setDraft}
      onSend={chat.sendMessage}
      onCreateChannel={context.openChannelModal}
      onEditMessage={chat.editMessage}
      onDeleteMessage={chat.deleteMessage}
      onReportMessage={chat.reportMessage}
      loadingChannels={chat.loadingChannels}
      loadingMessages={chat.loadingMessages}
      connected={chat.connected}
      error={chat.error}
      onRetry={chat.retry}
    />
  )
}

function NeighborhoodPage() {
  const context = useOutletContext<PageContext>()
  return <NeighborhoodView onCreateChannel={context.openChannelModal} neighborhood={context.neighborhood} />
}

function FundsPage() {
  const context = useOutletContext<PageContext>()
  if (!context.neighborhood) {
    return <p className="page-content" role="alert">Select a neighborhood to view its funds.</p>
  }
  return (
    <FundsView neighborhoodId={context.neighborhood.id} />
  )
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
