import { z } from 'zod'

export const TicketStatus = {
  open:     'open',
  resolved: 'resolved',
  closed:   'closed',
} as const

export const TicketCategory = {
  general_question:    'general_question',
  technical_question:  'technical_question',
  refund_request:      'refund_request',
} as const

export const inboundEmailSchema = z.object({
  subject:   z.string().trim().min(1, 'Subject is required'),
  body:      z.string().trim().min(1, 'Body is required'),
  fromEmail: z.string().trim().email('Invalid email'),
  fromName:  z.string().trim().optional(),
})
export type InboundEmailValues = z.infer<typeof inboundEmailSchema>

export const assignTicketSchema = z.object({
  assigneeId: z.string().min(1, 'Assignee ID is required').nullable(),
})
export type AssignTicketValues = z.infer<typeof assignTicketSchema>

export const messageSchema = z.object({
  id:         z.string(),
  body:       z.string(),
  senderType: z.enum(['agent', 'customer']),
  ticketId:   z.string(),
  createdAt:  z.string(),
})
export type Message = z.infer<typeof messageSchema>

export const createReplySchema = z.object({
  body: z.string().trim().min(1, 'Reply cannot be empty'),
})
export type CreateReplyValues = z.infer<typeof createReplySchema>

export const ticketSchema = z.object({
  id:         z.string(),
  subject:    z.string(),
  body:       z.string(),
  status:     z.nativeEnum(TicketStatus),
  category:   z.nativeEnum(TicketCategory),
  fromEmail:  z.string(),
  fromName:   z.string().nullable(),
  assigneeId: z.string().nullable(),
  createdAt:  z.string(),
  updatedAt:  z.string(),
})
export type Ticket = z.infer<typeof ticketSchema>
