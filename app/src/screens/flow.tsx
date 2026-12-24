import { useEffect, useState } from 'react'
import { useApp } from '../app'
import { CONTACT, LANGS, MSG_SHOPS, NEW_STAR, REPLY, TODAY_SHOPS, TONES, TODAY, VOICE_NOTE, draftText, longDate, shortDate, type Lang, type MsgShopId, type Tone } from '../data'
import { fullCredit, loadText, makePlan, rs, suggestedCollect } from '../rules'
import { END, at as timeOf, dineshOwes, fridayPromise, lastOrderCall, offerMessage, promiseMessage, thankYou } from '../state'
import { Avatar, Band, BlueBar, Button, Confirm, Footer, Icon, Stages, Tap, WhiteBar } from '../ui/kit'
import { InfoDot } from '../ui/info'
import { CallOutcome, ChangePlan, EditPromise, EditText, OrderCall, OrderDetails } from '../ui/sheets'

// ---------- C1 Review reminders ----------
export function Review() {
  const { s, d, open } = useApp()
  const ids = MSG_SHOPS.filter((id) => !s.sent.includes(id))
  const [on, setOn] = useState<MsgShopId | null>(s.focus && ids.includes(s.focus) ? s.focus : ids[0] ?? null)
  const kept = ids.filter((id) => !s.drafts[id].leftOut)
  const total = kept.reduce((n, id) => n + TODAY_SHOPS[id].due, 0)
  return (
    <div className="screen bluebg">
      <BlueBar title="Review reminders" sub={kept.length ? `${rs(total)} overdue across ${kept.length} shop${kept.length > 1 ? 's' : ''}` : 'No shops chosen'} />
      <main className="scroll panel first pad-sheet">
        <div className="info"><p className="grow">GetPaid drafts reminders in your style using past WhatsApp chats you’ve shared.</p><InfoDot kind="draft" /></div>
        {ids.map((id) => {
          const x = TODAY_SHOPS[id], c = CONTACT[id], dr = s.drafts[id], isOn = on === id
          const change = (tone: Tone, lang: Lang) => d({ type: 'draft', id, patch: { tone, lang, text: draftText(id, tone, lang) } })
          return (
            <section key={id} className={`draft ${dr.leftOut ? 'out' : ''}`}>
              <Tap className="draft-head" aria-expanded={isOn} onClick={() => setOn(isOn ? null : id)}>
                <Avatar>{x.initials}</Avatar><span className="grow"><b>{x.name}</b><small>{dr.leftOut ? 'Left out today' : c.sub}</small></span><b className="amt">{rs(x.due)}</b><Icon name={isOn ? 'ChevronUp' : 'ChevronDown'} size={20} />
              </Tap>
              {isOn && <div className="draft-body">
                <p className="quiet">{c.note}</p>
                <div className="selects">
                  <Select label="Tone" value={dr.tone} options={TONES} onChange={(v) => change(v, dr.lang)} />
                  <Select label="Language" value={dr.lang} options={LANGS} onChange={(v) => change(dr.tone, v)} />
                </div>
                <p className="msg" key={dr.text} lang={dr.lang === 'Hindi' ? 'hi' : undefined}>{dr.text}</p>
                <div className="between">
                  <Tap className="plain blue strong" onClick={() => open(<EditText title={`Message to ${c.person}`} value={dr.text} onSave={(text) => d({ type: 'draft', id, patch: { text } })} />)}><Icon name="Edit" size={19} />Edit message</Tap>
                  <Tap className="plain" onClick={() => d({ type: 'draft', id, patch: { leftOut: !dr.leftOut } })}>{dr.leftOut ? 'Add back' : 'Leave out'}</Tap>
                </div>
              </div>}
            </section>
          )
        })}
        <p className="linknote"><Icon name="Link" size={20} />Each shop gets its own payment link. They can pay all of it, or a part now.</p>
      </main>
      <Footer ruled note={kept.length ? 'You’ll send each reminder yourself.' : 'Add back at least one shop to continue.'}>
        <Button hint="continue" icon="WhatsApp" disabled={!kept.length} onClick={() => d({ type: 'openChats' })}>Continue to WhatsApp</Button>
      </Footer>
    </div>
  )
}

