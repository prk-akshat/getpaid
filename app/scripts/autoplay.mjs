// Presses "Play the story" and waits for the end. Takes about 90 seconds. Usage: node scripts/autoplay.mjs [url]
import { chromium } from 'playwright-core'
const b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []; p.on('pageerror', (e) => errors.push(String(e)))
await p.goto(process.argv[2] ?? 'http://localhost:5183/'); const t0 = Date.now()
await p.getByRole('button', { name: 'Play the story' }).click()
let last = ''
while (Date.now() - t0 < 170000) { const h = await p.evaluate(() => location.hash); if (h !== last) { console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', h); last = h } if (await p.getByRole('button', { name: 'Play the story' }).count()) break; await p.waitForTimeout(300) }
console.log(`stopped at ${last} after ${((Date.now() - t0) / 1000).toFixed(0)}s`, await p.locator('.split dd').allInnerTexts(), errors)
await b.close(); process.exit(last === '#/done' && !errors.length ? 0 : 1)
