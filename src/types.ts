export type Destination = 'chats' | 'neighborhood' | 'funds'

export type Channel = {
  name: string
  category: string
  purpose: string
  icon: 'chat' | 'shield' | 'lost' | 'event' | 'market'
}

export type ChatMessage = {
  id: number
  sender: string
  initials: string
  time: string
  mine: boolean
  text: string
}

export type Neighborhood = {
  id: string
  name: string
  location: string
  description: string
}
