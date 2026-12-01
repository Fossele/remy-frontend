import { ChatCircleIcon, HandCoinsIcon, HouseIcon, MagnifyingGlassIcon, ShieldCheckIcon } from '@phosphor-icons/react'
import type { Channel } from '../types'

export function ChannelIcon({ type }: { type: Channel['icon'] }) {
  if (type === 'shield') return <ShieldCheckIcon size={20} weight="duotone" />
  if (type === 'lost') return <MagnifyingGlassIcon size={20} weight="duotone" />
  if (type === 'event') return <HouseIcon size={20} weight="duotone" />
  if (type === 'market') return <HandCoinsIcon size={20} weight="duotone" />
  return <ChatCircleIcon size={20} weight="duotone" />
}
