import { describe, expect, it } from 'vitest'
import { GOODS, KHATA, LATER_SHOPS, LOADS, MERCHANT, PAGES_BEFORE, PROMISE_DATES, TODAY_SHOPS, TREND, YESTERDAY, longDate, shortDate } from './data'
import { fullCredit, inr, loadValue, makePlan, suggestedCollect } from './rules'
import { activity, ageing, allDuesCount, completedCount, daysToPay, dineshOwes, expected, laterTotal, reduce, shopsOf, sumDue, thankYou, totals, type Action, type Kind, type State } from './state'
import { STEPS, backward, forward, noDate, stateAt, stepIndex, stepOf, words } from './story'

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)

describe('numbers', () => {
  it('adds up in the morning', () => {
    const t = totals(stateAt('list'))
    expect(t).toEqual({ due: 100700, received: 0, promised: 0, open: 100700 })
    expect(TODAY_SHOPS.ns.due + TODAY_SHOPS.vp.due + TODAY_SHOPS.an.due).toBe(36200)
    expect(sum(LATER_SHOPS.map((x) => x.due))).toBe(54300)
    expect(allDuesCount(stateAt('list'))).toBe(14)
  })
  it('adds up at 10:30', () => {
    const s = stateAt('done')
    expect(totals(s)).toEqual({ due: 100700, received: 16200, promised: 13000, open: 71500 })
    expect(allDuesCount(s)).toBe(13)
    expect(completedCount(s)).toBe(1)
    expect(dineshOwes(s)).toEqual({ old: 6000, goods: 9000 })
  })
  it('gives the plan on the New order screen', () => {
    expect(makePlan(6000)).toEqual({ collect: 6000, ship: 9000, hold: 18000, owes: 15000, oldLeft: 6000 })
    expect(fullCredit().owes).toBe(39000)
    expect(Math.round(((39000 - 15000) / 39000) * 100)).toBe(62)
    expect(suggestedCollect(true)).toBe(6000)
    expect(suggestedCollect(false)).toBe(12000)
  })
  it('sends the same goods with or without a date, and never more for being vague', () => {
    const dated = makePlan(suggestedCollect(true)), vague = makePlan(suggestedCollect(false))
    expect(vague).toEqual({ collect: 12000, ship: 9000, hold: 18000, owes: 9000, oldLeft: 0 })
    expect(vague.ship).toBe(dated.ship)
    expect(vague.collect).toBeGreaterThan(dated.collect)
  })
  it('loads goods worth exactly what ships', () => {
    for (const [value, load] of Object.entries(LOADS)) {
      expect(loadValue(load)).toBe(Number(value))
      load.forEach((q, i) => expect(q).toBeLessThanOrEqual(GOODS[i].ordered))
    }
    for (const c of [0, 5000, 6000, 12000]) expect(LOADS[makePlan(c).ship]).toBeDefined()
  })
  it('keeps money and promises apart when the plan is stopped', () => {
    const s = reduce(reduce(stateAt('offer'), { type: 'set', patch: { offer: 'stopped' } }), { type: 'finish' })
    const t = totals(s)
    expect(t).toEqual({ due: 100700, received: 10200, promised: 19000, open: 71500 })
    expect(dineshOwes(s)).toEqual({ old: 12000, goods: 0 })
  })
  it('matches the charts and lists', () => {
    expect(sum(TREND)).toBe(284500)
    expect(sum(YESTERDAY.map((x) => x.amount))).toBe(58500)
    expect(TREND[5]).toBe(58500)
    expect(sum(KHATA.map((x) => x.due))).toBe(73700)
    expect(inr(100700)).toBe('1,00,700')
  })
  it('opens every step on its own screen', () => {
    for (const st of STEPS) expect(stateAt(st.id).screen).toBe(st.screen)
    expect(stepOf(stateAt('insights'))).toBe('insights')
  })
})

