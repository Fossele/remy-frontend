import { ChatCircle, HandCoins, House, MagnifyingGlass, ShieldCheck } from '@phosphor-icons/react'
import type { Channel } from '../types'

export function ChannelIcon({ type }: { type: Channel['icon'] }) {
  if (type === 'shield') return <ShieldCheck size={20} weight="duotone" />
  if (type === 'lost') return <MagnifyingGlass size={20} weight="duotone" />
  if (type === 'event') return <House size={20} weight="duotone" />
  if (type === 'market') return <HandCoins size={20} weight="duotone" />
  return <ChatCircle size={20} weight="duotone" />
}
