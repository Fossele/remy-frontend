import { useState } from 'react'
import { CheckIcon, DotsThreeIcon, MagnifyingGlassIcon, PlusIcon, PaperPlaneRightIcon, ChatCircleIcon } from '@phosphor-icons/react'
import { ChannelIcon } from './ChannelIcon'
import type { Channel, ChatMessage } from '../types'

type ChatViewProps = {
  channels: Channel[]
  messages: ChatMessage[]
  draft: string
  onDraftChange: (value: string) => void
  onSend: () => void
  onCreateChannel: () => void
}

export function ChatView({ channels, messages, draft, onDraftChange, onSend, onCreateChannel }: ChatViewProps) {
  const [activeChannel, setActiveChannel] = useState(channels[0])
  const [mobileChannels, setMobileChannels] = useState(false)
  const categories = ['General', 'Safety', 'Lost & found', 'Events', 'Marketplace']

  return (
    <div className="chat-layout">
      <section className={`channel-panel ${mobileChannels ? '' : 'mobile-hidden'}`}>
        <div className="panel-header">
          <h2>Channels</h2>
          <button className="icon-button" type="button" aria-label="Create channel" onClick={onCreateChannel}><PlusIcon size={20} weight="bold" /></button>
        </div>
        <label className="search">
          <MagnifyingGlassIcon size={16} />
          <input aria-label="Search channels" placeholder="Search channels" />
        </label>
        <div className="channel-list">
          {categories.map((category) => (
            <div key={category}>
              <div className="channel-group">{category}</div>
              {channels.filter((channel) => channel.category === category).map((channel) => (
                <button
                  type="button"
                  key={channel.name}
                  className={`channel-row ${activeChannel.name === channel.name ? 'active' : ''}`}
                  onClick={() => { setActiveChannel(channel); setMobileChannels(false) }}
                >
                  <div className="channel-icon"><ChannelIcon type={channel.icon} /></div>
                  <div>
                    <strong>{channel.name}</strong>
                    <span>{channel.purpose}</span>
                  </div>
                  {activeChannel.name === channel.name && <CheckIcon size={15} weight="bold" />}
                </button>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="conversation">
        <div className="conversation-header">
          <div className="channel-icon"><ChannelIcon type={activeChannel.icon} /></div>
          <div>
            <strong>{activeChannel.name}</strong>
            <span>{activeChannel.category} · {activeChannel.purpose}</span>
          </div>
          <div className="header-actions">
            <button className="icon-button" type="button" aria-label="Channel menu"><DotsThreeIcon size={22} weight="bold" /></button>
            <button className="icon-button" type="button" aria-label="Show channels" onClick={() => setMobileChannels(true)}><ChatCircleIcon size={20} /></button>
          </div>
        </div>

        <div className="messages">
          <div className="date-divider">Today</div>
          {messages.map((message) => (
            <div className={`message-group ${message.mine ? 'mine' : ''}`} key={message.id}>
              <div className="avatar">{message.initials}</div>
              <div className="message-content">
                <div className="message-meta">
                  <strong>{message.sender}</strong>
                  <time>{message.time}</time>
                </div>
                <div className="message-bubble">{message.text}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="composer-wrap">
          <div className="connection"><span className="connection-dot" />Connected</div>
          <form className="composer" onSubmit={(event) => { event.preventDefault(); onSend() }}>
            <input
              value={draft}
              onChange={(event) => onDraftChange(event.target.value)}
              placeholder={`Message #${activeChannel.name}`}
              aria-label={`Message ${activeChannel.name}`}
            />
            <button className="send-button" type="submit" disabled={!draft.trim()} aria-label="Send message">
              <PaperPlaneRightIcon size={20} weight="fill" />
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
