import {
  ATTENTION_SHOPS, CONTACT, DEFAULT_TONE, KHATA, LATER_SHOPS, MSG_SHOPS, NEW_STAR, PAST, PROMISE_DATES, SET_UP, TODAY_SHOPS, VERMA_PROMISE, draftText, longDate,
  type AttentionId, type Lang, type MsgShopId, type Tone,
} from './data'
import { makePlan, rs, suggestedCollect } from './rules'

export type Screen =
  | 'today' | 'scan' | 'home' | 'products' | 'transactions' | 'storefront'
  | 'list' | 'review' | 'chat' | 'reply' | 'call' | 'note' | 'order' | 'offer' | 'unpaid' | 'paid'

export type ListTab = 'today' | 'insights' | 'all'
/** What happens next with a shop. Every late shop is in exactly one of these. */
export type Next = 'remind' | 'call' | 'decide' | 'dated' | 'wait' | 'later'
/** The list shows everything, one kind of next step, or shops picked by how late, how slow or how large. */
export type Kind = 'all' | Next | 'back' | 'b0' | 'b1' | 'b2' | 'b3' | 'slow' | 'top'
export interface Draft { tone: Tone; lang: Lang; text: string; leftOut: boolean }
export interface PromiseMade { amount: number; day: string; date: string; next: string }
export type OfferStatus = 'none' | 'sent' | 'read' | 'paid' | 'stopped' | 'unpaid' | 'credit' | 'shipped-small' | 'next-van'

export interface State {
  screen: Screen
  back: Screen[]
  /** What the owner says the unclear khata figure is. */
  khataFix: number | null
  clock: string
  /** When things really happened, where that differs from the usual day. */
  times: Partial<Record<Moment, string>>
  sentAt: Partial<Record<MsgShopId, string>>
  drafts: Record<MsgShopId, Draft>
  sent: MsgShopId[]
  chat: MsgShopId
  replyKind: 'tight' | 'unclear'
  replied: boolean
  /** The owner chooses to share today's chats. GetPaid reads nothing before that. */
  chatShared: boolean
  remindersPaused: boolean
  callWith: 'ns' | AttentionId
  called: boolean
  note: 'ready' | 'recording' | 'done'
  promise: PromiseMade | null
  /** The owner typed or changed the promise, so AI did not hear it. */
  promiseTyped: boolean
  promiseSaved: boolean
  promiseMsg: string | null
  promiseSent: boolean
  dineshRead: 'soon' | 'later' | null
  vermaPromised: boolean
  meenaPaid: boolean
  orderIn: boolean
  collect: number
  offerMsg: string | null
  offer: OfferStatus
  /** Plans the owner sent and then stopped. */
  stops: { offered: string; stopped: string; collect: number; text: string }[]
  /** Calls to Dinesh about the order, and what the owner noted after each. */
  orderCalls: { at: string; said: string | null }[]
  goodsStopped: boolean
  /** The owner stopped the goods, or let them go after all. */
  goodsLog: LogLine[]
  outcome: Partial<Record<AttentionId, { kind: 'promise'; p: PromiseMade } | { kind: 'note'; text: string }>>
  lesson: string | null
  listTab: ListTab
  /** Which kind of shop the list is showing. */
  kind: Kind
  /** The owner has seen how the next list changes, which ends the story. */
  nextSeen: boolean
  /** The message to open first on the review screen. */
  focus: MsgShopId | null
  /** Anything the owner types in a chat. */
  extra: { shop: MsgShopId; text: string; time: string }[]
}

/** When each thing happens on a usual run of the story. */
const USUAL = {
  sent: '8:41', replied: '8:50', shared: '8:50', called: '8:52', heard: '8:55', saved: '8:55', verma: '9:05', order: '9:10', offer: '9:12', read: '9:14',
  stopped: '9:15', meena: '9:20', paid: '9:40', thanked: '9:41', goods: '9:45', asked: '10:15', decided: '10:16',
} as const
export type Moment = keyof typeof USUAL
/** The van leaves and the story ends. */
export const END = '10:30'
const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
export const hm = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
export const before = (t: string, by: number) => hm(mins(t) - by)
/** The usual time. If the day is already past it, `gap` minutes after the last thing. So the clock never goes back. */
const when = (s: State, k: Moment, gap = 0) => (s.clock === END ? END : hm(Math.min(mins(END) - 1, Math.max(mins(USUAL[k]), mins(s.clock) + gap))))
const mark = (s: State, k: Moment, gap = 0): State => { const t = when(s, k, gap); return { ...s, clock: t, times: { ...s.times, [k]: t } } }
/** The time a moment had, for every screen and for the work log. */
export const at = (s: State, k: Moment): string => s.times[k] ?? USUAL[k]
export const latest = (a: string, b: string) => (mins(a) > mins(b) ? a : b)

