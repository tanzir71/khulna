import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { hash } from '../src/district/jobs/rng.ts'
const url = process.env.GAME_URL || 'http://127.0.0.1:4317/'
const b = await chromium.launch({ channel: 'chrome' })
const context = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
const errors = []
const open = async (c = context) => {
  const page = await c.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text().slice(0, 250))
  })
  page.on('requestfailed', (r) => console.log('request failed', r.url(), r.failure()))
  page.setDefaultTimeout(18000)
  await page.goto(url)
  await page
    .locator('[data-action="new"]')
    .waitFor({ timeout: 7000 })
    .catch(async (e) => {
      console.log(errors, await page.locator('body').innerText())
      throw e
    })
  return page
}
const click = (p, k) =>
  p
    .locator('[data-action="' + k + '"]')
    .first()
    .click()
const playing = (p) => p.locator('#overlay:empty').waitFor({ state: 'attached' })
const read = (p) =>
  p.evaluate(() =>
    JSON.parse(
      ['a', 'b']
        .map((x) => JSON.parse(localStorage.getItem('jonaki.khulna.run.' + x)))
        .filter(Boolean)
        .sort((a, b) => b.n - a.n)[0].body,
    ),
  )
const mark = async (p) =>
  assert.ok(
    await p.locator('.mark').evaluate((el) => {
      const r = el.getBoundingClientRect()
      return (
        r.right <= innerWidth &&
        r.bottom <= innerHeight &&
        document.elementFromPoint(r.left + 10, r.top + 8) === el
      )
    }),
  )
try {
  let p = await open()
  await mark(p)
  await click(p, 'new')
  await mark(p)
  await p.locator('#seed').fill('test-dusk')
  await click(p, 'start')
  await playing(p)
  await mark(p)
  const bytes = await p.evaluate(() =>
    performance.getEntriesByType('resource').reduce((n, r) => n + r.encodedBodySize, 0),
  )
  console.log('first view resource bytes', bytes)
  assert.ok(bytes < 5000000)
  const fps = await p.evaluate(
    () =>
      new Promise((resolve) => {
        let t = performance.now(),
          n = 0
        function measure(u) {
          n++
          if (u - t >= 5000) resolve((n * 1000) / (u - t))
          else requestAnimationFrame(measure)
        }
        requestAnimationFrame(measure)
      }),
  )
  console.log('5 s stationary RAF at 844 x 390', fps)
  await p.keyboard.press('e')
  await click(p, 'dusk')
  await p.waitForTimeout(900)
  await p.keyboard.press('Escape')
  await mark(p)
  await p.locator('[data-action="continue"]').waitFor()
  const night = await read(p)
  assert.ok(night.district.evening.night)
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  console.log(
    'offline files',
    await p.evaluate(async () => {
      const c = await caches.open((await caches.keys())[0])
      return (await c.keys()).length
    }),
  )
  // Seed a pose by one of the fireflies in the actual saved night. Catch, export and resume through the UI.
  const fly = night.district.evening.night.flies.find((f) => f.c === 2)
  Object.assign(night.district.p, { x: fly.x, z: fly.z, prevX: fly.x, prevZ: fly.z, wet: 0 })
  const body = JSON.stringify(night)
  await p.close()
  p = await open()
  await p.evaluate(
    (save) => localStorage.setItem('jonaki.khulna.run.a', save),
    JSON.stringify({ body, v: 1, n: 400, sum: hash(body) }),
  )
  await p.reload()
  await click(p, 'resume')
  await playing(p)
  assert.equal((await read(p)).district.p.x, fly.x)
  await p.keyboard.down('e')
  await p.waitForFunction(() => /[1-9]\d*\/16/.test(document.querySelector('.corners').innerText))
  await p.keyboard.up('e')
  await p.keyboard.press('Escape')
  await p.locator('[data-action="continue"]').waitFor()
  const saved = await read(p)
  assert.ok(saved.district.evening.night.jar.n > 0)
  const file = p.waitForEvent('download')
  await click(p, 'export')
  const d = await file
  await click(p, 'share')
  await mark(p)
  const png = p.waitForEvent('download')
  await click(p, 'png')
  const data = readFileSync(await (await png).path())
  assert.equal(data.readUInt32BE(), 0x89504e47)
  console.log('PNG bytes', data.length, 'export bytes', readFileSync(await d.path()).length)
  const fresh = await open(await b.newContext()),
    choose = fresh.waitForEvent('filechooser')
  await click(fresh, 'import')
  await (
    await choose
  ).setFiles({ name: 'jonaki-save.txt', mimeType: 'text/plain', buffer: readFileSync(await d.path()) })
  await fresh.locator('[data-action="resume"]').waitFor()
  assert.deepEqual(await read(fresh), await read(p))
  await fresh.close()
  await p.close()
  await context.setOffline(true)
  const offline = await open()
  await click(offline, 'resume')
  await playing(offline)
  const resumed = await read(offline)
  assert.deepEqual(resumed.district.evening.night.jar, saved.district.evening.night.jar)
  assert.equal(resumed.district.p.x, saved.district.p.x)
  console.log('night after tab close and offline resume', resumed.district.evening.night.jar.n)
  await offline.close()
  const blocked = await b.newContext()
  await blocked.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error('Storage blocked')
    }
  })
  const q = await open(blocked)
  assert.match(await q.locator('body').innerText(), /cannot save/i)
  await click(q, 'new')
  await click(q, 'start')
  await playing(q)
  await q.keyboard.press('e')
  await q.locator('[data-action="dusk"]').waitFor()
  console.log('blocked storage playable, marks, import, export, offline passed', errors)
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
