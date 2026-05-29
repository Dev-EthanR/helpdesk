import { z } from 'zod'

export const inboundEmailSchema = z.object({
  subject:   z.string().trim().min(1, 'Subject is required'),
  body:      z.string().trim().min(1, 'Body is required'),
  fromEmail: z.string().trim().email('Invalid email'),
  fromName:  z.string().trim().optional(),
})
export type InboundEmailValues = z.infer<typeof inboundEmailSchema>

export const ticketSchema = z.object({
  id:         z.string(),
  subject:    z.string(),
  body:       z.string(),
  status:     z.enum(['open', 'resolved', 'closed']),
  category:   z.enum(['general_question', 'technical_question', 'refund_request']),
  fromEmail:  z.string(),
  fromName:   z.string().nullable(),
  assigneeId: z.string().nullable(),
  createdAt:  z.string(),
  updatedAt:  z.string(),
})
export type Ticket = z.infer<typeof ticketSchema>