const FRIDAY = PROMISE_DATES[1]
export const fridayPromise = (): PromiseMade => ({ amount: NEW_STAR.owes, ...FRIDAY })

const draft = (id: MsgShopId): Draft => ({ tone: DEFAULT_TONE[id], lang: 'Hinglish', text: draftText(id, DEFAULT_TONE[id], 'Hinglish'), leftOut: false })

export const initial: State = {
  screen: 'today', back: [], khataFix: null, clock: '7:30', times: {}, sentAt: {},
  drafts: { ns: draft('ns'), vp: draft('vp'), an: draft('an') },
  sent: [], chat: 'ns', replyKind: 'tight', replied: false, chatShared: false, remindersPaused: false,
  callWith: 'ns', called: false, note: 'ready', promise: null, promiseTyped: false, promiseSaved: false, promiseMsg: null, promiseSent: false, dineshRead: null,
  vermaPromised: false, meenaPaid: false, orderIn: false, collect: 6000, offerMsg: null, offer: 'none', stops: [], orderCalls: [], goodsStopped: false, goodsLog: [],
  outcome: {}, lesson: 'Call Dinesh first next time', listTab: 'today', kind: 'all', nextSeen: false, focus: null, extra: [],
}

export type Action =
  | { type: 'go'; screen: Screen; replace?: boolean }
  | { type: 'back' }
  | { type: 'tab'; screen: Screen }
  | { type: 'set'; patch: Partial<State> }
  | { type: 'draft'; id: MsgShopId; patch: Partial<Draft> }
  | { type: 'load'; state: State }
  | { type: 'openChats' }
  | { type: 'send' }
  | { type: 'reply' }
  | { type: 'share' }
  | { type: 'endCall' }
  | { type: 'orderSaid'; said: string }
  | { type: 'savePromise'; send: boolean }
  | { type: 'noPromise'; read: 'soon' | 'later' }
  | { type: 'verma' }
  | { type: 'order' }
  | { type: 'approve' }
  | { type: 'readOffer' }
  | { type: 'ship'; offer: 'shipped-small' | 'credit' }
  | { type: 'stop' }
  | { type: 'replan' }
  | { type: 'pay' }
  | { type: 'meena' }
  | { type: 'paidQuietly' }
  | { type: 'noPay' }
  | { type: 'decide'; offer: 'shipped-small' | 'next-van' }
  | { type: 'goods'; stop: boolean }
  | { type: 'finish'; offer?: OfferStatus }
  | { type: 'toList' }

export const nextUnsent = (s: State) => MSG_SHOPS.find((id) => !s.sent.includes(id) && !s.drafts[id].leftOut)

/** Meena ji pays if she was asked, and only once. */
const meenaPays = (s: State): State => (s.sent.includes('an') && !s.meenaPaid ? mark({ ...s, meenaPaid: true }, 'meena', 1) : s)
const dineshPays = (s: State): State => mark(mark({ ...meenaPays(s), offer: 'paid' }, 'paid', 1), 'thanked', 1)

/** Arriving at the list, or reaching the end of the story, shows everything. Going back keeps the filter. */
export function reduce(s: State, a: Action): State {
  const n = act(s, a)
  return n.kind !== 'all' && a.type !== 'load' && a.type !== 'back' && (a.type === 'finish' || (n.screen === 'list' && s.screen !== 'list')) ? { ...n, kind: 'all' } : n
}

