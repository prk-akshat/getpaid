import { ATTENTION_SHOPS, MSG_SHOPS, NEW_STAR, SET_UP, TODAY_SHOPS, longDate } from './data'
import { makePlan, rs, suggestedCollect } from './rules'
import { END, at as timeOf, dineshOwes, dineshPaid, fridayPromise, initial, lastOrderCall, latest, reduce, totals, type Action, type Screen, type State } from './state'

export const STAGES = ['Ask', 'Listen', 'Decide', 'Get paid'] as const
export type Stage = (typeof STAGES)[number]

/** The large line. Two parts only when the two halves are in contrast, such as what AI does and what the owner does. */
type Say = [string] | [string, string]
export interface Words { title: string; time: string; say: Say; note: string; why: string }
export interface Step extends Words {
  id: string
  stage: Stage
  do: string
  screen: Screen
}

/** The story, in order. The rail, the arrow keys and the links all read this list. */
export const STEPS: Step[] = [
  { id: 'today', stage: 'Ask', time: 'Before', title: 'How it works today', screen: 'today', do: 'Tap “Photograph this page”',
    say: ['Dinesh owes you ₹12,000. You’ve\u00a0known him for years.', 'How do you ask?'],
    note: 'Dues sit in a khata and in memory. Asked the wrong way, a shop can start buying somewhere else, so asking gets put off.',
    why: 'The job is to get late money in and keep the shop. If Dinesh never pays this ₹12,000, the owner must sell ₹6 lakh of goods to earn it back, at an assumed 2% margin.' },
  { id: 'scan', stage: 'Ask', time: SET_UP.short, title: 'The khata goes in', screen: 'scan', do: 'Tap ₹7,200, then “Add 5 shops”',
    say: ['AI reads the khata.', 'You check what it isn’t sure of.'],
    note: 'The owner photographs each page once, on the day GetPaid is set up. AI reads the names and amounts. One figure could be 7,200 or 1,200, so it asks.',
    why: 'Razorpay sees only the payments made through it. Old dues sit on paper, so without this the list would start empty.' },
  { id: 'home', stage: 'Ask', time: '8:40', title: 'One card on Home', screen: 'home', do: 'Tap the GetPaid card',
    say: ['GetPaid is inside the Razorpay app. Six shops need you today.'],
    note: 'It is Monday, 11 January, three weeks after the khata went in. The card says how much is late and gives three easy actions.',
    why: 'There is no new app to learn and no new tab.' },
  { id: 'list', stage: 'Ask', time: '8:40', title: 'Today’s list', screen: 'list', do: 'Tap “Review 3 reminders”',
    say: ['Three to remind, two\u00a0to\u00a0call, one to decide.'],
    note: '14 shops are late, and six need the owner today. They are grouped by what to do: send a reminder, call, or decide.',
    why: 'Eight smaller dues wait for Saturday, 16 January, so the owner chases six shops, not 14.' },
  { id: 'review', stage: 'Ask', time: '8:40', title: 'Read before it goes', screen: 'review', do: 'Tap “Continue to WhatsApp”',
    say: ['AI writes each message in your tone.'],
    note: 'Each reminder is written the way the owner talks to that shop. Change the tone or language, edit it, or leave a shop out. The ⓘ shows what the draft is based on.',
    why: 'Asking an old customer for money is awkward. The words are ready, and the owner has the final say.' },
  { id: 'send', stage: 'Ask', time: '8:41', title: 'The owner sends', screen: 'chat', do: 'Press send in each chat',
    say: ['You read them, and you press send.'],
    note: 'GetPaid never sends a first message. WhatsApp opens each chat with the text ready, and the owner presses send.',
    why: 'Outside 24 hours of a shop’s last message, WhatsApp lets an app send only approved templates. So the owner sends the first one.' },
  { id: 'reply', stage: 'Listen', time: '8:50', title: 'Dinesh wants to talk', screen: 'reply', do: 'Tap “Call Dinesh”',
    say: ['His reminders pause, and his dues are on screen for your call.'],
    note: 'He gave no date. Reminders pause, and the facts for the call are in one place.',
    why: 'AI reads the reply, so a shop that wants to talk is not chased again.' },
  { id: 'note', stage: 'Listen', time: '8:55', title: 'The call becomes a promise', screen: 'note', do: 'Save and send to Dinesh',
    say: ['AI hears a promise.', 'You confirm it.'],
    note: 'The call is not recorded. The owner says what was agreed, and AI fills in the amount and the date to check.',
    why: 'A promise made on a call is easy to forget. Here it becomes an amount and a date.' },
  { id: 'order', stage: 'Decide', time: '9:10', title: 'The same Dinesh orders again', screen: 'order', do: 'Approve and send the offer',
    say: ['A fixed limit would ship it all.', 'GetPaid asks for half now, half on Friday.'],
    note: 'Fifteen minutes after promising ₹12,000 for Friday, 15 January, Dinesh wants ₹27,000 of goods today. The plan asks for half the old bill now. His usual ₹9,000 of goods goes once it is in.',
    why: 'His words change the plan. After “Dekhte hain”, with no date, it would ask for all ₹12,000 before the same goods go.' },
  { id: 'offer', stage: 'Decide', time: '9:14', title: 'Wait, or stop', screen: 'offer', do: 'Choose what Dinesh does, below',
    say: ['You approve once, and you can still stop it.'],
    note: 'The owner can leave this screen. Nothing ships until the money is in, and one button stops the plan.',
    why: 'If the money doesn’t come, GetPaid asks the owner. It never ships on its own.' },
  { id: 'paid', stage: 'Get paid', time: '9:41', title: 'Money in, goods out', screen: 'paid', do: 'Tap “Back to the list”',
    say: ['He pays. The thank-you and the loading slip go out by themselves.'],
    note: 'The payment sends the thank-you and the loading slip. The owner can still stop the goods until the van leaves.',
    why: 'Dinesh owes ₹15,000, not ₹39,000, and his usual goods are on today’s van.' },
  { id: 'done', stage: 'Get paid', time: '10:30', title: 'Where all six stand', screen: 'list', do: 'Tap “See how the next list changes”',
    say: ['By 10:30, ₹16,200 is in, and ₹13,000 has a date.'],
    note: 'Two messages to Dinesh got no date and one call did, so GetPaid suggests calling him first next time.',
    why: 'Promises are not money yet, so they are counted apart. The owner can change or forget what it learned.' },
]
const at = (id: string | null) => STEPS.findIndex((x) => x.id === id)

