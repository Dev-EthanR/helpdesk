import { PgBoss } from 'pg-boss'

const boss = new PgBoss(process.env.DATABASE_URL!)
boss.on('error', console.error)

export default boss
