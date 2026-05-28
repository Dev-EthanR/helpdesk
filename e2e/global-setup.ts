import { execSync } from 'child_process'
import path from 'path'
import dotenv from 'dotenv'

dotenv.config({ path: path.join(__dirname, '.env.test') })

export default async function globalSetup() {
  const { DATABASE_URL_TEST } = process.env
  if (!DATABASE_URL_TEST) throw new Error('DATABASE_URL_TEST is not set in e2e/.env.test')

  const serverDir = path.join(__dirname, '../server')
  const env = { ...process.env, DATABASE_URL: DATABASE_URL_TEST }

  execSync('bunx prisma migrate deploy', { cwd: serverDir, env, stdio: 'inherit' })
  execSync('bun run test:seed', { cwd: serverDir, env, stdio: 'inherit' })
}
