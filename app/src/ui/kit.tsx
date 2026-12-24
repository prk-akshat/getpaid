import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { useApp } from '../app'
import { bladeIcons } from './bladeIcons'
import logo from './razorpay-white.png'

export type IconName = keyof typeof bladeIcons | keyof typeof line | 'PlaySolid'

/** Icons the reference screens use that Blade does not have, drawn as lines to match. */
const line = {
  OpenBook: ['M12 7v14', 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z'],
  Alarm: ['M20 13a8 8 0 1 1-16 0 8 8 0 0 1 16 0z', 'M12 9v4l2 2', 'M5 3 2 6', 'm22 6-3-3', 'M6.4 18.7 4 21', 'M17.6 18.7 20 21'],
  Sticker: ['M20 12.5V8a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h4.5', 'M20 12.5 12.5 20v-3.5a4 4 0 0 1 4-4z'],
  House: ['M4 10.5 12 4l8 6.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z'],
  SortArrows: ['M7.5 20V4.5', 'M3.5 8.5l4-4 4 4', 'M16.5 4v15.5', 'M12.5 15.5l4 4 4-4'],
  Bars: ['M2.5 20h19', 'M5 20v-6h4v6', 'M10 20V9.5h4V20', 'M15 20V4.5h4V20'],
  SlidersH: ['M3 7.5h9', 'M17.5 7.5H21', 'M3 16.5h3.5', 'M12 16.5h9', 'M17.5 7.5a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0z', 'M12 16.5a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0z'],
  Spark: ['M12 2.8l2.3 6.9 6.9 2.3-6.9 2.3-2.3 6.9-2.3-6.9L2.8 12l6.9-2.3z'],
  ChatDots: ['M12 4c5 0 9 3.2 9 7.3s-4 7.3-9 7.3c-1 0-2-.1-2.9-.4L4.5 20.5l1-3.9C4 15.3 3 13.4 3 11.3 3 7.2 7 4 12 4z', 'M8 11.4h.01', 'M12 11.4h.01', 'M16 11.4h.01'],
  Slip: ['M5 4h14v16H5z', 'M9 9h6', 'M9 12.5h6', 'M9 16h3'],
}

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  if (name === 'PlaySolid') return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>
  if (name in line) {
    return (
      <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {line[name as keyof typeof line].map((d) => <path key={d} d={d} />)}
      </svg>
    )
  }
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {bladeIcons[name as keyof typeof bladeIcons].map(([d, eo]) => <path key={d} d={d} fillRule={eo ? 'evenodd' : undefined} clipRule={eo ? 'evenodd' : undefined} />)}
    </svg>
  )
}