function act(s: State, a: Action): State {
  switch (a.type) {
    case 'go': return s.screen === a.screen ? s : { ...s, screen: a.screen, back: a.replace ? s.back : [...s.back, s.screen] }
    case 'back': {
      const back = [...s.back]
      return { ...s, screen: back.pop() ?? 'home', back }
    }
    // The khata goes in on 17 December. The list is opened on 11 January.
    case 'tab': return { ...s, screen: a.screen, back: [], clock: s.screen === 'scan' ? '8:40' : s.clock }
    case 'set': return { ...s, ...a.patch }
    case 'draft': return { ...s, drafts: { ...s.drafts, [a.id]: { ...s.drafts[a.id], ...a.patch } } }
    case 'load': return a.state
    case 'openChats': return { ...s, chat: nextUnsent(s) ?? 'ns', screen: 'chat', back: ['home', 'list'] }
    case 'send': {
      if (s.sent.includes(s.chat)) return s
      const t = when(s, 'sent')
      return { ...s, sent: [...s.sent, s.chat], sentAt: { ...s.sentAt, [s.chat]: t }, clock: t }
    }
    case 'reply': return mark({ ...s, chat: 'ns', replied: true }, 'replied')
    case 'share': return mark({ ...s, chatShared: true, remindersPaused: true, screen: 'reply', back: ['home', 'list'] }, 'shared')
    case 'endCall': {
      if (s.callWith !== 'ns') return { ...s, screen: 'list', listTab: 'today', back: ['home'] }
      // A second call to Dinesh, about the order, goes back to where it started.
      if (s.offer !== 'none') {
        const t = s.clock === END ? END : hm(Math.min(mins(END) - 1, mins(s.clock) + 1))
        return { ...s, screen: s.back[s.back.length - 1] ?? 'list', back: s.back.slice(0, -1), clock: t, orderCalls: [...s.orderCalls, { at: t, said: null }] }
      }
      return mark({ ...mark(s, 'called', 1), called: true, screen: 'note', back: ['home', 'list', 'reply'] }, 'heard', 3)
    }
    // The note after the call: the last call is the one the owner has just made.
    case 'orderSaid': return { ...s, orderCalls: s.orderCalls.map((c, i) => (i === s.orderCalls.length - 1 ? { ...c, said: a.said } : c)) }
    case 'savePromise':
      return mark({ ...s, promise: s.promise ?? fridayPromise(), promiseSaved: true, promiseSent: a.send, remindersPaused: true, collect: suggestedCollect(true), screen: 'list', listTab: 'today', back: ['home'] }, 'saved')
    case 'noPromise': return { ...s, dineshRead: a.read, promise: null, promiseSaved: false, collect: suggestedCollect(false), screen: 'list', listTab: 'today', back: ['home'], clock: when(s, 'saved') }
    case 'verma': return s.sent.includes('vp') ? mark({ ...s, vermaPromised: true }, 'verma', 1) : s
    case 'order': return mark({ ...s, orderIn: true }, 'order', 1)
    case 'approve': return mark({ ...s, offer: 'sent', screen: 'offer', back: ['home', 'list'] }, 'offer', 1)
    case 'readOffer': return s.offer === 'sent' ? mark({ ...s, offer: 'read' }, 'read', 1) : s
    // A small load on credit means nothing was asked for first.
    case 'ship': return mark({ ...s, offer: a.offer, collect: a.offer === 'shipped-small' ? 0 : s.collect, screen: 'offer', back: ['home', 'list'] }, 'offer', 1)
    case 'stop': {
      const n = mark({ ...s, offer: 'stopped' }, 'stopped', 1)
      return { ...n, stops: [...s.stops, { offered: at(s, 'offer'), stopped: n.clock, collect: s.collect, text: offerMessage(s) }] }
    }
    case 'replan': return { ...s, offer: 'none', screen: 'order', back: ['home', 'list'] }
    case 'pay': return { ...dineshPays(s), screen: 'paid', back: ['home', 'list'] }
    case 'meena': return meenaPays(s)
    case 'paidQuietly': return dineshPays(s)
    case 'noPay': return mark({ ...meenaPays(s), offer: 'unpaid', screen: 'unpaid', back: ['home', 'list'] }, 'asked', 1)
    case 'decide': return mark({ ...s, offer: a.offer, screen: 'offer' }, 'decided', 1)
    case 'goods': {
      const n = mark({ ...s, goodsStopped: a.stop }, 'goods', 1)
      return { ...n, goodsLog: [...s.goodsLog, { time: n.clock, who: 'You', text: a.stop ? 'Stopped the goods' : 'Sent the goods after all' }] }
    }
    case 'finish': return { ...meenaPays(s), ...(a.offer ? { offer: a.offer } : {}), screen: 'list', listTab: 'today', back: ['home'], clock: END }
    case 'toList': return { ...s, screen: 'list', listTab: 'today', back: ['home'] }
  }
}

// ---------- Everything below is worked out from the state, so every screen agrees ----------

export const dineshPaid = (s: State) => (s.offer === 'paid' ? s.collect : 0)
export const dineshPromised = (s: State) => (s.promiseSaved && s.promise ? Math.min(s.promise.amount, NEW_STAR.owes - dineshPaid(s)) : 0)

