import { useState, type FormEvent } from 'react'
import { CheckIcon, DotsThreeIcon, MagnifyingGlassIcon, PlusIcon, PaperPlaneRightIcon, ChatCircleIcon } from '@phosphor-icons/react'
import { ChannelIcon } from './ChannelIcon'
import { Modal } from './AppModals'
import type { Channel, ChatMessage } from '../types'

const categories: Array<{ value: Channel['category']; label: string }> = [
  { value: 'GENERAL', label: 'General' },
  { value: 'SAFETY', label: 'Safety' },
  { value: 'LOST_FOUND', label: 'Lost & found' },
  { value: 'EMERGENCY', label: 'Emergency' },
  { value: 'EVENTS', label: 'Events' },
  { value: 'MARKETPLACE', label: 'Marketplace' },
]

function getIcon(category: Channel['category']): 'chat' | 'shield' | 'lost' | 'event' | 'market' {
  if (category === 'SAFETY' || category === 'EMERGENCY') return 'shield'
  if (category === 'LOST_FOUND') return 'lost'
  if (category === 'EVENTS') return 'event'
  if (category === 'MARKETPLACE') return 'market'
  return 'chat'
}

type ChatViewProps = {
  channels: Channel[]
  activeChannelId: string
  onSelectChannel: (id: string) => void
  messages: ChatMessage[]
  draft: string
  onDraftChange: (value: string) => void
  onSend: () => void
  onCreateChannel: () => void
  onEditMessage: (id: string, content: string) => void
  onDeleteMessage: (id: string) => void
  onReportMessage: (id: string, reason: string, details: string) => Promise<void>
  loadingChannels: boolean
  loadingMessages: boolean
  connected: boolean
  error: string
  onRetry: () => void
}

