import { useState } from 'react'
import { useApp } from '../app'
import { CONTACT, COLLECT_OPTIONS, GOODS, MSG_SHOPS, NEW_STAR, ORDER_TEXT, PAST, PROMISE_DATES, TODAY_SHOPS, LATER_SHOPS, LATER_DAY, longDate, shortDate, type AttentionId, type MsgShopId } from '../data'
import { inr, loadText, makePlan, rs, suggestedCollect } from '../rules'
import { dineshPaid, fridayPromise, laterTotal } from '../state'
import { Button, Choices, Icon, Sheet } from './kit'

export function EditText({ title, value, onSave }: { title: string; value: string; onSave: (t: string) => void }) {
  const { close } = useApp()
  const [t, set] = useState(value)
  const empty = !t.trim()
  return (
    <Sheet title={title}>
      <label className="field"><span>Message</span>
        <textarea rows={5} maxLength={400} value={t} onChange={(e) => set(e.target.value)} aria-invalid={empty} />
      </label>
      <p className={empty ? 'err' : 'hint-text'}>{empty ? 'Write something before you save.' : `${t.length} of 400 characters`}</p>
      <div className="stack"><Button disabled={empty} onClick={() => { onSave(t.trim()); close() }}>Save message</Button></div>
    </Sheet>
  )
}

export function EditPromise() {
  const { s, d, close } = useApp()
  const p = s.promise ?? fridayPromise()
  const [amount, setAmount] = useState(String(p.amount))
  const [day, setDay] = useState(p.day)
  const n = Number(amount)
  const bad = !Number.isInteger(n) || n < 1 || n > NEW_STAR.owes
  return (
    <Sheet title="Edit the promise">
      <label className="field"><span>Amount</span>
        <div className="money"><i>₹</i><input inputMode="numeric" value={amount} maxLength={6} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} aria-invalid={bad} /></div>
      </label>
      {bad && <p className="err">Enter an amount from ₹1 to {rs(NEW_STAR.owes)}, what he owes.</p>}
      <p className="field-label">Payment date</p>
      <Choices name="Payment date" value={day} onPick={setDay} options={PROMISE_DATES.map((x) => ({ value: x.day, label: `${x.day}, ${x.date}` }))} />
      <div className="stack"><Button disabled={bad} onClick={() => { d({ type: 'set', patch: { promise: { amount: n, ...PROMISE_DATES.find((x) => x.day === day)! }, promiseMsg: null, promiseTyped: s.promiseTyped || n !== p.amount || day !== p.day } }); close() }}>Save promise</Button></div>
    </Sheet>
  )
}

export function OrderDetails() {
  return (
    <Sheet title="Dinesh’s order">
      <blockquote className="quote">{ORDER_TEXT}</blockquote>
      <table className="lines">
        <thead><tr><th>Item</th><th>Ordered</th><th>Amount</th></tr></thead>
        <tbody>
          {GOODS.map((g) => <tr key={g.key}><td>{g.name}</td><td>{g.ordered} {g.unit}</td><td>{rs(g.price * g.ordered)}</td></tr>)}
          <tr className="sum"><td>Total</td><td>{GOODS.reduce((n, g) => n + g.ordered, 0)}</td><td>{rs(NEW_STAR.order)}</td></tr>
        </tbody>
      </table>
    </Sheet>
  )
}

export function ChangePlan() {
  const { s, d, close } = useApp()
  const [c, set] = useState(s.collect)
  const suggested = suggestedCollect(s.promiseSaved)
  const p = makePlan(c)
  return (
    <Sheet title="Change the plan">
      <p className="sheet-text">How much should Dinesh pay before the van leaves?</p>
      <Choices name="Collect now" value={c} onPick={set}
        options={COLLECT_OPTIONS.map((x) => { const q = makePlan(x); return { value: x, label: x ? rs(x) : 'Nothing today', sub: `Ship ${rs(q.ship)}, hold ${rs(q.hold)}${x === suggested ? '. Recommended' : ''}` } })} />
      <p className="hint-text">{loadText(p.ship)} on the van. He would owe {rs(p.owes)}.</p>
      <div className="stack"><Button onClick={() => { d({ type: 'set', patch: { collect: c, offerMsg: null } }); close() }}>Use this plan</Button></div>
    </Sheet>
  )
}

