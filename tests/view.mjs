import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
mkdirSync('.local/results', { recursive: true })
const b = await chromium.launch({ channel: 'chrome' })
try {
  const errors = []
  for (const width of [844, 1440]) {
    const p = await b.newPage({ viewport: { width, height: width === 844 ? 390 : 810 } })
    p.on('pageerror', (e) => errors.push(e))
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
    })
    p.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text().slice(0, 300))
    })
    await p.goto('http://127.0.0.1:4318/tests/lab.html')
    await p.waitForFunction(() => window.ready)
    const stats = await p.evaluate(async () => {
      const out = []
      for (const id of [0, 1, 2, 3, 4, 5, 7, 9, 11, 15]) {
        const place = g.world.places[id]
        await go(place.board)
        const { calls, triangles } = frame()
        out.push([place.key, calls, triangles])
      }
      return out
    })
    console.log(width, stats)
    for (const scene of ['jar', 'okra', 'town', 'bank', 'island', 'storm', 'seine']) {
      await p.evaluate(async (name) => {
        const P = g.world.places
        g.run.sim = null
        g.run.job = null
        g.run.stage = 0
        if (name === 'jar') await go(g.home.fireflies[2].at, 1180)
        if (name === 'okra') await go(g.farm.beds[1].at)
        if (name === 'town') await go(P[7].haat)
        if (name === 'bank') await go(P[7].ghat.at)
        if (name === 'island') await go(P[15].jonaki.at, 1180)
        if (name === 'storm' || name === 'seine') {
          const type = name === 'storm' ? 'bandh' : 'ber'
          g.run.jobIndex = 10
          for (let i = 0; i < 200; i++) {
            const offer = offersFor(P, { ...g.run, reroll: i }).find((j) => j.type === type)
            if (!offer) continue
            act.take(g.run, offer)
            break
          }
          while (g.work.stage.kind !== 'board') act.stageDone(g.run)
          await go(g.work.point)
          g.work.next()
          await go([g.p.x, g.p.z])
          g.work.tick(0.016)
          g.hud.draw()
        }
        frame()
      }, scene)
      await p.waitForTimeout(350)
      await p.evaluate(() => frame())
      await p.screenshot({ path: '.local/results/' + width + '-' + scene + '.png' })
    }
    await p.close()
  }
  if (errors.length) throw Error(errors.join(' '))
} finally {
  await b.close()
}
