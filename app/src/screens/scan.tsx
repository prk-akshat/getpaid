import { useEffect, useRef, type CSSProperties } from 'react'
import { useApp } from '../app'
import { KHATA, PAGES_BEFORE, SET_UP } from '../data'
import { rs } from '../rules'
import { Band, Button, Footer, Icon, Tap, WhiteBar } from '../ui/kit'
import { InfoDot } from '../ui/info'
import page from '../ui/khata-page.webp'
import photo from '../ui/khata-photo.webp'

const amount = (k: (typeof KHATA)[number]) => (k.unclear ? `an amount that could be ${k.unclear.map(rs).join(' or ')}` : rs(k.due))

/** The paper khata. Both pictures are drawn for this demo from the amounts in KHATA. No real khata was used. */
export function KhataPage({ close }: { close?: boolean }) {
  return (
    <figure className="khata">
      <img src={close ? page : photo} width={close ? 1029 : 1083} height={close ? 636 : 780} alt={`Handwritten page of the udhaar khata. ${KHATA.map((k) => `${k.bill}, ${k.name}, ${amount(k)}`).join('. ')}.`} />
      {close && <i className="smudge" aria-hidden="true" />}
    </figure>
  )
}

export function Scan() {
  const { s, d } = useApp()
  const set = (khataFix: number | null) => d({ type: 'set', patch: { khataFix } })
  // On a small phone the question sits below the fold, so bring it up once the page is read.
  const box = useRef<HTMLElement>(null)
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const t = setTimeout(() => box.current?.scrollTo({ top: box.current.scrollHeight, behavior: still ? 'auto' : 'smooth' }), still ? 0 : 1900)
    return () => clearTimeout(t)
  }, [])
  const at = (i: number) => ({ '--i': i }) as CSSProperties
  return (
    <div className="screen white scan">
      <WhiteBar title="Check what AI read" sub={`${SET_UP.long}, page 1 of ${PAGES_BEFORE.pages + 1}`} />
      <main className="scroll" ref={box}>
        <div className="photo"><KhataPage close /><i className="beam" aria-hidden="true" /><i className="c1" /><i className="c2" /><i className="c3" /><i className="c4" /></div>
        <Band tone="ai">{KHATA.length} shops read<InfoDot kind="khata" /></Band>
        <ul className="read">
          {KHATA.map((k, i) => {
            const ask = k.unclear && s.khataFix === null
            return (
              <li key={k.name} style={at(i)} className={ask ? 'ask' : ''}>
                <span className="grow">{k.name}{k.unclear && <small aria-live="polite">{ask ? <>Is this a 7 or a 1? <span>Please check.</span></> : <>You checked this. <Tap className="plain blue" onClick={() => set(null)}>Change</Tap></>}</small>}</span>
                {ask ? <span className="pick">{k.unclear!.map((n) => <Tap key={n} hint={n === k.due ? 'fix' : undefined} onClick={() => set(n)}>{rs(n)}</Tap>)}</span>
                  : <><b>{rs(k.unclear ? s.khataFix! : k.due)}</b><span className="tick" role="img" aria-label="Read"><Icon name="CheckCircle" size={20} /></span></>}
              </li>)
          })}
        </ul>
      </main>
      <Footer above={`The other ${PAGES_BEFORE.pages} pages are in: ${PAGES_BEFORE.shops} shops, and how long past bills took.`}>
        <Button hint="add" disabled={s.khataFix === null} onClick={() => d({ type: 'tab', screen: 'home' })}>Add {KHATA.length} shops</Button>
      </Footer>
    </div>
  )
}