export function totals(s: State) {
  const due = Object.values(TODAY_SHOPS).reduce((n, x) => n + x.due, 0)
  const received = dineshPaid(s) + (s.meenaPaid ? TODAY_SHOPS.an.due : 0)
  const others = Object.values(s.outcome).reduce((n, o) => n + (o?.kind === 'promise' ? o.p.amount : 0), 0)
  const promised = dineshPromised(s) + (s.vermaPromised ? VERMA_PROMISE : 0) + others
  return { due, received, promised, open: due - received - promised }
}

export const isCompleted = (s: State, id: string) => (id === 'an' && s.meenaPaid) || (id === 'ns' && dineshPaid(s) >= NEW_STAR.owes)
export const completedCount = (s: State) => ['an', 'ns'].filter((id) => isCompleted(s, id)).length
export const allDuesCount = (s: State) => Object.keys(TODAY_SHOPS).length + LATER_SHOPS.length - completedCount(s)
export const readyIds = (s: State) => MSG_SHOPS.filter((id) => !s.sent.includes(id))
/** How late a due is, in the four bands Insights uses. */
export const BANDS = [['Up to 1 week', 1, 7], ['1 to 4 weeks', 8, 30], ['1 to 2 months', 31, 60], ['Over 2 months', 61, 999]] as const

export interface Late { id: string; initials: string; name: string; due: number; daysLate: number; next: Next }
/** Every shop that still owes, with what is left and what happens next. */
export function lateShops(s: State): Late[] {
  const next = (id: string): Next => {
    if (id === 'ns' || id === 'vp' || id === 'an') return !s.sent.includes(id) ? 'remind' : (id === 'ns' && dineshPromised(s) > 0) || (id === 'vp' && s.vermaPromised) ? 'dated' : 'wait'
    const o = s.outcome[id as AttentionId]
    return o ? (o.kind === 'promise' ? 'dated' : 'wait') : id === 'ss' ? 'decide' : 'call'
  }
  return [
    ...Object.values(TODAY_SHOPS).filter((x) => !isCompleted(s, x.id)).map((x) => ({ id: x.id, initials: x.initials, name: x.name, daysLate: x.daysLate, due: x.id === 'ns' ? x.due - dineshPaid(s) : x.due, next: next(x.id) })),
    ...LATER_SHOPS.map((x) => ({ ...x, next: 'later' as const })),
  ]
}
export const sumDue = (l: { due: number }[]) => l.reduce((n, x) => n + x.due, 0)
/** Takes ten days or more longer to pay than four bills ago. */
export const slower = (id: string) => PAST[id].days[3] - PAST[id].days[0] > 9
export const largest = (s: State) => [...lateShops(s)].sort((a, b) => b.due - a.due).slice(0, 3)
/** The shops one filter shows. */
export function shopsOf(s: State, k: Kind): Late[] {
  const l = lateShops(s)
  if (k === 'all' || k === 'back') return l
  if (k === 'slow') return l.filter((x) => slower(x.id))
  if (k === 'top') return largest(s)
  const b = BANDS[['b0', 'b1', 'b2', 'b3'].indexOf(k)]
  return b ? l.filter((x) => x.daysLate >= b[1] && x.daysLate <= b[2]) : l.filter((x) => x.next === k)
}
/** Average days the late shops took to pay, on their latest bill and four bills ago. */
export const daysToPay = (i: 0 | 3) => { const p = Object.values(PAST); return Math.round(p.reduce((n, x) => n + x.days[i], 0) / p.length) }

/** Overdue money at all 14 shops right now, oldest last. */
export function ageing(s: State) {
  const all = [
    ...Object.values(TODAY_SHOPS).map((x) => ({ id: x.id, days: x.daysLate, due: x.id === 'ns' ? x.due - dineshPaid(s) : x.id === 'an' && s.meenaPaid ? 0 : x.due })),
    ...LATER_SHOPS.map((x) => ({ id: x.id, days: x.daysLate, due: x.due })),
  ].filter((x) => x.due > 0)
  const band = (label: string, from: number, to: number) => { const a = all.filter((x) => x.days >= from && x.days <= to); return { label, shops: a.length, due: a.reduce((n, x) => n + x.due, 0) } }
  return { shops: all.length, due: all.reduce((n, x) => n + x.due, 0), bands: BANDS.map(([label, from, to]) => band(label, from, to)) }
}