describe('the arrows follow what the viewer chose', () => {
  const walk = (s: State) => { const seen: State[] = [s]; for (let i = stepIndex(s); i < STEPS.length - 1;) { const n = forward(seen[seen.length - 1], i); seen.push(n); i = stepIndex(n); if (seen.length > 20) throw new Error('the arrows go round in circles') } return seen }
  it('with a date', () => {
    const w = walk(stateAt('today'))
    expect(w.map(stepOf)).toEqual(STEPS.map((x) => x.id))
    expect(totals(w[w.length - 1])).toEqual({ due: 100700, received: 16200, promised: 13000, open: 71500 })
  })
  it('with no date, nobody invents a promise', () => {
    const w = walk(stateAt('reply', true))
    expect(w.map(stepOf)).toEqual(['reply', 'order', 'offer', 'paid', 'done'])
    for (const s of w) { expect(noDate(s)).toBe(true); expect(s.promise).toBeNull(); expect(s.collect).toBe(12000) }
    expect(dineshOwes(w[3])).toEqual({ old: 0, goods: 9000 })
    expect(totals(w[4])).toEqual({ due: 100700, received: 22200, promised: 7000, open: 71500 })
    expect(words(w[4], STEPS[STEPS.length - 1]).say[0]).toContain('₹22,200')
    expect(stepOf(backward(w[1], stepIndex(w[1])))).toBe('reply')
    expect(noDate(backward(w[1], stepIndex(w[1])))).toBe(true)
  })
  it('with no payment, nothing ships and nothing is counted as paid', () => {
    const w = walk(reduce(stateAt('offer'), { type: 'noPay' }))
    expect(w.map(stepOf)).toEqual(['offer', 'done'])
    expect(dineshOwes(w[1])).toEqual({ old: 12000, goods: 0 })
    expect(totals(w[1])).toEqual({ due: 100700, received: 10200, promised: 19000, open: 71500 })
  })
})

describe('overdue money by age', () => {
  it('adds up to every shop in the morning', () => {
    const a = ageing(stateAt('list'))
    expect(a.shops).toBe(14); expect(a.due).toBe(155000)
    expect(a.bands.map((x) => x.due)).toEqual([74000, 57000, 0, 24000])
  })
  it('drops what was paid by 10:30, and dates match the promises', () => {
    const s = stateAt('done')
    expect(ageing(s).due).toBe(155000 - 16200)
    expect(expected(s).reduce((n, x) => n + x.amount, 0)).toBe(totals(s).promised)
  })
  it('puts the same shops, amounts and dates on the khata page as in the app', () => {
    const inApp = [TODAY_SHOPS.mk, TODAY_SHOPS.ja, TODAY_SHOPS.vp, TODAY_SHOPS.ns, LATER_SHOPS.find((x) => x.name === 'Om Kirana')!]
    KHATA.forEach((k, i) => {
      expect(k.due).toBe(inApp[i].due)
      const [day, month] = k.bill.split('/').map(Number)
      // Today is 11 January and bills are due after 21 days.
      expect((Date.UTC(2027, 0, 11) - Date.UTC(2026, month - 1, day)) / 864e5 - 21).toBe(inApp[i].daysLate)
    })
    // Sixteen pages of five shops cover everyone who buys on credit.
    expect(KHATA.length + PAGES_BEFORE.shops).toBe(MERCHANT.shops)
    expect((PAGES_BEFORE.pages + 1) * KHATA.length).toBe(MERCHANT.shops)
  })
})

const act = (s: State, ...a: Action[]) => a.reduce(reduce, s)
const step = (id: string) => STEPS.find((x) => x.id === id)!
const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
const lines = (s: State) => activity(s).map((x) => `${x.time} ${x.text}`)

