const assert = require('node:assert/strict')
const fs = require('node:fs')
const { PGlite } = require('@electric-sql/pglite')
const { buildSync } = require('esbuild')
const { createHandler, PostgresRoomStore } = require('../api/rooms')

function testPool(database) {
  let previous = Promise.resolve()
  return {
    async connect() {
      let release
      const turn = new Promise(resolve => { release = resolve })
      const earlier = previous
      previous = turn
      await earlier
      return { query: (sql, values) => database.query(sql, values), release }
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

function session(result) {
  return { roomCode: result.roomCode, playerId: result.playerId, token: result.token }
}

const startPosition = { x: 1.84, z: 77, height: 0, yaw: 0, deck: 0 }

;(async () => {
  const previousDatabaseUrl = process.env.DATABASE_URL
  try {
    delete process.env.DATABASE_URL
    const unavailable = await invoke(require('../api/rooms'), { action: 'create', name: '玩家' })
    assert.equal(unavailable.status, 503)
    assert.equal(unavailable.body.code, 'not_configured')
  } finally {
    if (previousDatabaseUrl !== undefined) process.env.DATABASE_URL = previousDatabaseUrl
  }

  const database = new PGlite()
  try {
    const migration = fs.readFileSync('api/migrations/002-room-presence.sql', 'utf8')
    await database.exec(migration)
    await database.exec(migration)

    const handler = createHandler({ store: new PostgresRoomStore(null, testPool(database)) })
    assert.equal((await invoke(handler, {}, 'GET')).status, 405)
    assert.equal((await invoke(handler, { action: 'create', name: '' })).status, 400)
    assert.equal((await invoke(handler, { action: 'create', name: '玩家' }, 'POST', { 'content-length': '5000' })).status, 413)
    assert.equal((await invoke(handler, { action: 'join', roomCode: 'BAD', name: '玩家' })).status, 400)

    const created = await invoke(handler, { action: 'create', name: '小明' })
    assert.equal(created.status, 200)
    const host = session(created.body)
    assert.match(host.roomCode, /^[A-HJ-NP-Z2-9]{6}$/)
    assert.equal(created.body.isHost, true)
    assert.equal(created.body.players.length, 1)
    assert.deepEqual(created.body.players[0], {
      id: host.playerId,
      name: '小明',
      ...startPosition,
      lastSeen: created.body.players[0].lastSeen,
      isHost: true
    })
    assert.ok(!JSON.stringify(created.body.players).includes(host.token))
    assert.ok(!JSON.stringify(created.body.players).includes('token_hash'))

    const attempts = await Promise.all([
      invoke(handler, { action: 'join', roomCode: host.roomCode, name: '小華' }),
      invoke(handler, { action: 'join', roomCode: host.roomCode, name: '小美' })
    ])
    assert.equal(attempts.filter(item => item.status === 200).length, 1)
    assert.equal(attempts.filter(item => item.status === 409 && item.body.code === 'room_full').length, 1)
    const guestResult = attempts.find(item => item.status === 200).body
    const guest = session(guestResult)
    assert.equal(guestResult.players.length, 2)
    assert.notEqual(guest.token, host.token)

    const move = { ...startPosition, x: 12, z: -8, height: 7.4, yaw: 1.5, deck: 2 }
    const hostMove = await invoke(handler, { action: 'sync', ...host, position: move })
    assert.equal(hostMove.status, 200)
    const hostSnapshot = hostMove.body.players.find(player => player.id === host.playerId)
    assert.deepEqual(hostSnapshot, {
      id: host.playerId,
      name: '小明',
      ...move,
      lastSeen: hostSnapshot.lastSeen,
      isHost: true
    })
    const guestMove = await invoke(handler, { action: 'sync', ...guest, position: startPosition })
    assert.equal(guestMove.body.players.length, 2)
    assert.equal(guestMove.body.players.find(player => player.id === host.playerId).deck, 2)
    assert.equal(guestMove.body.players.find(player => player.id === guest.playerId).x, startPosition.x)

    assert.equal((await invoke(handler, { action: 'sync', ...guest, position: { ...move, deck: 2.5 } })).status, 400)
    assert.equal((await invoke(handler, { action: 'sync', ...guest, position: { ...move, x: 10000 } })).status, 400)
    assert.equal((await invoke(handler, { action: 'sync', ...guest, position: { ...move, yaw: Infinity } })).status, 400)
    assert.equal((await invoke(handler, { action: 'sync', ...host, token: 'A'.repeat(43), position: move })).body.code, 'session_expired')

    assert.equal((await invoke(handler, { action: 'leave', ...host })).body.ok, true)
    const promoted = await invoke(handler, { action: 'sync', ...guest, position: move })
    assert.equal(promoted.body.isHost, true)
    assert.equal(promoted.body.players.find(player => player.id === guest.playerId).isHost, true)
    assert.equal((await invoke(handler, { action: 'sync', ...host, position: move })).body.code, 'session_expired')
    assert.equal((await invoke(handler, { action: 'leave', ...guest })).body.ok, true)
    assert.equal((await invoke(handler, { action: 'join', roomCode: host.roomCode, name: '小美' })).body.code, 'room_not_found')

    const staleRoom = await invoke(handler, { action: 'create', name: '新房主' })
    await database.query("UPDATE ccsh_players SET last_seen = NOW() - INTERVAL '60 seconds' WHERE id = $1", [staleRoom.body.playerId])
    const rejoined = await invoke(handler, { action: 'join', roomCode: staleRoom.body.roomCode, name: '新玩家' })
    assert.equal(rejoined.body.isHost, true)
    assert.equal(rejoined.body.players.length, 1)
    assert.equal((await invoke(handler, { action: 'sync', ...session(staleRoom.body), position: startPosition })).body.code, 'session_expired')
    await database.query("UPDATE ccsh_rooms SET expires_at = NOW() - INTERVAL '1 second' WHERE code = $1", [staleRoom.body.roomCode])
    assert.equal((await invoke(handler, { action: 'sync', ...session(rejoined.body), position: startPosition })).body.code, 'room_not_found')

    const bundle = buildSync({
      entryPoints: ['src/multiplayer/client.js'],
      bundle: true,
      write: false,
      format: 'cjs',
      platform: 'browser'
    }).outputFiles[0].text
    const clientModule = { exports: {} }
    const fakeFetch = async (url, options) => {
      assert.equal(url, '/api/rooms')
      const response = await invoke(handler, JSON.parse(options.body))
      return { ok: response.status === 200, json: async () => response.body }
    }
    new Function('module', 'exports', 'fetch', 'AbortController', 'setTimeout', 'clearTimeout', bundle)(
      clientModule,
      clientModule.exports,
      fakeFetch,
      AbortController,
      setTimeout,
      clearTimeout
    )
    const client = clientModule.exports
    const clientRoom = await client.createRoom('測試玩家')
    assert.equal((await client.syncRoom(session(clientRoom), startPosition)).players.length, 1)
    assert.equal((await client.leaveRoom(session(clientRoom))).ok, true)
    await assert.rejects(() => client.joinRoom('BAD', '測試玩家'), error => error.code === 'invalid_input')
    console.log('Two-player room creation, joining, position sync, validation, expiry and browser client passed.')
  } finally {
    await database.close()
  }
})().catch(error => {
  console.error(error)
  process.exitCode = 1
})
