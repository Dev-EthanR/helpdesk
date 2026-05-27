import express from 'express'
import cors from 'cors'
import { prisma } from './lib/prisma'

const app = express()
const PORT = process.env.PORT ?? 3000
const CLIENT_URL = process.env.CLIENT_URL ?? 'http://localhost:5173'

app.use(cors({ origin: CLIENT_URL, credentials: true }))
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

app.get('/api/health', async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`
  res.json({ status: 'ok', db: 'connected' })
})

app.listen(PORT, async () => {
  await prisma.$connect()
  console.log(`Server running on http://localhost:${PORT}`)
})
