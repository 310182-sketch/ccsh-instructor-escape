const fs = require('node:fs')
const path = require('node:path')
const { Client } = require('pg')

;(async () => {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required')
  const client = new Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10000 })
  await client.connect()
  try {
    const sql = fs.readFileSync(path.join(__dirname, 'migrations', '001-multiplayer.sql'), 'utf8')
    await client.query(sql)
    console.log('Multiplayer tables are ready.')
  } finally {
    await client.end()
  }
})().catch(error => {
  // Connection errors may include credentials; do not print the raw message.
  console.error('Could not prepare multiplayer tables. Check DATABASE_URL and database access.', error.code || '')
  process.exitCode = 1
})
