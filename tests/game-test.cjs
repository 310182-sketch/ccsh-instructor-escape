const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const esbuild = require('esbuild')
const { chromium } = require('playwright-core')

// Hooks are compiled into this temporary test bundle only, never the release bundle.
const bundle = esbuild.buildSync({
  stdin: {contents: require('node:fs').readFileSync('src/main.js','utf8')+'\nconst renderOnce=r.render.bind(r);let rendered=false;r.render=(...args)=>{if(!rendered){renderOnce(...args);rendered=true}}', resolveDir:path.resolve('src')}, bundle: true, write: false,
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

    // Walk through the real gate/stair approach and out to every objective,
    // then back to the exit; do not bypass changed walls with teleport hooks.
    const reached = await page.evaluate(() => {
      const game=window.__CCSH_TEST_HOOK__,gate=game.state().player.x
      const route=[[gate,32.75],[gate+7.5,32.75],[gate+7.5,22.25],[gate,22.25],
        [-20,12],[21,9],[25,-10],[21,9],[gate,22.25],[gate+7.5,22.25],
        [gate+7.5,32.75],[gate,32.75],[gate,75]]
      const results=[]
      for(const [tx,tz] of route){
        const from=game.state().player,steps=Math.ceil(Math.hypot(tx-from.x,tz-from.z)/.07)
        for(let i=1;i<=steps;i++)game.move(from.x+(tx-from.x)*i/steps,from.z+(tz-from.z)*i/steps)
        const current=game.state();results.push({target:[tx,tz],actual:current.player,deck:current.deck})
      }
      return results
    })
    for(const point of reached){
      assert.ok(Math.hypot(point.target[0]-point.actual.x,point.target[1]-point.actual.z)<.08,
        'objective route blocked: '+JSON.stringify(point))
      assert.equal(point.deck,0)
    }
    await start(page)

    // The guard must patrol even when the player stands completely still.
    const before = await state(page)
    await page.evaluate(() => { let t = performance.now(); for (let i = 0; i < 25; i++) window.tick(t += 75) })
    const after = await state(page)
    assert.deepEqual(after.player, before.player)
    assert.ok(Math.hypot(after.instructor.x - before.instructor.x, after.instructor.z - before.instructor.z) > 1)
    const world = await page.evaluate(() => window.__CCSH_TEST_HOOK__.guardWorld())
    assert.ok(Math.abs(world[0]-after.instructor.x)<1e-6 && Math.abs(world[2]-after.instructor.z)<1e-6,
      'guard world matrix must move despite the static campus renderer')

    // Playing cannot use the upstream viewpoint menu or bird's-eye shortcut to teleport.
    await page.keyboard.press('m')
    await page.evaluate(() => {
      const picker=document.querySelector('select');picker.value='27';picker.dispatchEvent(new Event('change'))
    })
    assert.deepEqual((await state(page)).player, after.player)
    assert.equal(await page.locator('#mode').innerText(), '鳥瞰')

    // Restarting after a delayed frame must not charge menu time against the timer.
    await page.evaluate(() => { window.tick(performance.now()+360000); window.__CCSH_TEST_HOOK__.start(); window.tick(performance.now()+75) })
    assert.equal((await state(page)).remaining, 420)

    // New upper floors must not collect ground pickups, trigger a chase or capture,
    // or complete the ground-floor exit through a ceiling.
    await page.evaluate(() => {
      const game=window.__CCSH_TEST_HOOK__,item=game.getItems()[0]
      game.setPlayer(item.x,item.z,1);game.setInstructor(item.x,item.z+.3,Math.PI);game.update(.075)
    })
    assert.equal((await state(page)).count,0)
    assert.equal((await state(page)).mode,'patrol')
    assert.equal((await state(page)).phase,'playing')

    // Pursuit follows a player who enters the staircase after being seen.
    const chaseStairs=await page.evaluate(() => {
      const game=window.__CCSH_TEST_HOOK__,trace=[]
      game.start();game.setPlayer(-.84,36.25,0);game.setInstructor(-.84,38.6,Math.PI,0);game.update(.075)
      if(game.state().mode!=='chase')throw Error('guard did not see player at stair entrance')
      for(const [tx,tz] of [[-.84,30.97],[-6.28,30.97],[-6.28,36.25]]){
        const from=game.state().player,steps=Math.ceil(Math.hypot(tx-from.x,tz-from.z)/.15)
        for(let i=1;i<=steps;i++){
          game.move(from.x+(tx-from.x)*i/steps,from.z+(tz-from.z)*i/steps);game.update(.03)
          trace.push(game.state().instructor)
          if(game.state().phase!=='playing')throw Error('caught before completing test route')
        }
      }
      for(let i=0;i<1500&&game.state().phase==='playing';i++){
        game.update(.075);const guard=game.state().instructor;trace.push(guard)
        if(guard.deck===1&&guard.active===null)break
      }
      return {trace,state:game.state()}
    })
    assert.ok(chaseStairs.trace.some(g=>g.active===0), 'guard must follow player onto stairs')
    assert.ok(chaseStairs.state.instructor.deck===1||chaseStairs.state.phase==='lost','guard must reach or catch player on 2F '+JSON.stringify({state:chaseStairs.state,trace:chaseStairs.trace.filter((g,i)=>i%25===0).slice(0,25)}))
    await start(page)
    await page.evaluate(gateX => {
      const game=window.__CCSH_TEST_HOOK__;game.setCollected(game.state().total);game.setPlayer(gateX,75,1);game.update(.075)
    },before.player.x)
    assert.equal((await state(page)).phase,'playing')
    await start(page)
    assert.equal((await state(page)).deck,0)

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
      return [game.isFree(-35, -20), game.isFree(-27, -20), game.isFree(-34, -20)]
    })
    assert.deepEqual(wall, [true, true, false])
    await page.evaluate(() => {
      const game = window.__CCSH_TEST_HOOK__
      game.setPlayer(-27, -20); game.setInstructor(-35, -20, Math.PI / 2); game.update(.075)
    })
    assert.equal((await state(page)).mode, 'patrol', 'a wall should block the guard’s sight')

    // Observe on 1F, lose sight behind a wall, and investigate the original
    // location without using the player's later hidden position.
    await page.evaluate(() => {
      const game=window.__CCSH_TEST_HOOK__
      game.start();game.setInstructor(-35,-20,0);game.setPlayer(-35,-17,0);game.update(.075)
    })
    assert.equal((await state(page)).mode,'chase')
    const lastSeen=(await state(page)).lastSeen
    await page.evaluate(() => {
      const game=window.__CCSH_TEST_HOOK__;game.setPlayer(-27,-20,0)
      for(let i=0;i<55;i++)game.update(.075)
    })
    const searched=await state(page)
    assert.deepEqual(searched.lastSeen,lastSeen)
    assert.ok(Math.hypot(searched.instructor.x-lastSeen.x,searched.instructor.z-lastSeen.z)<1)
    assert.equal(searched.mode,'search')
    await page.evaluate(() => {for(let i=0;i<100;i++)window.__CCSH_TEST_HOOK__.update(.075)})
    assert.equal((await state(page)).mode,'patrol')

    // Follow the player's last visible position around a wall, using the real
    // collision map and without acquiring the hidden player through it.
    const detour=await page.evaluate(() => {
      const game=window.__CCSH_TEST_HOOK__,trace=[]
      game.start();game.setInstructor(-35,-20,Math.PI/2);game.setPlayer(-27,-20,1)
      game.investigate({x:-27,z:-20,deck:0,active:null})
      for(let i=0;i<1600;i++){
        game.update(.075)
        const guard=game.state().instructor
        if(i%10===0)trace.push(guard)
        if(Math.hypot(guard.x+27,guard.z+20)<.4){trace.push(guard);break}
      }
      return trace
    })
    assert.ok(detour.length>1&&Math.hypot(detour.at(-1).x+27,detour.at(-1).z+20)<2,'guard must navigate around wall '+JSON.stringify(detour.slice(0,3).concat(detour.slice(-3))))
    assert.ok(detour.every(p=>p.deck===0&&p.active===null))

    // A target on 4F requires three separate flights. The same collision
    // navigation then returns the guard down the stairs to its 1F patrol.
    const stairs=await page.evaluate(() => {
      const game=window.__CCSH_TEST_HOOK__,trace=[]
      game.start();game.setInstructor(-.84,36.25,0,0);game.setPlayer(8,37.945,4)
      game.investigate({x:8,z:37.945,deck:3,active:null})
      for(let i=0;i<3600;i++){
        game.update(.075)
        const current=game.state(),guard=current.instructor
        if(i%8===0)trace.push({guard,mode:current.mode})
        if(guard.deck===0&&guard.active===null&&trace.some(t=>t.guard.deck===3)&&current.mode==='patrol'){trace.push({guard,mode:current.mode});break}
      }
      return trace
    })
    assert.ok([1,2,3].every(deck=>stairs.some(t=>t.guard.deck===deck)), 'guard must reach every intervening floor')
    assert.ok(stairs.some(t=>t.guard.active!==null), 'guard must traverse a stair flight')
    assert.ok(stairs.some(t=>t.guard.deck===3&&t.mode==='search'), 'guard must search on the target floor')
    assert.ok(stairs.at(-1).guard.deck===0&&stairs.at(-1).mode==='patrol', 'guard must return downstairs '+JSON.stringify(stairs.slice(-4)))

    // The same x/z on another storey cannot trigger detection or capture.
    await page.evaluate(() => {
      const game=window.__CCSH_TEST_HOOK__
      game.start();game.setInstructor(-6.28,36.25,0,0);game.setPlayer(-6.28,36.25,1);game.update(.075)
    })
    assert.equal((await state(page)).phase,'playing')
    assert.equal((await state(page)).mode,'patrol')

    for (const [level,total,seconds] of [['easy',3,null],['normal',4,420],['hard',5,240]]) {
      await page.evaluate(level=>document.querySelector('input[value="'+level+'"]').click(),level)
      await start(page)
      const run = await state(page)
      assert.equal(run.difficulty,level)
      assert.equal(run.total,total)
      assert.equal(run.remaining,seconds)
      assert.equal(new Set(run.items.map(item=>item.deck)).size,total)
      for (const item of run.items) {
        const probe=await page.evaluate(item=>{
          const game=window.__CCSH_TEST_HOOK__
          game.setPlayer(item.x,item.z,item.deck===0?1:0);game.update(0)
          return [game.state().count,game.floorFree(item.deck,item.x,item.z),game.treasureWorld(item.deck)]
        },item)
        assert.deepEqual(probe,[0,true,[item.x,item.y,item.z]])
      }
      await page.evaluate(()=>window.__CCSH_TEST_HOOK__.update(0,500))
      assert.equal((await state(page)).phase,seconds?'lost':'playing')
      if(seconds) assert.match(await page.locator('#game-overlay-title').innerText(),/時間/)
    }
    await start(page)
    // Traverse the real stair treads, collect all five, and retrace the same route to win.
    await page.evaluate(()=>{
      const game=window.__CCSH_TEST_HOOK__, history=[]
      function walkTo(tx,tz,record=true){
        const from=game.state().player
        if(record) history.push([from.x,from.z])
        const distance=Math.hypot(tx-from.x,tz-from.z),steps=Math.ceil(distance/.065)
        for(let i=1;i<=steps;i++){
          const x=from.x+(tx-from.x)*i/steps,z=from.z+(tz-from.z)*i/steps
          game.move(x,z)
          const actual=game.state().player
          if(Math.hypot(actual.x-x,actual.z-z)>.001)throw Error('Blocked route '+JSON.stringify({from,tx,tz,x,z,actual}))
          game.update(distance/steps/7)
          if(game.state().phase==='lost')throw Error('Lost on route '+JSON.stringify(game.state()))
        }
      }
      const gate=game.state().player.x
      for(const p of [[gate,32.75],[gate+7.5,32.75],[gate+7.5,22.25],[gate,22.25],[-20,12],
        [gate,22.25],[gate+7.5,22.25],[gate+7.5,36.25],[-.84,36.25]])walkTo(...p)
      const detours=[
        [[-8.5,36.25],[-8.5,33.63],[-19.35,33.63]],
        [[-13.8,36.25]],
        [[-.84,36.25],[-.84,37.945],[8,37.945]],
        [[-6.28,37.945],[12.33,37.945],[12.33,34.43],[12.44,34.43]]
      ]
      for(let level=1;level<=4;level++){
        for(const p of [[-.84,36.25],[-.84,30.97],[-6.28,30.97],[-6.28,36.25]])walkTo(...p)
        const path=[[-6.28,36.25],...detours[level-1]]
        for(const p of path.slice(1))walkTo(...p)
        if(game.state().count!==level+1)throw Error('Missed treasure on '+(level+1)+'F')
        for(const p of path.slice(0,-1).reverse())walkTo(...p)
      }
      for(const p of history.reverse()){walkTo(...p,false);if(game.state().phase==='won')break}
    })
    assert.equal((await state(page)).phase, 'won')
    assert.match(await page.locator('#game-overlay-title').innerText(), /成功/)
    await start(page)
    assert.equal((await state(page)).count, 0)
    assert.ok((await state(page)).items.every(item => !item.collected))
    await desktop.close()

    // Exercise real multitouch: holding the run button must make forward movement faster.
    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
    const mobilePage = await openPage(mobile)
    await start(mobilePage)
    const button = mobilePage.locator('#pad')
    const sprint = mobilePage.locator('#sprint')
    assert.ok(await button.isVisible())
    assert.ok(await sprint.isVisible())
    assert.ok(await mobilePage.locator('#map').isVisible())
    const session = await mobile.newCDPSession(mobilePage)
    const center = rect => ({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 })
    async function move(holdSprint) {
      await mobilePage.evaluate(() => window.__CCSH_TEST_HOOK__.start())
      const padBox=await button.boundingBox()
      const forward = { x:padBox.x+padBox.width/2, y:padBox.y+10, id:1 }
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
    await mobilePage.setViewportSize({width:844,height:390})
    assert.ok(await mobilePage.locator('#game-treasures li').first().isVisible(), 'landscape should show treasure floors')
    await mobile.close()
    console.log('Game flow, guard movement/visibility, collection, victory, restart, touch and release bundle passed.')
  } finally {
    await browser.close()
  }
})().catch(error => { console.error(error); process.exitCode = 1 })
