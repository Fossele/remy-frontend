import { useCallback, useEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { api, WS_URL } from '../api'
import type { Channel, ChatMessage } from '../types'

type MessageEvent = {
  id?: string
  messageId?: string
  channelId?: string
  senderId?: string
  senderName?: string
  displayName?: string
  username?: string
  content?: string
  createdAt?: string
  sentAt?: string
  timestamp?: string
  mutationType?: 'CREATE' | 'EDIT' | 'DELETE'
  edited?: boolean
  deleted?: boolean
}

function getMessageList(data: unknown): MessageEvent[] {
  if (Array.isArray(data)) return data as MessageEvent[]
  if (data && typeof data === 'object') {
    const page = data as { content?: unknown; messages?: unknown }
    if (Array.isArray(page.content)) return page.content as MessageEvent[]
    if (Array.isArray(page.messages)) return page.messages as MessageEvent[]
  }
  throw new Error('The message history response has an unsupported format.')
}

function formatMessage(message: MessageEvent): ChatMessage {
  const id = message.messageId ?? message.id
  if (!id) throw new Error('A message is missing its ID.')
  const sender = message.senderName ?? message.displayName ?? message.username ?? message.senderId ?? 'Neighbor'
  const sentTime = message.createdAt ?? message.sentAt ?? message.timestamp
  const date = sentTime ? new Date(sentTime) : undefined
  return {
    id,
    senderId: message.senderId,
    sender,
    initials: sender.split(/\s+/).map((part) => part[0] ?? '').join('').slice(0, 2).toUpperCase(),
    time: date && !Number.isNaN(date.getTime())
      ? date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      : '',
    mine: Boolean(message.senderId && message.senderId === sessionStorage.getItem('userId')),
    text: message.deleted || message.mutationType === 'DELETE' ? 'Message deleted' : message.content ?? '',
    edited: message.edited || message.mutationType === 'EDIT',
    deleted: message.deleted || message.mutationType === 'DELETE',
  }
}

function getProblemMessage(data: unknown): string {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('The chat server returned an invalid error.')
  }
  const problem = data as { title?: unknown; detail?: unknown }
  const title = typeof problem.title === 'string' ? problem.title : ''
  const detail = typeof problem.detail === 'string' ? problem.detail : ''
  const message = [title, detail].filter(Boolean).join(': ')
  if (!message) throw new Error('The chat server returned an invalid error.')
  return message
}

