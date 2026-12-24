const fs = require('node:fs')
const path = require('node:path')
const { Pool } = require('pg')

async function migrate() {
  if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL before running the room migration.')
  const sql = fs.readFileSync(path.join(__dirname, '..', 'api', 'migrations', '002-room-presence.sql'), 'utf8')
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 })
  const client = await pool.connect()

  try {
    await client.query('BEGIN')
    await client.query(sql)
    await client.query('COMMIT')
    process.stdout.write('Room presence tables are ready.\n')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
    await pool.end()
  }
}

migrate().catch(error => {
  process.stderr.write(`${error.message}\n`)
  process.exitCode = 1
})