/** No date from Dinesh: he was vague, and nobody has called him. The plan then asks for the whole old bill. */
export const noDate = (s: State) => !s.promiseSaved && !s.called && (s.replyKind === 'unclear' || s.dineshRead !== null)

const run = (s: State, ...acts: Action[]) => acts.reduce(reduce, s)

/** How the story reaches each step from the one before it. The links start from nothing. The arrows start from what the viewer has done. */
const REACH: Record<string, (s: State, vague: boolean) => State> = {
  today: () => initial,
  scan: (s) => run(s, { type: 'go', screen: 'scan' }),
  home: (s) => run(s, { type: 'set', patch: { khataFix: 7200 } }, { type: 'tab', screen: 'home' }),
  list: (s) => run(s, { type: 'go', screen: 'list' }),
  review: (s) => run(s, { type: 'go', screen: 'review' }),
  send: (s) => run(s, { type: 'openChats' }),
  reply: (s, vague) => {
    const all = MSG_SHOPS.filter((id) => !s.sent.includes(id) && !s.drafts[id].leftOut)
    const sent = all.reduce((n, id) => run(n, { type: 'set', patch: { chat: id } }, { type: 'send' }), s)
    return run(vague ? { ...sent, replyKind: 'unclear', collect: suggestedCollect(false) } : sent, { type: 'reply' }, { type: 'share' })
  },
  note: (s, vague) => (vague ? s : run({ ...s, callWith: 'ns', promise: fridayPromise(), note: 'done' }, { type: 'endCall' })),
  order: (s, vague) => run(s.promiseSaved || (vague && s.dineshRead) ? s : run(s, vague ? { type: 'noPromise', read: 'later' } : { type: 'savePromise', send: true }),
    ...(s.vermaPromised ? [] : [{ type: 'verma' } as const]), ...(s.orderIn ? [] : [{ type: 'order' } as const]), { type: 'go', screen: 'order' }),
  offer: (s) => (s.collect ? run(s, { type: 'approve' }, { type: 'readOffer' }) : run(s, { type: 'ship', offer: 'shipped-small' })),
  paid: (s) => run(s, { type: 'pay' }),
  done: (s) => run(s, { type: 'finish' }),
}