export function ChatView({
  channels,
  activeChannelId,
  onSelectChannel,
  messages,
  draft,
  onDraftChange,
  onSend,
  onCreateChannel,
  onEditMessage,
  onDeleteMessage,
  onReportMessage,
  loadingChannels,
  loadingMessages,
  connected,
  error,
  onRetry,
}: ChatViewProps) {
  const [mobileChannels, setMobileChannels] = useState(false)
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState('')
  const [editDraft, setEditDraft] = useState('')
  const [reportId, setReportId] = useState('')
  const [reportReason, setReportReason] = useState('')
  const [reportDetails, setReportDetails] = useState('')
  const [reportError, setReportError] = useState('')
  const [reporting, setReporting] = useState(false)
  const [reportSent, setReportSent] = useState(false)
  const activeChannel = channels.find((channel) => channel.id === activeChannelId)
  const query = search.trim().toLocaleLowerCase()

  const submitReport = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!reportId || !reportReason.trim()) return
    setReporting(true)
    setReportError('')
    try {
      await onReportMessage(reportId, reportReason.trim(), reportDetails.trim())
      setReportSent(true)
    } catch {
      setReportError('We couldn’t submit this report. Try again.')
    } finally {
      setReporting(false)
    }
  }

  return (
    <div className="chat-layout">
      <section className={`channel-panel ${mobileChannels ? '' : 'mobile-hidden'}`}>
        <div className="panel-header">
          <h2>Channels</h2>
          <button className="icon-button" type="button" aria-label="Create channel" onClick={onCreateChannel}><PlusIcon size={20} weight="bold" /></button>
        </div>
        <label className="search">
          <MagnifyingGlassIcon size={16} />
          <input aria-label="Search channels" placeholder="Search channels" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <div className="channel-list">
          {loadingChannels && <p role="status">Loading channels…</p>}
          {!loadingChannels && channels.length === 0 && <p>No channels yet. Create one to start chatting.</p>}
          {categories.map(({ value, label }) => {
            const matches = channels.filter((channel) => channel.category === value && (
              !query || `${channel.name} ${channel.description ?? ''}`.toLocaleLowerCase().includes(query)
            ))
            if (matches.length === 0) return null
            return (
              <div key={value}>
                <div className="channel-group">{label}</div>
                {matches.map((channel) => (
                  <button
                    type="button"
                    key={channel.id}
                    className={`channel-row ${activeChannelId === channel.id ? 'active' : ''}`}
                    onClick={() => { onSelectChannel(channel.id); setMobileChannels(false) }}
                  >
                    <div className="channel-icon"><ChannelIcon type={getIcon(channel.category)} /></div>
                    <div>
                      <strong>{channel.name}</strong>
                      <span>{channel.description}</span>
                    </div>
                    {activeChannelId === channel.id && <CheckIcon size={15} weight="bold" />}
                  </button>
                ))}
              </div>
            )
          })}
        </div>
      </section>

      <section className="conversation">
        {activeChannel ? (
          <>
            <div className="conversation-header">
              <div className="channel-icon"><ChannelIcon type={getIcon(activeChannel.category)} /></div>
              <div>
                <strong>{activeChannel.name}</strong>
                <span>{activeChannel.category.replace('_', ' ')}{activeChannel.description ? ` · ${activeChannel.description}` : ''}</span>
              </div>
              <div className="header-actions">
                <button className="icon-button" type="button" aria-label="Channel menu"><DotsThreeIcon size={22} weight="bold" /></button>
                <button className="icon-button" type="button" aria-label="Show channels" onClick={() => setMobileChannels(true)}><ChatCircleIcon size={20} /></button>
              </div>
            </div>

            {error && (
              <div className="mx-4 mt-3 rounded-lg bg-[#fbe8e2] p-3 text-sm text-[#8f321d]" role="alert">
                {error}
                <button className="button ml-3" type="button" onClick={onRetry}>Retry</button>
              </div>
            )}
            <div className="messages">
              {loadingMessages && <p role="status">Loading messages…</p>}
              {!loadingMessages && messages.length === 0 && <p>No messages in this channel yet.</p>}
              {messages.map((message) => (
                <div className={`message-group ${message.mine ? 'mine' : ''}`} key={message.id}>
                  <div className="avatar">{message.initials}</div>
                  <div className="message-content">
                    <div className="message-meta">
                      <strong>{message.sender}</strong>
                      <time>{message.time}</time>
                    </div>
                    {editingId === message.id ? (
                      <form onSubmit={(event) => {
                        event.preventDefault()
                        if (editDraft.trim()) onEditMessage(message.id, editDraft.trim())
                        setEditingId('')
                      }}>
                        <input aria-label="Edit message" value={editDraft} onChange={(event) => setEditDraft(event.target.value)} />
                        <button className="button" type="submit">Save</button>
                        <button className="button" type="button" onClick={() => setEditingId('')}>Cancel</button>
                      </form>
                    ) : (
                      <div className="message-bubble">
                        {message.text}{message.edited && !message.deleted ? ' (edited)' : ''}
                      </div>
                    )}
                    <div className="mt-1 flex gap-2 text-xs">
                      {message.mine && !message.deleted && editingId !== message.id && (
                        <>
                          <button type="button" onClick={() => { setEditingId(message.id); setEditDraft(message.text) }}>Edit</button>
                          <button type="button" onClick={() => onDeleteMessage(message.id)}>Delete</button>
                        </>
                      )}
                      {!message.deleted && (
                        <button type="button" onClick={() => {
                          setReportId(message.id)
                          setReportReason('')
                          setReportDetails('')
                          setReportError('')
                          setReportSent(false)
                        }}>Report</button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="composer-wrap">
              <div className="connection"><span className="connection-dot" />{connected ? 'Connected' : 'Connecting…'}</div>
              <form className="composer" onSubmit={(event) => { event.preventDefault(); onSend() }}>
                <input
                  value={draft}
                  onChange={(event) => onDraftChange(event.target.value)}
                  placeholder={`Message #${activeChannel.name}`}
                  aria-label={`Message ${activeChannel.name}`}
                />
                <button className="send-button" type="submit" disabled={!draft.trim() || !connected} aria-label="Send message">
                  <PaperPlaneRightIcon size={20} weight="fill" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="grid h-full place-items-center p-8 text-center">
            <p>{loadingChannels ? 'Loading channels…' : 'Choose or create a channel to start chatting.'}</p>
          </div>
        )}
      </section>

      {reportId && (
        <Modal title="Report message" onClose={() => setReportId('')}>
          {reportSent ? (
            <div>
              <p role="status">Report submitted. Thank you for helping keep the neighborhood safe.</p>
              <div className="modal-actions"><button className="button primary" type="button" onClick={() => setReportId('')}>Done</button></div>
            </div>
          ) : (
            <form onSubmit={(event) => void submitReport(event)}>
              {reportError && <p role="alert" className="mb-3 text-sm text-[#8f321d]">{reportError}</p>}
              <div className="field">
                <label htmlFor="report-reason">Reason</label>
                <input id="report-reason" required value={reportReason} onChange={(event) => setReportReason(event.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="report-details">Details (optional)</label>
                <textarea id="report-details" value={reportDetails} onChange={(event) => setReportDetails(event.target.value)} />
              </div>
              <div className="modal-actions">
                <button className="button" type="button" onClick={() => setReportId('')}>Cancel</button>
                <button className="button primary" type="submit" disabled={reporting || !reportReason.trim()}>{reporting ? 'Submitting…' : 'Submit report'}</button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </div>
  )
}
