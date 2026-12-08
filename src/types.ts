export type Destination = 'chats' | 'neighborhood' | 'funds'

export type ChannelIconType = 'chat' | 'shield' | 'lost' | 'event' | 'market'

export type Channel = {
  id: string
  name: string
  description?: string
  category: 'GENERAL' | 'SAFETY' | 'LOST_FOUND' | 'EMERGENCY' | 'EVENTS' | 'MARKETPLACE'
}

export type ChatMessage = {
  id: string
  senderId?: string
  sender: string
  initials: string
  time: string
  mine: boolean
  text: string
  edited?: boolean
  deleted?: boolean
}

export type Neighborhood = {
  id: string
  name: string
  location: string
  description: string
}

export type NeighborhoodMembershipRecord = {
  neighborhood: Neighborhood
  membership: {
    status: string
    role: string
  }
}

export type PendingMembership = {
  id: string
  neighborhoodId: string
  userId: string
  username: string
  status: 'PENDING'
  role: string
  verifiedAt: string | null
}

export type CreateFundPayload = {
  name: string
  description: string
  targetAmount?: number
}

export type ProjectFund = {
  id: string
  name: string
  description: string
  targetAmount?: number | null
  contributedAmount: number
  availableAmount: number
  reservedAmount: number
}

export type CreateChannelPayload = Pick<Channel, 'name' | 'category'> & {
  description: string
}

export type CreateWithdrawalPayload = {
  amount: number
  purpose: string
  beneficiaryName: string
  beneficiaryPhone: string
  beneficiaryMedium?: 'mobile money' | 'orange money'
}

export type WithdrawalStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'PAYOUT_INITIATING'
  | 'PAYOUT_PENDING'
  | 'PAID'
  | 'MANUALLY_PAID'
  | 'CANCELLED'

export type WithdrawalRequest = CreateWithdrawalPayload & {
  id: string
  status: WithdrawalStatus
  beneficiaryPhone: string
  requiredApprovals: number
  approvalsReceived: number
  receiptReference?: string
}

export type PayoutDetails = Pick<
  WithdrawalRequest,
  'beneficiaryName' | 'beneficiaryPhone' | 'beneficiaryMedium'
>