/** The exact state at the start of each step, so any step can be opened directly. */
export function stateAt(id: string, vague = false): State {
  const last = id === 'insights' ? STEPS.length - 1 : Math.max(0, at(id))
  const s = STEPS.slice(0, last + 1).reduce((n, x) => REACH[x.id](n, vague), initial)
  return id === 'insights' ? { ...s, listTab: 'insights' } : s
}
export const isStep = (id: string) => id === 'insights' || at(id) >= 0

export function stepOf(s: State): string | null {
  switch (s.screen) {
    case 'today': return 'today'
    case 'scan': return 'scan'
    case 'home': case 'products': return s.sent.length ? null : 'home'
    case 'list': return s.clock === '10:30' ? (s.listTab === 'insights' ? 'insights' : 'done') : !s.sent.length ? 'list' : s.offer !== 'none' ? 'offer' : s.promiseSaved || s.dineshRead ? 'order' : s.chatShared ? 'reply' : 'send'
    case 'review': return 'review'
    // A chat opened later belongs to whatever step the owner came from.
    case 'chat': return s.chatShared ? null : 'send'
    case 'reply': return 'reply'
    case 'call': return s.callWith !== 'ns' ? null : s.offer === 'none' ? 'reply' : 'offer'
    case 'note': return 'note'
    case 'order': return 'order'
    case 'offer': case 'unpaid': return 'offer'
    case 'paid': return 'paid'
    default: return null
  }
}
/** Insights is a tab to explore after the last step, not a step of its own. */
export const stepIndex = (s: State) => (stepOf(s) === 'insights' ? STEPS.length - 1 : at(stepOf(s)))

/** Where the arrows go. They carry on from what the viewer has done: an edited message, a new date, a changed plan or no payment all stay. */
export function forward(s: State, i: number): State {
  if (i === STEPS.length - 1) return s
  const vague = noDate(s), here = STEPS[i].id, waiting = s.offer === 'sent' || s.offer === 'read'
  if (here === 'offer' && s.offer !== 'none' && !waiting) return reduce(s, { type: 'finish', ...(s.offer === 'unpaid' ? { offer: 'next-van' } : {}) })
  // From the list or another tab, the next thing is the screen this step is about.
  const browsing = ['list', 'home', 'products', 'transactions', 'storefront', 'chat'].includes(s.screen)
  if (browsing && here === 'reply' && s.chatShared) return run(s, { type: 'go', screen: 'reply' })
  if (browsing && here === 'order' && (s.promiseSaved || s.dineshRead)) return REACH.order(s, vague)
  const next = STEPS[i + 1].id, to = next === 'note' && vague ? 'order' : next
  // Without a message to Dinesh there is no reply to show, so the story picks up from its usual place.
  return to === 'reply' && s.drafts.ns.leftOut ? stateAt(to, vague) : REACH[to](s, vague)
}
export function backward(s: State, i: number): State {
  const vague = noDate(s)
  const prev = STEPS[Math.max(0, i - 1)].id
  return stateAt(prev === 'note' && vague ? 'reply' : prev, vague)
}

const INSIGHTS: Words = { title: 'What the owner can see', time: '10:30', say: ['Where the money stands, and what to do next.'],
  note: 'A summary first, then four questions a wholesaler asks: how long money has been stuck, when it will come, who is slowing down, and what gets shops to pay.',
  why: 'A number on its own collects nothing, so each answer ends in something to do.' }

