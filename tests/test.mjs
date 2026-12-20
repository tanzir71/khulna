// node test.mjs [places.json]   Bots play thousands of jobs, nights, breaches, seines and seasons on the real map. Codex runs it only in the last milestone.
import fs from 'fs'
import zlib from 'zlib'
import { heatAt, seasonOn, TWISTS, TYPES } from '../src/district/jobs/generator.ts'
import { newRun, offersFor, act, summary, can } from '../src/district/jobs/run.ts'
import { makeSaves } from '../src/district/jobs/save.ts'
import { makeRng, newSeed } from '../src/district/jobs/rng.ts'
import { LIMITS, SAVE, YEAR, CLOCK, BANDH, CROPS as CROPS_ } from '../src/district/tuning.ts'
import { jobLine, jobTitle, stageText } from '../src/district/ui/text.en.ts'
import { playNight, playBreach, playSweep, playSeason } from './bots.js'
import { newNight, stepNight, spill } from '../src/district/sim/jonaki.ts'
import { newBreach, stepBreach, dryShare } from '../src/district/sim/bandh.ts'
import { newFarm, passTime, act as farm, cropState } from '../src/district/farm/farm.ts'
import {
  cast,
  netShare,
  newClimb,
  stepClimb,
  leanIn,
  newFlock,
  stepFlock,
  flockHome,
} from '../src/district/sim/skills.ts'
let bad = 0
const ok = (c, m, x) => {
    if (!c && bad++ < 20) console.log('FAIL', m, x ?? '')
  },
  avg = (a) => a.reduce((x, y) => x + y, 0) / a.length
const file = process.argv[2] || new URL('../public/khulna/world/places.json', import.meta.url),
  P = JSON.parse(fs.readFileSync(file)),
  key = (k) => P.find((p) => p.key === k),
  HOME = P.find((p) => p.home)
const check = (offers, run) => {
  const season = seasonOn(run.season, run.day)
  ok(offers.length === 3, 'three offers')
  ok(
    new Set(offers.map((j) => j.type)).size >= 2,
    'offers differ',
    offers.map((j) => j.type),
  )
  for (const j of offers) {
    ok(j.stages.length > 1 && j.stages.every((s) => Number.isFinite(s.x) && Number.isFinite(s.z)), 'stages', [
      j.id,
      j.type,
    ])
    ok(j.expectedS <= LIMITS.maxJobS, 'too long', [j.type, j.expectedS])
    ok(!j.timeLimitS || j.timeLimitS >= j.expectedS * LIMITS.slackMin - 1, 'time', j.id)
    ok(j.pay > 0 && j.score > 0, 'reward', j.id)
    ok(!TYPES[j.type].seasons || TYPES[j.type].seasons.includes(season), 'job out of season', [
      j.type,
      season,
    ])
    ok(
      j.twists.every(
        (t) => TWISTS[t].only.includes(j.type) && (!TWISTS[t].seasons || TWISTS[t].seasons.includes(season)),
      ),
      'twist does not fit',
      j.twists,
    )
    const txt = [jobTitle(j), jobLine(j), ...j.stages.map(stageText)].join('|')
    ok(!/undefined|NaN|null/.test(txt), 'text', txt)
    ok(!P[j.site].home, 'no job is at your own home', j.type)
    if (j.type === 'bandh') {
      const h = j.stages.find((s) => s.kind === 'hold').p
      ok(h.area >= BANDH.area[0] && h.area <= BANDH.area[1], 'breach size', h.area)
    }
  }
}
const runAt = (season, siteId, jobIndex, day = 0, minute = CLOCK.startMin) => ({
  ...newRun({ seed: 'grid', season, home: HOME }),
  siteId,
  jobIndex,
  day,
  minute,
})
// 1. every place, every season, every hour, shallow to very deep
let n = 0
for (const b of P)
  for (const season of YEAR.order)
    for (const jobIndex of [0, 1, 3, 7, 11, 25, 60, 400])
      for (const minute of [6 * 60, 11 * 60, 15 * 60 + 30, 19 * 60]) {
        const run = runAt(season, b.id, jobIndex, 0, minute)
        check(offersFor(P, run), run)
        n += 3
      }
{
  const f = offersFor(P, newRun({ seed: 'x', season: 'monsoon', home: HOME }))
  ok(
    f.map((j) => j.type).join() === 'haat,dab,pond',
    'the first board',
    f.map((j) => j.type),
  )
  ok(
    f[0].items.every(
      (i) => ((HOME && newRun({ seed: 'x', season: 'monsoon', home: HOME }).farm.store[i.k]) || 0) >= i.n,
    ),
    'the calm haat asks only for what you hold',
    f[0].items,
  )
}
// 2. long runs. Someone who always takes the bold job, and others who do not. Time passes as jobs take it
const types = {},
  bigs = {},
  visited = new Set(),
  twists = {}
