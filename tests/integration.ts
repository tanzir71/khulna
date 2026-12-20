import fs from 'node:fs'
import assert from 'node:assert/strict'
import { Game } from '../src/district/game'
import { makeHost } from '../reference/integration/host.mock.js'
import { bindWallet } from '../src/district/jobs/wallet'
import { openWorld } from '../src/district/world/world'
import { newRun, offersFor, act } from '../src/district/jobs/run'
import { makeSaves } from '../src/district/jobs/save'
import { newNight, stepNight, lit } from '../src/district/sim/jonaki'
import { route } from '../src/district/sim/travel'
import { cropState } from '../src/district/farm/farm'
import { newClimb, stepClimb } from '../src/district/sim/skills'
import { newBreach, stepBreach } from '../src/district/sim/bandh'
import { newSweep, stepSweep } from '../src/district/sim/ber'
const read = (s: string) => JSON.parse(fs.readFileSync('public/khulna/world/' + s, 'utf8'))
for (const sub of ['district', 'district/jobs', 'district/sim', 'district/farm']) {
  for (const f of fs
    .readdirSync('src/' + sub, { recursive: true })
    .filter((s) => /\.[tj]s$/.test(String(s)))) {
    const code = fs.readFileSync('src/' + sub + '/' + f, 'utf8')
    assert.doesNotMatch(code, /from\s+['"][^'"]*\/host\//)
    if (sub !== 'district') assert.doesNotMatch(code, /from\s+['"]three/)
  }
}
Object.assign(globalThis, {
  innerWidth: 1440,
  innerHeight: 810,
  fetch: async (url: string) => new Response(fs.readFileSync('public/' + url)),
})
const world = await openWorld('khulna/world/'),
  places = world.places,
  home = places[0],
  db = read('routes.json')
let minute = 360,
  paid = 0
const host = makeHost({ canvas: null, uiRoot: null })
host.clock.now = () => minute
const add = host.wallet.add
host.wallet.add = (n: number, reason: string) => {
  paid += n
  add(n, reason)
}
const g = new Game()
Object.assign(g, {
  host,
  world,
  home: home.home,
  place: home,
  hud: { draw() {} },
  run: newRun({ home, seed: 'integration' }),
})
g.travel.routes = db
g.view.w = await world.region(home.x, home.z, 250, 'monsoon')
g.view.tick = () => {}
await g.bridge.init()
bindWallet(g.run, host.wallet)
g.p.warp(home.board)
g.enter({ lon: 0, lat: 0 }, 'start')
assert.equal(g.contains({ lon: 0, lat: 0 }), false)
assert.equal(g.contains(g.leave()), true)
g.enter({ lon: 0, lat: 0 }, 'start')
const [a, b] = route(db, places[2], home)
assert.deepEqual(b, db['0-2'].at(-1))
assert.equal(home.home.pond.w, 30)
assert.equal(home.home.pond.d, 22)
assert.equal(home.home.gher.w, 44)
assert.equal(home.home.gher.d, 32)
assert.ok(Math.abs(places[2].links.find((l) => l[0] === 4)![1] - 1560) < 30)
g.action('jobs')
g.action('take/0')
g.action('act')
assert.equal(g.work.stage?.kind, 'drive')
g.action('act')
for (let t = 0; t < 12000 && g.travel.riding; t++) g.travel.tick(1 / 60)
assert.equal(g.work.stage?.kind, 'sell')
g.p.warp(places[2].haat)
g.find()
g.action('act')
assert.equal(g.run.stats.jobs, 1)
assert.ok(paid > 0)
assert.equal(host.wallet.money(), 800 + paid)
assert.ok(!JSON.stringify(g.save()).includes('"money"'))
console.log('Full market order paid through the host', paid)
act.take(g.run, offersFor(places, g.run)[0])
const id = g.run.job!.id
for (const door of g.doors) {
  g.enter(door.at, door.id)
  const at = g.leave()
  g.enter(at, door.id)
  assert.equal(g.p.distance(door.game), 0)
  assert.equal(g.run.job!.id, id)
}
g.leave()
minute += 4320
g.enter(g.doors[0].at, g.doors[0].id)
assert.equal(g.farm.day, 3)
assert.equal(g.farm.ducks.n, 8)
assert.equal(g.farm.hens.n, 6)
assert.ok(g.farm.store.egg_duck > 6)
assert.equal(g.farm.beds.filter((b) => cropState(b) === 'dead').length, 0)
const jar = newNight({ seed: 'jar', corners: home.home.fireflies, beds: g.farm.beds, density: 9 })
const fly = jar.flies[0]
for (let i = 0; i < 600 && !jar.jar.n; i++)
  stepNight(jar, 1 / 60, {
    speed: 0,
    x: fly.x,
    z: fly.z,
    lamp: false,
    still: true,
    sweep: true,
    release: false,
  })
assert.ok(jar.jar.n > 0)
g.evening.night = jar
const store = new Map(),
  saves = makeSaves({
    getItem: (k) => store.get(k),
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  })
saves.saveRun(g.save())
saves.saveRun(g.save())
store.set('khulna.run.b', 'corrupt')
const save = saves.loadRun()
assert.ok(JSON.stringify(save).length < 60000)
g.restore(save)
assert.deepEqual(g.evening.night?.jar, jar.jar)
assert.equal(g.run.job?.id, id)
const blocked = makeSaves({
  getItem() {
    throw Error()
  },
  setItem() {
    throw Error()
  },
  removeItem() {
    throw Error()
  },
})
assert.equal(blocked.persistent, false)
assert.ok(blocked.saveRun(g.save()))
const climb = newClimb({ heightM: 10 })
stepClimb(climb, 0.4, 'l')
assert.equal(climb.y, 0.45)
const site = places[9].bandh,
  B = newBreach({ ...site, area: 10, seed: 'test', holdS: 260, crew: 6 })
for (let i = 0; i < 180; i++)
  stepBreach(B, 1 / 60, { x: site.pit[0], z: site.pit[1], fill: true, lift: false, place: false, herd: 0 })
assert.equal(B.chain.length, 1)
const net = newSweep({ seed: 'pond', pond: places[2].pond, sweepS: 150, kg: 70, crew: 4 })
stepSweep(net, 0.1, { u: net.net.up + 0.2, call: false })
assert.ok(net.net.lifted > 0)
console.log('Eight doors, three days, skills, wallet, jar, save and storage checks passed')

// Exercise game actions through the same stage controller used by the HUD.
// We walk the flock but jump to job sites between stages. This doesn't test navigation.
import { leanIn } from '../src/district/sim/skills'
const key = new Set<string>()
host.input.held = host.input.pressed = (name: string) => key.has(name)
host.clock.advance = (n: number) => {
  minute += n
}
let travelChecked = false
const reach = (point: number[]) => {
  g.p.warp(point)
  g.find()
}
const restore = () => g.restore(JSON.parse(JSON.stringify(g.save())))
g.run = newRun({ seed: 'home', home })
bindWallet(g.run, host.wallet)
g.evening.night = undefined
assert.equal(g.view.w.road(2164.2, 2919.3)[0] > 0, true)
reach(g.home.pond.ghat)
g.action('second')
assert.equal(g.panel, 'pond')
g.action('fishing')
key.add('act')
g.skills.tick(0.34)
key.clear()
g.skills.tick(0.01)
assert.ok(g.farm.store.rui > 0 || g.farm.store.tilapia > 0 || g.work.netTime > 0)
g.action('second')
const palm = g.farm.palms[0]
palm.bunches.push(15)
reach(palm.at)
g.action('act')
assert.equal(g.panel, 'palm')
g.action('climb/dab')
restore()
for (let t = 0; t < 3000 && g.skills.climb; t++) {
  const c = g.skills.climb
  if (c.at === 'crown') g.action('act')
  else if (leanIn(c)) g.action(c.hand === 'l' ? 'act' : 'second')
  g.skills.tick(1 / 60)
}
assert.equal(g.farm.store.dab, 6)
console.log('Home pond and saved coconut climb passed')
for (const type of ['van', 'pond', 'dab', 'hash', 'gachhi', 'bandh', 'ber', 'jonaki']) {
  const season = type === 'gachhi' ? 'winter' : 'monsoon'
  minute = ['hash', 'jonaki', 'gachhi'].includes(type) ? 930 : 490
  g.run = newRun({ seed: 'work-' + type, season, home })
  bindWallet(g.run, host.wallet)
  g.clock = g.farm.minute = g.run.minute = minute
  g.run.jobIndex = 7
  g.panel = ''
  g.evening.night = undefined
  g.evening.key = ''
  reach(home.board)
  let offer
  for (let i = 0; i < 250 && !offer; i++)
    offer = offersFor(places, { ...g.run, reroll: i }).find((j) => j.type === type)
  assert.ok(offer, type)
  g.work.offers = [offer]
  g.action('take/0')
  for (let phase = 0; phase < 40 && g.work.stage; phase++) {
    const st = g.work.stage,
      kind = st.kind
    g.panel = ''
    key.clear()
    if (!['hold', 'sweep', 'sort'].includes(kind)) {
      reach(g.work.point)
      g.action('act')
    }
    if (kind === 'drive' || kind === 'transfer') {
      if (kind === 'drive' && !travelChecked) {
        for (let k = 0; k < 180; k++) g.travel.tick(1 / 60)
        g.action('second')
        const along = g.travel.along
        restore()
        assert.ok(!g.travel.riding)
        g.action('act')
        assert.ok(g.travel.riding)
        assert.equal(g.travel.along, along)
        travelChecked = true
      }
      for (let t = 0; t < 6000 && g.travel.riding; t++) g.travel.tick(0.1)
      assert.equal(g.travel.riding, false)
    }
    if (kind === 'climb') {
      for (let k = 0; k < 3000 && g.work.busy; k++) {
        const c = g.run.sim
        if (c.at === 'crown') g.action('act')
        else if (leanIn(c)) g.action(c.hand === 'l' ? 'act' : 'second')
        g.work.tick(1 / 60)
      }
    }
    if (kind === 'cast') {
      key.add('act')
      g.work.tick(0.34)
      key.clear()
      g.work.tick(0.05)
    }
    if (kind === 'herd') {
      const [a, b] = st.p.from,
        [x, z] = st.p.to,
        n = Math.ceil(Math.hypot(x - a, z - b) * 10)
      key.add('bell')
      for (let k = 0; k < n + 250 && g.work.stage === st; k++) {
        const f = Math.min(1, k / n)
        g.p.x = a + (x - a) * f
        g.p.z = b + (z - b) * f
        g.p.speed = f === 1 ? 0 : 1
        g.work.tick(0.1)
      }
    }
    if (kind === 'hold' || kind === 'sweep' || kind === 'sort') {
      restore()
      key.add('act')
      key.add('second')
      for (let k = 0; k < 4000 && g.work.stage?.kind === kind; k++) g.work.tick(0.1)
    }
    if (kind === 'jonaki') {
      key.add('act')
      for (let t = 0; t < 3000 && g.work.stage === st; t++) {
        const night = g.evening.night!
        if (g.destination === 'F · Let go') g.action('release')
        if (g.target) g.p.warp(g.target)
        g.evening.tick(0.1)
        g.work.tick(0.1)
      }
    }
  }
  assert.equal(g.run.stats.jobs, 1, type + ' ' + g.work.stage?.kind + ' ' + g.work.outcome)
  console.log(type, 'paid', g.run.stats.jobs)
}
assert.ok(travelChecked)
const city = places[7],
  [x, z] = city.ghat.at
g.view.w = await world.region(x, z, 300, 'monsoon')
reach(city.ghat.at)
assert.equal(g.a, 'Hire Tk 40')
g.action('act')
assert.equal(g.river.boat, true)
g.find()
g.action('act')
assert.equal(g.river.boat, false)
let west = x,
  east = x
while (g.view.w.edge(west, z) > 0) west--
while (g.view.w.edge(east, z) > 0) east++
console.log('Rupsha at Khulna ghat, east to west bank', east - west, 'm')
assert.ok(west < x && east > x)