describe('the clock only moves forward', () => {
  it('when the owner stops a plan and makes a new one', () => {
    const stopped = act(stateAt('offer'), { type: 'stop' })
    expect(stopped.clock).toBe('9:15')
    const again = act(stopped, { type: 'replan' }, { type: 'approve' }, { type: 'readOffer' })
    expect([again.clock, again.offer]).toEqual(['9:17', 'read'])
    expect(lines(again).slice(-3)).toEqual(['9:12 Approved the plan and its offer', '9:15 Stopped the plan', '9:16 Approved a new plan and its offer'])
    expect(words(act(stopped, { type: 'replan' }), step('order')).title).toBe('A new plan')
    expect(lines(act(again, { type: 'pay' }))).toContain('9:15 Stopped the plan')
  })
  it('on any path a viewer can take', () => {
    // A small fixed random generator, so a failure can be repeated.
    let seed = 7; const pick = <T,>(a: T[]) => { seed = (seed * 1103515245 + 12345) % 2147483648; return a[seed % a.length] }
    const next = (s: State): Action[] => [
      { type: 'toList' }, { type: 'meena' }, { type: 'finish' },
      ...(s.screen === 'chat' ? [{ type: 'send' } as Action, { type: 'reply' } as Action] : []),
      ...(s.replied && !s.chatShared ? [{ type: 'share' } as Action] : []),
      ...(s.chatShared && !s.promiseSaved && s.offer === 'none' ? [{ type: 'endCall' } as Action, { type: 'savePromise', send: true } as Action, { type: 'noPromise', read: 'later' } as Action] : []),
      ...(s.promiseSaved || s.dineshRead ? [{ type: 'verma' } as Action, { type: 'order' } as Action] : []),
      ...(s.orderIn && s.offer === 'none' ? [...(s.collect ? [{ type: 'approve' } as Action] : []), { type: 'ship', offer: 'credit' } as Action, { type: 'ship', offer: 'shipped-small' } as Action, { type: 'set', patch: { collect: pick([0, 5000, 6000, 12000]) } } as Action] : []),
      ...(s.offer === 'sent' || s.offer === 'read' ? [{ type: 'readOffer' } as Action, { type: 'stop' } as Action, { type: 'endCall' } as Action, { type: 'pay' } as Action, { type: 'paidQuietly' } as Action, { type: 'noPay' } as Action] : []),
      ...(s.offer === 'stopped' && s.clock !== '10:30' ? [{ type: 'replan' } as Action] : []),
      ...(s.offer === 'unpaid' ? [{ type: 'endCall' } as Action, { type: 'orderSaid', said: 'No answer' } as Action, { type: 'decide', offer: 'next-van' } as Action, { type: 'decide', offer: 'shipped-small' } as Action] : []),
      ...(s.offer === 'paid' ? [{ type: 'goods', stop: !s.goodsStopped } as Action] : []),
    ]
    for (let n = 0; n < 4000; n++) {
      let s = pick([stateAt('send'), stateAt('reply'), stateAt('reply', true), stateAt('order'), stateAt('order', true), stateAt('offer')])
      for (let k = 0; k < 14; k++) {
        const a = pick(next(s)), was = s
        s = reduce(s, a)
        const tag = `${n}.${k} ${a.type} after ${was.offer}`
        expect(mins(s.clock), tag).toBeGreaterThanOrEqual(mins(was.clock))
        const log = activity(s).filter((x) => x.time.includes(':')).map((x) => mins(x.time))
        expect(log, tag).toEqual([...log].sort((x, y) => x - y))
        expect(Math.max(...log), tag).toBeLessThanOrEqual(mins(s.clock))
        // What the owner did never disappears from the log.
        if (was.offer === 'read' && a.type === 'stop') expect(lines(s), tag).toContain(`${s.clock} Stopped the plan`)
        expect(words(s, STEPS[Math.max(0, stepIndex(s))]).say.join(' '), tag).not.toMatch(/undefined|NaN|null/)
      }
    }
  })
  it('names real weekdays for every date it offers', () => {
    for (const p of PROMISE_DATES) expect(new Date(`${p.date} 2027 12:00 UTC`).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' })).toBe(p.day)
  })
})

describe('the guide says what the owner chose', () => {
  const monday = { amount: 12000, ...PROMISE_DATES[3] }
  it('another date for the promise', () => {
    const s = forward({ ...stateAt('note'), promise: monday }, stepIndex(stateAt('note')))
    expect(s.promise!.day).toBe('Monday')
    expect(words(s, step('order')).say[1]).toBe('GetPaid asks for half now, half on Monday.')
    const small = { ...s, promise: { ...monday, amount: 3000 } }
    expect(words(small, step('order')).say[1]).toBe('GetPaid asks for half now. He promised ₹3,000 for Monday.')
    expect(thankYou(small)).toContain('Baaki 3,000 Monday ko')
  })
  it('another plan, which the arrows keep', () => {
    const s = act(stateAt('order'), { type: 'set', patch: { collect: 5000 } }), i = stepIndex(s)
    expect(words(s, step('order')).say[0]).toBe('You ask for ₹5,000 now, and ship ₹8,000.')
    expect(forward(s, i).collect).toBe(5000)
    expect(dineshOwes(forward(forward(s, i), i + 1))).toEqual({ old: 7000, goods: 8000 })
    const none = act(stateAt('order'), { type: 'set', patch: { collect: 0 } })
    expect(words(none, step('order')).say[0]).toBe('You ask for nothing now, and ship ₹3,000 on credit.')
    expect(forward(none, i).offer).toBe('shipped-small')
  })
  it('goods stopped after the payment', () => {
    const s = act(stateAt('paid'), { type: 'goods', stop: true })
    expect(words(s, step('paid')).say[0]).toContain('You stop the goods')
    expect(lines(act(s, { type: 'goods', stop: false }))).toEqual(expect.arrayContaining(['9:45 Stopped the goods', '9:46 Sent the goods after all']))
  })
  it('a call about the order, not the first one', () => {
    const s = act(stateAt('offer'), { type: 'noPay' }, { type: 'set', patch: { callWith: 'ns' } }, { type: 'go', screen: 'call' })
    expect(stepOf(s)).toBe('offer')
    expect(words(s, step('offer')).title).toBe('Calling Dinesh about the order')
    const after = act(s, { type: 'endCall' }, { type: 'orderSaid', said: 'He can’t pay today' })
    expect([after.screen, after.clock]).toEqual(['unpaid', '10:16'])
    expect(lines(after)).toContain('10:16 Called Dinesh about the order. He can’t pay today')
    expect(act(after, { type: 'decide', offer: 'next-van' }).clock).toBe('10:17')
  })
  it('the arrows reach the same place as the links on the usual path', () => {
    for (let i = 0; i < STEPS.length - 1; i++) expect(forward(stateAt(STEPS[i].id), i)).toEqual(stateAt(STEPS[i + 1].id))
  })
})

describe('filters and the Insights summary', () => {
  const kinds: Kind[] = ['remind', 'call', 'decide', 'dated', 'wait', 'later'], bands: Kind[] = ['b0', 'b1', 'b2', 'b3']
  it('puts every late shop in one kind and one band, at every step, plain or vague', () => {
    for (const vague of [false, true]) for (const x of STEPS) {
      const s = stateAt(x.id, vague), all = ageing(s)
      for (const set of [kinds, bands]) { const l = set.flatMap((k) => shopsOf(s, k)); expect(l.length).toBe(all.shops); expect(sumDue(l)).toBe(all.due) }
    }
  })
  it('splits all late money into dated, no date and Saturday', () => {
    for (const x of STEPS) { const s = stateAt(x.id), t = totals(s); expect(t.promised + t.open + laterTotal()).toBe(ageing(s).due) }
  })
  it('writes each date with the right day', () => {
    expect([longDate('17 December'), longDate('11 January'), longDate('13 January'), shortDate('15 January'), longDate('16 January')]).toEqual(['Thursday, 17 December', 'Monday, 11 January', 'Wednesday, 13 January', 'Fri, 15 Jan', 'Saturday, 16 January'])
    for (const p of PROMISE_DATES) expect(longDate(p.date)).toBe(`${p.day}, ${p.date}`)
  })
  it('works out the average days to pay from the shops’ own records', () => { expect([daysToPay(0), daysToPay(3)]).toEqual([23, 28]) })
  it('clears a filter when the owner comes back to the list', () => { const s = { ...stateAt('order'), kind: 'call' as const }; expect(reduce(s, { type: 'toList' }).kind).toBe('all') })
})