let jobs = 0,
  backToBack = 0,
  nb = 0
const t0 = performance.now()
for (let r = 0; r < 200; r++) {
  const rng = makeRng('bot' + r),
    run = newRun({ seed: 'run-' + r, season: YEAR.order[r % 4], home: HOME })
  let last = null
  for (let i = 0; i < (r < 3 ? 1500 : 50); i++) {
    const offers = offersFor(P, run)
    check(offers, run)
    const j = offers[r % 3 === 0 ? 2 : rng.int(0, 2)]
    act.take(run, j)
    types[j.type] = (types[j.type] || 0) + 1
    j.twists.forEach((t) => (twists[t] = (twists[t] || 0) + 1))
    if (j.big) {
      nb++
      bigs[j.area] = (bigs[j.area] || 0) + 1
      if (last === j.area) backToBack++
      last = j.area
    }
    let chain = false,
      call = false
    ok(!can(run).chain && !can(run).call, 'no crew before they come')
    while (act.stageDone(run) === 'next') {
      chain ||= can(run).chain
      call ||= can(run).call
    }
    ok(chain === (j.type === 'bandh'), 'the chain only on a bandh', j.type)
    ok(call === (j.type === 'ber'), 'the call only on a seine', j.type)
    visited.add(P[j.site].key)
    act.near(run, rng.next())
    if (rng.chance(0.1)) act.card(run, P[j.site].key)
    const before = run.money
    if (rng.chance(0.08)) act.fail(run, { mark: false })
    else {
      act.complete(run, { result: rng.next(), kg: j.kg * rng.next() })
      ok(run.money > before, 'work is paid', j.type)
    }
    ok(run.aboard.crew + run.aboard.ducks + run.aboard.flies === 0, 'helpers go home')
    ok(P[run.siteId], 'ends at a place')
    act.wait(run, Math.round(j.expectedS / 60) * 60 + 30)
    jobs++
  }
}
const spent = performance.now() - t0,
  hosts = (t) => P.filter((p) => !p.home && TYPES[t].has(p)).map((p) => p.key)
ok(
  visited.size === P.length - 1,
  'every place but home gets work',
  P.map((p) => p.key).filter((k) => !visited.has(k) && !key(k).home),
)
ok(
  hosts('bandh').every((k) => bigs[k]),
  'breaches reach every bandh',
  [hosts('bandh'), bigs],
)
ok(backToBack === 0, 'big jobs move', backToBack)
ok(Object.keys(types).length === Object.keys(TYPES).length, 'every type used', types)
ok(
  Object.keys(twists).length === Object.keys(TWISTS).length,
  'every twist used',
  Object.keys(TWISTS).filter((k) => !twists[k]),
)
// 3. same seed, same run. Saving and loading changes nothing, the farm included
const play = (cut) => {
  let run = newRun({ seed: 'same', season: 'monsoon', home: HOME })
  const rng = makeRng('picks'),
    log = []
  for (let i = 0; i < 60; i++) {
    if (cut && i % 7 === 0) run = JSON.parse(JSON.stringify(run))
    const j = offersFor(P, run)[rng.int(0, 2)]
    log.push(j.id, j.type, j.area)
    act.take(run, j)
    while (act.stageDone(run) === 'next');
    act.complete(run, { kg: j.kg })
    act.wait(run, 200)
  }
  return log.join() + run.score + JSON.stringify(run.farm.store) + run.farm.ducks.n
}
ok(play(false) === play(true), 'resume equals no break')
// 4. fireflies. Creeping in the dark beats running with a lamp, and letting them go fresh beats filling the jar to the top
const nights = (style) => {
  const R = []
  for (const p of P.filter((q) => q.field))
    for (let i = 0; i < 3; i++)
      R.push(
        playNight(
          {
            seed: p.key + i,
            corners: p.field.fireflies,
            beds: p.field.beds,
            density: 9,
            pattern: p.jonaki.pattern,
            target: 21,
          },
          style,
        ),
      )
  return {
    worth: avg(R.map((r) => r.worth)),
    tired: avg(R.map((r) => r.tired)),
    fresh: avg(R.map((r) => r.fresh)),
    slipped: avg(R.map((r) => r.slipped)),
  }
}
const careful = nights('careful'),
  rush = nights('rush'),
  hoard = nights('hoard')
