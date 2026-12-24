import { useApp } from '../app'
import { rs } from '../rules'
import { NEW_STAR } from '../data'
import { justPaid } from '../state'
import { Icon, Tap } from '../ui/kit'
import { Home, Products, Storefront, Today, Transactions } from '../screens/tabs'
import { List } from '../screens/list'
import { Call, Note, Offer, Order, Paid, Reply, Review, Unpaid } from '../screens/flow'
import { Chat } from '../screens/chat'
import { Scan } from '../screens/scan'

const SCREENS = { today: Today, scan: Scan, home: Home, products: Products, transactions: Transactions, storefront: Storefront, list: List, review: Review, chat: Chat, reply: Reply, call: Call, note: Note, order: Order, offer: Offer, unpaid: Unpaid, paid: Paid }
const LIGHT_BAR = ['home', 'list', 'review', 'reply', 'call']

function StatusBar({ light }: { light: boolean }) {
  const { s } = useApp()
  return (
    <div className={`status ${light ? 'light' : ''}`}>
      <time key={s.clock}>{s.clock}</time>
      <svg width="78" height="14" viewBox="0 0 78 14" fill="currentColor" aria-hidden="true">
        <rect x="0" y="8.5" width="3.2" height="4.5" rx="1" /><rect x="5" y="6" width="3.2" height="7" rx="1" /><rect x="10" y="3.3" width="3.2" height="9.7" rx="1" /><rect x="15" y=".5" width="3.2" height="12.5" rx="1" />
        <path d="M32.5 2.600c2.4 0 4.5.9 6.1 2.500l1.3-1.400A10.5 10.5 0 0 0 32.5.7c-2.9 0-5.5 1.1-7.4 3l1.3 1.400a8.7 8.7 0 0 1 6.1-2.500zm0 4c1.3 0 2.5.5 3.4 1.300l1.3-1.400a6.7 6.7 0 0 0-9.4 0l1.3 1.400c.9-.8 2.1-1.3 3.4-1.300zm2 2.700a2.9 2.9 0 0 0-4 0l2 2.200z" />
        <rect x="47.5" y="1" width="25" height="12" rx="3.8" fill="none" stroke="currentColor" strokeOpacity=".4" /><rect x="49.3" y="2.8" width="21.4" height="8.4" rx="2.3" /><path d="M74 5v4c.9-.3 1.5-1.1 1.5-2S74.9 5.3 74 5z" opacity=".5" />
      </svg>
    </div>
  )
}

function Banner() {
  const { s, d, hint } = useApp()
  if (!['list', 'home', 'products', 'transactions'].includes(s.screen)) return null
  const paid = justPaid(s)
  const order = s.orderIn && s.offer === 'none'
  if (!paid && !order) return null
  const [t, sub, go] = paid ? [`${rs(s.collect)} received from Dinesh`, 'Thank-you sent. Loading slip is with the godown.', 'paid' as const] : ['New order from Dinesh', s.promiseSaved && s.promise ? `He promised ${s.promise.day}. Now he wants ${rs(NEW_STAR.order)} of goods today` : `${rs(NEW_STAR.order)} of goods, for the 10:30 van`, 'order' as const]
  return (
    <Tap key={go} className="banner" {...(hint === 'banner' ? { 'data-hinted': '' } : {})} onClick={() => d({ type: 'go', screen: go })}>
      <span className="banner-ic"><Icon name="Slip" size={20} /></span><span className="grow"><b>{t}</b><small>{sub}</small></span><time>now</time>
    </Tap>
  )
}

export function Phone() {
  const { s, sheet, toast } = useApp()
  const Screen = SCREENS[s.screen]
  return (
    <div className="glass">
      <div className="app" key={s.screen} inert={sheet ? true : undefined}><Screen /></div>
      <StatusBar light={LIGHT_BAR.includes(s.screen)} />
      <Banner />
      {sheet}
      {toast && <div className="toast" role="status" key={toast.key}>{toast.text}{toast.undo && <button type="button" className="tap" onClick={toast.undo}>Undo</button>}</div>}
      <span className={`homebar ${s.screen === 'call' ? 'light' : ''}`} />
    </div>
  )
}
