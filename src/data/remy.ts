import type { Channel, ChatMessage } from '../types'

export const channels: Channel[] = [
  { name: 'general', category: 'General', purpose: 'Everyday neighborhood chat', icon: 'chat' },
  { name: 'safety-alerts', category: 'Safety', purpose: 'Watchful neighbors, quick updates', icon: 'shield' },
  { name: 'lost-and-found', category: 'Lost & found', purpose: 'Missing pets and belongings', icon: 'lost' },
  { name: 'events', category: 'Events', purpose: 'Meetups and local happenings', icon: 'event' },
  { name: 'market-square', category: 'Marketplace', purpose: 'Buy, sell, and share', icon: 'market' },
]

export const initialMessages: ChatMessage[] = [
  { id: 1, sender: 'Marie Kouam', initials: 'MK', time: '9:42 AM', mine: false, text: 'Good morning! Has anyone seen the road crew near the market this week?' },
  { id: 2, sender: 'Samuel Etoa', initials: 'SE', time: '9:47 AM', mine: false, text: 'They said the drainage work will start Monday. I added a note to the repair fund.' },
  { id: 3, sender: 'You', initials: 'AM', time: '9:51 AM', mine: true, text: 'Thanks, Samuel. I’ll let the families near Rue 12 know.' },
  { id: 4, sender: 'Marie Kouam', initials: 'MK', time: '10:03 AM', mine: false, text: 'Perfect. A light morning update will help everyone plan around the road closure.' },
]
