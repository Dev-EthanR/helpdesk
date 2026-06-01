import { readFile } from 'fs/promises'
import { join } from 'path'
import boss from '../lib/boss'
import { prisma } from '../lib/prisma'
import { autoResolveTicket } from '../lib/ai'
import { TicketStatus } from '../generated/prisma/enums'
import { AI_AGENT_ID } from '../lib/constants'

export const AUTO_RESOLVE_TICKET_QUEUE = 'auto-resolve-ticket'

export type AutoResolveTicketJobData = {
  ticketId: string
  subject: string
  body: string
}

export async function registerAutoResolveWorker() {
  await boss.createQueue(AUTO_RESOLVE_TICKET_QUEUE)
  await boss.work(AUTO_RESOLVE_TICKET_QUEUE, async ([job]) => {
    const { ticketId, subject, body } = job.data as AutoResolveTicketJobData

    const ticket = await prisma.ticket.update({
      where: { id: ticketId },
      data: { status: TicketStatus.processing },
      select: { fromName: true, fromEmail: true },
    })

    const customerName = (ticket.fromName ?? ticket.fromEmail).split(' ')[0]

    try {
      const kbPath = join(import.meta.dir, '../../knowledge-base.md')
      const knowledgeBase = await readFile(kbPath, 'utf-8')

      const result = await autoResolveTicket({ subject, body }, customerName, knowledgeBase)

      if (!result) {
        await prisma.ticket.update({
          where: { id: ticketId },
          data: { status: TicketStatus.open, assigneeId: null },
        })
        return
      }

      await prisma.$transaction([
        prisma.message.create({
          data: { body: result.reply, fromAgent: true, ticketId },
        }),
        prisma.ticket.update({
          where: { id: ticketId },
          data: { status: TicketStatus.resolved, resolvedByAi: true, resolvedAt: new Date() },
        }),
      ])
    } catch (err) {
      console.error(`[auto-resolve] failed for ticket ${ticketId}:`, err)
      await prisma.ticket.update({
        where: { id: ticketId },
        data: { status: TicketStatus.open, assigneeId: null },
      })
    }
  })
}
