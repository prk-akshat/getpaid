import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import { initial, justPaid, nextUnsent, reduce, type Action, type State } from './state'
import { isStep, stateAt } from './story'

interface Toast { text: string; undo?: () => void; key: number }
interface Ctx {
  s: State
  d: (a: Action) => void
  sheet: ReactNode
  open: (n: ReactNode) => void
  close: () => void
  toast: Toast | null
  say: (text: string, undo?: () => void) => void
  outOfScope: (name: string) => void
  /** Name of the control the guide points at, if the guide is on. */
  hint: string | null
  guide: boolean
  setGuide: (on: boolean) => void
  jump: (id: string) => void
  /** Shows a whole state, such as the next step on the path the viewer chose. */
  show: (s: State) => void
}
const C = createContext<Ctx>(null!)
export const useApp = () => useContext(C)

function hintFor(s: State): string | null {
  switch (s.screen) {
    case 'today': return 'see'
    case 'scan': return s.khataFix === null ? 'fix' : 'add'
    case 'home': case 'products': return s.orderIn && s.offer === 'none' ? 'banner' : 'getpaid'
    case 'list':
      if (!s.sent.length) return 'review'
      if (s.replied && !s.chatShared) return 'share'
      if (s.chatShared && !s.promiseSaved && !s.dineshRead) return 'cta'
      if (s.orderIn && s.offer === 'none') return 'banner'
      if (justPaid(s)) return 'banner'
      if (s.clock === '10:30' && s.listTab === 'today' && !s.nextSeen) return 'next'
      return null
    case 'review': return 'continue'
    case 'chat': return s.replied ? (s.chatShared ? null : 'return') : 'send'
    case 'reply': return s.replyKind === 'unclear' ? 'putoff' : 'call'
    case 'call': return 'end'
    case 'note': return s.note === 'done' ? 'save' : 'record'
    case 'order': return 'approve'
    case 'unpaid': return 'ship-small'
    case 'offer': return s.offer === 'sent' || s.offer === 'read' ? null : 'back'
    case 'paid': return 'back'
    default: return null
  }
}

const fromHash = () => {
  const id = location.hash.replace(/^#\/?/, '')
  return isStep(id) ? stateAt(id) : initial
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [s, d] = useReducer(reduce, undefined, fromHash)
  const [sheet, setSheet] = useState<ReactNode>(null)
  const [toast, setToast] = useState<Toast | null>(null)
  const [guide, setGuide] = useState(true)
  const n = useRef(0)

  const close = useCallback(() => setSheet(null), [])
  const say = useCallback((text: string, undo?: () => void) => setToast({ text, undo, key: ++n.current }), [])
  const outOfScope = useCallback((name: string) => say(`${name} isn’t part of this prototype`), [say])
  const show = useCallback((state: State) => { setSheet(null); setToast(null); d({ type: 'load', state }) }, [])
  const jump = useCallback((id: string) => show(stateAt(id)), [show])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), toast.undo ? 5000 : 2600)
    return () => clearTimeout(t)
  }, [toast])

  // Someone edits the address, or uses the browser's back button.
  useEffect(() => {
    const f = () => { setSheet(null); d({ type: 'load', state: fromHash() }) }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])

  // The world outside the owner's phone. Each event is fixed, so the demo runs the same way every time.
  const { screen, sent, chat, replied, orderIn, offer, promiseSaved, dineshRead, vermaPromised, meenaPaid, clock } = s
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []
    const later = (ms: number, a: Action) => timers.push(setTimeout(() => d(a), ms))
    const browsing = ['list', 'home', 'products', 'transactions'].includes(screen)

    if (screen === 'chat' && !replied && sent.includes(chat)) {
      const next = nextUnsent(s)
      if (next) later(900, { type: 'set', patch: { chat: next } })
      else if (!sent.includes('ns')) later(900, { type: 'toList' })
      else if (chat !== 'ns') later(900, { type: 'set', patch: { chat: 'ns' } })
      else later(2400, { type: 'reply' })
    }
    // The owner may leave the chat before he answers. His reply still comes.
    if (browsing && sent.includes('ns') && !replied) later(2000, { type: 'reply' })
    if (browsing && (promiseSaved || dineshRead) && !orderIn) {
      if (sent.includes('vp') && !vermaPromised) later(1900, { type: 'verma' })
      else later(1700, { type: 'order' })
    }
    if (screen === 'offer' && offer === 'sent') later(1600, { type: 'readOffer' })
    if (browsing && (offer === 'sent' || offer === 'read')) {
      if (sent.includes('an') && !meenaPaid) later(2000, { type: 'meena' })
      else later(2200, { type: 'paidQuietly' })
    }
    return () => timers.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, sent, chat, replied, orderIn, offer, promiseSaved, dineshRead, vermaPromised, meenaPaid, clock])

  const hint = guide ? hintFor(s) : null
  const value = useMemo(
    () => ({ s, d, sheet, open: setSheet, close, toast, say, outOfScope, hint, guide, setGuide, jump, show }),
    [s, sheet, close, toast, say, outOfScope, hint, guide, jump, show],
  )
  return <C.Provider value={value}>{children}</C.Provider>
}