/** Of the six, the shops with no payment, no date and no decision yet. */
function open(s: State) {
  const n = [s.meenaPaid, s.vermaPromised, s.promiseSaved || dineshPaid(s) >= NEW_STAR.owes, ...ATTENTION_SHOPS.map((id) => !!s.outcome[id])].filter((x) => !x).length
  return n ? `${['', 'One shop', 'Two shops', 'Three shops', 'Four shops', 'Five shops', 'All six shops'][n]} still need${n === 1 ? 's' : ''} the owner.` : 'All six have paid, given a date or been decided.'
}

/** What the guide says right now. The amounts come from the state, so the words always match the phone. */
export function words(s: State, step: Step): Words {
  const w = say(s, step)
  // The phone may be past the step’s usual time, for example when the owner makes a second plan.
  return step.id !== 'send' && w.time.includes(':') ? { ...w, time: latest(w.time, s.clock) } : w
}

function say(s: State, step: Step): Words {
  const owes = dineshOwes(s), t = totals(s), vague = noDate(s), p = makePlan(s.collect), day = s.promiseSaved && s.promise ? s.promise.day : null
  if (s.screen === 'list' && s.listTab === 'insights') return { ...INSIGHTS, time: s.clock }
  if (s.screen === 'call' && s.callWith !== 'ns') return { title: `Calling ${TODAY_SHOPS[s.callWith].name}`, time: s.clock, say: ['You call. GetPaid asks what was agreed.'],
    note: 'This shop paid after earlier calls, so it sits under “Call them”. After the call, the owner saves the date or notes that nobody answered.',
    why: 'A call takes the owner’s time, so GetPaid keeps it for shops where a message isn’t enough.' }
  if (s.screen === 'call' && s.offer !== 'none') return { title: 'Calling Dinesh about the order', time: s.clock, say: ['You call. GetPaid asks what he said.'],
    note: 'The van leaves at 10:30. After the call, the owner notes his answer, and it stays with the order.', why: 'Nothing ships while the owner finds out. The choice stays with them.' }
  if (s.screen === 'reply' && s.replyKind === 'unclear') return { title: 'AI isn’t sure', time: '8:50', say: ['AI can’t tell what he means.', 'So it asks you.'],
    note: '“Dekhte hain” can be a yes or a polite no. AI saves no promise, and asks the owner who knows him.',
    why: 'A wrong guess here could chase a good customer, or trust a promise nobody made.' }
  if (step.id === 'reply' && !s.remindersPaused) return { ...step, say: ['His dues are on screen for your call.'], note: 'He gave no date. The owner has turned his reminders back on.' }
  if (step.id === 'note' && s.promiseTyped) return { ...step, say: ['You set the amount and the date.'], note: 'The owner typed or changed the promise. GetPaid saves what the owner entered.' }
  if (s.screen === 'order' && s.collect !== suggestedCollect(s.promiseSaved)) return { title: 'The owner changes the plan', time: '9:10',
    say: [s.collect ? `You ask for ${rs(s.collect)} now, and ship ${rs(p.ship)}.` : `You ask for nothing now, and ship ${rs(p.ship)} on credit.`],
    note: `GetPaid suggested ${rs(suggestedCollect(s.promiseSaved))} first. With this plan Dinesh would owe ${rs(p.owes)}, within the ₹15,000 ceiling.`, why: 'GetPaid recommends a plan. The owner knows the shop, and decides.' }
  if (s.screen === 'order' && s.stops.length) return { title: 'A new plan', time: '9:10', say: ['You stopped the first plan.', 'Now choose what to ask for.'],
    note: 'The first payment link is closed. The same plan is still suggested, and “Change plan” gives other amounts.', why: 'A shop has one open plan and one payment link at a time, so Dinesh never sees two amounts to pay.' }
  if (step.id === 'order' && vague) return { title: 'The same Dinesh orders again', time: '9:10', say: ['He gave no date.', 'So the whole old bill comes first.'],
    note: 'With no date from Dinesh, the same rule asks for all ₹12,000 before his usual ₹9,000 of goods goes.',
    why: 'With a date for Friday, it would ask for only half, ₹6,000, for the same goods.' }
  if (step.id === 'order' && day) { const enough = s.promise!.amount >= p.oldLeft
    return { ...step, note: `At ${timeOf(s, 'saved')} Dinesh promised ${rs(s.promise!.amount)} for ${longDate(s.promise!.date)}. At ${timeOf(s, 'order')} he wants ${rs(NEW_STAR.order)} of goods. The plan asks for ${rs(s.collect)} of the old bill first, then ships his usual ${rs(p.ship)}.`,
    say: [step.say[0], enough ? `GetPaid asks for half now, half on ${day}.` : `GetPaid asks for half now. He promised ${rs(s.promise!.amount)} for ${day}.`] } }
  if (s.screen === 'unpaid') return { title: 'The money doesn’t come', time: s.clock, say: [`It is ${s.clock}, and no money. Nothing ships by itself.`],
    note: lastOrderCall(s) ? 'The owner called, and Dinesh still hasn’t paid. GetPaid shows each choice, and what he would owe after it.' : 'Dinesh hasn’t paid. GetPaid shows the owner each choice, and what he would owe after it.',
    why: 'GetPaid never ships on its own. If the owner doesn’t answer, nothing goes out.' }
  if (step.id === 'offer' && s.offer === 'stopped') return { title: 'The plan is stopped', time: s.clock, say: ['The link is closed, and nothing ships.'],
    note: s.clock === END ? `Dinesh still owes ${rs(owes.old)}. His goods stayed back today.` : `Dinesh still owes ${rs(owes.old)}. The owner can make a new plan or go back to the list.`, why: 'One button undoes the plan, until the money is in.' }
  if (step.id === 'offer' && s.offer === 'credit') return { title: 'All of it on credit', time: s.clock, say: [`Your call. He now owes ${rs(owes.old + owes.goods)}.`],
    note: 'GetPaid recommends a plan, but the owner knows the shop and can ship everything.', why: `The recommended plan would have left ${rs(makePlan(suggestedCollect(s.promiseSaved)).owes)} owed.` }
  if (step.id === 'offer' && s.offer === 'shipped-small') return { title: 'A small load goes', time: s.clock, say: [`${rs(owes.goods)} of goods goes, and he owes ${rs(owes.old + owes.goods)}.`],
    note: 'Without his payment, only this much fits under the ₹15,000 ceiling.', why: 'His shop is not left empty, and the total stays where the owner set it.' }
  if (step.id === 'offer' && s.offer === 'next-van') return { title: 'Waiting for the next van', time: s.clock, say: ['Nothing ships today. The link stays open.'],
    note: `Dinesh still owes ${rs(owes.old)}. If he pays later, his goods go on the next van.`, why: 'If the money doesn’t come, GetPaid asks the owner. It never ships on its own.' }
  if (step.id === 'paid' && s.goodsStopped) return { title: 'The goods are stopped', time: timeOf(s, 'goods'), say: ['You stop the goods. The loading slip is cancelled.'],
    note: `Dinesh has paid ${rs(s.collect)} and was told ${rs(p.ship)} of goods is coming, so the owner should call him.`, why: 'The owner can stop the goods even after the payment, until the van leaves.' }
  if (step.id === 'paid') return { ...step, why: `Dinesh owes ${rs(owes.old + owes.goods)}, not ₹39,000, and ${owes.goods === NEW_STAR.usualOrder ? 'his usual goods are' : `${rs(owes.goods)} of goods is`} on today’s van.` }
  if (step.id === 'done') return { ...step, say: [`By 10:30, ${rs(t.received)} is in, and ${rs(t.promised)} has a date.`],
    note: s.promiseSaved && s.lesson ? `${open(s)} ${step.note}` : open(s) }
  return step
}