function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <label className="select"><span>{label}</span>
      <span className="select-box"><select value={value} onChange={(e) => onChange(e.target.value as T)}>{options.map((o) => <option key={o}>{o}</option>)}</select><Icon name="ChevronDown" size={18} /></span>
    </label>
  )
}

// ---------- D1 Dinesh replied ----------
export function Reply() {
  const { s, d, say } = useApp()
  const unclear = s.replyKind === 'unclear'
  const call = () => { d({ type: 'set', patch: { callWith: 'ns' } }); d({ type: 'go', screen: 'call' }) }
  const decide = (read: 'soon' | 'later') => { d({ type: 'noPromise', read }); say('Saved. No promise recorded') }
  return (
    <div className="screen bluebg">
      <BlueBar title="Dinesh replied" sub="New Star" />
      <main className="scroll panel first">
        <div className="reply-top"><b>{rs(NEW_STAR.owes)} overdue</b><span className="quiet">Due 4 January</span></div>
        <Stages at={s.promiseSaved ? 2 : 1} />
        <div className="wa-head"><Icon name="WhatsApp" size={21} /><b>WhatsApp reply</b><span className="quiet">{timeOf(s, 'replied')} AM</span></div>
        <p className="bubble-grey">{REPLY[s.replyKind]}</p>
        <section className={`aicard ${unclear ? 'unsure' : ''}`} aria-label="GetPaid AI">
          <h2>GetPaid AI<InfoDot kind="reply" /></h2>
          {unclear ? <p>I can’t tell what this means. It could be a yes or a polite no. No promise is saved.</p> : <p>Dinesh wants to talk. No payment date yet.</p>}
          <div className="between"><span className="quiet">{s.remindersPaused ? 'Reminders paused' : 'Reminders are on'}</span>
            <Tap className="plain blue strong" onClick={() => { d({ type: 'set', patch: { remindersPaused: !s.remindersPaused } }); say(s.remindersPaused ? 'Reminders are on again' : 'Reminders paused') }}>{s.remindersPaused ? 'Resume' : 'Pause'}</Tap></div>
        </section>
        {unclear && <section className="ask"><h2>You know him. What is it?</h2><div className="pair"><Button kind="secondary" onClick={() => decide('soon')}>He’ll pay soon</Button><Button kind="secondary" hint="putoff" onClick={() => decide('later')}>He’s putting it off</Button></div></section>}
        <Band>Before you call</Band>
        <dl className="facts flush">
          <div><dt>Days overdue</dt><dd>7 days</dd></div>
          <div><dt>Usual order</dt><dd>{rs(NEW_STAR.usualOrder)}</dd></div>
        </dl>
        <div className="bills"><p>Days to pay the last four bills</p>
          <ol>{NEW_STAR.billDays.map((n, i) => <li key={n} className={i === 3 ? 'last' : ''}>{i > 0 && <Icon name="ArrowRight" size={19} />}<b>{n}</b></li>)}</ol></div>
        <p className="tipline"><Icon name="Calendar" size={21} />Ask for a date. He last paid on 19 December.</p>
      </main>
      <Footer ruled note="The call is not recorded.">
        <Button kind="secondary" onClick={() => { d({ type: 'set', patch: { chat: 'ns' } }); d({ type: 'go', screen: 'chat' }) }}>Reply</Button>
        <Button hint="call" icon="Phone" onClick={call}>Call Dinesh</Button>
      </Footer>
    </div>
  )
}

