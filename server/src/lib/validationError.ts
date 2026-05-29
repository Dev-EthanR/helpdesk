import type { Response } from 'express'
import type { ZodSafeParseError } from 'zod'

export function validationError(res: Response, result: ZodSafeParseError<unknown>) {
  return void res.status(400).json({ error: result.error.issues[0].message })
}
