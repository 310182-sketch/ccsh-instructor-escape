const assert = require('node:assert/strict')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const esbuild = require('esbuild')
const { chromium } = require('playwright-core')

const html = fs.readFileSync('index.html')
const bundle = esbuild.buildSync({
  entryPoints: ['src/main.js'],
  bundle: true,
  write: false,
  define: { __CCSH_TEST__: 'true' }
}).outputFiles[0].text

const room = { code: 'ABCD23', players: [] }
let nextId = 1
let holdNextGuestSync = false
let signalGuestSyncStarted
let releaseGuestSync
let signalGuestSyncFinished = null
const guestSyncStarted = new Promise(resolve => { signalGuestSyncStarted = resolve })
const guestSyncRelease = new Promise(resolve => { releaseGuestSync = resolve })

function snapshot(playerId) {
  const player = room.players.find(item => item.id === playerId)
  return {
    roomCode: room.code,
    playerId,
    isHost: player?.isHost || false,
    players: room.players.map(({ id, name, x, z, height, yaw, deck, isHost }) =>
      ({ id, name, x, z, height, yaw, deck, isHost }))
  }
}

function respond(payload) {
  if (payload.action === 'create' || payload.action === 'join') {
    if (payload.action === 'join' && payload.roomCode !== room.code) {
      return { status: 404, body: { code: 'room_not_found', message: '找不到房間。' } }
    }
    if (room.players.length >= 2) {
      return { status: 409, body: { code: 'room_full', message: '房間已滿。' } }
    }
    const id = `player-${nextId++}`
    const player = {
      id,
      name: payload.name,
      token: `token-${id}`,
      x: 1.84,
      z: 77,
      height: 0,
      yaw: 0,
      deck: 0,
      isHost: payload.action === 'create'
    }
    room.players.push(player)
    return { status: 200, body: { ...snapshot(id), token: player.token } }
  }

  if (payload.action === 'sync') {
    const player = room.players.find(item => item.id === payload.playerId && item.token === payload.token)
    if (!player) return { status: 401, body: { code: 'session_expired', message: '連線已逾時。' } }
    Object.assign(player, payload.position)
    return { status: 200, body: snapshot(player.id) }
  }

  if (payload.action === 'leave') {
    room.players = room.players.filter(item => item.id !== payload.playerId)
    if (room.players.length) room.players[0].isHost = true
    return { status: 200, body: { ok: true } }
  }

  return { status: 400, body: { code: 'invalid_input', message: '輸入資料不正確。' } }
}