// ---------- The call ----------
export function Call() {
  const { s, d, open, outOfScope } = useApp()
  const who = s.callWith === 'ns' ? 'Dinesh' : TODAY_SHOPS[s.callWith].name
  const [sec, setSec] = useState(-1)
  useEffect(() => {
    const id = setInterval(() => setSec((n) => (n < 0 ? 0 : Math.min(n + 9, 176))), n0(sec))
    return () => clearInterval(id)
  }, [sec < 0])
  // Every call ends with the same question: what was agreed. After the first call to Dinesh, the voice note asks it.
  const end = () => {
    d({ type: 'endCall' })
    const id = s.callWith
    if (id !== 'ns') setTimeout(() => open(<CallOutcome id={id} />), 350)
    else if (s.offer !== 'none') setTimeout(() => open(<OrderCall />), 350)
  }
  const keys: [Parameters<typeof Icon>[0]['name'], string][] = [['MicOff', 'Mute'], ['Grid', 'Keypad'], ['VolumeHigh', 'Speaker']]
  return (
    <div className="screen call">
      <main>
        <span className="call-face">{who[0]}</span>
        <h1>{who}</h1>
        <p aria-live="polite">{sec < 0 ? 'Calling…' : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`}</p>
        <p className="call-note">This call is not recorded</p>
      </main>
      <div className="call-keys">{keys.map(([i, t]) => <Tap key={t} onClick={() => outOfScope(t)}><span><Icon name={i} size={27} /></span>{t}</Tap>)}</div>
      <Tap className="hang" hint="end" aria-label="End call" onClick={end}><Icon name="PhoneOff" size={30} /></Tap>
    </div>
  )
}
const n0 = (sec: number) => (sec < 0 ? 1300 : 130)

// ---------- D2 Voice note and promise ----------
const WAVE = [5, 11, 17, 14, 22, 9, 18, 13, 26, 33, 20, 12, 9, 22, 14, 7, 10, 23, 15, 8, 7, 8, 14, 9, 19, 24, 33, 20, 16, 9, 7, 8, 17, 12, 7]
export function Note() {
  const { s, d, open, say } = useApp()
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const recording = s.note === 'recording', done = s.note === 'done'
  const p = s.promise ?? fridayPromise()
  const words = VOICE_NOTE.split(' ')

  useEffect(() => {
    if (!recording && !playing) return
    const t0 = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 5000)
      setAt(k)
      if (k < 1) raf = requestAnimationFrame(tick)
      else if (recording) d({ type: 'set', patch: { note: 'done', promise: fridayPromise(), promiseMsg: null } })
      else setPlaying(false)
    }
    raf = requestAnimationFrame(tick)
    // A hidden tab pauses animation frames. This makes sure the note still finishes.
    const safe = setTimeout(() => { if (recording) d({ type: 'set', patch: { note: 'done', promise: fridayPromise(), promiseMsg: null } }) }, 5600)
    return () => { cancelAnimationFrame(raf); clearTimeout(safe) }
  }, [recording, playing, d])

  const live = recording || playing
  return (
    <div className="screen white">
      <WhiteBar roomy title="What did you agree on?" sub={`Call with Dinesh ended at ${timeOf(s, 'heard')}`} />
      <main className="scroll">
        <Stages roomy at={done ? 2 : 1} />
        <Band right={done ? <Tap className="plain blue" onClick={() => { setPlaying(false); d({ type: 'set', patch: { note: 'recording', promiseTyped: false } }) }}><Icon name="Mic" size={19} />Record again</Tap> : undefined}>Your voice note</Band>
        {s.note === 'ready' ? (
          <div className="record"><Tap className="mic" hint="record" aria-label="Record a voice note" onClick={() => d({ type: 'set', patch: { note: 'recording' } })}><Icon name="Mic" size={30} /></Tap>
            <b>Say what you agreed</b><p>In your own words, in Hindi or English. It’s only your note, not the call.</p>
            <Tap className="plain blue" onClick={() => { d({ type: 'set', patch: { note: 'done', promise: fridayPromise(), promiseTyped: true } }); open(<EditPromise />) }}>Type it instead</Tap></div>
        ) : <>
          <div className="player">
            {done ? <Tap className="playbtn" aria-label={playing ? 'Pause' : 'Play voice note'} onClick={() => setPlaying(!playing)}><Icon name={playing ? 'Pause' : 'PlaySolid'} size={22} /></Tap> : <span className="playbtn rec"><Icon name="Mic" size={22} /></span>}
            <div className={`wave ${live ? 'live' : ''}`} aria-hidden="true">{WAVE.map((h, i) => <i key={i} style={{ height: h }} className={!live || i / WAVE.length <= at ? 'on' : ''} />)}</div>
            <span className="quiet num">0:0{live ? Math.floor(at * 5) : 5}</span>
          </div>
          <p className="transcript" aria-live="polite">{words.map((w, i) => <span key={i} className={recording && i / words.length > at - 0.08 ? 'off' : ''}>{w} </span>)}</p>
        </>}
        {done && <div className="rise">
          <Band tone="ai" right={<Tap className="plain blue" onClick={() => open(<EditPromise />)}><Icon name="Edit" size={18} />Edit</Tap>}><Icon name="Spark" size={20} />AI detected a promise<InfoDot kind="promise" /></Band>
          <dl className="facts flush">
            <div><dt>Amount</dt><dd>{rs(p.amount)}</dd></div>
            <div><dt>Payment date</dt><dd>{p.day}, {p.date}</dd></div>
          </dl>
          <p className="paused"><Icon name="BellOff" size={20} />Reminders paused until {p.next}</p>
          <Band right={<Tap className="plain blue" onClick={() => open(<EditText title="Message to Dinesh" value={promiseMessage(s)} onSave={(t) => d({ type: 'set', patch: { promiseMsg: t } })} />)}><Icon name="Edit" size={18} />Edit</Tap>}>Message to Dinesh</Band>
          <p className="green-msg">{promiseMessage(s)}</p>
        </div>}
      </main>
      <Footer>
        <Button hint="save" disabled={!done} onClick={() => { d({ type: 'savePromise', send: true }); say('Promise saved and sent to Dinesh') }}>Save and send to Dinesh</Button>
        <Button kind="text" disabled={!done} onClick={() => { d({ type: 'savePromise', send: false }); say('Promise saved') }}>Save only</Button>
      </Footer>
    </div>
  )
}

// ---------- E1 New order ----------
/** The same Dinesh, in the order things happened today. */
function Morning() {
  const { s } = useApp()
  const p = s.promiseSaved ? s.promise : null
  return (
    <section className="morning" aria-label="Dinesh this morning"><h2>Dinesh this morning<small>{longDate(TODAY)}</small></h2>
      <ol>
        {p ? <li><time>{timeOf(s, 'saved')}</time><p><b>Promised {rs(p.amount)} for {longDate(p.date)}</b>For the old bill, on your call</p></li>
          : <li><time>{timeOf(s, 'shared')}</time><p><b>Gave no date for the {rs(NEW_STAR.owes)} he owes</b>In his WhatsApp reply</p></li>}
        <li className="now"><time>{timeOf(s, 'order')}</time><p><b>Orders {rs(NEW_STAR.order)} more for today’s van</b>The old bill is still unpaid</p></li>
      </ol></section>
  )
}

export function Order() {
  const { s, d, open } = useApp()
  const p = makePlan(s.collect), full = fullCredit()
  const mine = s.collect !== suggestedCollect(s.promiseSaved)
  const less = full.owes - p.owes
  const rows: [string, number, number][] = [['Collect now', 0, p.collect], ['Ship today', full.ship, p.ship], ['Hold back', 0, p.hold]]
  const approve = () => d(s.collect === 0 ? { type: 'ship', offer: 'shipped-small' } : { type: 'approve' })
  return (
    <div className="screen white">
      <WhiteBar title="New order" right="Van leaves at 10:30" />
      <main className="scroll order">
        <Tap className="order-head" onClick={() => open(<OrderDetails />)}><Icon name="WhatsApp" size={26} /><span className="grow"><b>Dinesh, New Star</b><small>On WhatsApp at {timeOf(s, 'order')}</small></span><b className="amt">{rs(NEW_STAR.order)}</b><Icon name="ChevronRight" size={20} /></Tap>
        <Morning />
        <div className="owes"><span>Already owes {rs(NEW_STAR.owes)}</span><span>Credit limit {rs(NEW_STAR.creditLimit)}</span></div>
        <Band tone="ai" right={<Tap className="plain blue" onClick={() => open(<ChangePlan />)}><Icon name="Edit" size={18} />Change plan</Tap>}>{mine ? 'Your plan' : 'Recommended plan'}<InfoDot kind="order" /></Band>
        <p className="plan-line">{s.collect ? `Collect ${rs(p.collect)} before shipping ${rs(p.ship)} of goods.` : `Ship ${rs(p.ship)} of goods on credit today.`}</p>
        <table className="compare">
          <thead><tr><td /><th scope="col">Full credit</th><th scope="col">{mine ? 'Your plan' : 'Recommended'}</th></tr></thead>
          <tbody>
            {rows.map(([l, a, b]) => <tr key={l}><th scope="row">{l}</th><td>{rs(a)}</td><td>{rs(b)}</td></tr>)}
            <tr className="total"><th scope="row">Total owed</th><td className="bad">{rs(full.owes)}</td><td className="good">{rs(p.owes)}</td></tr>
          </tbody>
        </table>
        <p className="less">{rs(less)} less outstanding ({Math.round((less / full.owes) * 100)}% lower)</p>
        <section className="why"><h2>Why this plan?</h2>
          <p><Icon name="Clock" size={20} />He pays later each time: 18, 22, 27, then 33 days. So stop at {rs(NEW_STAR.safeToOwe)}.</p>
          {s.promiseSaved && s.promise
            ? <p><Icon name="Phone" size={20} />{s.promiseTyped ? `You saved a date, ${s.promise.day}.` : `AI heard a date, ${s.promise.day}.`} {s.collect === NEW_STAR.owes / 2 ? 'So ask for half of the old bill now, not all.' : s.collect ? `You chose to ask for ${rs(s.collect)} now.` : 'You chose to ask for nothing now.'}</p>
            : <p><Icon name="AlertCircle" size={20} />{s.collect === NEW_STAR.owes ? 'He gave no date. So ask for all of the old bill first.' : 'He gave no date for the old bill.'}</p>}
        </section>
        {s.collect > 0 && <Tap className="offer-row" onClick={() => open(<EditText title="WhatsApp offer" value={offerMessage(s)} onSave={(t) => d({ type: 'set', patch: { offerMsg: t } })} />)}><Icon name="MessageCircle" size={21} /><span className="grow">Preview and edit WhatsApp offer</span><Icon name="ChevronRight" size={20} /></Tap>}
      </main>
      <Footer>
        <Button hint="approve" onClick={approve}>{s.collect ? 'Approve and send offer' : `Approve and ship ${rs(p.ship)}`}</Button>
        <Button kind="text" onClick={() => open(<Confirm title="Ship all on credit?" yes={`Ship ${rs(full.ship)}`} no="Go back" onYes={() => d({ type: 'ship', offer: 'credit' })}
          body={<>All {rs(full.ship)} of goods goes on today’s van and Dinesh pays nothing now. He would owe {rs(full.owes)} in all.</>} />)}>Ship all on credit</Button>
      </Footer>
    </div>
  )
}

// ---------- E2 Offer sent ----------
export function Offer() {
  const { s, d, open } = useApp()
  const p = makePlan(s.collect)
  const day = s.promiseSaved && s.promise ? s.promise.day : null
  const callDinesh = () => { d({ type: 'set', patch: { callWith: 'ns' } }); d({ type: 'go', screen: 'call' }) }
  const call = lastOrderCall(s)
  if (s.offer !== 'sent' && s.offer !== 'read') return <Outcome />
  return (
    <div className="screen white">
      <WhiteBar title="New Star order" right="Van leaves at 10:30" onBack={() => d({ type: 'toList' })} />
      <main className="scroll track">
        <div className="lead"><Icon name="Clock" size={25} /><div className="grow"><h2>Waiting for Dinesh to pay</h2><p>You can leave this screen.</p></div><b>{rs(s.collect)}</b></div>
        <ul className="ticks">
          <li><Icon name="Check" size={21} /><span className="grow">Offer and payment link sent</span><time>{timeOf(s, 'offer')} am</time></li>
          <li className={s.offer === 'read' ? 'fresh' : 'pending'}>{s.offer === 'read' ? <Icon name="Check" size={21} /> : <i className="dot" />}<span className="grow">{s.offer === 'read' ? 'Dinesh read the offer' : 'Not read yet'}</span>{s.offer === 'read' && <time>{timeOf(s, 'read')} am</time>}</li>
          {call && <li className="fresh"><Icon name="Phone" size={20} /><span className="grow">You called{call.said ? `. ${call.said}` : ''}</span><time>{call.at} am</time></li>}
        </ul>
        <Band tone="strong">What happens next</Band>
        <ul className="nexts">
          <li><Icon name="Package" size={25} /><div><b>When {rs(s.collect)} is received</b><p>We’ll thank Dinesh and send the godown a loading slip for {rs(p.ship)} of goods.</p></div></li>
          <li><Icon name="Alarm" size={26} /><div><b>If unpaid by 10:15 am</b><p>We’ll ask you what to do. Nothing ships.</p></div></li>
        </ul>
        <div className="stopbox"><Button kind="danger" onClick={() => open(<Confirm danger title="Stop this plan?" yes="Stop the plan" onYes={() => d({ type: 'stop' })}
          body={<>The {rs(s.collect)} link closes. No thank-you and no loading slip will go out.{day && ` ${day}’s promise stays.`}</>} />)}>Stop this plan</Button>
          <p>This closes the payment link and cancels the thank-you and loading slip.{day && ` ${day}’s promise stays.`}</p></div>
      </main>
      <Footer ruled><Button kind="secondary" icon="Phone" onClick={callDinesh}>Call Dinesh</Button><Button onClick={() => d({ type: 'toList' })}>Back to the list</Button></Footer>
    </div>
  )
}

/** Where the order ends when the owner stops it, waits, or ships on credit. */
function Outcome() {
  const { s, d } = useApp()
  const day = s.promiseSaved && s.promise ? s.promise : null
  const o = dineshOwes(s)
  const V = {
    stopped: { h: 'Plan stopped', p: `The ${rs(s.collect)} link is closed. Nothing ships.`, ticks: ['Payment link closed', 'Thank-you and loading slip cancelled'], t: timeOf(s, 'stopped') },
    credit: { h: 'Shipping all on credit', p: 'The whole order is on today’s van.', ticks: [`Loading slip sent for ${rs(NEW_STAR.order)}`], t: timeOf(s, 'offer') },
    'shipped-small': { h: `Shipping ${rs(makePlan(0).ship)} on credit`, p: loadText(makePlan(0).ship), ticks: ['Loading slip sent to godown'], t: timeOf(s, s.collect ? 'decided' : 'offer') },
    'next-van': { h: 'Waiting for the next van', p: 'Nothing ships today.', ticks: ['Payment link stays open'], t: timeOf(s, 'decided') },
  }[s.offer as 'stopped']
  if (!V) return null
  return (
    <div className="screen white">
      <WhiteBar title="New Star order" right="Van leaves at 10:30" onBack={() => d({ type: 'finish' })} />
      <main className="scroll track">
        <div className="lead neutral"><Icon name={s.offer === 'stopped' ? 'StopCircle' : 'Package'} size={25} /><div className="grow"><h2>{V.h}</h2><p>{V.p}</p></div></div>
        <ul className="ticks">{V.ticks.map((x) => <li key={x}><Icon name="Check" size={21} /><span className="grow">{x}</span><time>{V.t} am</time></li>)}</ul>
        <Band tone="strong" right={rs(o.old + o.goods)}>Dinesh still owes</Band>
        <dl className="facts flush"><div><dt>{day ? `Old bill, promised for ${shortDate(day.date)}` : 'Old bill, no date yet'}</dt><dd>{rs(o.old)}</dd></div>{o.goods > 0 && <div><dt>New goods on credit</dt><dd>{rs(o.goods)}</dd></div>}</dl>
        <div className="hold"><Icon name="Package" size={24} /><span className="grow">Goods on hold</span><b>{rs(NEW_STAR.order - o.goods)}</b></div>
      </main>
      <Footer ruled>
        {s.offer === 'stopped' && s.clock !== END && <Button kind="secondary" onClick={() => d({ type: 'replan' })}>Make a new plan</Button>}
        <Button hint="back" onClick={() => d({ type: 'finish' })}>Back to the list</Button>
      </Footer>
    </div>
  )
}

export function Unpaid() {
  const { s, d } = useApp()
  const p = makePlan(0)
  const day = s.promiseSaved && s.promise
  const call = lastOrderCall(s)
  const pick = (offer: 'shipped-small' | 'next-van') => d({ type: 'decide', offer })
  return (
    <div className="screen white">
      <WhiteBar title="New Star order" right="Van leaves at 10:30" onBack={() => d({ type: 'toList' })} />
      <main className="scroll track">
        <div className="lead warn"><Icon name="Alarm" size={26} /><div className="grow"><h2>Nothing from Dinesh yet</h2>{call && <p>You called at {call.at}. {call.said && `${call.said}.`}</p>}<p>{day ? `${day.day}’s ${rs(day.amount)} promise still stands.` : 'He hasn’t given a payment date.'}</p></div></div>
        <Band tone="strong">What should go on the van?</Band>
        <div className="vanbox"><b>{rs(p.ship)} of goods, on credit</b><p>{loadText(p.ship)}. He would owe {rs(p.owes)}.</p><Button hint="ship-small" onClick={() => pick('shipped-small')}>Ship {rs(p.ship)} today</Button></div>
        <div className="vanbox"><b>No goods today</b><p>His order waits. He would still owe {rs(NEW_STAR.owes)}.</p><Button kind="secondary" onClick={() => pick('next-van')}>Wait for the next van</Button></div>
        <div className="stack inset">
          <Button kind="secondary" icon="Phone" onClick={() => { d({ type: 'set', patch: { callWith: 'ns' } }); d({ type: 'go', screen: 'call' }) }}>Call Dinesh</Button></div>
        <p className="quiet inset">If you don’t answer, nothing ships.</p>
      </main>
    </div>
  )
}

// ---------- F1 Payment received ----------
export function Paid() {
  const { s, d, open } = useApp()
  const p = makePlan(s.collect), o = dineshOwes(s), stop = s.goodsStopped, gone = s.clock === END
  const day = s.promiseSaved && s.promise ? shortDate(s.promise.date) : null
  return (
    <div className="screen white">
      <WhiteBar title="New Star order" right="Van leaves at 10:30" onBack={() => d({ type: 'finish' })} />
      <main className="scroll track">
        <div className="lead paid"><span className="okdot"><Icon name="Check" size={17} /></span><div className="grow"><h2>Payment received</h2><p>Confirmed by Razorpay at {timeOf(s, 'paid')} am</p></div><b>{rs(s.collect)}</b></div>
        <ul className="ticks">
          <li><Icon name="Check" size={21} /><span className="grow">Thank-you sent to Dinesh</span><time>{timeOf(s, 'thanked')} am</time></li>
        </ul>
        <p className="green-msg">{thankYou(s)}</p>
        <ul className="ticks top">
          {stop ? <li><Icon name="StopCircle" size={21} className="badc" /><span className="grow">Loading slip cancelled<small>Nothing goes on today’s van</small></span><time>{timeOf(s, 'goods')} am</time></li>
            : <li><Icon name="Check" size={21} /><span className="grow">Loading slip sent to godown<small>{loadText(p.ship)}</small></span><time>{s.goodsLog.length ? timeOf(s, 'goods') : timeOf(s, 'thanked')} am<small>{rs(p.ship)}</small></time></li>}
        </ul>
        <Band tone="strong" right={rs(o.old + o.goods)}>Dinesh still owes</Band>
        <dl className="facts flush">
          <div><dt>{day ? `Old bill, promised for ${day}` : 'Old bill'}</dt><dd>{rs(o.old)}</dd></div>
          <div><dt>New goods on credit</dt><dd>{rs(o.goods)}</dd></div>
        </dl>
        <div className="hold"><Icon name="Package" size={24} /><span className="grow">Goods on hold</span><b>{rs(NEW_STAR.order - o.goods)}</b></div>
        <div className="stopbox">
          {gone ? <p>{stop ? 'You kept these goods off today’s van. Call Dinesh so he isn’t left waiting.' : 'The van has left with his goods.'}</p>
            : stop ? <><Button kind="secondary" icon="Package" onClick={() => d({ type: 'goods', stop: false })}>Send the goods after all</Button><p>Dinesh was told {rs(p.ship)} of goods is coming. Call him so he isn’t left waiting.</p></>
            : <><Button kind="danger" onClick={() => open(<Confirm danger title="Stop the goods?" yes="Stop the goods" no="Let them go" onYes={() => d({ type: 'goods', stop: true })}
              body={<>{rs(p.ship)} of goods comes off today’s van. Dinesh has paid {rs(s.collect)} and was told it’s coming, so call him.</>} />)}>Stop the goods</Button><p>You can stop dispatch until the van leaves. Call Dinesh if you do.</p></>}
        </div>
      </main>
      <Footer ruled><Button hint="back" onClick={() => d({ type: 'finish' })}>Back to the list</Button></Footer>
    </div>
  )
}
