import { chromium, firefox, webkit } from 'playwright'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const url = process.env.GAME_URL || 'http://127.0.0.1:4317/'
const path = '.local/results/'
mkdirSync(path, { recursive: true })
const seconds = Number(process.env.SECONDS_TO_PLAY || 60)
async function play(name) {
  const phone = name === 'phone',
    engine = name === 'firefox' ? firefox : name === 'webkit' ? webkit : chromium
  const b = await engine.launch({
    channel: name === 'edge' ? 'msedge' : name === 'chrome' || phone ? 'chrome' : undefined,
  })
  try {
    const c = await b.newContext({
      viewport: phone ? { width: 844, height: 390 } : { width: 1440, height: 810 },
      hasTouch: phone,
      isMobile: phone,
    })
    const p = await c.newPage(),
      errors = []
    const shot = async (id) => p.screenshot({ path: path + name + '-' + id + '.png', timeout: 10000 })
    p.setDefaultTimeout(12000)
    const click = (key) =>
      p
        .locator('[data-action="' + key + '"]')
        .first()
        .click()
    const wait = (t) => p.waitForTimeout(t)
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 500))
    })
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
    })
    try {
      await p.goto(url)
      await p.locator('[data-action="new"]').waitFor()
      await p.evaluate(() => document.fonts.ready)
      await shot('title')
      await click('new')
      await shot('new')
      await click('start')
      await p.locator('#overlay:empty').waitFor({ state: 'attached' })
      await wait(1200)
      await shot('morning')
      const read = async () =>
        JSON.parse(
          await p.evaluate(
            () =>
              ['a', 'b']
                .map((x) => JSON.parse(localStorage.getItem('jonaki.khulna.run.' + x)))
                .filter(Boolean)
                .sort((a, b) => b.n - a.n)[0].body,
          ),
        )
      const before = await read(),
        initial = before.district.p
      const start = Date.now()
      if (phone) {
        const box = await p.locator('#stick').boundingBox()
        await p.mouse.move(box.x + 55, box.y + 55)
        await p.mouse.down()
        await p.mouse.move(box.x + 108, box.y + 55)
        await wait(4900)
        await p.mouse.up()
      } else {
        await p.keyboard.down('Shift')
        await p.keyboard.down('d')
        await wait(4900)
        await p.keyboard.up('d')
        await p.keyboard.up('Shift')
      }
      await click('jobs')
      await wait(500)
      await shot('board')
      if (await p.locator('[data-action="take/0"]').count()) {
        await click('take/0')
        await wait(400)
        await p.keyboard.press('e')
        await wait(400)
        await p.keyboard.press('e')
        await wait(1200)
        await shot('ride')
      }
      while (Date.now() - start < seconds * 1000) {
        await p.keyboard.press('Space')
        await wait(2000)
      }
      await p.keyboard.press('Escape')
      await wait(200)
      await shot('pause')
      const saved = await read()
      assert.equal(saved.district.run.job?.type, 'haat')
      assert.ok(Math.hypot(initial.x - saved.district.p.x, initial.z - saved.district.p.z) > 1)
      await p.reload()
      await click('resume')
      await p.locator('#overlay:empty').waitFor({ state: 'attached' })
      await wait(800)
      await shot('resume')
      const restored = await read()
      assert.equal(restored.district.run.job?.id, saved.district.run.job?.id)
      assert.ok(
        Math.hypot(restored.district.p.x - saved.district.p.x, restored.district.p.z - saved.district.p.z) <
          2,
      )
      console.log(
        name,
        'seconds',
        Math.round((Date.now() - start) / 1000),
        'job',
        saved.district.run.job?.type,
        'stage',
        saved.district.run.stage,
        'size',
        JSON.stringify(saved.district).length,
        'errors',
        errors.slice(0, 4),
      )
      assert.deepEqual(errors, [])
    } catch (e) {
      console.log(
        name,
        errors.slice(0, 6),
        await p
          .locator('body')
          .innerText()
          .catch(() => ''),
      )
      await shot('fail').catch(() => {})
      throw e
    }
  } finally {
    await b.close()
  }
}
const results = await Promise.allSettled(
  (process.argv.slice(2).length ? process.argv.slice(2) : ['chrome', 'phone']).map(play),
)
for (const r of results)
  if (r.status === 'rejected') {
    console.error(r.reason)
    process.exitCode = 1
  }
