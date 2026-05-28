import { Router } from "express";
import { createUserSchema } from "@helpdesk/core";
import { hashPassword } from "better-auth/crypto";
import { prisma } from "../lib/prisma";
import { Role } from "../generated/prisma/enums";

const router = Router();

router.get("/", async (_req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      emailVerified: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
  res.json(users);
});

router.post("/", async (req, res) => {
  const result = createUserSchema.safeParse(req.body);
  if (!result.success) {
    return void res.status(400).json({ error: result.error.issues[0].message });
  }
  const { name, email, password } = result.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing)
    return void res.status(409).json({ error: "Email already in use" });

  const user = await prisma.user.create({
    data: {
      id: crypto.randomUUID(),
      name,
      email,
      emailVerified: false,
      role: Role.agent,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      emailVerified: true,
      createdAt: true,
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

  res.status(201).json(user);
});

export default router;
