export type User = {
  id: string
  name: string | null
  email: string
  role: 'admin' | 'agent'
  emailVerified: boolean
  createdAt: string
  deletedAt?: string | null
}

export type { Ticket } from '@helpdesk/core'
