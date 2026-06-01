import { prisma } from './lib/prisma'
const t = await prisma.ticket.findUnique({
  where: { id: 'cmpurp2df00003wj2g6erq1ld' },
  select: { id: true, subject: true, category: true },
})
console.log(JSON.stringify(t, null, 2))
await prisma.$disconnect()
