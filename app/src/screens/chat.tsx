import { useEffect, useRef, useState } from 'react'
import { useApp } from '../app'
import { CONTACT, MEENA_REPLY, MEENA_THANKS, NEW_STAR, ORDER_TEXT, REPLY, SATURDAY_MESSAGE, TODAY, TODAY_SHOPS, VERMA_REPLY, longDate } from '../data'
import { rs } from '../rules'
import { at, before, nextUnsent, offerMessage, promiseMessage, thankYou, type State } from '../state'
import { Icon, Tap } from '../ui/kit'

/** The day is written out, so a chat never leaves the reader guessing. */
const TODAY_TAG = longDate(TODAY)
type Msg = { me: boolean; text?: string; pay?: number; closed?: boolean; time: string; day?: string }

function messages(s: State): Msg[] {
  const id = s.chat, m: Msg[] = []
  if (id === 'ns') m.push({ me: true, text: SATURDAY_MESSAGE, time: '5:16 PM', day: 'Saturday, 9 January' })
  const sent = s.sentAt[id] ?? at(s, 'sent'), am = (t: string) => `${t} AM`
  if (s.sent.includes(id)) m.push({ me: true, text: s.drafts[id].text, time: am(sent), day: TODAY_TAG }, { me: true, pay: TODAY_SHOPS[id].due, time: am(sent) })
  if (id === 'vp' && s.vermaPromised) m.push({ me: false, text: VERMA_REPLY, time: am(at(s, 'verma')) })
  if (id === 'an' && s.meenaPaid) m.push({ me: false, text: MEENA_REPLY, time: am(before(at(s, 'meena'), 2)) }, { me: true, text: MEENA_THANKS, time: am(at(s, 'meena')) })
  if (id === 'ns') {
    if (s.replied) m.push({ me: false, text: REPLY[s.replyKind], time: am(at(s, 'replied')) })
    if (s.promiseSent) m.push({ me: true, text: promiseMessage(s), time: am(at(s, 'saved')) })
    if (s.orderIn) m.push({ me: false, text: ORDER_TEXT, time: am(at(s, 'order')) })
    for (const x of s.stops) m.push({ me: true, text: x.text, time: am(x.offered) }, { me: true, pay: x.collect, closed: true, time: am(x.offered) })
    const small = s.offer === 'shipped-small' && s.collect > 0
    if (small || ['sent', 'read', 'paid', 'unpaid', 'next-van'].includes(s.offer)) m.push({ me: true, text: offerMessage(s), time: am(at(s, 'offer')) }, { me: true, pay: s.collect, time: am(at(s, 'offer')) })
    if (s.offer === 'paid') m.push({ me: true, text: thankYou(s), time: am(at(s, 'thanked')) })
  }
  m.push(...s.extra.filter((x) => x.shop === id).map((x) => ({ me: true, text: x.text, time: x.time })))
  return m
}

const Ticks = () => <svg width="17" height="11" viewBox="0 0 17 11" fill="none" stroke="#1b74e8" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Read"><path d="m1 6 3 3.5L10 1.5" /><path d="m7 8.5 1.3 1L15.5 1.5" /></svg>

function Mark() {
  return <svg className="mark" viewBox="0 0 286 326" aria-hidden="true"><path fill="#3395FF" d="m122.634 105.69-15.756 57.983 90.156-58.309-58.959 219.984 59.873.055L285.046.483z" /><path fill="#072654" d="M25.595 232.925.808 325.403h122.726l50.212-188.137z" /></svg>
}

