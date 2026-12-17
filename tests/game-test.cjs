const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const esbuild = require('esbuild')
const { chromium } = require('playwright-core')

// Hooks are compiled into this temporary test bundle only, never the release bundle.
const bundle = esbuild.buildSync({
  entryPoints: ['src/main.js'], bundle: true, write: false,
  define: { __CCSH_TEST__: 'true' }
}).outputFiles[0].text
const releaseBundle = esbuild.buildSync({
  entryPoints: ['src/main.js'], bundle: true, write: false, minify: true,
  define: { __CCSH_TEST__: 'false' }
}).outputFiles[0].text
assert.ok(!releaseBundle.includes('__CCSH_TEST_HOOK__'), 'release exposes test hook')

async function openPage(context) {
  const page = await context.newPage()
  await page.route('**/campus.js', route => route.fulfill({ body: bundle, contentType: 'application/javascript' }))
  // Make updates deterministic and independent of browser speed.
  await page.addInitScript(() => { window.requestAnimationFrame = fn => { window.tick = fn } })
  await page.goto(pathToFileURL(path.resolve('index.html')).href, { timeout: 90000 })
  return page
}

async function state(page) { return page.evaluate(() => window.__CCSH_TEST_HOOK__.state()) }
async function start(page) { await page.evaluate(() => document.querySelector('#game-action').click()) }

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const desktop = await browser.newContext({ viewport: { width: 1000, height: 700 } })
    const page = await openPage(desktop)
    assert.equal((await state(page)).phase, 'idle')
    assert.ok(await page.locator('#game-overlay').isVisible())
    await start(page)
    assert.equal((await state(page)).phase, 'playing')
    assert.ok(await page.locator('#game-overlay').isHidden())

    // The guard must patrol even when the player stands completely still.
    const before = await state(page)
    await page.evaluate(() => { let t = performance.now(); for (let i = 0; i < 25; i++) window.tick(t += 75) })
    const after = await state(page)
    assert.deepEqual(after.player, before.player)
    assert.ok(Math.hypot(after.instructor.x - before.instructor.x, after.instructor.z - before.instructor.z) > 1)

    // A player in front of the guard on the open field triggers pursuit and capture.
    await page.evaluate(() => {
      const game = window.__CCSH_TEST_HOOK__
      game.setPlayer(10, 10); game.setInstructor(10, 17, Math.PI); game.update(.075)
    })
    assert.equal((await state(page)).mode, 'chase')
    assert.match(await page.locator('#game-alert').innerText(), /追/)
    await page.evaluate(() => {
      const game = window.__CCSH_TEST_HOOK__
      for (let i = 0; i < 50 && game.state().phase === 'playing'; i++) game.update(.075)
    })
    assert.equal((await state(page)).phase, 'lost')
    assert.ok(await page.locator('#game-overlay').isVisible())
    assert.match(await page.locator('#game-overlay-title').innerText(), /抓/)

    // Replaying resets both inventory and guard state.
    await start(page)
    assert.equal((await state(page)).phase, 'playing')
    assert.equal((await state(page)).count, 0)

    // These points are walkable but separated by a building wall.
    const wall = await page.evaluate(() => {
      const game = window.__CCSH_TEST_HOOK__
      return [game.isFree(-35, -24), game.isFree(-27, -24), game.isFree(-33.8, -24)]
    })
    assert.deepEqual(wall, [true, true, false])
    await page.evaluate(() => {
      const game = window.__CCSH_TEST_HOOK__
      game.setPlayer(-27, -24); game.setInstructor(-35, -24, Math.PI / 2); game.update(.075)
    })
    assert.equal((await state(page)).mode, 'patrol', 'a wall should block the guard’s sight')

    // Collect all three real pickups and leave through the gate.
    await page.evaluate(() => window.__CCSH_TEST_HOOK__.start())
    const items = (await state(page)).items
    assert.equal(items.length, 3)
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      assert.equal(await page.evaluate(({x,z}) => window.__CCSH_TEST_HOOK__.isFree(x,z), item), true)
      await page.evaluate(({x,z,height}) => {
        const game = window.__CCSH_TEST_HOOK__; game.setPlayer(x,z,height); game.update(.075)
      }, item)
      assert.equal((await state(page)).count, i + 1)
      assert.match(await page.locator('#game-progress').innerText(), new RegExp(`${i + 1}\\s*/\\s*3`))
    }
    const gateX = before.player.x
    await page.evaluate(x => {
      const game = window.__CCSH_TEST_HOOK__; game.setPlayer(x,75); game.update(.075)
    }, gateX)
    assert.equal((await state(page)).phase, 'won')
    assert.match(await page.locator('#game-overlay-title').innerText(), /成功/)
    await start(page)
    assert.equal((await state(page)).count, 0)
    assert.ok((await state(page)).items.every(item => !item.collected))

    // Different storeys can share x/z: neither the upper pickup nor the guard
    // should interact through the floor.
    await page.evaluate(() => {
      const game = window.__CCSH_TEST_HOOK__
      game.start(); game.setPlayer(34,29.5,0); game.setInstructor(34,29.5,0,7.4); game.update(.075)
    })
    assert.equal((await state(page)).phase, 'playing')
    assert.equal((await state(page)).count, 0)
    assert.equal((await state(page)).items[2].collected, false)

    // Walk the real switchback stairs with actual keyboard input, all the way
    // from 1F to 5F and back; collect the 3F item along the way.
    await page.setViewportSize({ width: 480, height: 300 })
    await page.evaluate(() => {
      const game = window.__CCSH_TEST_HOOK__
      game.start(); game.setPlayer(16.35,29.2,0); game.setHeading(0); game.setInstructor(-90,-70,0,0)
    })
    async function walk(key, frames) {
      await page.keyboard.down(key)
      await page.evaluate(n => {
        let t = window.floorTestTime || performance.now() + 10000
        for (let i = 0; i < n; i++) window.tick(t += 75)
        window.floorTestTime = t
      }, frames)
      await page.keyboard.up(key)
    }
    await page.keyboard.down('Shift')
    for (let floor = 2; floor <= 5; floor++) {
      await walk('w',10); await walk('d',4); await walk('s',10); await walk('a',4)
      const pose = await page.evaluate(() => window.__CCSH_TEST_HOOK__.player())
      assert.equal(pose.floor, floor)
      assert.ok(Math.abs(pose.height - (floor - 1) * 3.7) < .01)
      assert.match(await page.locator('#game-floor').innerText(), new RegExp(`${floor}\\s*樓`))
      if (floor === 3) {
        await walk('d',24)
        assert.equal((await state(page)).items[2].collected, true)
        await walk('w',4)
        const edge = await page.evaluate(() => window.__CCSH_TEST_HOOK__.player())
        assert.ok(edge.z >= 28 && Math.abs(edge.height - 7.4) < .01, 'upper corridor edge must stop a fall')
        await walk('s',1); await walk('a',24)
      }
    }
    await walk('w',3)
    const top = await page.evaluate(() => window.__CCSH_TEST_HOOK__.player())
    assert.ok(top.floor === 5 && Math.abs(top.height - 14.8) < .01 && top.z >= 28, 'stairs must stop at 5F')
    await walk('s',1)
    for (let floor = 4; floor >= 1; floor--) {
      await walk('d',4); await walk('w',10); await walk('a',4); await walk('s',10)
      const pose = await page.evaluate(() => window.__CCSH_TEST_HOOK__.player())
      assert.equal(pose.floor, floor)
      assert.ok(Math.abs(pose.height - (floor - 1) * 3.7) < .01)
    }
    await page.keyboard.up('Shift')

    // On the actual campus collision map, a guard who sees the player must
    // follow the stair route rather than walk through walls or float upstairs.
    await page.evaluate(() => {
      const game = window.__CCSH_TEST_HOOK__
      game.start(); game.setPlayer(16.35,29.2,0); game.setHeading(0)
      game.setInstructor(5,26,Math.atan2(11.35,3.2),0); game.update(.075)
    })
    assert.equal((await state(page)).mode, 'chase')
    await page.keyboard.down('Shift')
    for (let floor = 2; floor <= 3; floor++) {
      await walk('w',10); await walk('d',4); await walk('s',10); await walk('a',4)
    }
    await page.keyboard.up('Shift')
    assert.equal((await state(page)).phase, 'playing')
    const pursuit = await page.evaluate(() => {
      const game = window.__CCSH_TEST_HOOK__
      let highest = 0, blocked = false
      for (let i = 0; i < 100 && game.state().phase === 'playing'; i++) {
        game.update(.075)
        const guard = game.state().instructor
        highest = Math.max(highest,guard.height)
        if (!game.isFree(guard.x,guard.z)) blocked = true
      }
      return { highest, blocked }
    })
    assert.ok(pursuit.highest > 3.5, 'guard should follow the player up the stairs')
    assert.equal(pursuit.blocked, false, 'guard must not pass through solid walls')
    await desktop.close()

    // Exercise real multitouch: holding the run button must make forward movement faster.
    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
    const mobilePage = await openPage(mobile)
    await start(mobilePage)
    const button = mobilePage.locator('#pad [data-k="KeyW"]')
    const sprint = mobilePage.locator('#sprint')
    assert.ok(await button.isVisible())
    assert.ok(await sprint.isVisible())
    assert.ok(await mobilePage.locator('#map').isVisible())
    const session = await mobile.newCDPSession(mobilePage)
    const center = rect => ({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 })
    async function move(holdSprint) {
      await mobilePage.evaluate(() => window.__CCSH_TEST_HOOK__.start())
      const forward = { ...center(await button.boundingBox()), id: 1 }
      const run = { ...center(await sprint.boundingBox()), id: 2 }
      const before = await state(mobilePage)
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [forward] })
      if (holdSprint) await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [forward, run] })
      await mobilePage.evaluate(() => {
        let t = window.testTime || performance.now()
        for (let i = 0; i < 12; i++) window.tick(t += 75)
        window.testTime = t
      })
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      return before.player.z - (await state(mobilePage)).player.z
    }
    const walked = await move(false)
    const ran = await move(true)
    assert.ok(walked > 1, 'touch pad should move player forward')
    assert.ok(ran > walked * 1.6, `holding run should increase distance: walk=${walked}, run=${ran}`)

    // The map and the controls must remain visible and separate on small phones.
    for (const viewport of [{ width: 390, height: 844 }, { width: 320, height: 568 }]) {
      await mobilePage.setViewportSize(viewport)
      const map = await mobilePage.locator('aside').boundingBox()
      const pad = await mobilePage.locator('#pad').boundingBox()
      const hud = await mobilePage.locator('#game-hud').boundingBox()
      const intersects = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
      assert.ok(map && pad && hud, 'map, controls and HUD should all be visible')
      assert.ok(!intersects(map, pad), 'map should not cover the direction or sprint buttons')
      assert.ok(!intersects(map, hud), 'map should not cover the HUD')
      assert.equal(await mobilePage.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    }
    await mobile.close()
    console.log('Game flow, guard movement/visibility, collection, victory, restart, touch and release bundle passed.')
  } finally {
    await browser.close()
  }
})().catch(error => { console.error(error); process.exitCode = 1 })
