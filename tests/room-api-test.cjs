const assert = require('node:assert/strict')
const handler = require('../api/room.js')

async function call(req) {
  const result = {}
  const response = {
    status(code) { result.status = code; return this },
    json(body) { result.body = body; return this }
  }
  await handler(req, response)
  return result
}

;(async () => {
  const originalDatabaseUrl = process.env.DATABASE_URL
  const originalError = console.error
  delete process.env.DATABASE_URL
  console.error = () => {}
  try {
    assert.equal((await call({ method: 'GET' })).status, 405)
    assert.equal((await call({ method: 'POST', body: { action: 'create', playerId: 'short' } })).status, 400)
    assert.equal((await call({ method: 'POST', body: { action: 'join', playerId: 'player-123', code: '???' } })).status, 400)
    const unavailable = await call({ method: 'POST', body: { action: 'create', playerId: 'player-123' } })
    assert.equal(unavailable.status, 503)
    assert.match(unavailable.body.error, /多人服務暫時無法連線/)
    assert.ok(!JSON.stringify(unavailable.body).includes('DATABASE_URL'), 'server configuration details stay private')
    console.log('Room API method, input validation, and missing database handling passed.')
  } finally {
    console.error = originalError
    if (originalDatabaseUrl === undefined) delete process.env.DATABASE_URL
    else process.env.DATABASE_URL = originalDatabaseUrl
  }
})().catch(error => { console.error(error); process.exitCode = 1 })
