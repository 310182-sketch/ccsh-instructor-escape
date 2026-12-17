const assert = require('node:assert/strict')
const fs = require('node:fs')
const { PGlite } = require('@electric-sql/pglite')
const { buildSync } = require('esbuild')
const { createHandler, PostgresStore } = require('../api/game')

// Run the real PostgreSQL schema and queries in memory, without Neon credentials.
// This adapter serializes transactions on its one in-memory connection.
function testPool(database) {
  let previous = Promise.resolve()
  return {
    async connect() {
      let release
      const turn = new Promise(resolve => { release = resolve })
      const earlier = previous
      previous = turn
      await earlier
      return { query: (query, args) => database.query(query, args), release }
    }
  }
}
async function invoke(handler, body, method = 'POST', headers = {}) {
  const result = { headers: {} }
  const response = {
    setHeader: (name, value) => { result.headers[name] = value },
    end: text => { result.body = JSON.parse(text) }
  }
  await handler({ method, headers, body }, response)
  result.status = response.statusCode
  return result
}
function identity(result) {
  return { roomCode: result.roomCode, playerId: result.playerId, token: result.token }
}
const position = { x: 2, z: 10, height: 0, yaw: 0, floor: 1 }

;(async () => {
  const originalUrl = process.env.DATABASE_URL
  try {
    delete process.env.DATABASE_URL
    const noDatabase = await invoke(require('../api/game'), { action: 'create', name: '玩家' })
    assert.equal(noDatabase.status, 503)
    assert.equal(noDatabase.body.code, 'not_configured')
  } finally {
    if (originalUrl !== undefined) process.env.DATABASE_URL = originalUrl
  }
  const db = new PGlite()
  try {
    const migration = fs.readFileSync('scripts/migrations/001-multiplayer.sql', 'utf8')
    await db.exec(migration)
    await db.exec(migration) // Applying the setup twice must be safe.
    const handler = createHandler({ store: new PostgresStore(null, testPool(db)) })
    assert.equal((await invoke(handler, {}, 'GET')).status, 405)
    assert.equal((await invoke(handler, { action: 'create', name: '' })).status, 400)
    assert.equal((await invoke(handler, { action: 'create', name: '甲' }, 'POST', { 'content-length': '9000' })).status, 413)
    assert.equal((await invoke(handler, { action: 'join', roomCode: 'BAD', name: '乙' })).status, 400)

    const created = await invoke(handler, { action: 'create', name: '小明' })
    assert.equal(created.status, 200)
    const host = identity(created.body)
    assert.match(host.roomCode, /^[A-HJ-NP-Z2-9]{6}$/)
    assert.equal(created.body.isHost, true)
    assert.equal(created.body.players.length, 1)
    assert.ok(!JSON.stringify(created.body.players).includes(host.token))
    assert.ok(!JSON.stringify(created.body.players).includes('token_hash'))

    const joins = await Promise.all(['小華', '小美', '小文', '小林'].map(name => invoke(handler, { action: 'join', roomCode: host.roomCode, name })))
    assert.equal(joins.filter(item => item.status === 200).length, 3)
    assert.equal(joins.filter(item => item.status === 409 && item.body.code === 'room_full').length, 1)
    const guests = joins.filter(item => item.status === 200).map(item => identity(item.body))
    assert.ok(guests.every(player => player.token !== host.token))

    const world = { phase: 'playing', instructor: { x: 3, z: 4, height: 0, heading: 1, mode: 'patrol' }, items: [true, false, false], caught: [], sequence: 1 }
    const sync = (session, pos, data) => invoke(handler, { action: 'sync', ...session, position: pos, ...(data ? { world: data } : {}) })
    const initial = await sync(host, position, world)
    assert.equal(initial.status, 200)
    assert.deepEqual(initial.body.world, world)
    assert.equal(initial.body.players.length, 4)
    assert.equal((await sync(guests[0], position, world)).body.code, 'host_only')
    const observed = await sync(guests[0], { ...position, x: 12, floor: 2, height: 3.7 })
    assert.equal(observed.status, 200)
    assert.deepEqual(observed.body.world, world)
    assert.equal(observed.body.players.find(item => item.id === guests[0].playerId).floor, 2)
    assert.equal((await sync({ ...host, token: 'A'.repeat(43) }, position)).body.code, 'session_expired')
    assert.equal((await sync(host, { ...position, x: 10000 })).status, 400)
    assert.equal((await sync(host, { ...position, floor: 2.5 })).status, 400)
    assert.equal((await sync(host, position, { ...world, items: [true] })).status, 400)
    const stale = await sync(host, position, { ...world, sequence: 0, items: [false, false, false] })
    assert.deepEqual(stale.body.world, world)

    assert.equal((await invoke(handler, { action: 'leave', ...host })).status, 200)
    const promoted = await sync(guests[0], position)
    assert.equal(promoted.body.isHost, true)
    assert.deepEqual(promoted.body.world, world)
    const nextWorld = { ...world, sequence: 2, caught: [guests[1].playerId] }
    assert.deepEqual((await sync(guests[0], position, nextWorld)).body.world, nextWorld)
    await db.query("UPDATE ccsh_players SET last_seen=NOW()-INTERVAL '60 seconds' WHERE id=$1", [guests[0].playerId])
    const promotedAgain = await sync(guests[1], position)
    assert.equal(promotedAgain.body.isHost, true)
    assert.deepEqual(promotedAgain.body.world, nextWorld)
    assert.equal((await sync(guests[0], position)).body.code, 'session_expired')

    await db.query("UPDATE ccsh_rooms SET expires_at=NOW()-INTERVAL '1 second' WHERE code=$1", [host.roomCode])
    assert.equal((await sync(guests[1], position)).body.code, 'room_not_found')
    assert.equal((await invoke(handler, { action: 'create', name: '新玩家' })).status, 200)
    assert.equal((await db.query('SELECT COUNT(*)::int AS count FROM ccsh_rooms WHERE code=$1', [host.roomCode])).rows[0].count, 0)

    // Exercise the actual browser client against the same handler, without a server.
    const compiled = buildSync({ entryPoints: ['src/multiplayer.js'], bundle: true, write: false, format: 'cjs', platform: 'browser' }).outputFiles[0].text
    const module = { exports: {} }
    const fakeFetch = async (url, options) => {
      assert.equal(url, '/api/game')
      const response = await invoke(handler, JSON.parse(options.body))
      return { ok: response.status === 200, json: async () => response.body }
    }
    new Function('module', 'exports', 'fetch', 'AbortController', 'setTimeout', 'clearTimeout', compiled)(module, module.exports, fakeFetch, AbortController, setTimeout, clearTimeout)
    const client = module.exports
    const clientSession = await client.createRoom('玩家')
    assert.equal((await client.syncRoom(clientSession, position)).isHost, true)
    assert.equal((await client.leaveRoom(clientSession)).ok, true)
    await assert.rejects(() => client.joinRoom('BAD', '玩家'), error => error.code === 'invalid_input')
    console.log('Multiplayer schema, API, authorization, presence, host transfer and browser client passed.')
  } finally {
    await db.close()
  }
})().catch(error => { console.error(error); process.exitCode = 1 })