export const useHint = (name?: string) => {
  const { hint } = useApp()
  return name && hint === name ? { 'data-hinted': '' } : {}
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { hint?: string }
export function Tap({ hint, className = '', ...p }: BtnProps) {
  return <button type="button" className={`tap ${className}`} {...useHint(hint)} {...p} />
}
export function Button({ kind = 'primary', icon, children, className = '', ...p }: BtnProps & { kind?: 'primary' | 'secondary' | 'danger' | 'text'; icon?: IconName }) {
  return (
    <Tap className={`btn btn-${kind} ${className}`} {...p}>
      {icon && <Icon name={icon} size={icon === 'WhatsApp' ? 24 : 19} />}
      <span>{children}</span>
    </Tap>
  )
}

export const Logo = () => <img className="logo" src={logo} alt="Razorpay" width={104} height={22} />

export function BlueBar({ title, sub }: { title: string; sub: string }) {
  const { d } = useApp()
  return (
    <header className="bluebar">
      <Tap className="iconbtn" aria-label="Back" onClick={() => d({ type: 'back' })}><Icon name="ArrowLeft" size={22} /></Tap>
      <div className="grow"><h1>{title}</h1><p>{sub}</p></div>
      <Logo />
    </header>
  )
}
export function WhiteBar({ title, sub, right, onBack, roomy }: { roomy?: boolean; title: string; sub?: string; right?: string; onBack?: () => void }) {
  const { d } = useApp()
  return (
    <header className={`whitebar ${roomy ? 'roomy' : ''}`}>
      <Tap className="iconbtn" aria-label="Back" onClick={onBack ?? (() => d({ type: 'back' }))}><Icon name="ArrowLeft" size={22} /></Tap>
      <div className="grow"><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      {right && <span className="quiet">{right}</span>}
    </header>
  )
}

export const Avatar = ({ children }: { children: ReactNode }) => <span className="avatar" aria-hidden="true">{children}</span>
export const Tile = ({ icon, big }: { icon: IconName; big?: boolean }) => <span className={`tile ${big ? 'tile-big' : ''}`}><Icon name={icon} size={big ? 26 : 23} /></span>

export function Band({ children, right, tone = '' }: { children: ReactNode; right?: ReactNode; tone?: 'ai' | 'strong' | '' }) {
  return <div className={`band ${tone}`}><h2>{children}</h2>{right && <span className="band-right">{right}</span>}</div>
}

const STAGES = ['Asked', 'Replied', 'Promised', 'Paid']
export function Stages({ at, roomy }: { at: number; roomy?: boolean }) {
  return (
    <ol className={`stages ${roomy ? 'roomy' : ''}`} aria-label={`Stage: ${STAGES[at]}`}>
      {STAGES.map((x, i) => <li key={x} className={i === at ? 'now' : i < at ? 'done' : ''} aria-current={i === at ? 'step' : undefined}>{x}</li>)}
    </ol>
  )
}

export function Footer({ children, ruled, note, above }: { children: ReactNode; ruled?: boolean; note?: string; above?: string }) {
  return <footer className={`foot ${ruled ? 'ruled' : ''}`}>{above && <p className="foot-above">{above}</p>}<div className="foot-row">{children}</div>{note && <p className="foot-note">{note}</p>}</footer>
}

/** Bottom sheet. Lives inside the phone. */
export function Sheet({ title, children }: { title: string; children: ReactNode }) {
  const { close } = useApp()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    ref.current?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); close() }
      if (e.key === 'Tab' && ref.current) {
        const f = [...ref.current.querySelectorAll<HTMLElement>('button:not(:disabled),textarea,input,select')]
        const first = f[0], last = f[f.length - 1]
        if (!first) return
        if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    addEventListener('keydown', key, true)
    return () => { removeEventListener('keydown', key, true); before?.focus?.({ preventScroll: true }) }
  }, [close])
  return (
    <div className="sheet-wrap">
      <button type="button" className="scrim" aria-label="Close" tabIndex={-1} onClick={close} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <span className="grabber" />
        <div className="sheet-head"><h2>{title}</h2><Tap className="iconbtn" aria-label="Close" onClick={close}><Icon name="Close" size={20} /></Tap></div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  )
}

export function Confirm({ title, body, yes, danger, onYes, no = 'Keep it' }: { title: string; body: ReactNode; yes: string; danger?: boolean; onYes: () => void; no?: string }) {
  const { close } = useApp()
  return (
    <Sheet title={title}>
      <p className="sheet-text">{body}</p>
      <div className="stack">
        <Button kind={danger ? 'danger' : 'primary'} onClick={() => { close(); onYes() }}>{yes}</Button>
        <Button kind="text" onClick={close}>{no}</Button>
      </div>
    </Sheet>
  )
}

export function Choices<T extends string | number>({ name, value, options, onPick }: { name: string; value: T | null; options: { value: T; label: ReactNode; sub?: ReactNode }[]; onPick: (v: T) => void }) {
  return (
    <div className="choices" role="radiogroup" aria-label={name}>
      {options.map((o) => (
        <button type="button" key={o.value} role="radio" aria-checked={o.value === value} className="tap choice" onClick={() => onPick(o.value)}>
          <span className="radio" />
          <span className="grow"><b>{o.label}</b>{o.sub && <small>{o.sub}</small>}</span>
        </button>
      ))}
    </div>
  )
}
