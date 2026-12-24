// Takes a picture of the phone at every step. Usage: node scripts/shots.mjs <outDir> [url]
import { chromium } from 'playwright-core'
const [out, url = 'http://localhost:5183/'] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome' })
const errors = []
const shot = async (id, name, before) => {
  const p = await b.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1.78 })
  p.on('console', (m) => m.type() === 'error' && errors.push(name + ': ' + m.text())); p.on('pageerror', (e) => errors.push(name + ': ' + e))
  await p.goto(url + '#/' + id); await p.waitForTimeout(500)
  await p.evaluate(() => { const s = document.createElement('style'); s.textContent = '[data-hinted]::after{display:none!important}'; document.head.append(s) })
  if (before) await before(p)
  await p.waitForTimeout(500)
  await p.locator('.glass').screenshot({ path: `${out}/${name}.png` }); await p.close()
}
const nav = (n) => (p) => p.locator('.nav').getByText(n).click()
const end = (p) => p.evaluate(() => document.querySelector('.glass .scroll').scrollTo(0, 9999))
await Promise.all([
  shot('today', '00-What-Happens-Today'), shot('home', 'A1-Home'), shot('home', 'A2-Products', nav('Products')),
  shot('paid', 'A3-Transactions', async (p) => { await p.locator('.glass').getByText('Back to the list').click(); await p.getByLabel('Back').click(); await nav('Transactions')(p) }),
  shot('list', 'B1-Todays-List-0840'), shot('list', 'B1-Todays-List-0840-Scrolled', end), shot('done', 'B2-Todays-List-1030'), shot('done', 'B2-Todays-List-1030-Scrolled', end),
])
await Promise.all([
  shot('review', 'C1-Review-Reminders'),
  shot('send', 'C2-WhatsApp-Dinesh', async (p) => { for (const n of ['Dinesh', 'Verma ji', 'Meena ji']) await p.getByLabel('Send to ' + n).click(); await p.getByText('Bhai thoda tight').waitFor(); }),
  shot('reply', 'D1-Dinesh-Replied'), shot('note', 'D2-Voice-Note-and-Promise'), shot('order', 'E1-New-Order'), shot('offer', 'E2-Offer-Sent'), shot('paid', 'F1-Payment-Received'),
])
await b.close()
console.log(errors.length ? errors.join('\n') : 'no console errors')
