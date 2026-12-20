// Bots that play the night walk, the breach, the seine and a whole season on the farm, so the tests can compare ways of playing.
// They move the way a player can: walking 2.4 m/s, creeping 1 m/s, running 4 m/s. None of this has been checked against a person.
import { newNight, stepNight, lit, nightResult } from '../src/district/sim/jonaki.ts'
import { newBreach, stepBreach, breachResult } from '../src/district/sim/bandh.ts'
import { newSweep, stepSweep, stepSort, sweepResult } from '../src/district/sim/ber.ts'
import { act, adults, cropState, isDark, newFarm, passTime, sunset } from '../src/district/farm/farm.ts'
import { CROPS, NIGHT, PRICE } from '../src/district/tuning.ts'
const toward = (p, q, v, dt) => {
  const dx = q[0] - p[0],
    dz = q[1] - p[1],
    d = Math.hypot(dx, dz)
  if (d < 1e-6) return [p, 0]
  const s = Math.min(d, v * dt)
  return [[p[0] + (dx / d) * s, p[1] + (dz / d) * s], s / dt]
}

/** style: careful (creep, lamp off, release before they tire), rush (run with the lamp on), hoard (fill the jar to the top every time). */
export function playNight(opts, style = 'careful') {
  const S = newNight(opts),
    dt = 0.1
  let me = [opts.beds[0].at[0], opts.beds[0].at[1]],
    ci = 0,
    mode = 'go'
  while (!S.over) {
    const corner = opts.corners[ci % opts.corners.length].at,
      bed = opts.beds[ci % opts.beds.length].at,
      lamp = style === 'rush',
      fast = style === 'rush' ? 4 : 2.4
    let target = mode === 'go' ? corner : bed,
      sp = 0
    if (mode === 'hunt') {
      const f = S.flies
        .filter((q) => !q.caught && Math.hypot(q.x - me[0], q.z - me[1]) < 9)
        .sort((a, b) => Math.hypot(a.x - me[0], a.z - me[1]) - Math.hypot(b.x - me[0], b.z - me[1]))[0]
      target = f ? [f.x, f.z] : corner
    }
    const d = Math.hypot(target[0] - me[0], target[1] - me[1])
    ;[me, sp] = toward(me, target, mode === 'hunt' && style !== 'rush' ? (d > 3 ? 1.2 : 0.6) : fast, dt)
    const near = S.flies.some(
      (q) => !q.caught && lit(S, q) && Math.hypot(q.x - me[0], q.z - me[1]) < NIGHT.reachM,
    )
    const oldest = S.jar.since.length ? S.t - S.jar.since[0] : 0,
      full =
        S.jar.n >= S.jar.cap ||
        (style === 'careful' && (S.jar.n >= S.jar.cap * 0.7 || oldest > NIGHT.tiredS * 0.6)) ||
        (style === 'rush' && S.jar.n >= 10)
    if (mode === 'go' && d < 4) mode = 'hunt'
    if (mode === 'hunt' && full) mode = 'back'
    if (mode === 'hunt' && S.t % 40 < dt && !near) ci++
    const release = mode === 'back' && Math.hypot(bed[0] - me[0], bed[1] - me[1]) <= NIGHT.releaseM
    stepNight(S, dt, {
      x: me[0],
      z: me[1],
      speed: sp,
      lamp,
      sweep: mode === 'hunt' && near,
      release,
      still: false,
    })
    if (release) {
      mode = 'go'
      ci++
    }
  }
  return nightResult(S)
}
/** idle: stand there. alone: fill, carry, place, with no crew. chain: fill at the pit while the crew carry. triage: chain, but leave for the ducks and the fry at the right moment. */
export function playBreach(opts, style = 'chain') {
  const S = newBreach({ ...opts, crew: style === 'alone' || style === 'idle' ? 0 : opts.crew }),
    dt = 0.25
  let me = [opts.pit[0], opts.pit[1]],
    task = 'pit',
    duckT = 0
  while (!S.over) {
    const inp = { x: me[0], z: me[1], fill: false, place: false, lift: false, herd: 0 }
    if (style === 'alone') {
      if (!S.carrying) {
        ;[me] = toward(me, opts.pit, 2.4, dt)
        inp.fill = true
      } else {
        ;[me] = toward(me, opts.breach, 1.2, dt)
        inp.place = true
      }
    }
    if (style === 'chain') {
      ;[me] = toward(me, opts.pit, 2.4, dt)
      inp.fill = true
    }
    if (style === 'triage') {
      if (task === 'pit') {
        ;[me] = toward(me, opts.pit, 2.4, dt)
        inp.fill = true
        if (S.t > S.holdS * 0.06 && !S.fry.lifted && !S.fry.lost && opts.gher) task = 'fry'
        else if (S.t > S.holdS * 0.12 && S.ducks.left) task = 'ducks'
      } else if (task === 'fry') {
        ;[me] = toward(me, opts.gher, 2.4, dt)
        inp.lift = true
        if (S.fry.lifted || S.fry.lost) task = 'pit'
      } else if (task === 'ducks') {
        duckT += dt
        ;[me] = toward(me, duckT < 20 ? opts.high : opts.pit, 1.4, dt)
        if (duckT > 20 && duckT < 20.3) inp.herd = S.ducks.left
        if (duckT > 34) task = 'pit'
      }
    }
    stepBreach(S, dt, inp)
  }
  return breachResult(S)
}
/** careful: walk the net at 0.8 m/s and call the crew. rush: 2 m/s, no call. Then the sort: careful puts every small bunch back. */
export function playSweep(opts, style = 'careful') {
  const S = newSweep(opts),
    dt = 0.1
  let u = -opts.pond.w / 2 + 1
  while (!S.done && !S.over) {
    u += (style === 'rush' ? 2 : style === 'quiet' ? 0.5 : 0.8) * dt
    stepSweep(S, dt, {
      u,
      call: style === 'careful' && S.crew > 0 && (S.net.up - S.net.uc > 0.6 || S.t % 5 < 1.5),
    })
  }
  while (!S.over) stepSort(S, 0.5, style === 'careful' || Math.floor(S.sort.t * 2) % 3 === 0)
  return sweepResult(S, opts.kg)
}
/** A whole season at home. tend: water from the pond, weed, harvest, ducks out by day and in by dusk, fireflies carried to the beds.
 *  spray: the same, but pesticide on every bed instead of fireflies. lazy: harvest only. Returns what the land gave and how many fireflies it kept. */
