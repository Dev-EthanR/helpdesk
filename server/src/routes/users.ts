import { Router } from "express";
import { createUserSchema, editUserSchema } from "@helpdesk/core";
import { hashPassword } from "better-auth/crypto";
import { prisma } from "../lib/prisma";
import { Role } from "../generated/prisma/enums";
import { validationError } from "../lib/validationError";

const router = Router();

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  emailVerified: true,
  createdAt: true,
} as const;

router.get("/", async (_req, res) => {
  const users = await prisma.user.findMany({
    where: { deletedAt: null },
    select: userSelect,
    orderBy: { createdAt: "desc" },
  });
  res.json(users);
});

router.post("/", async (req, res) => {
  const result = createUserSchema.safeParse(req.body);
  if (!result.success) {
    return validationError(res, result);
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
    select: userSelect,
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

router.patch("/:id", async (req, res) => {
  const result = editUserSchema.safeParse(req.body);
  if (!result.success) {
    return validationError(res, result);
  }
  const { name, email, password } = result.data;
  const { id } = req.params;

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return void res.status(404).json({ error: "User not found" });

  if (email !== existing.email) {
    const conflict = await prisma.user.findUnique({ where: { email } });
    if (conflict) return void res.status(409).json({ error: "Email already in use" });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { name, email, updatedAt: new Date() },
    select: userSelect,
  });

  const account = await prisma.account.findFirst({
    where: { userId: id, providerId: "credential" },
  });
  if (account) {
    await prisma.account.update({
      where: { id: account.id },
      data: {
        accountId: email,
        updatedAt: new Date(),
        ...(password ? { password: await hashPassword(password) } : {}),
      },
    });
  }

  res.json(updated);
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return void res.status(404).json({ error: "User not found" });
  if (existing.role === Role.admin)
    return void res.status(403).json({ error: "Admin users cannot be deleted" });

  const deleted = await prisma.user.update({
    where: { id },
    data: { deletedAt: new Date(), updatedAt: new Date() },
    select: userSelect,
  });

  res.json(deleted);
});

export default router;
