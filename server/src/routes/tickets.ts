import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { polishReply, summarizeTicket } from '../lib/ai'
import { TicketStatus, TicketCategory, assignTicketSchema, createReplySchema } from '@helpdesk/core'
import type { TicketStats } from '@helpdesk/core'
import { validationError } from '../lib/validationError'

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

router.get('/stats', async (_req, res) => {
  const [row] = await prisma.$queryRaw<TicketStats[]>`SELECT * FROM get_ticket_stats()`
  res.json(row)
})

type DailyCountRow = { date: Date; count: number }

router.get('/daily-counts', async (_req, res) => {
  const rows = await prisma.$queryRaw<DailyCountRow[]>`
    SELECT
      d::date                 AS date,
      COUNT(t.id)::int        AS count
    FROM generate_series(
      (NOW() - INTERVAL '29 days')::date,
      NOW()::date,
      INTERVAL '1 day'
    ) AS d
    LEFT JOIN "Ticket" t ON t."createdAt"::date = d::date
    GROUP BY d::date
    ORDER BY d::date
  `
  res.json(rows.map((r) => ({
    date: r.date instanceof Date ? r.date.toISOString().slice(0, 10) : String(r.date).slice(0, 10),
    count: Number(r.count),
  })))
})

router.get('/agents', async (_req, res) => {
  const agents = await prisma.user.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true, email: true },
    orderBy: { name: 'asc' },
  })
  res.json(agents)
})

router.patch('/:id/assignee', async (req, res) => {
  const result = assignTicketSchema.safeParse(req.body)
  if (!result.success) return validationError(res, result)

  const ticket = await prisma.ticket.findUnique({ where: { id: req.params.id } })
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' })

  if (result.data.assigneeId !== null) {
    const agent = await prisma.user.findFirst({
      where: { id: result.data.assigneeId, deletedAt: null },
    })
    if (!agent) return res.status(400).json({ error: 'Agent not found' })
  }

  const updated = await prisma.ticket.update({
    select: ticketSelect,
    where: { id: req.params.id },
    data: { assigneeId: result.data.assigneeId, updatedAt: new Date() },
  })
  res.json(updated)
})

function toSenderType(fromAgent: boolean) {
  return fromAgent ? 'agent' : 'customer'
}

router.get('/:id/messages', async (req, res) => {
  const ticket = await prisma.ticket.findUnique({ where: { id: req.params.id } })
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' })

  const messages = await prisma.message.findMany({
    where: { ticketId: req.params.id },
    orderBy: { createdAt: 'asc' },
    select: { id: true, body: true, fromAgent: true, ticketId: true, createdAt: true },
  })
  res.json(messages.map((m) => ({ ...m, senderType: toSenderType(m.fromAgent), fromAgent: undefined })))
})

router.post('/:id/summary', async (req, res) => {
  const ticket = await prisma.ticket.findUnique({
    where: { id: req.params.id },
    select: { subject: true, body: true },
  })
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' })

  const messages = await prisma.message.findMany({
    where: { ticketId: req.params.id },
    orderBy: { createdAt: 'asc' },
    select: { body: true, fromAgent: true },
  })

  try {
    const summary = await summarizeTicket(
      ticket.subject,
      ticket.body,
      messages.map((m) => ({ body: m.body, senderType: m.fromAgent ? 'agent' : 'customer' as const })),
    )
    res.json({ summary })
  } catch (err) {
    console.error('summary error:', err)
    res.status(500).json({ error: 'Failed to generate summary. Check that OPENAI_API_KEY is set and the model is available.' })
  }
})

router.post('/:id/polish-reply', async (req, res) => {
  const result = createReplySchema.safeParse(req.body)
  if (!result.success) return validationError(res, result)

  const ticket = await prisma.ticket.findUnique({ where: { id: req.params.id }, select: { fromName: true, fromEmail: true } })
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' })

  try {
    const customerName = (ticket.fromName ?? ticket.fromEmail).split(' ')[0]
    const text = await polishReply(result.data.body, customerName)
    res.json({ body: text })
  } catch (err) {
    console.error('polish-reply error:', err)
    res.status(500).json({ error: 'Failed to polish reply. Check that OPENAI_API_KEY is set and the model is available.' })
  }
})

router.post('/:id/messages', async (req, res) => {
  const result = createReplySchema.safeParse(req.body)
  if (!result.success) return validationError(res, result)

  const ticket = await prisma.ticket.findUnique({ where: { id: req.params.id } })
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' })

  const message = await prisma.message.create({
    data: { body: result.data.body, fromAgent: true, ticketId: req.params.id },
    select: { id: true, body: true, fromAgent: true, ticketId: true, createdAt: true },
  })
  res.status(201).json({ ...message, senderType: 'agent', fromAgent: undefined })
})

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
    ...(status
      ? { status }
      : { status: { notIn: [TicketStatus.new, TicketStatus.processing] } }),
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