export function useChat(neighborhoodId: string, refreshKey = 0) {
  const [channels, setChannels] = useState<Channel[]>([])
  const [activeChannelId, setActiveChannelId] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loadedChannelId, setLoadedChannelId] = useState('')
  const [messageRefreshKey, setMessageRefreshKey] = useState(0)
  const [draft, setDraft] = useState('')
  const [loadingChannels, setLoadingChannels] = useState(true)
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState('')
  const clientRef = useRef<Client | null>(null)

  const loadChannels = useCallback(async () => {
    if (!neighborhoodId) {
      setChannels([])
      setActiveChannelId('')
      setError('Select a neighborhood to use chat.')
      setLoadingChannels(false)
      return
    }
    setLoadingChannels(true)
    setError('')
    try {
      const { data } = await api.get<Channel[]>(
        `/api/neighborhoods/${encodeURIComponent(neighborhoodId)}/channels`,
      )
      setChannels(data)
      if (data.length === 0) {
        setMessages([])
      }
      setActiveChannelId((current) => data.some((channel) => channel.id === current) ? current : data[0]?.id ?? '')
    } catch {
      setError('We couldn’t load channels. Try again.')
    } finally {
      setLoadingChannels(false)
    }
  }, [neighborhoodId])

  useEffect(() => {
    let active = true
    api.get<Channel[]>(`/api/neighborhoods/${encodeURIComponent(neighborhoodId)}/channels`)
      .then(({ data }) => {
        if (!active) return
        setChannels(data)
        if (data.length === 0) {
          setMessages([])
        }
        setActiveChannelId((current) => data.some((channel) => channel.id === current) ? current : data[0]?.id ?? '')
      })
      .catch(() => {
        if (active) setError('We couldn’t load channels. Try again.')
      })
      .finally(() => {
        if (active) setLoadingChannels(false)
      })
    return () => { active = false }
  }, [neighborhoodId, refreshKey])

  const activeChannel = channels.find((channel) => channel.id === activeChannelId)

  useEffect(() => {
    let active = true
    if (!activeChannelId) {
      return
    }

    const end = new Date()
    const start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000)
    api.get<unknown>(`/api/messages/${encodeURIComponent(activeChannelId)}`, {
      params: { start: start.toISOString(), end: end.toISOString(), size: 50 },
    })
      .then(({ data }) => {
        if (active) {
          setMessages(getMessageList(data).map(formatMessage))
          setLoadedChannelId(activeChannelId)
          setError('')
        }
      })
      .catch(() => {
        if (active) {
          setError('We couldn’t load messages for this channel. Try again.')
          setMessages([])
          setLoadedChannelId(activeChannelId)
        }
      })

    return () => { active = false }
  }, [activeChannelId, messageRefreshKey])

  const loadingMessages = Boolean(activeChannelId && activeChannelId !== loadedChannelId)

  useEffect(() => {
    const token = sessionStorage.getItem('accessToken')
    if (!activeChannelId || !token) {
      return
    }

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5000,
      onConnect: () => {
        setConnected(true)
        client.subscribe('/user/queue/errors', (frame) => {
          try {
            setError(getProblemMessage(JSON.parse(frame.body) as unknown))
          } catch {
            setError('The chat server returned an unreadable error.')
          }
        })
        client.subscribe(`/topic/channel.${activeChannelId}`, (frame) => {
          try {
            const event = JSON.parse(frame.body) as MessageEvent
            const message = formatMessage(event)
            setMessages((current) => {
              const existingIndex = current.findIndex((item) => item.id === message.id)
              if (existingIndex < 0) return [...current, message]
              const updated = [...current]
              updated[existingIndex] = message
              return updated
            })
          } catch {
            setError('A message could not be read from this channel.')
          }
        })
      },
      onDisconnect: () => setConnected(false),
      onWebSocketClose: () => setConnected(false),
      onStompError: () => {
        setConnected(false)
        setError('The chat connection was rejected. Check your membership and try again.')
      },
    })
    clientRef.current = client
    client.activate()

    return () => {
      setConnected(false)
      clientRef.current = null
      void client.deactivate()
    }
  }, [activeChannelId])

  const sendMessage = useCallback(() => {
    const content = draft.trim()
    const client = clientRef.current
    if (!content) return
    if (!client?.connected || !activeChannelId) {
      setError('You’re not connected to chat. Wait for the connection and try again.')
      return
    }
    try {
      client.publish({
        destination: `/app/chat.sendMessage/${activeChannelId}`,
        body: JSON.stringify({ channelId: activeChannelId, mutationType: 'CREATE', content }),
      })
      setDraft('')
      setError('')
    } catch {
      setError('We couldn’t send this message. Try again.')
    }
  }, [activeChannelId, draft])

  const editMessage = useCallback((messageId: string, content: string) => {
    const client = clientRef.current
    if (!client?.connected || !activeChannelId) {
      setError('You’re not connected to chat. Wait for the connection and try again.')
      return
    }
    try {
      client.publish({
        destination: `/app/chat.updateMessage/${activeChannelId}`,
        body: JSON.stringify({
          messageId,
          channelId: activeChannelId,
          senderId: sessionStorage.getItem('userId') ?? undefined,
          mutationType: 'EDIT',
          content,
          edited: true,
          deleted: false,
        }),
      })
      setError('')
    } catch {
      setError('We couldn’t edit this message. Try again.')
    }
  }, [activeChannelId])

  const deleteMessage = useCallback((messageId: string) => {
    const client = clientRef.current
    if (!client?.connected || !activeChannelId) {
      setError('You’re not connected to chat. Wait for the connection and try again.')
      return
    }
    try {
      client.publish({
        destination: `/app/chat.deleteMessage/${activeChannelId}`,
        body: JSON.stringify({
          messageId,
          channelId: activeChannelId,
          senderId: sessionStorage.getItem('userId') ?? undefined,
          mutationType: 'DELETE',
          edited: false,
          deleted: true,
        }),
      })
      setError('')
    } catch {
      setError('We couldn’t delete this message. Try again.')
    }
  }, [activeChannelId])

  const reportMessage = useCallback(async (messageId: string, reason: string, details: string) => {
    await api.post('/api/neighborhoods/reports', { messageId, reason, details })
  }, [])

  const retry = useCallback(async () => {
    setMessageRefreshKey((key) => key + 1)
    await loadChannels()
  }, [loadChannels])

  return {
    channels,
    activeChannel,
    activeChannelId,
    setActiveChannelId,
    messages: activeChannelId === loadedChannelId ? messages : [],
    draft,
    setDraft,
    sendMessage,
    editMessage,
    deleteMessage,
    reportMessage,
    loadingChannels,
    loadingMessages,
    connected,
    error,
    retry,
  }
}
