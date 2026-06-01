import { hashPassword } from 'better-auth/crypto'
import { prisma } from './lib/prisma'
import { Role } from './generated/prisma/enums'
import { AI_AGENT_ID } from './lib/constants'

const email = process.env.TEST_ADMIN_EMAIL
const password = process.env.TEST_ADMIN_PASSWORD

if (!email || !password) {
  console.error('TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD must be set')
  process.exit(1)
}

// Truncate in FK-safe order
await prisma.session.deleteMany()
await prisma.message.deleteMany()
await prisma.account.deleteMany()
await prisma.verification.deleteMany()
await prisma.ticket.deleteMany()
await prisma.user.deleteMany()

await prisma.user.create({
  data: {
    id: AI_AGENT_ID,
    name: 'AI',
    email: 'ai@helpdesk.internal',
    emailVerified: false,
    role: Role.agent,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
})

const admin = await prisma.user.create({
  data: {
    id: 'test-admin-id',
    name: 'Test Admin',
    email,
    emailVerified: true,
    role: Role.admin,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
})

await prisma.account.create({
  data: {
    id: 'test-admin-account-id',
    accountId: admin.email,
    providerId: 'credential',
    userId: admin.id,
    password: await hashPassword(password),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
})

console.log(`Test DB seeded — admin: ${email}, AI agent id: ${AI_AGENT_ID}`)
await prisma.$disconnect()
