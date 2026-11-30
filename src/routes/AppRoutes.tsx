import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthPage } from '../pages/AuthPage'
import { AppLayout } from '../layouts/AppLayout'
import { ChatView } from '../components/ChatView'
import { NeighborhoodView } from '../components/NeighborhoodView'
import { FundsView } from '../components/FundsView'
import { channels } from '../data/remy'
import { useChat } from '../hooks/useChat'
import { useOutletContext } from 'react-router-dom'

type PageContext = {
  openChannelModal: () => void
  openContributeModal: () => void
  openWithdrawModal: () => void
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
  return <NeighborhoodView onCreateChannel={context.openChannelModal} />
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
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/chats" element={<ChatsPage />} />
        <Route path="/neighborhood" element={<NeighborhoodPage />} />
        <Route path="/funds" element={<FundsPage />} />
        <Route path="*" element={<Navigate to="/chats" replace />} />
      </Route>
    </Routes>
  )
}