export function ShareChats() {
  const { s, d, close } = useApp()
  const ids = MSG_SHOPS.filter((id) => s.sent.includes(id))
  return (
    <Sheet title={ids.length > 1 ? `Share today’s ${ids.length} chats?` : 'Share this chat?'}>
      <p className="sheet-text">GetPaid reads new messages from these shops, so it can catch replies and promises. Nothing else in your WhatsApp is shared.</p>
      <ul className="people">
        {ids.map((id) => <li key={id}><span className="face" style={{ background: CONTACT[id].color }}>{CONTACT[id].avatar}</span>{CONTACT[id].person}<span className="quiet">{TODAY_SHOPS[id].name}</span></li>)}
      </ul>
      <div className="stack">
        <Button hint="share" onClick={() => { close(); d({ type: 'share' }) }}>Share chats</Button>
        <Button kind="text" onClick={close}>Not now</Button>
      </div>
    </Sheet>
  )
}

/** Starts a simulated call from anywhere. */
export function useCall() {
  const { d, close } = useApp()
  return (id: AttentionId) => { close(); d({ type: 'set', patch: { callWith: id } }); d({ type: 'go', screen: 'call' }) }
}

/** One shop's record: what it owes, how it has paid, and the next step. */
export function ShopSheet({ id }: { id: string }) {
  const { s, d, close, open } = useApp()
  const call = useCall()
  const x = Object.values(TODAY_SHOPS).find((v) => v.id === id) ?? LATER_SHOPS.find((v) => v.id === id)!
  const p = PAST[id], later = id.startsWith('l')
  const paid = id === 'ns' ? dineshPaid(s) : id === 'an' && s.meenaPaid ? x.due : 0
  const top = Math.max(...p.days), up = p.days[3] - p.days[0]
  const sent = s.sent.includes(id as MsgShopId)
  const best = id === 'ns' && s.promiseSaved ? 'A call. He gave a date only when you called' : p.best
  const next = later ? null : id === 'ss' ? { t: 'Decide what to do', f: () => open(<CallOutcome id="ss" />) }
    : id === 'mk' || id === 'ja' ? { t: `Call ${p.person}`, f: () => call(id) }
      : !sent ? { t: 'Review the reminder', f: () => { close(); d({ type: 'set', patch: { focus: id as MsgShopId } }); d({ type: 'go', screen: 'review' }) } }
        : { t: 'Open WhatsApp chat', f: () => { close(); d({ type: 'set', patch: { chat: id as MsgShopId } }); d({ type: 'go', screen: 'chat' }) } }
  return (
    <Sheet title={x.name}>
      <p className="shop-who">{p.person}, {p.area}</p>
      <div className="shop-due"><b>{rs(x.due - paid)}</b><span>{x.due - paid ? `${x.daysLate} days overdue` : 'All paid today'}</span></div>
      <p className="key">Days taken to pay the last four bills</p>
      <div className="days" role="img" aria-label={p.days.join(', ') + ' days'}>{p.days.map((n, i) => <span key={i}><b>{n}</b><i style={{ height: 10 + (n / top) * 46 }} className={i === 3 ? 'last' : ''} />{['Oldest', '', '', 'Latest'][i]}</span>)}</div>
      <p className="so">{up > 9 ? `${up} days slower than four bills ago.` : 'Pays in about the same time each bill.'}</p>
      <dl className="facts">
        <div><dt>Usual order</dt><dd>{rs(p.usual)}</dd></div>
        <div><dt>Last payment</dt><dd>{paid ? `${rs(paid)} today` : `${rs(p.paid[0])} on ${shortDate(p.paid[1])}`}</dd></div>
        <div><dt>What works</dt><dd>{best}</dd></div>
      </dl>
      {next ? <div className="stack"><Button onClick={next.f}>{next.t}</Button></div> : <p className="hint-text">Smaller due, so it’s left alone today. Its reminder comes up on {longDate(LATER_DAY)}.</p>}
    </Sheet>
  )
}