/** Money with a date on it. */
export function expected(s: State) {
  const l: { id: string; name: string; day: string; date: string; amount: number }[] = []
  if (s.vermaPromised) l.push({ id: 'vp', name: 'Verma Provision', day: 'Wednesday', date: '13 January', amount: VERMA_PROMISE })
  if (s.promise && dineshPromised(s) > 0) l.push({ id: 'ns', name: 'New Star', day: s.promise.day, date: s.promise.date, amount: dineshPromised(s) })
  for (const id of ATTENTION_SHOPS) { const o = s.outcome[id]; if (o?.kind === 'promise') l.push({ id, name: TODAY_SHOPS[id].name, day: o.p.day, date: o.p.date, amount: o.p.amount }) }
  return l.sort((a, b) => parseInt(a.date) - parseInt(b.date))
}

export const attentionTotal = () => ATTENTION_SHOPS.reduce((n, id) => n + TODAY_SHOPS[id].due, 0)
export const laterTotal = () => LATER_SHOPS.reduce((n, x) => n + x.due, 0)

/** What Dinesh owes in all, old bill plus today's goods. */
export function dineshOwes(s: State) {
  const old = NEW_STAR.owes - dineshPaid(s)
  if (s.goodsStopped) return { old, goods: 0 }
  if (s.offer === 'paid') return { old, goods: makePlan(s.collect).ship }
  if (s.offer === 'credit') return { old, goods: NEW_STAR.order }
  if (s.offer === 'shipped-small') return { old, goods: makePlan(0).ship }
  return { old, goods: 0 }
}

export const promiseMessage = (s: State) => {
  const p = s.promise ?? fridayPromise()
  return s.promiseMsg ?? `Dinesh bhai, jaise phone par baat hui, ${rs(p.amount)} ${p.day}, ${p.date} ko bhej dena. Dhanyavaad!`
}

export const offerMessage = (s: State) => {
  if (s.offerMsg) return s.offerMsg
  const p = makePlan(s.collect)
  const n = (x: number) => rs(x).slice(1)
  if (s.collect === 0) return `Dinesh bhai, order mil gaya. ${n(p.ship)} ka maal aaj nikal deta hoon, baaki purana hisaab hone par.`
  if (!s.promiseSaved) return `Dinesh bhai, order mil gaya. Pehle purana ${n(s.collect)} clear kar do, to ${n(p.ship)} ka maal aaj hi nikal deta hoon.`
  return `Dinesh bhai, order mil gaya. ${s.promise!.day} ki baat pakki hai. Aaj ${n(s.collect)} ho jaye to ${n(p.ship)} ka maal abhi nikal deta hoon.`
}

export const thankYou = (s: State) => {
  const p = makePlan(s.collect)
  const n = (x: number) => rs(x).slice(1)
  const rest = p.oldLeft === 0 ? '' : s.promiseSaved && s.promise ? ` Baaki ${n(Math.min(p.oldLeft, s.promise.amount))} ${s.promise.day} ko.` : ` Baaki ${n(p.oldLeft)} bhi jaldi bhej dena.`
  return `Dinesh bhai, ${n(s.collect)} mil gaye, dhanyavaad! ${n(p.ship)} ka maal nikal raha hai.${rest}`
}

export const payments = (s: State) => [
  ...(s.offer === 'paid' ? [{ name: 'Dinesh, New Star', amount: s.collect, method: 'UPI', time: `${at(s, 'paid')} am` }] : []),
  ...(s.meenaPaid ? [{ name: 'Meena ji, Annapurna', amount: TODAY_SHOPS.an.due, method: 'UPI', time: `${at(s, 'meena')} am` }] : []),
]

// ---------- Who did what ----------
export interface LogLine { time: string; who: 'You' | 'GetPaid' | 'Dinesh' | 'Verma ji' | 'Meena ji'; text: string }