ok(careful.worth > rush.worth * 1.5, 'creeping beats rushing', [careful, rush])
ok(careful.worth > hoard.worth, 'fresh beats full', [careful, hoard])
ok(hoard.tired > careful.tired, 'a full jar tires them', [careful.tired, hoard.tired])
{
  const p = key('kharnia'),
    S = newNight({ seed: 's', corners: p.field.fireflies, beds: p.field.beds, density: 20 })
  let me = [...p.field.fireflies[0].at]
  for (let i = 0; i < 600; i++) {
    const q = S.flies
      .filter((f) => !f.caught)
      .sort((a, b) => Math.hypot(a.x - me[0], a.z - me[1]) - Math.hypot(b.x - me[0], b.z - me[1]))[0]
    if (q) {
      const d = Math.hypot(q.x - me[0], q.z - me[1])
      if (d > 0.5) me = [me[0] + ((q.x - me[0]) / d) * 0.06, me[1] + ((q.z - me[1]) / d) * 0.06]
    }
    stepNight(S, 0.1, {
      x: me[0],
      z: me[1],
      speed: 0.6,
      lamp: false,
      sweep: true,
      release: false,
      still: false,
    })
  }
  const had = S.jar.n
  spill(S)
  ok(had > 0 && S.jar.n === 0 && S.spilled === had, 'a fall empties the jar', had)
}
// 5. the breach. Standing still loses, alone helps a little, the crew wins, and choosing well saves the ducks and the fry as well
const breaches = (style) => {
  const R = []
  for (const p of P.filter((q) => TYPES.bandh.has(q)))
    for (const area of [8, 11, 14])
      R.push(playBreach({ seed: p.key + area, ...p.bandh, area, holdS: 240, crew: 5, twists: [] }, style))
  return {
    dry: avg(R.map((r) => r.dry)),
    won: avg(R.map((r) => +r.won)),
    ducks: avg(R.map((r) => r.ducks)),
    fry: avg(R.map((r) => +r.fry)),
    sacks: avg(R.map((r) => r.sacks)),
  }
}
const B = {
  idle: breaches('idle'),
  alone: breaches('alone'),
  chain: breaches('chain'),
  triage: breaches('triage'),
}
ok(B.idle.dry < B.alone.dry && B.alone.dry < B.chain.dry, 'idle < alone < crew', [
  B.idle.dry,
  B.alone.dry,
  B.chain.dry,
])
ok(B.idle.won < 0.2, 'doing nothing never wins', B.idle.won)
ok(B.alone.won < 0.5, 'alone is not enough', B.alone.won)
ok(B.chain.won > 0.6, 'a crew wins', B.chain.won)
ok(
  B.triage.won >= 0.4 && B.triage.ducks > B.chain.ducks && B.triage.fry > B.chain.fry,
  'choosing saves more',
  B.triage,
)
{
  const p = key('surkhali'),
    S = newBreach({ seed: 'w', ...p.bandh, area: 10, holdS: 240, crew: 4 })
  let prev = 0
  for (let i = 0; i < 960; i++) {
    stepBreach(S, 0.25, { x: p.bandh.pit[0], z: p.bandh.pit[1], fill: true })
    ok(S.inflow >= prev, 'water only comes in')
    prev = S.inflow
  }
  ok(dryShare(S) >= 0 && dryShare(S) <= 1, 'dry share')
}
// 6. the seine. Slow and even with the crew lifting the float line catches more, and every small fish can go back in time
const sweeps = (style) => {
  const R = []
  for (const p of P.filter((q) => TYPES.ber.has(q)))
    for (let i = 0; i < 4; i++)
      R.push(
        playSweep(
          {
            seed: p.key + i,
            pond: p.pond,
            sweepS: 130,
            kg: 60,
            crew: style === 'nocrew' ? 0 : 5,
            twists: i === 3 ? ['jumpers'] : [],
          },
          style === 'nocrew' ? 'careful' : style,
        ),
      )
  return {
    kept: avg(R.map((r) => r.keptKg)),
    back: avg(R.map((r) => r.backShare)),
    won: avg(R.map((r) => +r.won)),
    jumped: avg(R.map((r) => r.jumpedKg)),
  }
}
const SW = {
  careful: sweeps('careful'),
  quiet: sweeps('quiet'),
  rush: sweeps('rush'),
  nocrew: sweeps('nocrew'),
}
ok(SW.careful.kept > SW.rush.kept * 1.3, 'slow and even beats fast', [SW.careful.kept, SW.rush.kept])
ok(SW.careful.back > 0.95, 'the small ones can all go back', SW.careful.back)
ok(SW.careful.jumped < SW.quiet.jumped, 'calling the crew to lift the float line stops the jumpers', [
  SW.careful.jumped,
  SW.quiet.jumped,
])
ok(SW.nocrew.won < 0.2 && SW.careful.won > 0.6, 'a seine needs a crew', [SW.nocrew.won, SW.careful.won])
// 7. the farm over a season. Tending with fireflies keeps them and the snails down; spray clears snails and costs the fireflies; doing little gives little
const S_ = (style, season) => playSeason(HOME.home, season, style, 6, 'f' + season)
const FM = {}
for (const season of YEAR.order)
  FM[season] = { tend: S_('tend', season), spray: S_('spray', season), lazy: S_('lazy', season) }
