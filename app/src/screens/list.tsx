import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useApp } from '../app'
import { ATTENTION_SHOPS, LATER_DAY, MSG_SHOPS, NEW_STAR, PAST, TODAY_SHOPS, VERMA_PROMISE, longDate, shortDate, type AttentionId, type MsgShopId } from '../data'
import { rs } from '../rules'
import { ageing, allDuesCount, at, dineshPaid, dineshPromised, isCompleted, lateShops, laterTotal, readyIds, shopsOf, sumDue, totals, type Kind, type Late, type ListTab, type State } from '../state'
import { Avatar, Band, BlueBar, Button, Choices, Footer, Icon, Sheet, Tap, type IconName } from '../ui/kit'
import { CallOutcome, NextList, ShareChats, ShopSheet, useCall } from '../ui/sheets'
import { InfoDot, PartsInfo } from '../ui/info'
import { Insights } from './insights'

interface RowView { sub: string; amount: string; label: string; tone?: 'good' | 'wait' | 'link' | 'dated'; phone?: () => void; go: () => void }

export function List() {
  const { s, d, open, say } = useApp()
  const call = useCall()
  const tab = s.listTab
  const [sort, setSort] = useState<'suggested' | 'amount' | 'days'>('suggested')
  const [stuck, setStuck] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const summary = useRef<HTMLDivElement>(null)
  const t = totals(s), all = ageing(s)
  const started = s.sent.length > 0
  const moved = started || ATTENTION_SHOPS.some((id) => s.outcome[id])
  const needShare = s.replied && !s.chatShared

  // Back from WhatsApp: ask before reading anything.
  useEffect(() => { if (needShare) { const id = setTimeout(() => open(<ShareChats />), 450); return () => clearTimeout(id) } }, [needShare, open])
  // A new tab starts at its own top, with the summary left as it was.
  useEffect(() => { const el = scroller.current!; el.scrollTop = Math.min(el.scrollTop, summary.current!.offsetHeight) }, [tab])

  const onScroll = () => {
    const top = scroller.current!.scrollTop, h = summary.current!.offsetHeight
    summary.current!.style.opacity = String(Math.max(0, 1 - top / (h * 0.75)))
    setStuck(top >= h - 1)
  }

  const views: Record<string, RowView> = {
    ...Object.fromEntries(MSG_SHOPS.map((id) => [id, msgRow(id, s, d, () => open(<ShareChats />))])),
    ...Object.fromEntries(ATTENTION_SHOPS.map((id): [string, RowView] => {
      const x = TODAY_SHOPS[id], o = s.outcome[id], go = () => open(id === 'ss' ? <CallOutcome id="ss" /> : <ShopSheet id={id} />)
      if (o?.kind === 'promise') return [id, { sub: `${rs(o.p.amount)} on ${shortDate(o.p.date)}`, amount: rs(x.due), label: 'Promised', tone: 'dated', go }]
      if (o) return [id, { sub: o.text, amount: rs(x.due), label: 'Noted', tone: 'wait', go }]
      return [id, { sub: x.reason, amount: rs(x.due), label: x.action, phone: id === 'ss' ? undefined : () => call(id), go }]
    })),
  }
  const rows = (ids: readonly string[]) => <ul className="rows">{ids.map((id) => <ShopRow key={id} id={id as AttentionId} v={views[id]} />)}</ul>
  const sumOf = (ids: readonly string[]) => rs(ids.reduce((n, id) => n + TODAY_SHOPS[id as AttentionId].due, 0))
  const shops = (n: number) => `${n} shop${n === 1 ? '' : 's'}`

  const ready = readyIds(s)
  const calls = (['mk', 'ja'] as const).filter((id) => !s.outcome[id])
  const decide = (['ss'] as const).filter((id) => !s.outcome[id])
  const back = [...s.sent, ...ATTENTION_SHOPS.filter((id) => s.outcome[id])]
  const sentTimes = [...new Set(s.sent.map((id) => s.sentAt[id] ?? at(s, 'sent')))]

  const foot = (() => {
    if (tab !== 'today') return null
    if (!started) return <Button hint="review" icon="MessageCircle" onClick={() => d({ type: 'go', screen: 'review' })}>Review {ready.length} reminders</Button>
    if (needShare) return <Button hint="share" onClick={() => open(<ShareChats />)}>Share today’s chats</Button>
    if (s.chatShared && !s.promiseSaved && !s.dineshRead) return <Button hint="cta" onClick={() => d({ type: 'go', screen: 'reply' })}>See Dinesh’s reply</Button>
    if (s.orderIn && s.offer === 'none') return <Button onClick={() => d({ type: 'go', screen: 'order' })}>Review Dinesh’s order</Button>
    if (s.offer === 'unpaid') return <Button onClick={() => d({ type: 'go', screen: 'unpaid' })}>Decide on Dinesh’s order</Button>
    if (calls[0]) return <Button icon="Phone" onClick={() => call(calls[0])}>Call {calls[0] === 'mk' ? 'Maa Kripa' : 'Jai Ambe'}</Button>
    if (decide[0]) return <Button onClick={() => open(<CallOutcome id="ss" />)}>Decide on Shiv Shakti</Button>
    return null
  })()

  const pct = (n: number) => `${(n / t.due) * 100}%`
  const wide = tab !== 'today'
  // One filter at a time. If its last shop has moved on, the list shows everything again.
  const late = lateShops(s), some = shopsOf(s, s.kind)
  const kind: Kind = tab === 'all' && some.length ? s.kind : 'all'
  const listed = kind === 'all' ? late : some
  if (sort === 'amount') listed.sort((a, b) => b.due - a.due)
  if (sort === 'days') listed.sort((a, b) => b.daysLate - a.daysLate)
  const done = Object.keys(TODAY_SHOPS).filter((id) => isCompleted(s, id))
  const shopRow = (x: { id: string; initials: string; name: string; due: number; daysLate: number }) => (
    <li key={x.id} className="row"><Tap onClick={() => open(<ShopSheet id={x.id} />)}><Avatar>{x.initials}</Avatar><span className="grow"><b>{x.name}</b><small>{PAST[x.id].person}</small></span><span className="right"><b>{rs(x.due)}</b><small className={x.daysLate > 60 ? 'warnc' : ''}>{x.daysLate} day{x.daysLate > 1 ? 's' : ''} overdue</small></span></Tap></li>)
  const pick = (v: ListTab) => d({ type: 'set', patch: { listTab: v, kind: 'all' } })
  const filter = (k: Kind) => d({ type: 'set', patch: { kind: k } })
  const parts: [Kind, string, number][] = [['back', started ? 'Came back' : 'Done', back.length], ['remind', 'Remind', ready.length], ['call', 'Call', calls.length], ['decide', 'Decide', decide.length]]
  const only: Kind = parts.some(([k, , n]) => k === s.kind && n) ? s.kind : 'all'
  const shown = (k: Kind) => only === 'all' || only === k

  return (
    <div className="screen bluebg">
      <BlueBar title="GetPaid" sub="Monday, 11 January" />
      <main className="scroll list" ref={scroller} onScroll={onScroll}>
        <div className="summary" ref={summary}>
          <p className="caps">{wide ? 'All overdue payments' : moved ? 'Overdue this morning' : 'Overdue payments to chase today'}</p>
          <p className="metric">{rs(wide ? all.due : t.due)}</p>
          {wide || !moved ? <p className="from">from {wide ? all.shops : 6} shops who bought on credit</p> : <>
            <dl className="split">
              <div><dt>Received</dt><dd>{rs(t.received)}</dd></div><div><dt>Promised</dt><dd>{rs(t.promised)}</dd></div><div><dt>No date yet</dt><dd>{rs(t.open)}</dd></div>
            </dl>
            <div className="meter" role="img" aria-label={`${rs(t.received)} received, ${rs(t.promised)} promised, ${rs(t.open)} with no date yet`}><i style={{ width: pct(t.received) }} /><i style={{ width: pct(t.promised) }} /></div></>}
        </div>
        <div className="panel">
          <div className={`tabs three ${stuck ? 'stuck' : ''}`} role="tablist">
            <Tap role="tab" aria-selected={tab === 'today'} onClick={() => pick('today')}>To do today</Tap>
            <Tap role="tab" aria-selected={tab === 'insights'} onClick={() => pick('insights')}>Insights</Tap>
            <Tap role="tab" aria-selected={tab === 'all'} onClick={() => pick('all')}>All shops ({allDuesCount(s)})</Tap>
          </div>
          {tab === 'insights' && <Insights />}
          {tab === 'today' && <div className="groups">
            <div className="kinds-row"><div className="kinds" role="group" aria-label="Show">
              {([['all', 'All', 6], ...parts] as [Kind, string, number][]).filter(([, , n]) => n).map(([k, t, n]) => <Pill key={k} on={only === k} onClick={() => filter(k)}>{t} {n}</Pill>)}</div><InfoDot kind="sort" /></div>
            {shown('back') && back.length > 0 && <Group icon="Refresh" title={started ? 'What came back' : 'Done so far'} why={started ? `${s.sent.length} reminder${s.sent.length > 1 ? 's' : ''} sent${sentTimes.length === 1 ? ` at ${sentTimes[0]}` : ''}` : 'What you agreed or decided'}>{rows(back)}</Group>}
            {shown('remind') && ready.length > 0 && <Group icon="MessageCircle" title={!started ? 'Send a reminder' : ready.every((id) => s.drafts[id].leftOut) ? 'Left out today' : 'Not sent yet'} why={!started ? `${shops(ready.length)}, messages are ready` : ready.every((id) => s.drafts[id].leftOut) ? 'You chose not to message' : 'Tap a shop to open its message'} sum={sumOf(ready)}
              foot={!started && <Tap className="help" onClick={() => open(<PartsInfo />)}><Icon name="Info" size={17} />What does “pay in parts” mean?</Tap>}>{rows(ready)}</Group>}
            {shown('call') && calls.length > 0 && <Group icon="Phone" title="Call them" why={`${shops(calls.length)} that paid after a call`} sum={sumOf(calls)}>{rows(calls)}</Group>}
            {shown('decide') && decide.length > 0 && <Group icon="User" title="Decide what to do" why="Two calls brought no payment" sum={sumOf(decide)}>{rows(decide)}</Group>}
            {only === 'all' && s.lesson && s.promiseSaved && s.clock === '10:30' && (
              <section className="lesson"><p className="lesson-tag"><Icon name="Spark" size={17} />Learned today<InfoDot kind="lesson" /></p>
                <b>{s.lesson}</b><p>Two messages got no date. One call did.</p>{dineshPromised(s) > 0 && <p>If he keeps {s.promise!.day}’s promise, he can take more goods next time.</p>}
                <Tap className="lesson-main" hint="next" onClick={() => { d({ type: 'set', patch: { nextSeen: true } }); open(<NextList />) }}>See how the next list changes<Icon name="ChevronRight" size={18} /></Tap>
                <div className="lesson-act"><Tap className="plain blue" onClick={() => open(<LessonSheet />)}>Change</Tap>
                  <Tap className="plain blue" onClick={() => { const was = s.lesson; d({ type: 'set', patch: { lesson: null } }); say('Forgotten', () => d({ type: 'set', patch: { lesson: was } })) }}>Forget</Tap></div></section>)}
            {!started && only === 'all' && <p className="rest">8 more shops owe smaller amounts, {rs(laterTotal())} in all. Their reminders come up on {longDate(LATER_DAY)}. <Tap className="plain blue" onClick={() => pick('all')}>See all shops</Tap></p>}
          </div>}
          {tab === 'all' && <>
            <Filters late={late} value={kind} onPick={filter} />
            <div className="intro"><span className="grow">{kind === 'all' ? 'Tap a shop to see how it pays' : <><b>{KIND[kind]}</b><br />{shops(listed.length)}, {rs(sumDue(listed))} due</>}</span>{kind !== 'all' && <Tap className="chip-link" onClick={() => filter('all')}>Show all</Tap>}<Tap className="chip-link" onClick={() => open(<SortSheet value={sort} onPick={setSort} />)}><Icon name="SortArrows" size={18} />Sort</Tap></div>
            {sort === 'suggested' && kind === 'all' ? <>
              <Band right={rs(all.due - laterTotal())}>Chase today</Band><ul className="rows">{listed.filter((x) => !x.id.startsWith('l')).map(shopRow)}</ul>
              <Band right={rs(laterTotal())}>Reminder on {longDate(LATER_DAY)}</Band><ul className="rows">{listed.filter((x) => x.id.startsWith('l')).map(shopRow)}</ul>
            </> : <ul className="rows">{listed.map(shopRow)}</ul>}
            {kind === 'all' && done.length > 0 && <><Band>Paid in full today</Band>{rows(done)}</>}
          </>}
        </div>
      </main>
      {foot && <Footer>{foot}</Footer>}
    </div>
  )
}