export function activity(s: State): LogLine[] {
  const l: LogLine[] = []
  if (s.screen === 'today') return l
  l.push({ time: SET_UP.short, who: 'GetPaid', text: `Read ${KHATA.length} shops from a khata page and asked about one figure` })
  if (s.screen === 'scan') return l
  l.push({ time: SET_UP.short, who: 'You', text: 'Checked it and added them' })
  l.push({ time: '8:40', who: 'GetPaid', text: 'Picked 6 of 14 late shops and drafted 3 reminders' })
  // Reminders sent together are one line. One sent later gets its own.
  for (const time of new Set(s.sent.map((id) => s.sentAt[id] ?? USUAL.sent))) {
    const n = s.sent.filter((id) => (s.sentAt[id] ?? USUAL.sent) === time).length
    l.push({ time, who: 'You', text: `Read and sent ${n} reminder${n > 1 ? 's' : ''} on WhatsApp` })
  }
  if (s.replied) l.push({ time: at(s, 'replied'), who: 'Dinesh', text: s.replyKind === 'tight' ? 'Replied that money is tight' : 'Replied “Dekhte hain”' })
  if (s.chatShared) {
    l.push({ time: at(s, 'shared'), who: 'You', text: 'Shared today’s chats with GetPaid' })
    l.push({ time: at(s, 'shared'), who: 'GetPaid', text: s.replyKind === 'tight' ? `Read the reply${s.remindersPaused ? ' and paused his reminders' : ''}` : 'Could not tell what it meant, so it asked you' })
  }
  if (s.called) l.push({ time: at(s, 'called'), who: 'You', text: 'Called Dinesh' })
  if (s.note === 'done') l.push({ time: at(s, 'heard'), who: 'GetPaid', text: s.promiseTyped ? 'Laid out the promise for you to check' : 'Turned your voice note into a promise to check' })
  if (s.promiseSaved) l.push({ time: at(s, 'saved'), who: 'You', text: s.promiseSent ? 'Saved the promise and sent it to Dinesh' : 'Saved the promise' })
  if (s.vermaPromised) l.push({ time: at(s, 'verma'), who: 'GetPaid', text: `Read Verma ji’s reply and saved ${rs(VERMA_PROMISE)} for ${longDate('13 January')}` })
  if (s.orderIn) l.push({ time: at(s, 'order'), who: 'Dinesh', text: `Ordered ${rs(NEW_STAR.order)} of goods` })
  s.stops.forEach((x, i) => {
    l.push({ time: x.offered, who: 'You', text: `Approved ${i ? 'a new' : 'the'} plan and its offer` })
    l.push({ time: x.stopped, who: 'You', text: 'Stopped the plan' })
  })
  // Shipped at once, with no money asked for first.
  const direct = s.offer === 'shipped-small' && s.collect === 0
  if (s.offer === 'credit') l.push({ time: at(s, 'offer'), who: 'You', text: 'Shipped the whole order on credit' })
  if (!direct && ['sent', 'read', 'paid', 'unpaid', 'shipped-small', 'next-van'].includes(s.offer)) l.push({ time: at(s, 'offer'), who: 'You', text: `Approved ${s.stops.length ? 'a new' : 'the'} plan and its offer` })
  for (const c of s.orderCalls) l.push({ time: c.at, who: 'You', text: `Called Dinesh about the order${c.said ? `. ${c.said}` : ''}` })
  if (s.meenaPaid) l.push({ time: at(s, 'meena'), who: 'GetPaid', text: `Saw Meena ji’s ${rs(TODAY_SHOPS.an.due)} and sent a thank-you` })
  if (s.offer === 'paid') {
    l.push({ time: at(s, 'paid'), who: 'Dinesh', text: `Paid ${rs(s.collect)}` })
    l.push({ time: at(s, 'thanked'), who: 'GetPaid', text: 'Thanked him and sent the loading slip' })
  }
  l.push(...s.goodsLog)
  if (['unpaid', 'shipped-small', 'next-van'].includes(s.offer) && !direct) l.push({ time: at(s, 'asked'), who: 'GetPaid', text: 'Nothing came, so it asked you. Nothing ships by itself' })
  if (s.offer === 'shipped-small') l.push({ time: at(s, direct ? 'offer' : 'decided'), who: 'You', text: `Shipped ${rs(makePlan(0).ship)} on credit` })
  if (s.offer === 'next-van') l.push({ time: at(s, 'decided'), who: 'You', text: 'Kept the goods for the next van' })
  // In the order it happened. The khata went in on an earlier day.
  const order = (x: LogLine) => (x.time.includes(':') ? mins(x.time) : 0)
  return l.sort((a, b) => order(a) - order(b))
}

/** What the owner noted after the last call about the order. */
export const lastOrderCall = (s: State) => s.orderCalls[s.orderCalls.length - 1] ?? null
/** The money has just come in, and the owner hasn’t moved on. */
export const justPaid = (s: State) => s.offer === 'paid' && s.clock === at(s, 'thanked')

export const personOf = (id: MsgShopId) => CONTACT[id].person
