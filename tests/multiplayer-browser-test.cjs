const assert = require('node:assert/strict')
const fs = require('node:fs')
const http = require('node:http')
const { PGlite } = require('@electric-sql/pglite')
const esbuild = require('esbuild')
const { chromium } = require('playwright-core')
const { createHandler, PostgresStore } = require('../api/game')

function testPool(database) {
  let previous = Promise.resolve()
  return { async connect() {
    let release
    const turn = new Promise(resolve => { release = resolve })
    const earlier = previous; previous = turn; await earlier
    return { query: (sql, args) => database.query(sql, args), release }
  } }
}
async function api(handler, body) {
  const result = { headers: {} }
  const response = { setHeader: (name, value) => { result.headers[name] = value }, end: text => { result.text = text } }
  await handler({ method: 'POST', headers: {}, body }, response)
  return { status: response.statusCode, body: result.text }
}
async function until(predicate, message) {
  const end = Date.now() + 15000
  while (Date.now() < end) {
    if (await predicate()) return
    await new Promise(resolve => setTimeout(resolve, 50))
  }
  throw new Error(message)
}

;(async () => {
  const db = new PGlite()
  const server = http.createServer((request, response) => {
    if (request.url === '/') { response.setHeader('Content-Type','text/html; charset=utf-8'); response.end(fs.readFileSync('index.html')) }
    else { response.statusCode = 404; response.end() }
  })
  let browser
  try {
    await db.exec(fs.readFileSync('scripts/migrations/001-multiplayer.sql','utf8'))
    const handler = createHandler({ store: new PostgresStore(null,testPool(db)) })
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
    const origin = `http://127.0.0.1:${server.address().port}/`
    const bundle = esbuild.buildSync({ entryPoints:['src/main.js'], bundle:true, write:false, define:{__CCSH_TEST__:'true'} }).outputFiles[0].text
    browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
    const context = await browser.newContext({viewport:{width:480,height:300}})
    let offline = false
    await context.route('**/campus.js', route => route.fulfill({body:bundle,contentType:'application/javascript'}))
    await context.route('**/api/game', async route => {
      if (offline) return route.abort('failed')
      const result = await api(handler,route.request().postDataJSON())
      await route.fulfill({status:result.status,body:result.body,contentType:'application/json'})
    })
    async function page() {
      const p = await context.newPage()
      await p.addInitScript(() => { window.requestAnimationFrame = fn => { window.tick = fn } })
      await p.goto(origin,{timeout:90000})
      return p
    }
    const host = await page(), guest = await page()
    await host.evaluate(() => { document.querySelector('#room-name').value='隊長'; document.querySelector('#room-create').click() })
    await until(() => host.evaluate(() => !document.querySelector('#room-hud').hidden), 'host did not create a room')
    const code = await host.locator('#room-code-display').innerText()
    assert.match(code,/^[A-HJ-NP-Z2-9]{6}$/)
    await guest.evaluate(room => { document.querySelector('#room-name').value='隊員'; document.querySelector('#room-code-input').value=room; document.querySelector('#room-join').click() },code)
    await until(() => guest.evaluate(() => !document.querySelector('#room-hud').hidden), 'guest did not join')
    await until(async () => (await guest.evaluate(() => window.__CCSH_TEST_HOOK__.network().peers.length)) === 1, 'guest did not receive host')
    await host.evaluate(() => window.__CCSH_TEST_HOOK__.sync())
    await until(async () => (await host.evaluate(() => window.__CCSH_TEST_HOOK__.network().peers.length)) === 1, 'host did not receive guest')
    assert.equal((await host.evaluate(() => window.__CCSH_TEST_HOOK__.network())).isHost,true)
    assert.equal((await guest.evaluate(() => window.__CCSH_TEST_HOOK__.network())).isHost,false)
    assert.match(await host.locator('#room-network').innerText(),/2\s*\/\s*4/)

    // Move a real player with keyboard input, send its position and verify the
    // other page's actual teammate mesh interpolates to that position.
    await guest.keyboard.down('w')
    await guest.evaluate(() => { let t=performance.now()+10000; for(let i=0;i<10;i++)window.tick(t+=75);window.browserTestTime=t })
    await guest.keyboard.up('w')
    const moved = await guest.evaluate(() => window.__CCSH_TEST_HOOK__.player())
    assert.ok(moved.z < 75)
    await guest.evaluate(() => window.__CCSH_TEST_HOOK__.sync())
    await host.evaluate(() => window.__CCSH_TEST_HOOK__.sync())
    await host.evaluate(() => { let t=performance.now()+10000; for(let i=0;i<25;i++)window.tick(t+=75);window.browserTestTime=t })
    const peer = (await host.evaluate(() => window.__CCSH_TEST_HOOK__.network())).peers[0]
    assert.ok(peer.visible)
    assert.ok(Math.abs(peer.z-moved.z)<.2, `teammate position was not synchronized: ${peer.z} vs ${moved.z}`)

    // A real pickup on the host propagates through the shared world snapshot.
    await host.evaluate(() => {
      const game=window.__CCSH_TEST_HOOK__;game.setPlayer(-20,12,0)
      window.tick(window.browserTestTime+=75)
    })
    assert.equal((await host.evaluate(() => window.__CCSH_TEST_HOOK__.state())).count,1)
    await host.evaluate(() => window.__CCSH_TEST_HOOK__.sync())
    await guest.evaluate(() => window.__CCSH_TEST_HOOK__.sync())
    assert.equal((await guest.evaluate(() => window.__CCSH_TEST_HOOK__.state())).items[0].collected,true)
    assert.match(await guest.locator('#game-progress').innerText(),/1\s*\/\s*3/)

    // Guests render the shared instructor rather than moving their own copy.
    await host.evaluate(() => { window.__CCSH_TEST_HOOK__.setInstructor(8,8,0,0) })
    await host.evaluate(() => window.__CCSH_TEST_HOOK__.sync())
    await guest.evaluate(() => window.__CCSH_TEST_HOOK__.sync())
    const shared = (await guest.evaluate(() => window.__CCSH_TEST_HOOK__.state())).instructor
    assert.ok(Math.abs(shared.x-8)<.01 && Math.abs(shared.z-8)<.01)
    await guest.evaluate(() => { let t=window.browserTestTime;for(let i=0;i<10;i++)window.tick(t+=75);window.browserTestTime=t })
    assert.deepEqual((await guest.evaluate(() => window.__CCSH_TEST_HOOK__.state())).instructor,shared)

    // A temporary outage keeps the session, then recovers on the next heartbeat.
    offline = true
    await guest.evaluate(() => window.__CCSH_TEST_HOOK__.sync())
    assert.match(await guest.locator('#room-network').innerText(),/重試/)
    assert.equal((await guest.evaluate(() => window.__CCSH_TEST_HOOK__.network())).isHost,false)
    offline = false
    await guest.evaluate(() => window.__CCSH_TEST_HOOK__.sync())
    assert.match(await guest.locator('#room-network').innerText(),/已連線/)

    const hostId = (await host.evaluate(() => window.__CCSH_TEST_HOOK__.network())).playerId
    await host.evaluate(() => document.querySelector('#room-leave').click())
    await until(async () => (await db.query('SELECT id FROM ccsh_players WHERE id=$1',[hostId])).rows.length===0,'host did not leave')
    await guest.evaluate(() => window.__CCSH_TEST_HOOK__.sync())
    assert.equal((await guest.evaluate(() => window.__CCSH_TEST_HOOK__.network())).isHost,true)
    assert.equal((await guest.evaluate(() => window.__CCSH_TEST_HOOK__.state())).items[0].collected,true)
    assert.ok(await host.locator('#game-overlay').isVisible())
    const guestId = (await guest.evaluate(() => window.__CCSH_TEST_HOOK__.network())).playerId
    await db.query("UPDATE ccsh_players SET last_seen=NOW()-INTERVAL '60 seconds' WHERE id=$1",[guestId])
    await guest.evaluate(() => window.__CCSH_TEST_HOOK__.sync())
    assert.ok(await guest.locator('#game-overlay').isVisible())
    assert.match(await guest.locator('#room-error').innerText(),/逾時/)
    await context.close()
    console.log('Two browser pages passed room creation, movement, shared world, outage, host transfer and expiry.')
  } finally {
    if (browser) await browser.close()
    await new Promise(resolve => server.close(resolve))
    await db.close()
  }
})().catch(error => { console.error(error); process.exitCode=1 })
