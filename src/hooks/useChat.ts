import { useState } from 'react'
import { initialMessages } from '../data/remy'

export function useChat() {
  const [messages, setMessages] = useState(initialMessages)
  const [draft, setDraft] = useState('')

  const sendMessage = () => {
    const text = draft.trim()
    if (!text) return

    setMessages((current) => [
      ...current,
      { id: Date.now(), sender: 'You', initials: 'AM', time: 'Now', mine: true, text },
    ])
    setDraft('')
  }

  return { messages, draft, setDraft, sendMessage }
}
