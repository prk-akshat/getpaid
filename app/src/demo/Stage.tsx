import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useApp } from '../app'
import { LATER_DAY, REPLY, SET_UP, TODAY, longDate, shortDate } from '../data'
import { rs, suggestedCollect } from '../rules'
import { activity, dineshOwes, dineshPromised, justPaid, nextUnsent, reduce, type State } from '../state'
import { STAGES, STEPS, backward, forward, stateAt, stepIndex, stepOf, words } from '../story'
import { Icon } from '../ui/kit'
import { Phone } from './Phone'

const W = 393, H = 852, BEZEL = 13

function useViewport() {
  const get = () => ({ w: innerWidth, h: innerHeight })
  const [v, set] = useState(get)
  useLayoutEffect(() => { const f = () => set(get()); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  return v
}

/** Taps the highlighted control for you, so the story can be watched or filmed. */
function usePlay(playing: boolean, stop: () => void) {
  const { s, d, sheet } = useApp()
  const ref = useRef({ s, d, stop })
  ref.current = { s, d, stop }
  useEffect(() => {
    if (!playing) return
    let el: HTMLElement | null = null, since = 0, scrolled = false, idle = performance.now()
    const wait = (s: State): Record<string, number> => ({ today: 3500, scan: s.khataFix === null ? 3600 : 1600, home: 3000, list: 4600, review: 4600, chat: 1100, reply: 4600, call: 2200, note: 3600, order: 6400, paid: 4800, ...(s.clock === '10:30' ? { list: 5200 } : {}) })
    const id = setInterval(() => {
      const { s, d, stop } = ref.current, now = performance.now()
      const hit = [...document.querySelectorAll<HTMLElement>('.glass [data-hinted]')].pop() ?? null
      const scroller = document.querySelector<HTMLElement>('.glass .app .scroll')
      if (hit !== el) { el = hit; since = now; scrolled = false }
      if (hit) {
        idle = now
        const need = hit.closest('.banner') ? 2200 : hit.closest('.sheet') ? 2600 : s.screen === 'chat' && s.replied ? 2600 : s.screen === 'note' && s.note === 'ready' ? 1600 : wait(s)[s.screen] ?? 3000
        if (!scrolled && now - since > need * 0.35 && scroller && !['chat', 'home'].includes(s.screen) && !hit.closest('.sheet') && !hit.closest('.banner')) { scrolled = true; scroller.scrollTo({ top: scroller.scrollHeight, behavior: 'smooth' }) }
        if (now - since > need) {
          const r = hit.getBoundingClientRect(), dot = document.createElement('i')
          dot.className = 'touch'; dot.style.left = `${r.left + r.width / 2}px`; dot.style.top = `${r.top + r.height / 2}px`
          document.body.append(dot); setTimeout(() => dot.remove(), 600)
          el = null; since = now
          setTimeout(() => hit.click(), 180)
        }
      } else if (s.screen === 'offer' && s.offer === 'read') { if (now - idle > 4000) { idle = now; d({ type: 'pay' }) } }
      else if (s.screen === 'list' && s.nextSeen && now - idle > 5000) stop()
    }, 200)
    return () => clearInterval(id)
  }, [playing])
  return sheet
}

/** The two hard moments, one tap away at any time. */
function WhatIf({ then }: { then?: () => void }) {
  const { show } = useApp()
  return (
    <div className="whatif"><b>What if</b>
      <button type="button" onClick={() => { show(stateAt('reply', true)); then?.() }}>AI isn’t sure</button>
      <button type="button" onClick={() => { show(reduce(stateAt('offer'), { type: 'noPay' })); then?.() }}>The money doesn’t come</button>
    </div>
  )
}

function Rail({ i, playing, setPlaying }: { i: number; playing: boolean; setPlaying: (b: boolean) => void }) {
  const { s, jump, show, guide, setGuide } = useApp()
  const now = stepOf(s), at = stepIndex(s)
  const step = STEPS[i], say = words(s, step)
  const go = (id: string) => { setPlaying(false); jump(id) }
  const ended = i === STEPS.length - 1 && (s.nextSeen || now === 'insights')
  return (
    <section className="rail" aria-label="Guided demo">
      <h1>GetPaid</h1>
      <p className="promise">Get your dues in, <em>shop by shop</em></p>
      <p className="meet"><b>Meet the owner of Malwa Kirana Wholesale, Indore.</b> About 80 shops buy from them on credit. On Monday, 14 are late, and one of them is about to order again.</p>
      <div className="rail-actions">
        <button type="button" className="play" onClick={() => { if (!playing && (ended || !now)) jump('today'); if (!playing) setGuide(true); setPlaying(!playing) }}><Icon name={playing ? 'Pause' : 'PlaySolid'} size={17} />{playing ? 'Pause' : 'Play the story'}</button>
        <button type="button" className="ghost" onClick={() => go('today')}><Icon name="RotateCounterClockWise" size={17} />Start again</button>
      </div>
      <nav className="journey" aria-label="Stages">{STAGES.map((g) => {
        const mine = STEPS.map((x, n) => ({ x, n })).filter(({ x }) => x.stage === g)
        return <button type="button" key={g} aria-current={g === step.stage ? 'true' : undefined} onClick={() => go(mine[0].x.id)}><b>{g}</b><span>{mine.map(({ n }) => <i key={n} className={n < i ? 'did' : n === i ? 'on' : ''} />)}</span></button>
      })}</nav>
      <ol className="steps">
        {STEPS.map((x, n) => x.stage !== step.stage ? null : (
          <li key={x.id} className={n === i ? 'now' : n < i ? 'past' : ''}>
            <button type="button" onClick={() => go(x.id)} aria-current={x.id === now ? 'step' : undefined}><span className="no">{n + 1}</span><b>{n === i ? say.title : x.title}</b><Time dated={n === i}>{n === i ? say.time : x.time}</Time></button>
            {n === i && <div className="step-body" key={x.id + say.title}><h2 className="say">{say.say[1] ? <>{say.say[0]} <b>{say.say[1]}</b></> : <b>{say.say[0]}</b>}</h2><p>{say.note}</p>
              {guide && at >= 0 && now !== 'insights' && <p className="do">{doText(x.do, s)}</p>}<PlayDinesh />
              <div className="because"><b>Why it matters</b><p>{say.why}</p></div><DaysLine /></div>}
          </li>
        ))}
      </ol>
      <WhatIf then={() => setPlaying(false)} />
      <div className="rail-foot">
        <label className="switch"><input type="checkbox" checked={guide} onChange={(e) => { setGuide(e.target.checked); if (!e.target.checked) setPlaying(false) }} /><i />Show where to tap</label>
        <div className="arrows"><button type="button" aria-label="Previous step" disabled={i === 0} onClick={() => { setPlaying(false); show(backward(s, i)) }}><Icon name="ArrowLeft" size={18} /></button><button type="button" aria-label="Next step" disabled={i === STEPS.length - 1} onClick={() => { setPlaying(false); show(forward(s, i)) }}><Icon name="ArrowRight" size={18} /></button></div>
      </div>
    </section>
  )
}
/** The open step says the day as well, because the khata went in on an earlier one. */
const Time = ({ children, dated }: { children: string; dated?: boolean }) => { const clock = /^\d+:/.test(children); return <time className={clock ? '' : 'word'}>{clock && dated && <span className="on-day">{shortDate(TODAY)}, </span>}{children}</time> }

/** The few days the story touches, so a date on the phone always has a place. */
function DaysLine() {
  const { s } = useApp()
  const p = dineshPromised(s) > 0 ? s.promise : null
  const days = [{ d: '17 December', t: 'The khata goes in', on: s.screen === 'scan' }, { d: TODAY, t: 'Today, in this story', on: !['today', 'scan'].includes(s.screen) },
    ...(p ? [{ d: p.date, t: `Dinesh promised ${rs(dineshPromised(s))}`, on: false }] : []), ...(p?.date === LATER_DAY ? [] : [{ d: LATER_DAY, t: 'Reminders to 8 smaller shops', on: false }])]
    .sort((a, b) => dayNo(a.d) - dayNo(b.d))
  return <div className="days-line" role="list" aria-label="Days in this story">{days.map((x) => <div role="listitem" key={x.d} className={x.on ? 'on' : ''} aria-current={x.on ? 'date' : undefined}><b>{shortDate(x.d)}</b><span>{x.t}</span></div>)}</div>
}
const dayNo = (d: string) => parseInt(d) + (d.includes('January') ? 31 : 0)

function doText(t: string, s: State) {
  if (s.screen === 'list' && s.clock === '10:30' && s.nextSeen) return 'That is the story. Look around, or try a “What if”'
  if (s.screen === 'list' && s.clock === '10:30' && !(s.promiseSaved && s.lesson)) return 'That is this path. Tap “Start again”, or look around'
  if (s.screen === 'chat' && !s.replied && s.sent.includes(s.chat) && !nextUnsent(s)) return 'All sent. Dinesh is about to reply'
  if (s.screen === 'list' && s.sent.includes('ns') && !s.replied) return 'Watch the list. Dinesh is about to reply'
  if (s.screen === 'chat' && s.replied && !s.chatShared) return 'Dinesh has replied. Go back to GetPaid'
  if (s.replied && !s.chatShared) return 'Share the chats, so GetPaid can read replies'
  if (s.screen === 'reply' && s.replyKind === 'unclear') return 'Tell GetPaid what he means'
  if (s.screen === 'scan' && s.khataFix !== null) return s.khataFix === 7200 ? 'Tap “Add 5 shops”' : 'Tap “Add 5 shops”. In this story Om Kirana owes ₹7,200, so the next screens use that'
  if (s.screen === 'call') return 'End the call when you’re ready'
  if (s.screen === 'note' && s.note !== 'done') return 'Tap the microphone and say what you agreed'
  if (s.screen === 'list' && s.orderIn && s.offer === 'none') return 'Tap the new order'
  if (s.screen === 'list' && !s.orderIn && (s.promiseSaved || s.dineshRead)) return 'Watch the list. Other shops are replying'
  if (s.screen === 'list' && justPaid(s)) return 'Tap the payment'
  if (s.screen === 'unpaid') return 'Choose what goes on the van'
  if (s.screen === 'order' && !s.collect) return 'Tap “Approve and ship”'
  if (s.screen === 'offer' && !['sent', 'read'].includes(s.offer)) return 'Tap “Back to the list”'
  if (s.screen === 'list' && ['sent', 'read'].includes(s.offer)) return 'Watch the list. The money is on its way'
  return t
}

/** The evaluator plays the shop. */
function PlayDinesh() {
  const { s, d } = useApp()
  if (s.screen === 'offer' && (s.offer === 'sent' || s.offer === 'read')) return (
    <div className="dinesh"><b>What does Dinesh do?</b><div><button type="button" onClick={() => d({ type: 'pay' })}>Pays {rs(s.collect)}</button><button type="button" onClick={() => d({ type: 'noPay' })}>Doesn’t pay by 10:15</button></div></div>)
  if (s.screen === 'reply') return (
    <div className="dinesh"><b>What does Dinesh write?</b><div>
      {(['tight', 'unclear'] as const).map((k) => <button type="button" key={k} aria-pressed={s.replyKind === k} onClick={() => d({ type: 'set', patch: { replyKind: k, collect: suggestedCollect(k === 'tight') } })}>{REPLY[k]}</button>)}</div></div>)
  return null
}

function Side() {
  const { s } = useApp()
  const log = activity(s), o = dineshOwes(s), due = dineshPromised(s)
  const box = useRef<HTMLOListElement>(null)
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }) }, [log.length, log[log.length - 1]?.text])
  return (
    <aside className="side" aria-label="Behind the screen">
      <h2>Who does the work</h2>
      <ol className="log" ref={box} tabIndex={0}>
        {log.length ? log.map((x, i) => { const early = !x.time.includes(':'); return <Fragment key={x.time + x.who + x.text}>
          {(i === 0 || early !== !log[i - 1].time.includes(':')) && <li className="log-day">{early ? SET_UP.long : longDate(TODAY)}</li>}
          <li className={x.who === 'GetPaid' ? 'gp' : x.who === 'You' ? 'you' : ''}><time>{early ? '' : x.time}</time><div><b>{x.who}</b><p>{x.text}</p></div></li></Fragment> })
          : <li className="none">Nothing yet. The owner is still working from the khata.</li>}
      </ol>
      <div className="dues"><h2>What Dinesh owes</h2>
        <p className="dues-num">{rs(o.old + o.goods)}</p>
        <div className="dues-bar" role="img" aria-label={`Old bill ${rs(o.old)}, today’s goods ${rs(o.goods)}`}><i style={{ width: `${(o.old / 39000) * 100}%` }} /><i style={{ width: `${(o.goods / 39000) * 100}%` }} /><u /></div>
        <p>{o.goods ? `${rs(o.old)} old bill and ${rs(o.goods)} of today’s goods. ` : `${rs(o.old)} old bill. `}{due > 0 && s.promise ? `${due === o.old ? (o.goods ? 'The old bill is' : 'It is') : `${rs(due)} is`} promised for ${longDate(s.promise.date)}. ` : ''}Full credit would make it ₹39,000.</p>
      </div>
      <p className="sim">The khata photo, WhatsApp, calls, payment links and dispatch are simulated. The AI steps follow a script. Nothing leaves this page.</p>
    </aside>
  )
}

