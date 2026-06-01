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

router.get('/:id', async (req, res) => {
  const ticket = await prisma.ticket.findUnique({
    select: ticketSelect,
    where: { id: req.params.id },
  })
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' })
  res.json(ticket)
})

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

  const page = Math.max(1, parseInt(req.query.page as string) || 1)
  const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize as string) || 10))

  const where = {
    ...(status ? { status } : {}),
    ...(category ? { category } : {}),
    ...(search ? {
      OR: [
        { subject:   { contains: search, mode: 'insensitive' as const } },
        { fromEmail: { contains: search, mode: 'insensitive' as const } },
        { fromName:  { contains: search, mode: 'insensitive' as const } },
      ],
    } : {}),
  }

  const [data, total] = await prisma.$transaction([
    prisma.ticket.findMany({
      select: ticketSelect,
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.ticket.count({ where }),
  ])

  res.json({ data, total, page, pageSize })
})

export default router
