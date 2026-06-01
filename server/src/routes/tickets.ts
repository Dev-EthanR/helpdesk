import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { TicketStatus, TicketCategory } from '@helpdesk/core'

const router = Router()

const SORTABLE_FIELDS = ['subject', 'fromEmail', 'category', 'status', 'createdAt'] as const
type SortableField = (typeof SORTABLE_FIELDS)[number]

const VALID_STATUSES = Object.values(TicketStatus)
const VALID_CATEGORIES = Object.values(TicketCategory)

const ticketSelect = {
  id: true, subject: true, body: true, status: true,
  category: true, fromEmail: true, fromName: true,
  assigneeId: true, createdAt: true, updatedAt: true,
} as const

router.get('/', async (req, res) => {
  const sortBy: SortableField = SORTABLE_FIELDS.includes(req.query.sortBy as SortableField)
    ? (req.query.sortBy as SortableField)
    : 'createdAt'
  const sortOrder = req.query.sortOrder === 'asc' ? 'asc' : 'desc'

  const status = VALID_STATUSES.includes(req.query.status as any)
    ? (req.query.status as (typeof VALID_STATUSES)[number])
    : undefined
  const category = VALID_CATEGORIES.includes(req.query.category as any)
    ? (req.query.category as (typeof VALID_CATEGORIES)[number])
    : undefined

  const search = typeof req.query.search === 'string' ? req.query.search.trim() : undefined

  const tickets = await prisma.ticket.findMany({
    select: ticketSelect,
    where: {
      ...(status ? { status } : {}),
      ...(category ? { category } : {}),
      ...(search ? {
        OR: [
          { subject:   { contains: search, mode: 'insensitive' } },
          { fromEmail: { contains: search, mode: 'insensitive' } },
          { fromName:  { contains: search, mode: 'insensitive' } },
        ],
      } : {}),
    },
    orderBy: { [sortBy]: sortOrder },
  })
  res.json(tickets)
})

export default router
