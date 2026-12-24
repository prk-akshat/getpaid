import type { ReactNode } from 'react'
import { useApp } from '../app'
import { ATTENTION_SHOPS, PAST, SET_UP, TODAY_SHOPS, WORKED } from '../data'
import { rs } from '../rules'
import { ageing, expected, readyIds, totals } from '../state'
import { Icon, Tap } from '../ui/kit'
import { CallOutcome, ShopSheet, useCall } from '../ui/sheets'

function Card({ ask, answer, children, act, onAct }: { ask: string; answer: ReactNode; children: ReactNode; act?: string; onAct?: () => void }) {
  return (
    <section className="insight"><p className="ask-line">{ask}</p><h2>{answer}</h2>{children}
      {act && <Tap className="insight-act" onClick={onAct}>{act}<Icon name="ChevronRight" size={18} /></Tap>}</section>
  )
}

const Bar = ({ label, sub, value, of, strong }: { label: string; sub: string; value: string; of: number; strong?: boolean }) => (
  <li className={strong ? 'strong-bar' : ''}><span className="bar-top"><b>{label}</b><span>{sub}</span><b>{value}</b></span><span className="bar"><i style={{ width: `${of * 100}%` }} /></span></li>
)

/** Four questions a wholesaler asks about credit. Every answer ends in something to do. */
export function Insights() {
  const { s, d, open } = useApp()
  const call = useCall()
  const a = ageing(s), t = totals(s), ex = expected(s), ready = readyIds(s)
  const top = Math.max(...a.bands.map((b) => b.due))
  const old = a.bands[3], ssOut = s.outcome.ss
  const toCall = (['mk', 'ja'] as const).find((id) => !s.outcome[id])
  const slow = (['ss', 'ns', 'mk', 'an'] as const)
  const pct = ([x, n]: readonly [number, number]) => x / n
  const newOrder = s.orderIn && s.offer === 'none'
  const noDate = [...ATTENTION_SHOPS].filter((id) => s.outcome[id]?.kind !== 'promise').length
  return (
    <div className="insights">
      <Card ask="How long has my money been stuck?" answer={<>{rs(old.due)} is more than two months late</>}
        act={ssOut ? 'See Shiv Shakti' : 'Decide on Shiv Shakti'} onAct={() => open(<CallOutcome id="ss" />)}>
        <ul className="bars">{a.bands.map((b, i) => <Bar key={b.label} label={b.label} sub={b.shops ? `${b.shops} shop${b.shops > 1 ? 's' : ''}` : 'None'} value={rs(b.due)} of={b.due / top} strong={i === 3} />)}</ul>
        <p className="so">All of it is one shop. The longer it waits, the harder it is to collect.</p>
      </Card>

      <Card ask="When will money come in?" answer={ex.length ? <>{rs(t.promised)} has a date this week</> : <>No shop has given a date yet</>}
        act={ready.length === 3 ? 'Review 3 reminders' : 'See who to call'} onAct={() => (ready.length === 3 ? d({ type: 'go', screen: 'review' }) : d({ type: 'set', patch: { listTab: 'today' } }))}>
        {ex.length > 0 && <ul className="dates">{ex.map((x) => <li key={x.id}><span className="date"><b>{x.date.split(' ')[0]}</b>{x.day.slice(0, 3)}</span><span className="grow">{x.name}</span><b>{rs(x.amount)}</b></li>)}</ul>}
        <p className="so">{ex.length ? <>{rs(t.open)} has no date. {noDate > 0 && `${noDate} shop${noDate > 1 ? 's' : ''} still need${noDate > 1 ? '' : 's'} a call or a decision.`}</> : 'Reminders are ready for three shops. A reply with a day and an amount shows up here.'}</p>
      </Card>

      <Card ask="Who is getting slower?" answer="Two shops take longer with every bill"
        act={newOrder ? 'Review Dinesh’s new order' : 'See Dinesh’s record'} onAct={() => (newOrder ? d({ type: 'go', screen: 'order' }) : open(<ShopSheet id="ns" />))}>
        <p className="key">Days taken to pay the last four bills</p>
        <ul className="slow">{slow.map((id) => { const x = PAST[id].days, up = x[3] - x[0]; return (
          <li key={id}><span className="grow"><b>{TODAY_SHOPS[id].name}</b><small className={up > 9 ? 'warnc' : ''}>{up > 9 ? `${up} days slower` : 'About the same'}</small></span>
            <span className="cols" role="img" aria-label={x.join(', ') + ' days'}>{x.map((n, i) => <span key={i}><em>{n}</em><i style={{ height: 4 + n * 0.42 }} className={up > 9 ? 'hot' : ''} /></span>)}</span></li>) })}</ul>
        <p className="so">When these shops order again, ask for part of the old bill first.</p>
      </Card>

      <Card ask="What gets shops to pay?" answer="Calls work more often than messages"
        act={toCall ? `Call ${TODAY_SHOPS[toCall].name}` : undefined} onAct={() => toCall && call(toCall)}>
        <p className="key">Paid within 3 days of being asked, since {SET_UP.long}</p>
        <ul className="bars"><Bar label="After a call" sub={`${WORKED.call[0]} of ${WORKED.call[1]}`} value={`${Math.round(pct(WORKED.call) * 100)}%`} of={pct(WORKED.call)} strong /><Bar label="After a message" sub={`${WORKED.message[0]} of ${WORKED.message[1]}`} value={`${Math.round(pct(WORKED.message) * 100)}%`} of={pct(WORKED.message)} /></ul>
        <p className="so">Calls take your time, so GetPaid keeps them for shops where a message isn’t enough.</p>
      </Card>
      <p className="sample">Sample data for this demo</p>
    </div>
  )
}