const KIND: Record<Kind, string> = {
  all: 'All late shops', back: 'Came back', remind: 'Send a reminder', call: 'Call them', decide: 'Decide what to do', dated: 'Gave a date', wait: 'No date yet', later: `Reminder on ${longDate(LATER_DAY)}`,
  b0: 'Up to 1 week late', b1: '1 to 4 weeks late', b2: '1 to 2 months late', b3: 'Over 2 months late', slow: 'Paying slower each time', top: 'Three largest dues',
}
const Pill = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) => <Tap className="kind" aria-pressed={on} onClick={onClick}><span>{children}</span></Tap>

/** Two ways to look at the same shops: what to do next, and how they pay. The tiles add up to every late shop. */
function Filters({ late, value, onPick }: { late: Late[]; value: Kind; onPick: (k: Kind) => void }) {
  const { s } = useApp()
  const tiles: [Kind, IconName, string][] = [['remind', 'MessageCircle', 'Remind'], ['call', 'Phone', 'Call'], ['decide', 'User', 'Decide'], ['dated', 'Check', 'Gave a date'], ['wait', 'Clock', 'No date yet'], ['later', 'Alarm', 'On Saturday']]
  const pills: [Kind, string][] = [['top', 'Three largest'], ['slow', 'Paying slower'], ['b0', 'Up to 1 week'], ['b1', '1 to 4 weeks'], ['b2', '1 to 2 months'], ['b3', 'Over 2 months']]
  const flip = (k: Kind) => onPick(value === k ? 'all' : k)
  return (
    <div className="filters-box">
      <div className="nx-row" role="group" aria-label="By what to do next">{tiles.map(([k, icon, t]) => { const l = late.filter((x) => x.next === k); return l.length > 0 && (
        <Tap key={k} className="nx" aria-pressed={value === k} onClick={() => flip(k)}><span className="nx-ic"><Icon name={icon} size={20} /></span><b>{t}</b><small>{l.length} shop{l.length > 1 ? 's' : ''}</small><em>{rs(sumDue(l))}</em></Tap>) })}</div>
      <div className="kinds" role="group" aria-label="By how they pay">{pills.map(([k, t]) => shopsOf(s, k).length > 0 && <Pill key={k} on={value === k} onClick={() => flip(k)}>{t}</Pill>)}</div>
    </div>
  )
}

