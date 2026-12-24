// Walks every path in a real browser and checks what the phone says. Usage: node scripts/paths.mjs [url]
// ONLY="khata|order" walks just the paths whose name matches.
import { chromium } from 'playwright-core'
const url = process.argv[2] ?? 'http://localhost:5183/'
const b = await chromium.launch({ channel: 'chrome' })
const problems = []
let checks = 0
async function run(name, id, fn, opts = {}) {
  if (process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) return
  const ctx = await b.newContext({ viewport: { width: 1440, height: 940 }, ...opts })
  const p = await ctx.newPage()
  p.setDefaultTimeout(9000)
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(`${name}: console ${m.text()}`))
  p.on('pageerror', (e) => problems.push(`${name}: ${e}`))
  p.on('request', (r) => { if (!r.url().startsWith(url.split('#')[0].replace(/[^/]*$/, '')) && !/^(data|blob):/.test(r.url())) problems.push(`${name}: outside request ${r.url()}`) })
  const g = p.locator('.glass')
  const t = {
    p, g,
    tap: (label, o = {}) => g.getByRole('button', { name: label, exact: false, ...o }).last().click(),
    see: async (text) => { checks++; await g.getByText(text).first().waitFor() },
    not: async (text) => { checks++; if (await g.getByText(text).count()) throw new Error(`should not show ${text}`) },
    rail: (label) => p.locator('.rail').getByRole('button', { name: label }).click(),
    guide: async (text) => { checks++; await p.locator('.rail .steps').getByText(text).first().waitFor() },
    log: async (...want) => { checks++; const l = (await p.locator('.log li').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')); let i = -1; for (const w of want) { const k = l.findIndex((x, n) => n > i && x.includes(w)); if (k < 0) throw new Error(`log has no "${w}" in that place: ${l.slice(-6).join(' / ')}`); i = k } },
    owes: async (v) => { checks++; const x = await p.locator('.dues-num').innerText(); if (x !== v) throw new Error(`owes ${x}, expected ${v}`) },
    sums: async (...v) => { checks++; const x = await g.locator('.split dd').allInnerTexts(); if (x.join() !== v.join()) throw new Error(`sums ${x}, expected ${v}`) },
  }
  try { await p.goto(url + '#/' + id); await fn(t) } catch (e) { problems.push(`${name}: ${String(e).split('\n').slice(0, 3).join(' | ')}`); await p.screenshot({ path: `${process.env.OUT ?? '/tmp'}/fail-${name.replace(/\W+/g, '-')}.png` }) }
  await ctx.close()
}
const toOrder = async ({ tap, see }) => { await see('New order from Dinesh'); await tap('New order from Dinesh'); await see('Van leaves at 10:30') }
const pathA = [
  run('whole story by taps', 'today', async (t) => {
    const { tap, see, sums, owes, p } = t
    await tap('Photograph this page'); await see('Check what AI read'); await tap('₹7,200'); await tap('Add 5 shops'); await tap('GetPaid'); await see('₹1,00,700'); await see('Send a reminder'); await see('Call them'); await see('Decide what to do')
    await tap('Review 3 reminders'); await tap('Continue to WhatsApp')
    for (const n of ['Dinesh', 'Verma ji', 'Meena ji']) await tap('Send to ' + n)
    await see('Bhai thoda tight'); await tap('Back to GetPaid'); await see('Share today’s 3 chats?'); await tap('Share chats')
    await see('No payment date yet'); await see('He last paid on 19 December'); await tap('Call Dinesh'); await see('This call is not recorded'); await tap('End call')
    await tap('Record a voice note'); await see('AI detected a promise'); await tap('Save and send to Dinesh')
    await sums('₹0', '₹12,000', '₹88,700'); await toOrder(t); await sums; await see('₹24,000 less outstanding (62% lower)'); await owes('₹12,000')
    await tap('Approve and send offer'); await see('Dinesh read the offer'); await tap('Back to the list')
    await see('₹6,000 received from Dinesh'); await tap('₹6,000 received from Dinesh'); await see('Payment received'); await owes('₹15,000')
    await tap('Back to the list'); await sums('₹16,200', '₹13,000', '₹71,500'); await see('If he keeps Friday’s promise, he can take more goods next time.')
    await tap('Forget'); await see('Forgotten'); await tap('Undo'); await see('Call Dinesh first next time'); await tap('See how the next list changes'); await see('Saturday’s list'); await see('He gave a date when you called'); await p.keyboard.press('Escape')
    await tap('Back', { exact: true }); await see('₹84,500'); await p.locator('.nav').getByText('Transactions').click(); await see('Meena ji, Annapurna')
  }),
  run('khata photo', 'today', async (t) => {
    const add = t.g.getByRole('button', { name: 'Add 5 shops' }), off = async (want) => { checks++; if (await add.isDisabled() !== want) problems.push(`khata photo: Add should be ${want ? 'off' : 'on'}`) }
    await t.tap('Photograph this page'); await t.see('17 December, page 1 of 16'); await t.see('Is this a 7 or a 1?'); await t.see('75 shops'); await off(true)
    await t.tap('₹1,200'); await t.see('You checked this'); await off(false); checks++; if (!(await t.p.locator('.rail .do').innerText()).includes('₹7,200')) problems.push('khata photo: the guide does not explain ₹1,200')
    await t.tap('Change'); await off(true); await t.tap('₹7,200'); await off(false)
    await t.tap('Back'); await t.see('Before GetPaid'); await t.tap('Photograph this page'); await off(true); await t.tap('₹7,200'); await t.tap('Add 5 shops'); await t.see('₹1,00,700')
    await t.tap('GetPaid'); await t.g.getByRole('tab', { name: /All shops/ }).click(); await t.see('Om Kirana')
  }),
  run('khata photo refresh', 'scan', async (t) => { await t.see('5 shops read'); await t.p.reload(); await t.see('5 shops read'); await t.tap('How the khata is read'); await t.see('It never picks one'); await t.see('Nothing has been trained'); await t.tap('Show what it looks at'); await t.see('In the margin') }),
  run('heard promise', 'note', async (t) => { await t.p.evaluate(() => { location.hash = '#/order' }); await t.see('AI heard a date, Friday. So ask for half of the old bill now, not all.') }),
  run('stop the plan', 'offer', async (t) => {
    const { tap, see, owes, sums, not } = t
    await tap('Stop this plan'); await see('Stop this plan?'); await tap('Stop the plan'); await see('Payment link closed'); await owes('₹12,000')
    await t.p.waitForTimeout(3500); await not('Payment received'); await tap('Back to the list'); await sums('₹10,200', '₹19,000', '₹71,500')
  }),
  run('stop then new plan', 'offer', async (t) => {
    await t.tap('Stop this plan'); await t.tap('Stop the plan'); await t.see('9:15 am'); await t.tap('Make a new plan'); await t.see('Recommended plan'); await t.guide('A new plan'); await t.tap('Approve and send offer'); await t.see('Dinesh read the offer')
    await t.see('9:16 am'); await t.see('9:17 am'); await t.log('9:12 You Approved the plan', '9:15 You Stopped the plan', '9:16 You Approved a new plan')
    await t.rail(/^Pays/); await t.log('9:15 You Stopped the plan', '9:40 Dinesh Paid'); await t.tap('Back to the list'); await t.g.getByRole('button', { name: /New Star/ }).first().click(); await t.see('The van has left with his goods')
  }),
  run('stop the goods', 'paid', async (t) => { await t.tap('Stop the goods'); await t.see('comes off today’s van'); await t.tap('Stop the goods'); await t.see('Loading slip cancelled'); await t.guide('You stop the goods'); await t.owes('₹6,000'); await t.see('₹27,000'); await t.tap('Send the goods after all'); await t.owes('₹15,000'); await t.guide('He pays.'); await t.log('9:45 You Stopped the goods', '9:46 You Sent the goods') }),
  run('not paid', 'offer', async (t) => {
    await t.rail('Doesn’t pay by 10:15'); await t.see('Nothing from Dinesh yet'); await t.tap('Call Dinesh'); await t.guide('Calling Dinesh about the order'); await t.tap('End call'); await t.see('What did Dinesh say?'); await t.g.getByRole('radio', { name: 'He can’t pay today' }).click()
    await t.see('You called at 10:16. He can’t pay today.'); await t.log('10:15 GetPaid Nothing came', '10:16 You Called Dinesh about the order. He can’t pay today')
    await t.tap('Back'); await t.tap('Decide on Dinesh’s order'); await t.tap('Wait for the next van'); await t.see('Nothing ships today'); await t.owes('₹12,000')
  }),
  run('not paid, small load', 'offer', async (t) => { await t.rail('Doesn’t pay by 10:15'); await t.tap(/^Ship ₹/); await t.see('on credit'); await t.tap('Back to the list'); await t.see('What came back') }),
]
await Promise.all(pathA)
await Promise.all([
  run('what if, from the guide', 'today', async (t) => { await t.rail('AI isn’t sure'); await t.see('No promise is saved'); await t.rail('The money doesn’t come'); await t.see('Nothing from Dinesh yet'); await t.see('No goods today'); await t.rail('Start again'); await t.see('Before GetPaid') }),
  run('unclear reply', 'reply', async (t) => {
    await t.rail('Dekhte hain'); await t.see('No promise is saved'); await t.tap('He’s putting it off'); await t.see('Putting it off, no date'); await toOrder(t)
    await t.see('He gave no date. So ask for all of the old bill first.'); await t.owes('₹12,000'); checks++; if (!(await t.p.locator('.rail .say').innerText()).includes('He gave no date')) problems.push('unclear reply: the guide still talks about Friday'); await t.not('Friday'); await t.tap('Approve and send offer'); await t.see('Dinesh read the offer'); await t.not('promise stays'); await t.rail(/^Pays/); await t.see('Payment received'); await t.not('Friday'); await t.owes('₹9,000')
  }),
  run('ship on credit', 'order', async (t) => { await t.tap('Ship all on credit'); await t.see('He would owe ₹39,000'); await t.tap('Ship ₹27,000'); await t.see('Shipping all on credit'); await t.owes('₹39,000') }),
  run('call while waiting', 'offer', async (t) => {
    await t.tap('Call Dinesh'); await t.guide('Calling Dinesh about the order'); await t.tap('End call'); await t.see('What did Dinesh say?'); await t.g.getByRole('radio', { name: 'He’ll pay today' }).click()
    await t.see('You called. He’ll pay today'); await t.log('9:12 You Approved', '9:15 You Called Dinesh about the order. He’ll pay today'); await t.rail(/^Pays/); await t.see('Payment received')
  }),
  run('ship a little and ask for nothing', 'order', async (t) => {
    await t.tap('Change plan'); await t.g.getByRole('radio', { name: 'Nothing today' }).click(); await t.tap('Use this plan'); await t.guide('You ask for nothing now'); await t.tap('Approve and ship ₹3,000')
    await t.guide('₹3,000 of goods goes'); await t.tap('Back to the list'); await t.log('9:10 Dinesh Ordered', '9:12 You Shipped ₹3,000', '9:20 GetPaid Saw Meena')
  }),
  run('another date for the promise', 'note', async (t) => {
    await t.g.getByRole('button', { name: 'Edit' }).first().click(); await t.g.getByRole('radio', { name: /Monday, 18 January/ }).click(); await t.tap('Save promise'); await t.guide('You set the amount and the date'); await t.tap('Save and send to Dinesh')
    await toOrder(t); await t.guide('half on Monday'); await t.see('You saved a date, Monday.'); await t.not('Friday'); await t.rail('Next step'); await t.see('Monday’s promise stays'); await t.rail(/^Pays/); await t.see('Baaki 6,000 Monday ko'); await t.not('Friday')
  }),
  run('arrows keep an edited message', 'review', async (t) => {
    await t.tap('Edit message'); await t.g.getByRole('textbox', { name: 'Message' }).fill('Dinesh bhai, chai par milte hain'); await t.tap('Save message'); await t.rail('Next step'); await t.g.locator('.crumb').waitFor(); checks++
    const v = await t.g.getByLabel('Message').inputValue(); if (v !== 'Dinesh bhai, chai par milte hain') problems.push('arrows keep an edited message: ' + v)
  }),
  run('change plan', 'order', async (t) => {
    for (const [pick, total] of [['₹5,000', null], ['₹12,000', null], ['Nothing today', null], ['₹6,000', '₹15,000']]) {
      await t.tap('Change plan'); await t.g.getByRole('radio', { name: pick }).click(); await t.tap('Use this plan')
      const v = await t.g.locator('.total td').last().innerText(); if (Number(v.replace(/\D/g, '')) > 15000) problems.push(`change plan ${pick}: owes ${v}`); if (total && v !== total) problems.push(`change plan ${pick}: ${v}`)
      await (pick === '₹6,000' ? t.see('Recommended plan') : t.see('Your plan'))
    }
  }),
  run('full old bill paid', 'order', async (t) => { await t.tap('Change plan'); await t.g.getByRole('radio', { name: '₹12,000' }).click(); await t.tap('Use this plan'); await t.tap('Approve and send offer'); await t.rail(/^Pays/); await t.see('₹12,000'); await t.tap('Back to the list'); await t.g.getByRole('tab', { name: /All shops/ }).click(); await t.see('Paid in full today') }),
  run('leave out and edit', 'review', async (t) => {
    await t.g.getByLabel('Language').selectOption('Hindi'); await t.g.getByLabel('Tone').selectOption({ index: 1 })
    await t.tap('Edit message'); const box = t.g.getByRole('textbox', { name: 'Message' }); await box.fill('   '); await t.see('Write something before you save'); if (await t.g.getByRole('button', { name: 'Save message' }).isEnabled()) problems.push('empty message can be saved')
    await box.fill('Namaste Dinesh bhai'); await t.tap('Save message'); await t.see('Namaste Dinesh bhai')
    await t.tap('Leave out'); await t.see('₹24,200 overdue across 2 shops'); await t.tap('Continue to WhatsApp'); await t.tap('Send to Verma ji'); await t.tap('Send to Meena ji'); await t.see('Left out today')
  }),
  run('edit promise', 'note', async (t) => {
    await t.g.getByRole('button', { name: 'Edit' }).first().click(); const a = t.g.getByLabel('Amount'); await a.fill('99999'); await t.see('what he owes'); await a.fill('8000'); await t.g.getByRole('radio', { name: /Saturday|Wednesday/ }).first().click(); await t.tap('Save promise')
    await t.see('₹8,000'); await t.tap('Save only'); await t.sums('₹0', '₹8,000', '₹92,700')
  }),
])
await Promise.all([
  run('refresh and arrows', 'order', async (t) => {
    await t.p.reload(); await t.see('Recommended plan'); await t.p.locator('body').press('ArrowRight'); await t.see('Waiting for Dinesh'); await t.p.locator('body').press('ArrowLeft'); await t.see('Recommended plan')
    await t.rail('Start again'); await t.see('Before GetPaid')
  }),
  run('unknown address', 'nonsense', async (t) => { await t.see('Before GetPaid') }),
  run('list tools', 'list', async (t) => {
    await t.g.getByRole('tab', { name: /All shops/ }).click(); await t.see('₹1,55,000'); await t.tap('Sort'); await t.g.getByRole('radio', { name: 'Largest due' }).click()
    await t.tap('Sort'); await t.g.getByRole('radio', { name: 'Grouped by day' }).click(); await t.see('Reminder on Saturday')
    await t.tap('Sai Provision'); await t.see('Tilak Nagar'); await t.see('left alone today'); await t.p.keyboard.press('Escape')
  }),
  run('home shortcuts', 'home', async (t) => {
    await t.tap('Remind 3'); await t.see('Review reminders'); await t.tap('Back'); await t.see('Send a reminder'); await t.tap('Back')
    await t.tap('Decide 1'); await t.g.getByRole('radio', { name: 'Visit' }).click(); await t.see('Noted'); await t.tap('Back'); await t.see('Decided')
    await t.tap('Call 2'); await t.see('This call is not recorded')
  }),
  run('insights lead to actions', 'list', async (t) => {
    const ins = async () => { await t.g.getByRole('tab', { name: 'Insights' }).click(); await t.see('₹24,000 is more than two months late') }
    await ins(); await t.see('₹74,000'); await t.see('₹57,000'); await t.see('No shop has given a date yet'); await t.tap('See Dinesh’s record'); await t.see('Palasia'); await t.p.keyboard.press('Escape')
    await t.tap('Decide on Shiv Shakti'); await t.g.getByRole('radio', { name: 'Visit' }).click(); await t.see('See Shiv Shakti')
    await t.tap('Call Maa Kripa General'); await t.tap('End call'); await t.g.getByRole('radio', { name: /Will pay on Friday/ }).click(); await t.see('Done so far'); await t.sums('₹0', '₹22,000', '₹78,700'); await ins(); await t.see('₹22,000 has a date'); await t.see('Call Jai Ambe Kirana')
    await t.tap('Review 3 reminders'); await t.see('Review reminders')
  }),
  run('one Dinesh, one morning', 'order', async (t) => {
    await t.see('Dinesh this morning'); await t.see('Monday, 11 January'); await t.see('Promised ₹12,000 for Friday, 15 January'); await t.see('Orders ₹27,000 more for today’s van'); await t.guide('The same Dinesh orders again'); await t.guide('At 8:55 Dinesh promised ₹12,000 for Friday, 15 January. At 9:10 he wants ₹27,000')
    for (const id of ['today', 'scan', 'home', 'list', 'review', 'send', 'reply', 'note', 'order', 'offer', 'paid', 'done', 'insights']) { await t.p.evaluate((x) => { location.hash = '#/' + x }, id); await t.p.waitForTimeout(80); checks++; if (/sankranti/i.test(await t.p.locator('body').innerText())) problems.push(`${id}: names a festival`) }
  }),
  run('filters on today’s list', 'list', async (t) => {
    const pill = (n) => t.g.getByRole('button', { name: n, exact: true }).click()
    await pill('Call 2'); await t.see('Maa Kripa General'); await t.not('Send a reminder'); await t.not('Verma Provision'); await t.see('Review 3 reminders'); await pill('Decide 1'); await t.see('Shiv Shakti Stores'); await t.not('Maa Kripa General'); await pill('All 6'); await t.see('Send a reminder')
    await pill('Remind 3'); await t.tap('Review 3 reminders'); await t.see('Review reminders')
  }),
  run('filters on all shops', 'list', async (t) => {
    await t.g.getByRole('tab', { name: /All shops/ }).click(); const n = async (k) => { checks++; const got = await t.g.locator('.rows > li').count(); if (got !== k) problems.push(`filters: ${got} shops, not ${k}`) }
    const tile = (x) => t.g.locator('.nx', { hasText: x }).click(), pill = (x) => t.g.locator('.kind', { hasText: x }).click()
    await n(14); await tile('Remind'); await t.see('3 shops, ₹36,200 due'); await n(3); await tile('Call'); await t.see('2 shops, ₹40,500 due'); await tile('Decide'); await t.see('1 shop, ₹24,000 due'); await tile('On Saturday'); await t.see('8 shops, ₹54,300 due'); await n(8)
    await pill('Three largest'); await t.see('3 shops, ₹64,500 due'); await pill('Paying slower'); await t.see('2 shops, ₹36,000 due'); await pill('Up to 1 week'); await t.see('8 shops, ₹74,000 due'); await pill('1 to 4 weeks'); await t.see('5 shops, ₹57,000 due'); await pill('Over 2 months'); await t.see('1 shop, ₹24,000 due'); await t.tap('Show all'); await n(14)
    await tile('Call'); await t.tap('Jai Ambe Kirana'); await t.tap('Call Santosh bhai'); await t.see('This call is not recorded'); await t.tap('End call'); await t.see('To do today')
  }),
  run('insights open the shops behind a number', 'done', async (t) => {
    const ins = () => t.g.getByRole('tab', { name: 'Insights' }).click()
    await ins(); await t.see('13 shops owe ₹1,38,800. 46% of it is with three of them.'); await t.see('Reminder on Saturday, 16 January'); await t.see('28 days'); await t.see('41% after a message')
    await t.tap('Has a date'); await t.see('2 shops, ₹20,000 due'); await ins(); await t.tap('Three largest dues'); await t.see('3 shops, ₹64,500 due'); await ins(); await t.tap('1 to 4 weeks'); await t.see('5 shops, ₹57,000 due'); await ins(); await t.tap('No date yet'); await t.see('What came back')
  }),
  run('insights at 10:30', 'done', async (t) => {
    await t.g.getByRole('tab', { name: 'Insights' }).click(); await t.see('₹1,38,800'); await t.see('₹13,000 has a date'); await t.see('₹57,800'); await t.see('₹71,500 has no date')
  }),
  run('every info button', 'list', async (t) => {
    const info = async (label, ...text) => { await t.tap(label); await t.see('Nothing has been trained'); await t.tap('Show what it looks at'); for (const x of text) await t.see(x); await t.see('Nothing has been trained'); await t.p.keyboard.press('Escape') }
    await info('How shops are sorted', 'Eight smaller dues'); await t.tap('What does “pay in parts” mean?'); await t.see('Example: Dinesh owes ₹12,000'); await t.p.keyboard.press('Escape')
    const go = (i) => t.p.evaluate((x) => { location.hash = '#/' + x }, i)
    await go('review'); await info('How reminders are written', 'own payment link'); await go('reply'); await info('How replies are read', 'Dinesh', 'no promise is saved')
    await go('note'); await info('How a promise is found', 'Friday, 15 January'); await go('order'); await info('How this plan is made', 'Use what he said', 'Why half', '₹12,000 on Fri, 15 Jan', 'When a shop orders again before paying', '₹15,000 ceiling was set by hand')
    await go('done'); await info('How it learned this', 'thin proof')
  }),
  run('leaves the chats before he replies', 'review', async (t) => {
    await t.tap('Continue to WhatsApp'); for (const n of ['Dinesh', 'Verma ji', 'Meena ji']) await t.tap('Send to ' + n)
    await t.tap('Back to GetPaid'); await t.see('Share today’s 3 chats?'); await t.tap('Share chats'); await t.see('No payment date yet')
  }),
  run('leaves after one message', 'review', async (t) => {
    await t.tap('Continue to WhatsApp'); await t.tap('Send to Dinesh'); await t.tap('Back to GetPaid'); await t.see('Not sent yet')
    checks++; if (!(await t.p.locator('.rail .do').innerText()).includes('Dinesh is about to reply')) problems.push('leaves after one message: the guide does not say what comes next')
    await t.see('Share this chat?'); await t.tap('Share chats'); await t.see('No payment date yet')
  }),
  run('arrows with no date', 'today', async (t) => {
    await t.rail('AI isn’t sure'); const next = () => t.rail('Next step')
    await next(); await t.see('He gave no date. So ask for all of the old bill first.'); await t.not('Friday'); await next(); await t.see('Waiting for Dinesh to pay'); await t.not('Friday')
    await next(); await t.see('Payment received'); await t.not('Friday'); await t.owes('₹9,000'); await next(); await t.sums('₹22,200', '₹7,000', '₹71,500'); await t.not('Learned today')
    checks++; if (!(await t.p.locator('.rail .say').innerText()).includes('₹22,200')) problems.push('arrows with no date: the guide gives other amounts than the phone')
    for (const x of ['Payment received', 'Waiting for Dinesh to pay', 'Recommended plan', 'No promise is saved']) { await t.rail('Previous step'); await t.see(x); await t.not('Friday') }
  }),
  run('arrows with no payment', 'today', async (t) => {
    await t.rail('The money doesn’t come'); await t.rail('Next step'); await t.sums('₹10,200', '₹19,000', '₹71,500'); await t.owes('₹12,000')
    checks++; if (!(await t.p.locator('.rail .say').innerText()).includes('₹10,200')) problems.push('arrows with no payment: the guide gives other amounts than the phone')
  }),
  run('guide on a call to another shop', 'list', async (t) => {
    await t.tap('Call Maa Kripa General'); await t.see('This call is not recorded'); checks++
    const x = await t.p.locator('.rail .steps').innerText(); if (!/calling maa kripa/i.test(x) || /Dinesh/.test(x)) problems.push('guide on a call to another shop: ' + x.slice(0, 90))
  }),
  run('end of the story', 'done', async (t) => {
    await t.tap('See how the next list changes'); await t.see('He gave a date when you called'); checks++
    if (!(await t.p.locator('.rail .do').innerText()).includes('That is the story')) problems.push('end of the story: the guide does not say so')
  }),
  run('phone strip', 'today', async (t) => {
    const strip = t.p.locator('.strip'); await strip.getByText('scripted demo').waitFor(); await strip.getByRole('button', { name: 'What if' }).click()
    await t.p.locator('.strip-extra').getByRole('button', { name: 'AI isn’t sure' }).click(); await t.see('No promise is saved'); await strip.getByRole('button', { name: 'Next step' }).click(); await t.see('He gave no date. So ask for all')
    await strip.getByRole('button', { name: 'What if' }).click(); await t.p.locator('.strip-extra').getByRole('button', { name: 'The money doesn’t come' }).click(); await t.see('Nothing from Dinesh yet'); checks += 2
  }, { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }),
  run('calls to other shops', 'done', async (t) => {
    await t.tap('Call Maa Kripa'); await t.tap('End call'); await t.g.getByRole('radio', { name: /Will pay on Friday/ }).click(); await t.see('Call Jai Ambe'); await t.sums('₹16,200', '₹35,000', '₹49,500')
    await t.tap('Call Jai Ambe'); await t.tap('End call'); await t.g.getByRole('radio', { name: 'No answer' }).click(); await t.tap('Decide on Shiv Shakti'); await t.g.getByRole('radio', { name: 'Visit' }).click(); await t.see('Visit the shop today')
  }),
  run('small phone story', 'today', async (t) => {
    await t.tap('Photograph this page'); await t.tap('₹7,200'); await t.tap('Add 5 shops'); await t.tap('GetPaid'); await t.tap('Review 3 reminders'); await t.tap('Continue to WhatsApp')
    for (const n of ['Dinesh', 'Verma ji', 'Meena ji']) await t.tap('Send to ' + n)
    await t.see('Bhai thoda tight'); await t.tap('Back to GetPaid'); await t.tap('Share chats'); await t.see('No payment date yet')
  }, { viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true }),
  run('nothing runs off the side', 'today', async (t) => {
    for (const w of [320, 360, 375, 430, 768, 1024, 1280]) for (const id of ['today', 'scan', 'home', 'list', 'review', 'send', 'reply', 'note', 'order', 'offer', 'paid', 'done', 'insights']) {
      await t.p.setViewportSize({ width: w, height: 760 }); await t.p.evaluate((i) => { location.hash = '#/' + i }, id); await t.p.waitForTimeout(90)
      await t.p.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'))
      checks++
      const bad = await t.p.evaluate(() => { const o = []; if (document.documentElement.scrollWidth > innerWidth) o.push('page'); const g = document.querySelector('.glass').getBoundingClientRect(); for (const e of document.querySelectorAll('.app *')) { const r = e.getBoundingClientRect(); if (r.width && r.right > g.right + 1 && e.children.length === 0 && e.textContent.trim() && !e.closest('.kinds,.nx-row')) o.push(e.className + ':' + e.textContent.slice(0, 40)) } return o })
      if (bad.length) problems.push(`${w}px ${id}: ${bad.join('; ')}`)
    }
  }, { reducedMotion: 'reduce' }),
])
await b.close()
console.log(problems.length ? problems.join('\n') : `every path passed, ${checks} checks`)
process.exit(problems.length ? 1 : 0)