export function Chat() {
  const { s, d, outOfScope } = useApp()
  const c = CONTACT[s.chat]
  const unsent = !s.sent.includes(s.chat)
  const typing = s.chat === 'ns' && !s.replied && !unsent && !nextUnsent(s)
  const [text, setText] = useState(unsent ? s.drafts[s.chat].text : '')
  const [showTyping, setShowTyping] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLTextAreaElement>(null)
  const msgs = messages(s)

  useEffect(() => { setText(unsent ? s.drafts[s.chat].text : '') }, [s.chat, unsent]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!typing) return setShowTyping(false); const t = setTimeout(() => setShowTyping(true), 900); return () => clearTimeout(t) }, [typing])
  useEffect(() => { const el = end.current?.parentElement; el?.scrollTo({ top: el.scrollHeight }) }, [msgs.length, showTyping, s.chat])
  useEffect(() => { const b = box.current; if (b) { b.style.height = '0'; b.style.height = Math.min(132, b.scrollHeight) + 'px' } }, [text])

  const send = () => {
    const t = text.trim()
    if (!t) return
    if (unsent) { d({ type: 'draft', id: s.chat, patch: { text: t } }); d({ type: 'send' }) }
    else d({ type: 'set', patch: { extra: [...s.extra, { shop: s.chat, text: t, time: `${s.clock} AM` }] } })
    setText('')
  }
  const inReply = s.replied && !s.chatShared
  const leave = () => (s.chatShared ? d({ type: 'back' }) : d({ type: 'toList' }))

  return (
    <div className="screen wa">
      <Tap className="crumb" hint={inReply ? 'return' : undefined} onClick={leave} aria-label="Back to GetPaid"><Icon name="PlaySolid" size={11} />GetPaid</Tap>
      <header className="wa-top">
        <Tap className="iconbtn" aria-label="Back" onClick={leave}><Icon name="ChevronLeft" size={28} /></Tap>
        <span className="face big" style={{ background: c.color }}>{c.avatar}</span>
        <h1 className="grow">{c.chat}</h1>
        <Tap className="iconbtn" aria-label="Video call" onClick={() => outOfScope('Video calling')}><Icon name="Video" size={26} /></Tap>
        <Tap className="iconbtn" aria-label="Voice call" onClick={() => outOfScope('Calling from WhatsApp')}><Icon name="Phone" size={22} /></Tap>
      </header>
      <main className="scroll wa-body" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className="wa-item">
            {m.day && <span className="wa-day">{m.day}</span>}
            <div className={`bub ${m.me ? 'me' : 'them'} ${msgs[i + 1] && msgs[i + 1].me === m.me && !msgs[i + 1].day ? '' : 'tail'}`}>
              {m.pay !== undefined
                ? <><span className="paycard"><Mark /><span><b>Malwa Kirana Wholesale</b><small>{s.chat === 'ns' && m.pay < NEW_STAR.owes ? `Pay ${rs(m.pay)}` : `Pay ${rs(m.pay)} or a smaller amount`}</small></span></span>{m.closed ? <span className="paylink closed">Payment link closed</span> : <Tap className="paylink" onClick={() => outOfScope('Opening the payment link')}>Open payment link</Tap>}</>
                : <span className="bub-text">{m.text}</span>}
              <span className="bub-time">{m.time}{m.me && <Ticks />}</span>
            </div>
          </div>
        ))}
        {unsent && msgs.length === 0 && <span className="wa-day">{TODAY_TAG}</span>}
        {showTyping && <div className="bub them tail typing" aria-label="Dinesh is typing"><i /><i /><i /></div>}
        <div ref={end} />
      </main>
      <footer className="wa-foot">
        <Tap className="iconbtn" aria-label="Attach" onClick={() => outOfScope('Attachments')}><Icon name="Plus" size={26} /></Tap>
        <label className="wa-input"><textarea ref={box} rows={1} maxLength={400} aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} />{!text && <Icon name="Sticker" size={21} />}</label>
        {text ? <Tap key={s.chat} className="wa-send" hint={unsent ? 'send' : undefined} aria-label={`Send to ${c.person}`} onClick={send}><Icon name="Send" size={20} /></Tap>
          : <><Tap className="iconbtn" aria-label="Camera" onClick={() => outOfScope('The camera')}><Icon name="Camera" size={25} /></Tap><Tap className="iconbtn" aria-label="Voice message" onClick={() => outOfScope('Voice messages')}><Icon name="Mic" size={24} /></Tap></>}
      </footer>
    </div>
  )
}
