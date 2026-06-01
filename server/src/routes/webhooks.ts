import { Router } from 'express'
import { inboundEmailSchema } from '@helpdesk/core'
import { prisma } from '../lib/prisma'
import { TicketCategory } from '../generated/prisma/enums'
import { requireWebhookSecret } from '../middleware/requireWebhookSecret'
import { validationError } from '../lib/validationError'
import boss from '../lib/boss'
import { CLASSIFY_TICKET_QUEUE } from '../workers/classifyTicket'
import { AUTO_RESOLVE_TICKET_QUEUE } from '../workers/autoResolveTicket'
import { AI_AGENT_ID } from '../lib/constants'

const router = Router()

router.use(requireWebhookSecret)

router.post('/email', async (req, res) => {
  const result = inboundEmailSchema.safeParse(req.body)
  if (!result.success) return validationError(res, result)
  const { subject, body, fromEmail, fromName } = result.data
  const ticket = await prisma.ticket.create({
    data: { subject, body, fromEmail, fromName: fromName ?? null, category: TicketCategory.general_question, assigneeId: AI_AGENT_ID },
  })
  res.status(201).json({ id: ticket.id })

  await boss.send(CLASSIFY_TICKET_QUEUE, { ticketId: ticket.id, subject, body })
  await boss.send(AUTO_RESOLVE_TICKET_QUEUE, { ticketId: ticket.id, subject, body })
})

export default router