export function Stage() {
  const { s, show } = useApp()
  const v = useViewport()
  const small = v.w < 720
  const [playing, setPlaying] = useState(false)
  const [menu, setMenu] = useState(false)
  const [asking, setAsking] = useState(false)
  usePlay(playing, () => setPlaying(false))

  // Screens outside the story keep the last step they were opened from.
  const now = stepOf(s), at = stepIndex(s), last = useRef(0)
  if (at >= 0) last.current = at
  const i = last.current
  const move = (by: 1 | -1) => { setPlaying(false); setAsking(false); show(by > 0 ? forward(s, i) : backward(s, i)) }
  const moveRef = useRef(move)
  moveRef.current = move
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea,select,[role=dialog]')) return
      if (e.key === 'ArrowRight') { e.preventDefault(); moveRef.current(1) }
      if (e.key === 'ArrowLeft') { e.preventDefault(); moveRef.current(-1) }
    }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [])
  // Keep the address in step, so a link or a refresh opens the same place.
  useEffect(() => {
    if (!now || location.hash === `#/${now}`) return
    // File previews inside apps do not allow address changes. The demo works without them.
    try { history.replaceState(null, '', `#/${now}`) } catch { /* keep going */ }
  }, [now])

  if (small) return (
    <div className="mobile">
      <div className="strip">
        <button type="button" aria-label="Previous step" disabled={i === 0} onClick={() => move(-1)}><Icon name="ChevronLeft" size={20} /></button>
        <button type="button" className="strip-main" aria-expanded={menu} onClick={() => setMenu(!menu)}><b>{words(s, STEPS[i]).title}</b><Icon name="ChevronDown" size={16} /></button>
        <button type="button" className="strip-if" aria-expanded={asking} onClick={() => { setMenu(false); setAsking(!asking) }}>What if</button>
        <button type="button" aria-label="Next step" disabled={i === STEPS.length - 1} onClick={() => move(1)}><Icon name="ChevronRight" size={20} /></button>
        <small>Student concept, scripted demo, not a Razorpay product</small>
      </div>
      {!menu && <div className="strip-extra">{asking ? <WhatIf then={() => setAsking(false)} /> : <PlayDinesh />}</div>}
      <div className="mobile-phone"><Phone /></div>
      {menu && <div className="mobile-menu"><Rail i={i} playing={playing} setPlaying={(b) => { setPlaying(b); setMenu(false) }} /><p className="sim">The khata photo, WhatsApp, calls, payment links and dispatch are simulated. The AI steps follow a script. Not a Razorpay product.</p><button type="button" className="play" onClick={() => setMenu(false)}>Back to the phone</button></div>}
    </div>
  )

  // The phone leaves room for the strip on top, the text on the left and the log on the right.
  const between = (lo: number, x: number, hi: number) => Math.max(lo, Math.min(hi, x))
  const room = v.w <= 1140 ? v.w * 0.48 - 26 : v.w * 0.54 - between(190, v.w * 0.176, 330) - between(26, v.w * 0.041, 80) - 40
  const scale = Math.min(1, (v.h - between(44, v.h * 0.063, 62) - 62) / (H + BEZEL * 2), room / (W + BEZEL * 2))
  return (
    <div className="stage">
      <Rail i={i} playing={playing} setPlaying={setPlaying} />
      <div className="device-col">
        <div className="device-box" style={{ width: (W + BEZEL * 2) * scale, height: (H + BEZEL * 2) * scale }}>
          <div className="device" style={{ transform: `scale(${scale})` }}><i className="k k1" /><i className="k k2" /><i className="k k3" /><i className="k k4" /><Phone /><span className="island"><i /></span></div>
        </div>
        <p className="concept">Student concept, sample data. Not a Razorpay product.</p>
      </div>
      <Side />
    </div>
  )
}
