import "dotenv/config";
import { hashPassword } from "better-auth/crypto";
import { prisma } from "./lib/prisma";
import { Role } from "./generated/prisma/enums";
import { AI_AGENT_ID } from "./lib/constants";

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

if (!email || !password) {
  console.error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env");
  process.exit(1);
}

await prisma.user.upsert({
  where: { id: AI_AGENT_ID },
  update: {},
  create: {
    id: AI_AGENT_ID,
    name: "AI",
    email: "ai@helpdesk.internal",
    emailVerified: false,
    role: Role.agent,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
});

const admin = await prisma.user.upsert({
  where: { email },
  update: {},
  create: {
    name: "Admin",
    email,
    emailVerified: true,
    role: Role.admin,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
});

await prisma.account.upsert({
  where: { providerId_accountId: { providerId: "credential", accountId: email } },
  update: {},
  create: {
    id: admin.id + "-account",
    accountId: email,
    providerId: "credential",
    userId: admin.id,
    password: await hashPassword(password),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
});

console.log(`Seeded — admin: ${email}, AI agent id: ${AI_AGENT_ID}`);
await prisma.$disconnect();
