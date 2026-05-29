import { Router } from 'express'
import { prisma } from '../lib/prisma'

const router = Router()

router.get('/', async (_req, res) => {
  const tickets = await prisma.ticket.findMany({
    select: {
      id: true, subject: true, body: true, status: true,
      category: true, fromEmail: true, fromName: true,
      assigneeId: true, createdAt: true, updatedAt: true,
    },
    orderBy: { createdAt: 'desc' },
  })
  res.json(tickets)
})

export default router
