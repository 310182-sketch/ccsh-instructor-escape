const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const esbuild = require('esbuild')

const source = fs.readFileSync('src/multiplayer.js', 'utf8')
const compiled = esbuild.transformSync(source, { format: 'cjs', platform: 'node' }).code

function runtime(fetchImpl) {
  const values = new Map()
  const intervals = []
  const module = { exports: {} }
  const context = {
    module,
    exports: module.exports,
    localStorage: {
      getItem: key => values.get(key) || null,
      setItem: (key, value) => values.set(key, String(value))
    },
    crypto: { randomUUID: () => 'player-12345678' },
    fetch: fetchImpl,
    setInterval: callback => { intervals.push(callback); return intervals.length },
    clearInterval: () => {},
    Date,
    Math
  }
  context.globalThis = context
  vm.runInNewContext(compiled, context)
  return { api: module.exports, intervals }
}

function response(body, ok = true, status = 200) {
  return { ok, status, json: async () => body }
}

async function flush() {
  await new Promise(resolve => setImmediate(resolve))
}

;(async () => {
  let finishTick,tickCount=0,createCount=0
  const staleEvents = []
  const pending = runtime(async (_url, options) => {
    const request = JSON.parse(options.body)
    if (request.action === 'create') return response({ code: createCount++ ? 'FGHJK' : 'ABCDE', hostPlayerId: request.playerId })
    if (request.action === 'leave') return response({ left: true })
    if (request.action === 'tick') {
      if (tickCount++ === 0) return new Promise(resolve => { finishTick = resolve })
      return response({ room: { code: 'FGHJK', hostPlayerId: request.playerId }, players: [] })
    }
    throw new Error(`Unexpected action: ${request.action}`)
  })
  const client = pending.api.createMultiplayer({ onChange: () => {}, onSnapshot: value => staleEvents.push(value) })
  await client.create('同學')
  await flush()
  assert.equal(typeof finishTick, 'function')
  await client.leave()
  await client.create('同學')
  await flush()
  assert.equal(client.room.code, 'FGHJK', 'a stale request must not block polling in a newly entered room')
  finishTick(response({ room: { code: 'ABCDE', hostPlayerId: client.id }, players: [] }))
  await flush()
  assert.equal(client.room.code, 'FGHJK', 'a stale poll must not replace the newly entered room')
  assert.equal(staleEvents.length, 1, 'only the current room snapshot should reach the game')
  await client.leave()

  let tick = 0
  const errors = []
  const recovering = runtime(async (_url, options) => {
    const request = JSON.parse(options.body)
    if (request.action === 'create') return response({ code: 'FGHJK', hostPlayerId: request.playerId })
    if (request.action === 'tick') {
      tick++
      if (tick === 3) return response({ room: { code: 'FGHJK', hostPlayerId: request.playerId }, players: [] })
      return response({ error: '網路暫時中斷' }, false, 503)
    }
    if (request.action === 'leave') return response({ left: true })
    throw new Error(`Unexpected action: ${request.action}`)
  })
  const retrying = recovering.api.createMultiplayer({ onChange: () => {}, onError: error => errors.push(error.message) })
  await retrying.create('同學')
  await flush()
  await recovering.intervals.at(-1)()
  await flush()
  assert.deepEqual(errors, ['網路暫時中斷'], 'repeated failures should be reported once')
  await recovering.intervals.at(-1)()
  await flush()
  await recovering.intervals.at(-1)()
  await flush()
  assert.deepEqual(errors, ['網路暫時中斷', '網路暫時中斷'], 'a failure after recovery should be reported again')
  await retrying.leave()
  console.log('Multiplayer stale-poll and reconnect error handling passed.')
})().catch(error => { console.error(error); process.exitCode = 1 })