function Group({ icon, title, why, sum, children, foot }: { icon: IconName; title: string; why: string; sum?: string; children: ReactNode; foot?: ReactNode }) {
  return (
    <section className="group"><header><span className="group-ic"><Icon name={icon} size={20} /></span><div className="grow"><h2>{title}</h2><p>{why}</p></div>{sum && <b>{sum}</b>}</header>{children}{foot}</section>
  )
}

function ShopRow({ id, v }: { id: AttentionId | MsgShopId; v: RowView }) {
  const x = TODAY_SHOPS[id]
  return (
    <li className={`row ${v.phone ? 'has-call' : ''}`}><Tap onClick={v.go}><Avatar>{x.initials}</Avatar>
      <span className="grow"><b>{x.name}</b><small key={v.sub} className="fresh">{v.sub}</small></span>
      <span className="right"><b>{v.amount}</b>{!v.phone && <em key={v.label} className={`fresh ${v.tone ?? 'link'}`}>{v.label}</em>}</span></Tap>
      {v.phone && <Tap className="callbtn" aria-label={`Call ${x.name}`} onClick={v.phone}><Icon name="Phone" size={20} /></Tap>}</li>
  )
}

function msgRow(id: MsgShopId, s: State, d: ReturnType<typeof useApp>['d'], share: () => void): RowView {
  const x = TODAY_SHOPS[id]
  const chat = () => { d({ type: 'set', patch: { chat: id } }); d({ type: 'go', screen: 'chat' }) }
  const to = (screen: State['screen']) => () => d({ type: 'go', screen })
  if (!s.sent.includes(id)) return s.drafts[id].leftOut
    ? { sub: 'Left out today', amount: rs(x.due), label: 'Add back', go: () => d({ type: 'draft', id, patch: { leftOut: false } }) }
    : { sub: x.reason, amount: rs(x.due), label: x.action, go: () => { d({ type: 'set', patch: { focus: id } }); d({ type: 'go', screen: 'review' }) } }
  const waiting: RowView = { sub: `Reminder sent at ${s.sentAt[id] ?? at(s, 'sent')}`, amount: rs(x.due), label: 'Waiting', tone: 'wait', go: chat }
  if (id === 'an') return s.meenaPaid ? { sub: `Paid at ${at(s, 'meena')}, thanked`, amount: '₹0 left', label: 'Paid', tone: 'good', go: chat } : waiting
  if (id === 'vp') return s.vermaPromised ? { sub: `${rs(VERMA_PROMISE)} on ${shortDate('13 January')}`, amount: rs(x.due), label: 'Promised', tone: 'dated', go: chat } : waiting
  const p = s.promise, left = NEW_STAR.owes - dineshPaid(s)
  if (s.offer === 'paid') return left
    ? { sub: `${rs(s.collect)} paid, ${s.promiseSaved && p ? `rest ${shortDate(p.date)}` : 'rest open'}`, amount: `${rs(left)} left`, label: 'Part paid', tone: 'good', go: to('paid') }
    : { sub: `Paid at ${at(s, 'paid')}, thanked`, amount: '₹0 left', label: 'Paid', tone: 'good', go: to('paid') }
  if (s.offer === 'sent' || s.offer === 'read') return { sub: `Offer sent, ${rs(s.collect)} to pay`, amount: rs(left), label: 'Waiting', tone: 'wait', go: to('offer') }
  if (s.orderIn && s.offer === 'none') return { sub: s.promiseSaved && p ? 'Promised, ordering again' : `New order, ${rs(NEW_STAR.order)}`, amount: `${rs(left)} left`, label: 'Review order', go: to('order') }
  if (s.offer === 'unpaid') return { sub: 'Hasn’t paid. Nothing ships yet', amount: `${rs(left)} left`, label: 'Decide', go: to('unpaid') }
  if (s.promiseSaved && p) return { sub: `${rs(dineshPromised(s))} on ${shortDate(p.date)}`, amount: `${rs(left)} left`, label: 'Promised', tone: 'dated', go: s.offer === 'none' ? chat : to('offer') }
  if (s.dineshRead) return { sub: s.dineshRead === 'soon' ? 'You expect payment soon' : 'Putting it off, no date', amount: rs(left), label: 'Call Dinesh', go: to('reply') }
  if (s.chatShared) return { sub: s.replyKind === 'tight' ? 'Wants to talk' : 'Reply isn’t clear', amount: rs(left), label: 'See reply', go: to('reply') }
  if (s.replied) return { ...waiting, label: 'Share chat', tone: 'link', go: share }
  return waiting
}

function SortSheet({ value, onPick }: { value: 'suggested' | 'amount' | 'days'; onPick: (v: 'suggested' | 'amount' | 'days') => void }) {
  const { close } = useApp()
  const o: { value: typeof value; label: ReactNode; sub?: string }[] = [{ value: 'suggested', label: 'Grouped by day', sub: 'Shops to chase today come first' }, { value: 'amount', label: 'Largest due first' }, { value: 'days', label: 'Longest overdue first' }]
  return <Sheet title="Sort"><Choices name="Sort" value={value} options={o} onPick={(v) => { onPick(v); close() }} /></Sheet>
}

function LessonSheet() {
  const { s, d, close } = useApp()
  const o = ['Call Dinesh first next time', 'Message Dinesh first next time', 'Ask me each time about Dinesh']
  return <Sheet title="Next time with Dinesh"><Choices name="Next time" value={s.lesson} options={o.map((x) => ({ value: x, label: x }))} onPick={(v) => { d({ type: 'set', patch: { lesson: v } }); close() }} /></Sheet>
}