;(async () => {
  const server = http.createServer(async (request, response) => {
    if (request.url === '/api/rooms' && request.method === 'POST') {
      const chunks = []
      for await (const chunk of request) chunks.push(chunk)
      const payload = JSON.parse(Buffer.concat(chunks).toString('utf8'))
      if (holdNextGuestSync && payload.action === 'sync' && payload.playerId === 'player-2') {
        holdNextGuestSync = false
        signalGuestSyncStarted()
        await guestSyncRelease
      }
      const result = respond(payload)
      response.statusCode = result.status
      response.setHeader('Content-Type', 'application/json')
      response.end(JSON.stringify(result.body))
      if (payload.action === 'sync' && payload.playerId === 'player-2' && signalGuestSyncFinished) {
        const resolve = signalGuestSyncFinished
        signalGuestSyncFinished = null
        resolve()
      }
      return
    }
    const filename = request.url === '/campus.js' ? 'campus.js' : 'index.html'
    response.setHeader('Content-Type', filename === 'campus.js' ? 'application/javascript' : 'text/html; charset=utf-8')
    response.end(filename === 'campus.js' ? bundle : html)
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const context = await browser.newContext({ viewport: { width: 1024, height: 768 } })
    await context.addInitScript(() => { window.requestAnimationFrame = callback => { window.tick = callback } })

    const hostPage = await context.newPage()
    await hostPage.goto(`http://127.0.0.1:${address.port}/`)
    await hostPage.evaluate(() => {
      window.multiplayerSnapshots = []
      window.addEventListener('ccsh:multiplayer-snapshot', event => window.multiplayerSnapshots.push(event.detail))
    })
    await hostPage.locator('#game-browse').click()
    await hostPage.evaluate(() => window.__CCSH_TEST_HOOK__.setPlayer(8, 9))
    await hostPage.locator('#multiplayer-toggle').click()
    await hostPage.locator('#multiplayer-name').fill('小明')
    await hostPage.locator('#multiplayer-create').click()
    await hostPage.waitForFunction(() => document.querySelector('#multiplayer-room-code').textContent === 'ABCD23')
    await hostPage.waitForFunction(() => document.querySelector('#multiplayer-message').textContent.includes('等待'))

    const guestPage = await context.newPage()
    await guestPage.goto(`http://127.0.0.1:${address.port}/`)
    await guestPage.locator('#game-browse').click()
    await guestPage.locator('#multiplayer-toggle').click()
    await guestPage.locator('#multiplayer-name').fill('小華')
    await guestPage.locator('#multiplayer-code').fill('abcd23')
    const guestSyncFinished = new Promise(resolve => { signalGuestSyncFinished = resolve })
    holdNextGuestSync = true
    await guestPage.locator('#multiplayer-join').click()
    await guestPage.waitForFunction(() => document.querySelector('#multiplayer-message').textContent === '兩位玩家已連線')
    await hostPage.bringToFront()
    await hostPage.locator('#multiplayer-players li').nth(1).waitFor({ timeout: 5000 })
    assert.match(await hostPage.locator('#multiplayer-message').innerText(), /兩位玩家/)
    assert.match(await hostPage.locator('#multiplayer-players').innerText(), /小華/)
    assert.match(await guestPage.locator('#multiplayer-players').innerText(), /小明/)

    const snapshot = await hostPage.evaluate(() => window.multiplayerSnapshots.filter(Boolean).at(-1))
    assert.equal(snapshot.players.length, 2)
    assert.equal('token' in snapshot, false)
    assert.equal(snapshot.players.some(player => 'token' in player), false)
    assert.equal(snapshot.localPlayerId, room.players.find(player => player.name === '小明').id)
    assert.deepEqual(
      (({ x, z, deck }) => ({ x, z, deck }))(snapshot.players.find(player => player.name === '小明')),
      { x: 8, z: 9, deck: 0 }
    )
    assert.deepEqual(
      (({ x, z, deck }) => ({ x, z, deck }))(snapshot.players.find(player => player.name === '小華')),
      { x: 1.84, z: 77, deck: 0 }
    )

    assert.equal(room.players.find(player => player.name === '小明').x, 8)
    assert.equal(room.players.find(player => player.name === '小明').z, 9)
    assert.equal(room.players.length, 2)

    await guestPage.bringToFront()
    await guestSyncStarted
    await guestPage.locator('#multiplayer-leave').click()
    await guestPage.getByText('已離開房間', { exact: true }).waitFor({ timeout: 5000 })
    releaseGuestSync()
    await guestSyncFinished
    await guestPage.waitForTimeout(50)
    assert.equal(await guestPage.locator('#multiplayer-message').innerText(), '已離開房間')
    await hostPage.bringToFront()
    await hostPage.locator('#multiplayer-players li').nth(1).waitFor({ state: 'detached', timeout: 5000 })
    assert.equal(room.players.length, 1)
    const afterLeave = await hostPage.evaluate(() => window.multiplayerSnapshots.filter(Boolean).at(-1))
    assert.equal(afterLeave.players.length, 1)

    await hostPage.locator('#multiplayer-leave').click()
    await hostPage.waitForFunction(() => window.multiplayerSnapshots.at(-1) === null)
    await hostPage.close()
    await guestPage.close()
    await context.close()
    console.log('Two browser clients created a room, joined, synced positions and left cleanly.')
  } finally {
    await browser.close()
    await new Promise(resolve => server.close(resolve))
  }
})().catch(error => {
  console.error(error)
  process.exitCode = 1
})
