import type { Request, Response, NextFunction } from 'express'
import { fromNodeHeaders } from 'better-auth/node'
import { auth } from '../lib/auth'
import { Role } from '../generated/prisma/enums'

type SessionUser = Awaited<ReturnType<typeof auth.api.getSession>>

declare global {
  namespace Express {
    interface Locals {
      session: NonNullable<SessionUser>
    }
  }
}

async function getSession(req: Request) {
  return auth.api.getSession({ headers: fromNodeHeaders(req.headers) })
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const session = await getSession(req)
  if (!session) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  res.locals.session = session
  next()
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const session = await getSession(req)
  if (!session) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  if ((session.user as { role: string }).role !== Role.admin) {
    res.status(403).json({ error: 'Forbidden' })
    return
  }
  res.locals.session = session
  next()
}
