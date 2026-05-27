import "dotenv/config";
import { hashPassword } from "better-auth/crypto";
import { prisma } from "./lib/prisma";
import { Role } from "./generated/prisma/enums";

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

if (!email || !password) {
  console.error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env");
  process.exit(1);
}

const existing = await prisma.user.findUnique({ where: { email } });
if (existing) {
  console.log(`Admin user already exists: ${email}`);
  process.exit(0);
}

const user = await prisma.user.create({
  data: {
    id: crypto.randomUUID(),
    name: "Admin",
    email,
    emailVerified: false,
    role: Role.admin,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
});

await prisma.account.create({
  data: {
    id: crypto.randomUUID(),
    accountId: email,
    providerId: "credential",
    userId: user.id,
    password: await hashPassword(password),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
});

console.log(`Admin user created: ${email}`);
await prisma.$disconnect();
