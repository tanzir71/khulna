import { Game } from '../src/district/game'
import { openWorld } from '../src/district/world/world'
import { newRun } from '../src/district/jobs/run'
import { newNight, stepNight, lit } from '../src/district/sim/jonaki'
import { adults } from '../src/district/farm/farm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
Object.assign(globalThis, {
  innerWidth: 1440,
  innerHeight: 810,
  fetch: async (url: string) => new Response(fs.readFileSync('public/' + url)),
})
const world = await openWorld('khulna/world/'),
  g = new Game()
g.world = world
g.run = newRun({ seed: 'evening', home: world.places[0] })
let low = 1
for (const id of [0, 1, 2, 3, 4, 5, 7, 9, 11, 15]) {
  const pl = (g.place = world.places[id])
  const w = (g.view.w = await world.region(pl.x, pl.z, 700, 'monsoon'))
  const shares = []
  for (const night of [false, true]) {
    g.farm.minute = night ? 1190 : 490
    const pos = g.p
    pos.warp(pl.board)
    let a = 0,
      b = 0,
      hit = 0,
      total = 0
    const controls = { held: () => false, pressed: () => false, axis: (k: string) => (k === 'moveX' ? a : b) }
    for (let s = 0; s < 300; s++) {
      a = Math.sin(s * 0.091)
      b = Math.cos(s * 0.091)
      for (let tick = 0; tick < 60; tick++) pos.move(1 / 60, w, controls, night, 1, [])
      g.view.lean()
      const h = g.zoom()
      for (let i = 0; i < 20; i++)
        for (let j = 0; j < 20; j++) {
          const u = (((i - 9.5) / 20) * h * 16) / 9,
            v = ((j - 9.5) / 20) * h * Math.sqrt(3),
            x = pos.x + g.view.leanX + (u + v) * Math.SQRT1_2,
            z = pos.z + g.view.leanZ + (v - u) * Math.SQRT1_2
          if (!w.out(x, z) && w.edge(x, z) < 10) hit++
          total++
        }
    }
    low = Math.min(low, hit / total)
    shares.push(Math.round((hit / total) * 1000) / 10)
  }
  console.log(pl.key, 'day/night', ...shares)
}
const patches = g.farm.patches
let max = 0,
  slow = 0
for (let i = 0; i < 12; i++) {
  const s = newNight({
    seed: 'dusk' + i,
    corners: patches,
    beds: g.farm.beds,
    density: patches.map((p) => adults(g.farm, p)),
  })
  let x = patches[2].at[0],
    z = patches[2].at[1],
    fill = 180
  for (let k = 0; k < 1800; k++) {
    const next = s.flies
      .filter((f) => !f.caught)
      .sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]
    const dx = next.x - x,
      dz = next.z - z,
      d = Math.hypot(dx, dz) || 1
    x += (dx / d) * 0.1
    z += (dz / d) * 0.1
    stepNight(s, 0.1, { x, z, speed: 1, lamp: false, still: false, sweep: k % 3 === 0, release: false })
    if (s.jar.n === 16) fill = Math.min(fill, s.t)
    const litNow = s.flies.filter((f) => lit(s, f))
    max = Math.max(
      max,
      litNow.filter((f) => Math.abs(f.x - f.z - x + z) < 40 && Math.abs(f.x + f.z - x - z) < 39).length,
    )
  }
  slow = Math.max(slow, fill)
}
console.log('slowest jar', slow, 'max in view', max)
assert.ok(low >= 0.7)
assert.ok(slow < 180)
assert.ok(max <= 12)