export function playSeason(home, season, style = 'tend', days = 6, seed = 'farm') {
  const F = newFarm({ seed, home, season })
  F.patches.forEach((p) => (p.n = 0))
  let flies = 0,
    picked = 0,
    nights = [],
    died = 0,
    sprays = 0,
    bitten = 0,
    beddays = 0
  const why = {}
  for (let d = 0; d < days; d++) {
    for (let h = 0; h < 24; h++) {
      const ev = passTime(F, 60, { season })
      died += ev.filter((e) => e.k === 'died').length
      ev.filter((e) => e.k === 'died').forEach((e) => (why[e.why] = (why[e.why] || 0) + 1))
      if (F.minute < 60)
        for (const b of F.beds)
          if (b.crop && !b.crop.gone) {
            bitten += b.snail
            beddays++
          }
      if (F.minute >= 7 * 60 && F.minute < 8 * 60) {
        act.eggs(F)
        if (style !== 'lazy') {
          act.ducksOut(F, 'pond')
          if (style === 'tend')
            act.graze(
              F,
              F.beds.filter((q) => q.crop && q.crop.age >= 1.5).map((q) => q.id),
            )
        }
        if (style !== 'lazy')
          for (const b of F.beds) {
            if (b.crop && !b.crop.gone && b.water < 0.6) {
              act.water(F, b.id, 'pond')
              act.water(F, b.id, 'pond')
            }
            if (b.weeds > 0.4) act.weed(F, b.id)
          }
      }
      if (F.minute >= 9 * 60 && F.minute < 10 * 60)
        for (const b of F.beds) {
          const s = cropState(b)
          if (s === 'ready' || s === 'overgrown') {
            const r = act.harvest(F, b.id)
            if (r) picked += r.n
          }
          if (style !== 'lazy' && (s === 'done' || s === 'dead' || s === 'empty')) {
            const k = Object.keys(CROPS).find(
              (q) => CROPS[q].seasons.includes(season) && !!CROPS[q].macha === b.macha,
            )
            if (k) act.sow(F, b.id, k)
          }
        }
      if (style === 'spray' && F.minute >= 10 * 60 && F.minute < 11 * 60 && d % 3 === 0)
        for (const b of F.beds)
          if (b.crop && !b.crop.gone) {
            act.spray(F, b.id)
            sprays++
          }
      if (style !== 'lazy' && F.minute >= sunset(F) - 60 && F.minute < sunset(F)) act.ducksIn(F)
      if (style !== 'lazy' && F.minute >= sunset(F) && F.minute < sunset(F) + 60) act.coop(F, true)
      if (style === 'tend' && isDark(F) && F.minute > sunset(F) + 30 && F.minute < sunset(F) + 90) {
        const n = F.patches.reduce((a, p) => a + p.n, 0)
        flies += n
        for (const b of F.beds)
          if (b.crop && !b.crop.gone) act.release(F, b.at, Math.round((n * 0.7) / F.beds.length))
      }
    }
    nights.push(F.patches.reduce((a, p) => a + adults(F, p), 0))
  }
  const snail = bitten / Math.max(1, beddays),
    worth = Object.entries(F.store)
      .filter(([k]) => !k.startsWith('clean_'))
      .reduce((a, [k, v]) => a + v, 0)
  const taka = Math.round(
    Object.entries(F.store).reduce(
      (a, [k, v]) =>
        a +
        v *
          (k.startsWith('clean_')
            ? (PRICE[k.slice(6)] || 0) * (PRICE.clean - 1)
            : (PRICE[k.replace('_old', '')] || 0) * (k.endsWith('_old') ? 0.33 : 1)),
      0,
    ) -
      sprays * PRICE.bish,
  )
  return {
    why,
    taka,
    picked: +picked.toFixed(1),
    worth: +worth.toFixed(1),
    eggs: (F.store.egg_duck || 0) + (F.store.egg_hen || 0),
    snail: +snail.toFixed(2),
    lastNight: nights.at(-1),
    firstNight: nights[0],
    died,
    sprays,
    ducks: F.ducks.n,
    clean: Object.keys(F.store)
      .filter((k) => k.startsWith('clean_'))
      .reduce((a, k) => a + F.store[k], 0),
  }
}