ok(
  FM.monsoon.tend.lastNight >= FM.monsoon.tend.firstNight,
  'fireflies hold on a tended farm',
  FM.monsoon.tend,
)
ok(
  FM.monsoon.spray.lastNight < FM.monsoon.tend.lastNight * 0.6 &&
    FM.monsoon.spray.lastNight < FM.monsoon.lazy.lastNight * 0.8,
  'spray costs the fireflies',
  [FM.monsoon.spray.lastNight, FM.monsoon.tend.lastNight, FM.monsoon.lazy.lastNight],
)
ok(FM.monsoon.tend.snail < FM.monsoon.lazy.snail, 'fireflies and ducks keep snails down', [
  FM.monsoon.tend.snail,
  FM.monsoon.lazy.snail,
])
for (const s of ['spring', 'monsoon', 'autumn'])
  ok(FM[s].tend.taka >= FM[s].spray.taka * 0.95, 'tending with fireflies pays as well as spraying', [
    s,
    FM[s].tend.taka,
    FM[s].spray.taka,
  ])
for (const s of YEAR.order) {
  ok(FM[s].tend.taka > FM[s].lazy.taka, 'tending pays more than leaving it', [
    s,
    FM[s].tend.taka,
    FM[s].lazy.taka,
  ])
  ok(FM[s].tend.clean > FM[s].spray.clean, 'only unsprayed beds give clean produce', s)
  ok(FM[s].tend.ducks >= FM[s].lazy.ducks, 'ducks in at dusk survive', [
    s,
    FM[s].tend.ducks,
    FM[s].lazy.ducks,
  ])
}
{
  const F = newFarm({ seed: 'salt', home: HOME.home, season: 'spring' }),
    b = F.beds[0]
  b.crop = { k: 'lal_shak', age: 1, nextAt: 3, picks: 0, gone: 0 }
  for (let i = 0; i < 6; i++) {
    farm.water(F, b.id, 'canal')
    passTime(F, 24 * 60, { season: 'spring' })
  }
  ok(b.salt > 0.4 && cropState(b) !== 'ready', 'canal water in spring salts a bed', [b.salt, cropState(b)])
}
{
  const F = newFarm({ seed: 'gur', home: HOME.home, season: 'winter' })
  passTime(F, 17 * 60 - F.minute, { season: 'winter' })
  farm.setPot(F, 'k0')
  passTime(F, 24 * 60 - F.minute + CLOCK.sun.winter[0] + 20, { season: 'winter' })
  const early = farm.takePot(F, 'k0')
  farm.setPot(F, 'k1')
  ok(early && early.good > 3, 'a night of sap', early)
}
// 8. the skills
{
  const C = newClimb({ heightM: 9 })
  for (let i = 0; i < 2000 && C.at === 'trunk'; i++)
    stepClimb(C, 0.02, leanIn(C) && i % 4 === 0 ? C.hand : null)
  ok(C.at === 'crown', 'gripping on the lean reaches the top', C.y)
  const D = newClimb({ heightM: 9 })
  for (let i = 0; i < 2000; i++) stepClimb(D, 0.02, i % 9 === 0 ? 'l' : null)
  ok(D.at === 'trunk', 'grabbing anyhow does not', D.y)
}
{
  ok(cast(0.82 / 2 / 1.2).open > 0.95 && cast(0.05).open < 0.5, 'the net opens at the top of the swing', [
    cast(0.82 / 2 / 1.2),
    cast(0.05),
  ])
  ok(netShare(3.6, 40 * 28) < netShare(3.6, 40 * 28, 1), 'bubbles mean fish')
}
{
  const f = key('kharnia').flock,
    walk = (v) => {
      const Fk = newFlock({ n: 14, at: f.beel })
      let me = [...f.beel]
      for (let i = 0; i < 6000 && flockHome(Fk) < 14; i++) {
        const t = Math.min(i * 0.1 * v, f.m - 0.01),
          seg = f.p
        let L = 0,
          at = seg[0]
        for (let k = 1; k < seg.length; k++) {
          const d = Math.hypot(seg[k][0] - seg[k - 1][0], seg[k][1] - seg[k - 1][1])
          if (L + d >= t) {
            const u = (t - L) / d
            at = [
              seg[k - 1][0] + (seg[k][0] - seg[k - 1][0]) * u,
              seg[k - 1][1] + (seg[k][1] - seg[k - 1][1]) * u,
            ]
            break
          }
          L += d
          at = seg[k]
        }
        me = at
        stepFlock(Fk, 0.1, { x: me[0], z: me[1], speed: v, pen: f.pen, jackal: null })
      }
      return flockHome(Fk)
    }
  const slow = walk(1.1),
    fast = walk(4)
  ok(slow >= 12 && slow > fast, 'walk slowly and they follow', [slow, fast])
}
// 9. saves: newest wins, a torn write falls back, full or blocked storage still plays
class Fake {
  constructor(max = 1e9) {
    this.m = new Map()
    this.max = max
  }
  getItem(k) {
    return this.m.get(k) ?? null
  }
  setItem(k, v) {
    let s = v.length
    for (const [q, w] of this.m) if (q !== k) s += w.length
    if (s > this.max) throw new Error('quota')
    this.m.set(k, v)
  }
  removeItem(k) {
    this.m.delete(k)
  }
}
{
  const store = new Fake(),
    s = makeSaves(store),
    run = newRun({ seed: 'a', season: 'spring', home: HOME })
  for (let i = 1; i <= 5; i++) {
    run.score = i
    s.saveRun(run)
  }
  ok(s.loadRun().score === 5, 'newest slot')
  const top = [...store.m]
    .filter(([k]) => /run\.[ab]/.test(k))
    .sort((x, y) => JSON.parse(y[1]).n - JSON.parse(x[1]).n)[0][0]
  store.m.set(top, store.m.get(top).slice(0, 80))
  ok(s.loadRun().score === 4, 'torn write falls back')
  for (let i = 0; i < 70; i++) s.addRun({ id: 'r' + i, score: (i * 37) % 1000, when: i })
  ok(s.runs().length === SAVE.keepRuns, 'keeps the best')
  const s2 = makeSaves(new Fake())
  ok(
    s2.importAll(s.exportAll(), true).added === SAVE.keepRuns && s2.loadRun().score === 4,
    'export and import',
  )
  ok(!s2.importAll('junk').ok, 'bad import refused')
  const none = makeSaves({
    getItem() {
      throw 1
    },
    setItem() {
      throw 1
    },
    removeItem() {},
  })
  ok(!none.persistent && none.saveRun(run) && none.loadRun(), 'plays on without storage')
  const full = makeSaves(new Fake(60000))
  for (let i = 0; i < 50; i++) full.addRun({ id: 'x' + i, score: i, when: i })
  ok(full.saveRun(run) && full.loadRun(), 'makes room when full')
  ok(summary(run).seed === 'a' && /^[a-z]+-\d{4}$/.test(newSeed(() => 0.5)), 'summary and seed')
  const broke = newRun({ seed: 'b', season: 'winter', home: HOME })
  ok(act.loseMark(broke) && act.loseMark(broke) && !act.loseMark(broke) && broke.over, 'three marks')
  const pre = makeSaves(new Fake(), 'openbengal.khulna')
  pre.saveRun(run)
  ok(pre.loadRun()?.seed === 'a', 'a host can give the saves its own prefix')
  pre.addCards(['sahas', 'nalian'])
  pre.addCards(['nalian', 'koyra'])
  ok(pre.cards().join() === 'sahas,nalian,koyra', 'the album keeps every card once')
}
// 10. the map under the jobs. Same sums as edge() in reference/lookdev/world.js, without the wobble
{
  const W = new URL('./', new URL(file)),
    M = JSON.parse(fs.readFileSync(new URL('manifest.json', W))),
    N = M.cells + 2,
    C = {},
    chunk = (i, j) =>
      (C[i + '_' + j] ??= zlib.gunzipSync(fs.readFileSync(new URL(`chunks/${i}_${j}.gz`, W)))),
    raw = (c, r, p) => {
      const i = Math.floor(c / M.cells),
        j = Math.floor(r / M.cells)
      return chunk(i, j)[p * N * N + (r - j * M.cells + 1) * N + c - i * M.cells + 1]
    }
  const bil = (p, x, z) => {
      const c = x / M.cellM - 0.5,
        r = z / M.cellM - 0.5,
        i = Math.floor(c),
        j = Math.floor(r),
        f = c - i,
        g = r - j
      return (
        (raw(i, j, p) * (1 - f) + raw(i + 1, j, p) * f) * (1 - g) +
        (raw(i, j + 1, p) * (1 - f) + raw(i + 1, j + 1, p) * f) * g -
        (p < 2 ? 128 : 0)
      )
    },
    LEVEL = { winter: 0, spring: 0.15, autumn: 0.55, monsoon: 1 },
    edge = (x, z, s) => {
      const d = bil(0, x, z)
      return d + (bil(1, x, z) - d) * LEVEL[s]
    },
    out = (x, z) => raw(Math.floor(x / M.cellM), Math.floor(z / M.cellM), 2) > 127
  const dry = (q, s, m = -1) => edge(q[0], q[1], s) < m && !out(q[0], q[1])
  const H = HOME.home
  for (const s of YEAR.order) {
    ok(edge(...H.pond.at, s) > 4 && edge(...H.gher.at, s) > 4, 'home pond and gher hold water', s)
    ok(
      [H.house.at, H.coop.at, H.kitchen.at, H.gate, ...H.palms, ...H.dates].every((q) => dry(q, s, -1.5)),
      'home yard and palms are dry',
      s,
    )
    ok(
      H.beds.every((b) => dry(b.at, s, -0.8)),
      'home beds are on dry land',
      [s, H.beds.filter((b) => !dry(b.at, s, -0.8)).map((b) => [b.id, edge(...b.at, s).toFixed(1)])],
    )
  }
  for (const p of P)
    for (const s of YEAR.order) {
      if (!p.home)
        ok(dry(p.board, s, -2), 'the job board is on dry land', [p.key, s, edge(...p.board, s).toFixed(1)])
      if (p.pond) ok(edge(...p.pond.at, s) > 4, 'ponds hold water', [p.key, s])
      if (p.pond)
        ok(dry(p.pond.ghat, s, -0.5), 'a dry spot to stand at the pond', [
          p.key,
          s,
          edge(...p.pond.ghat, s).toFixed(1),
        ])
      for (const q of p.grove?.palms || []) ok(dry(q, s, -1), 'palms on dry land', [p.key, s])
      for (const q of p.field?.beds || []) ok(dry(q.at, s, -1), 'beds on dry land', [p.key, s])
      for (const q of p.field?.dates || []) ok(dry(q, s, -1), 'date palms on dry land', [p.key, s])
      if (p.bandh?.pit) {
        ok(edge(...p.bandh.breach, s) < 0, 'the breach is on the bandh', [p.key, s])
        ok(dry(p.bandh.pit, s, -1) && dry(p.bandh.high, s, -1), 'pit and high road are dry', [p.key, s])
      }
      if (p.flock && s !== 'monsoon') {
        const pts = p.flock.p,
          wet = pts.filter((q) => edge(q[0], q[1], s) > 2).length / pts.length
        ok(wet < 0.25, 'the duck walk is mostly on land', [p.key, s, wet])
      }
    }
}
// 12. away from Khulna: the neighbour keeps the birds and the beds alive, and nothing else
for (const season of YEAR.order) {
  const F = newFarm({ seed: 'away', home: HOME.home, season })
  const bedsWith = () => F.beds.filter((b) => b.crop && !b.crop.gone).length
  for (const b of F.beds)
    if (!b.crop)
      farm.sow(
        F,
        b.id,
        Object.keys(CROPS_).find((k) => CROPS_[k].seasons.includes(season) && (!CROPS_[k].macha || b.macha)),
      )
  const had = bedsWith(),
    ducks = F.ducks.n,
    hens = F.hens.n,
    ev = passTime(F, 3 * 24 * 60, { season, away: true })
  ok(F.ducks.n === ducks && F.hens.n === hens, 'no bird lost while away', [
    season,
    ev.filter((e) => /jackal|civet/.test(e.k)),
  ])
  ok(!ev.some((e) => e.k === 'died' && e.why === 'dry'), 'no bed dries out while away', season)
  ok((F.store.egg_duck || 0) > 0, 'eggs in the store', season)
  ok(
    bedsWith() >= had - ev.filter((e) => e.k === 'died' || e.k === 'done').length,
    'beds still there',
    season,
  )
}
// 11. the Open Bengal seam: the lens in geo.js matches lens.py both ways, and every door is where its longitude and latitude say
{
  const M2 = JSON.parse(fs.readFileSync(new URL('manifest.json', new URL('./', new URL(file))))),
    { makeGeo } = await import('../src/district/world/geo.ts'),
    g = makeGeo(M2.lens),
    D = JSON.parse(fs.readFileSync(new URL('../public/khulna/world/doors.json', import.meta.url)))
  for (const p of P) {
    const [lo, la] = g.toLonLat(p.x, p.z),
      [x, z] = g.toGame(lo, la)
    ok(Math.hypot(x - p.x, z - p.z) < 0.05, 'lens round trip', p.key)
  }
  for (const d of D) {
    const [x, z] = g.toGame(d.at.lon, d.at.lat)
    ok(
      Math.hypot(x - d.game[0], z - d.game[1]) < 2 && g.inMap(...d.game),
      'door where its longitude and latitude say',
      d.id,
    )
  }
  ok(
    M2.lens.centres.every(([x, z]) => Math.abs(g.scaleAt(x, z) - 3.33) < 0.05) &&
      Math.abs(g.scaleAt(4800, 8000) - 10) < 0.1,
    'about 1 : 3.3 at a place, 1 : 10 between',
  )
}
const f = (v) => v.toFixed(2)
console.log(
  `${n} offers checked at ${P.length} places, ${jobs} jobs played, ${nb} of them big, ${(spent / jobs).toFixed(2)} ms a job`,
)
console.log('types', types)
console.log('big jobs', bigs)
console.log(
  `fireflies a night: careful ${f(careful.worth)} (tired ${f(careful.tired)}), rush ${f(rush.worth)}, hoard ${f(hoard.worth)} (tired ${f(hoard.tired)})`,
)
for (const [k, v] of Object.entries(B))
  console.log(
    `breach ${k}: dry ${f(v.dry)}, won ${f(v.won)}, sacks ${v.sacks.toFixed(0)}, ducks ${f(v.ducks)}, fry ${f(v.fry)}`,
  )
for (const [k, v] of Object.entries(SW))
  console.log(
    `seine ${k}: kept ${f(v.kept)} kg, small back ${f(v.back)}, won ${f(v.won)}, jumped ${f(v.jumped)} kg`,
  )
for (const s of YEAR.order)
  console.log(
    `farm ${s}: ` +
      ['tend', 'spray', 'lazy']
        .map(
          (k) =>
            `${k} Tk ${FM[s][k].taka} picked ${FM[s][k].picked} eggs ${FM[s][k].eggs} snail ${FM[s][k].snail} fireflies ${FM[s][k].firstNight}->${FM[s][k].lastNight} died ${FM[s][k].died}`,
        )
        .join(' | '),
  )
console.log('heat', [0, 5, 10, 30, 100].map((i) => heatAt(i).toFixed(2)).join(' '))
console.log(bad ? bad + ' problems' : 'all good')
process.exit(bad ? 1 : 0)