/** What the owner taught GetPaid today, and what it does to the next list. */
export function NextList() {
  const { s } = useApp()
  const left = NEW_STAR.owes - dineshPaid(s), p = s.promise ?? fridayPromise()
  const where = !s.lesson || s.lesson.startsWith('Message') ? 'msg' : s.lesson.startsWith('Call') ? 'call' : 'ask'
  const me = <li className="moved"><span className="avatar">NS</span><span className="grow"><b>New Star</b><small>{where === 'call' ? 'He gave a date when you called' : where === 'msg' ? (s.lesson ? 'You chose a message first' : 'Same as today') : 'You asked to choose each time'}</small></span><b>{rs(left)}</b></li>
  return (
    <Sheet title={`${p.next}’s list`}>
      <p className="sheet-text">If {p.day}’s {rs(Math.min(p.amount, left))} doesn’t come, Dinesh is back on the list. Here is where he goes.</p>
      <div className="nextlist">
        <h3><Icon name="MessageCircle" size={18} />Send a reminder</h3><ul>{where === 'msg' && me}<li><span className="avatar">8</span><span className="grow"><b>Smaller dues</b><small>Planned for {longDate(LATER_DAY)}</small></span><b>{rs(laterTotal())}</b></li></ul>
        <h3><Icon name="Phone" size={18} />Call them</h3><ul>{where === 'call' ? me : <li className="quiet">Shops you haven’t reached yet</li>}</ul>
        {where === 'ask' && <><h3><Icon name="User" size={18} />Decide</h3><ul>{me}</ul></>}
      </div>
      <p className="hint-text">{where === 'call' ? 'Today he was under “Send a reminder”. The call is what got a date, so he moves to “Call them”.' : 'Nothing moves on its own. Change it any time.'}</p>
    </Sheet>
  )
}

export function CallOutcome({ id }: { id: AttentionId }) {
  const { s, d, close, say } = useApp()
  const shop = TODAY_SHOPS[id]
  const save = (v: string) => {
    const date = PROMISE_DATES.find((x) => x.day === v)
    d({ type: 'set', patch: { outcome: { ...s.outcome, [id]: date ? { kind: 'promise', p: { amount: shop.due, ...date } } : { kind: 'note', text: v } } } })
    close()
    say(date ? `Promise saved for ${date.day}` : 'Saved')
  }
  const opts = id === 'ss'
    ? ['Visit the shop today', 'No new goods until paid', 'Ask again on Saturday, 16 January']
    : ['No answer, try later', 'Wants to talk again']
  return (
    <Sheet title={id === 'ss' ? shop.name : `What did ${shop.name} say?`}>
      {id === 'ss' && <p className="sheet-text">{rs(shop.due)}, {shop.daysLate} days overdue. Two calls brought no payment, so GetPaid leaves this one to you.</p>}
      <Choices name="Outcome" value={null} onPick={save}
        options={[...(id === 'ss' ? [] : [1, 0].map((i) => ({ value: PROMISE_DATES[i].day, label: `Will pay on ${PROMISE_DATES[i].day}, ${PROMISE_DATES[i].date}` }))), ...opts.map((x) => ({ value: x, label: x }))]} />
    </Sheet>
  )
}

/** After a call about the order. His answer is only noted. What goes on the van stays the owner’s choice. */
export function OrderCall() {
  const { d, close, say } = useApp()
  return (
    <Sheet title="What did Dinesh say?">
      <Choices name="What he said" value={null} onPick={(said) => { d({ type: 'orderSaid', said }); close(); say('Noted') }} options={['He’ll pay today', 'He can’t pay today', 'No answer'].map((x) => ({ value: x, label: x }))} />
    </Sheet>
  )
}

export function PaymentDetail({ p, tag }: { p: { name: string; amount: number; method: string; time: string }; tag?: boolean }) {
  return (
    <Sheet title={p.name}>
      <dl className="facts">
        <div><dt>Amount</dt><dd>₹{inr(p.amount)}.00</dd></div>
        <div><dt>Status</dt><dd className="good">Captured</dd></div>
        <div><dt>Paid by</dt><dd>{p.method}</dd></div>
        <div><dt>Time</dt><dd>{p.time}</dd></div>
        <div><dt>Came through</dt><dd>{tag ? 'GetPaid payment link' : 'Payment link'}</dd></div>
      </dl>
    </Sheet>
  )
}
