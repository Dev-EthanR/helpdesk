import boss from '../lib/boss'
import { prisma } from '../lib/prisma'
import { classifyTicket } from '../lib/ai'

export const CLASSIFY_TICKET_QUEUE = 'classify-ticket'

export type ClassifyTicketJobData = {
  ticketId: string
  subject: string
  body: string
}

export async function registerClassifyTicketWorker() {
  await boss.createQueue(CLASSIFY_TICKET_QUEUE)
  await boss.work(CLASSIFY_TICKET_QUEUE, async ([job]) => {
    const { ticketId, subject, body } = job.data as ClassifyTicketJobData
    const category = await classifyTicket({ subject, body })
    await prisma.ticket.update({ where: { id: ticketId }, data: { category } })
  })
}
