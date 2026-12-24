import { useMemo, useState } from 'react'
import qrcode from 'qrcode-generator'
import { useApp } from '../app'
import { MERCHANT, OLDER, PREVIOUS_WEEK, SETTLEMENTS, TREND, TREND_DAYS, YESTERDAY } from '../data'
import { inr, rs } from '../rules'
import { completedCount, payments, readyIds, totals, type Screen } from '../state'
import { Button, Footer, Icon, Logo, Tap, Tile, type IconName } from '../ui/kit'
import { KhataPage } from './scan'
import { CallOutcome, PaymentDetail, useCall } from '../ui/sheets'

export function Today() {
  const { d } = useApp()
  const does: [IconName, string][] = [['OpenBook', 'Checks the khata one shop at a time'], ['Calendar', 'Tries to remember who promised to pay'], ['ChatDots', 'Writes each reminder or puts it off']]
  return (
    <div className="screen white">
      <main className="scroll pad-top today">
        <h1 className="big">Before GetPaid</h1>
        <p className="shop">{MERCHANT.name}, {MERCHANT.city}</p>
        <p className="quiet when">Shops buy on credit. Many pay late.</p>
        <KhataPage />
        <h2 className="soft-band">How the owner collects it today</h2>
        <ul className="does">{does.map(([i, t]) => <li key={t}><Icon name={i} size={24} />{t}</li>)}</ul>
        <p className="question">When Dinesh orders again, should the owner send everything on credit or say no?</p>
      </main>
      <Footer><Button hint="see" icon="Camera" onClick={() => { d({ type: 'set', patch: { khataFix: null } }); d({ type: 'go', screen: 'scan' }) }}>Photograph this page</Button></Footer>
    </div>
  )
}

const NAV: [Screen, string, IconName][] = [['home', 'Home', 'House'], ['transactions', 'Transactions', 'Transactions'], ['products', 'Products', 'Grid'], ['storefront', 'Storefront', 'Storefront']]
export function Nav() {
  const { s, d } = useApp()
  return (
    <nav className="nav" aria-label="Main">
      {NAV.map(([id, label, icon]) => (
        <Tap key={id} aria-current={s.screen === id ? 'page' : undefined} onClick={() => d({ type: 'tab', screen: id })}><Icon name={icon} size={22} />{label}</Tap>
      ))}
    </nav>
  )
}

function Trend({ today }: { today: number }) {
  const [pick, setPick] = useState<number | null>(null)
  const vals = [...TREND, today]
  const X0 = 45, X1 = 351, Y0 = 118, Y1 = 18, top = 75000
  const pt = (i: number) => [X0 + 8 + (i * (X1 - X0 - 8)) / 6, Y0 - (vals[i] / top) * (Y0 - Y1)] as const
  const line = vals.map((_, i) => pt(i).map((n) => n.toFixed(1)).join(',')).join(' L')
  return (
    <div className="trend">
      <svg viewBox="0 0 360 142" role="img" aria-label={`Money collected each day. ${vals.map((v, i) => `${TREND_DAYS[i]} ${rs(v)}`).join(', ')}`}>
        <defs><linearGradient id="tr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0054f5" stopOpacity=".28" /><stop offset="1" stopColor="#0054f5" stopOpacity=".05" /></linearGradient></defs>
        {[75, 50, 25, 0].map((v) => { const y = Y0 - (v / 75) * (Y0 - Y1); return <g key={v}><line x1={X0} x2="360" y1={y} y2={y} stroke="#d3d7e0" strokeDasharray={v ? '4 4' : undefined} /><text x="34" y={y + 4} textAnchor="end">{v ? `₹${v}K` : '₹0'}</text></g> })}
        <path d={`M${line} L${pt(6)[0]},${Y0} L${pt(0)[0]},${Y0}Z`} fill="url(#tr)" />
        <path d={`M${line}`} fill="none" stroke="#0a49e6" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <text x="38" y="138">5 Jan</text><text x={pt(3)[0]} y="138" textAnchor="middle">8 Jan</text><text x="357" y="138" textAnchor="end">11 Jan</text>
        {pick !== null && <g><line x1={pt(pick)[0]} x2={pt(pick)[0]} y1={Y1} y2={Y0} stroke="#0a49e6" strokeWidth="1" /><circle cx={pt(pick)[0]} cy={pt(pick)[1]} r="4.5" fill="#0a49e6" stroke="#fff" strokeWidth="2" /></g>}
        {vals.map((_, i) => <rect key={i} x={pt(i)[0] - 24} y="0" width="48" height="126" fill="transparent" onPointerEnter={() => setPick(i)} onPointerDown={() => setPick(i)} onPointerLeave={() => setPick(null)} />)}
      </svg>
      {pick !== null && <span className="tip" style={{ left: `${Math.min(84, Math.max(16, (pt(pick)[0] / 360) * 100))}%` }}>{TREND_DAYS[pick]} <b>{rs(vals[pick])}</b></span>}
    </div>
  )
}

export function Home() {
  const { s, d, outOfScope, open: open_ } = useApp()
  const call = useCall()
  const t = totals(s)
  const [open, setOpen] = useState(false)
  const quick: [IconName, string, string][] = [['QRCode', 'QR', 'Codes'], ['PaymentLink', 'Payment', 'Links'], ['PaymentPages', 'Payment', 'Pages'], ['MoreHorizontal', 'More', 'Options']]
  const total = TREND.reduce((a, b) => a + b, 0) + t.received
  const calls = (['mk', 'ja'] as const).filter((id) => !s.outcome[id])
  const list = () => d({ type: 'go', screen: 'list' })
  const waiting = s.orderIn && s.offer === 'none'
  const acts: [IconName, string, string, () => void][] = [
    !s.sent.length ? ['MessageCircle', `Remind ${readyIds(s).length}`, 'Messages ready', () => { list(); d({ type: 'go', screen: 'review' }) }]
      : waiting ? ['Package', 'New order', 'From Dinesh', () => d({ type: 'go', screen: 'order' })] : ['MessageCircle', 'Replies', 'See what came', list],
    calls.length ? ['Phone', `Call ${calls.length}`, 'Best by phone', () => { list(); call(calls[0]) }] : ['Phone', 'Calls done', 'See results', list],
    s.outcome.ss ? ['User', 'Decided', 'Shiv Shakti', list] : ['User', 'Decide 1', 'Not paying', () => { list(); open_(<CallOutcome id="ss" />) }],
  ]
  return (
    <div className="screen bluebg">
      <main className="scroll home">
        <div className="home-top">
          <div className="home-id"><span className="mk">{MERCHANT.initials}</span><span className="grow">{MERCHANT.name}</span><Logo /></div>
          <p className="caps">Collected today</p>
          <Tap className="collected" aria-expanded={open} onClick={() => setOpen(!open)}>{rs(t.received)}<i>.00</i><Icon name={open ? 'ChevronUp' : 'ChevronDown'} size={24} /></Tap>
          {open && <p className="collected-more">{t.received ? payments(s).map((p) => `${rs(p.amount)} from ${p.name.split(',')[0]}`).join(', ') : 'Nothing has come in yet today'}</p>}
        </div>
        <div className="panel">
          <div className="quick">{quick.map(([i, a, b]) => <Tap key={a + b} onClick={() => outOfScope(`${a} ${b}`)}><span><Icon name={i} size={30} /></span>{a}<br />{b}</Tap>)}</div>
          <section className="gp-card" aria-label="GetPaid">
            <Tap className="gp-head" hint="getpaid" onClick={() => d({ type: 'go', screen: 'list' })}><Tile icon="Slip" /><span className="grow"><b>GetPaid</b><small>Collect overdue payments</small></span><Icon name="ChevronRight" size={20} /></Tap>
            <p className="gp-sum"><b>{rs(t.due - t.received)}</b> overdue from {6 - completedCount(s)} shops</p>
            <div className="gp-acts">{acts.map(([i, l, sub, go]) => <Tap key={l} onClick={go}><Icon name={i} size={21} /><b>{l}</b><small>{sub}</small></Tap>)}</div>
          </section>
          <Tap className="homerow" onClick={() => outOfScope('Your branded link')}>
            <Tile icon="Share" />
            <span className="grow"><span className="line2"><span className="quiet">Get paid on your branded link</span></span><span className="line2 handle"><em>{MERCHANT.handle}</em></span></span>
            <Icon name="ChevronRight" size={20} />
          </Tap>
          <div className="trend-head"><h2>Payment Trends</h2><Tap className="plain" onClick={() => outOfScope('Changing the dates')}>Last 7 days <Icon name="ChevronDown" size={16} /></Tap></div>
          <p className="trend-total"><b>{rs(total)}</b><span className="good"><Icon name="ArrowUp" size={18} />{((total / PREVIOUS_WEEK - 1) * 100).toFixed(1)}%</span><span className="quiet">vs previous week</span></p>
          <Trend today={t.received} />
        </div>
      </main>
      <Nav />
    </div>
  )
}

function Qr() {
  const { n, path } = useMemo(() => {
    const q = qrcode(0, 'M')
    q.addData('Student concept. This QR does not take payments.')
    q.make()
    const n = q.getModuleCount()
    let path = ''
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`
    return { n, path }
  }, [])
  return <span className="qr"><svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} shapeRendering="crispEdges" role="img" aria-label="Sample QR. It does not take payments."><path d={path} /></svg></span>
}

export function Products() {
  const { d, outOfScope } = useApp()
  const items: [IconName, string, string][] = [
    ['PaymentLink', 'Payment Links', 'Collect payments by sharing a link'], ['Slip', 'GetPaid', 'Follow up on overdue payments'],
    ['QRCode', 'QR Codes', 'Collect payments with a QR'], ['PaymentPages', 'Payment Pages', 'Create a branded payment page'], ['Subscriptions', 'Subscriptions', 'Automate recurring payments']]
  return (
    <div className="screen white">
      <main className="scroll pad-top products">
        <h1 className="big">Products</h1>
        <h2>Share and Collect</h2>
        <div className="collect">
          <Qr />
          <div className="grow"><b>{MERCHANT.name}</b><p className="quiet">Share your QR to get paid</p>
            <div className="collect-btns"><Tap className="mini solid" onClick={() => outOfScope('Sharing the QR')}><Icon name="Share" size={16} />Share</Tap><Tap className="mini" onClick={() => outOfScope('Adding an amount')}><Icon name="QRCode" size={16} />Add amount</Tap></div></div>
        </div>
        <ul className="plist">{items.map(([i, t, sub]) => (
          <li key={t}><Tap hint={t === 'GetPaid' ? 'getpaid' : undefined} onClick={() => (t === 'GetPaid' ? d({ type: 'go', screen: 'list' }) : outOfScope(t))}>
            <Tile icon={i} big /><span className="grow"><b>{t}</b><small>{sub}</small></span><Icon name="ChevronRight" size={20} /></Tap></li>))}</ul>
      </main>
      <Nav />
    </div>
  )
}

export function Transactions() {
  const { s, d, open } = useApp()
  const [tab, setTab] = useState<'p' | 's'>('p')
  const [q, setQ] = useState<string | null>(null)
  const [onlyGp, setOnly] = useState(false)
  const [more, setMore] = useState(false)
  const hit = (n: string) => !q || n.toLowerCase().includes(q.toLowerCase())
  const today = payments(s).filter((p) => hit(p.name))
  const yest = onlyGp ? [] : YESTERDAY.filter((p) => hit(p.name))
  const sum = (a: { amount: number }[]) => rs(a.reduce((n, p) => n + p.amount, 0))
  const row = (p: (typeof YESTERDAY)[number], gp?: boolean) => (
    <li key={p.name} className="txn">
      <Tap onClick={() => open(<PaymentDetail p={p} tag={gp} />)}>
        <span className="grow"><b>{p.name}</b><small>{p.method} at {p.time}</small></span>
        <span className="right"><b>₹{inr(p.amount)}<i>.00</i></b><span className="tag">Captured</span></span>
      </Tap>
      {gp && <Tap className="gp-tag" onClick={() => d({ type: 'go', screen: p.name.startsWith('Dinesh') ? 'paid' : 'list' })}><Icon name="Slip" size={18} />GetPaid</Tap>}
    </li>
  )
  return (
    <div className="screen white">
      <header className="pad-top txn-head">
        <h1 className="big grow">Transactions</h1>
        <Tap className="iconbtn" aria-label="Search" aria-pressed={q !== null} onClick={() => setQ(q === null ? '' : null)}><Icon name={q === null ? 'Search' : 'Close'} size={23} /></Tap>
        <Tap className="iconbtn" aria-label="Show GetPaid payments only" aria-pressed={onlyGp} onClick={() => setOnly(!onlyGp)}><Icon name="SlidersH" size={23} /></Tap>
      </header>
      {q !== null && <div className="search"><input autoFocus maxLength={40} placeholder="Search by shop" aria-label="Search by shop" value={q} onChange={(e) => setQ(e.target.value)} /></div>}
      <div className="tabs two" role="tablist">
        <Tap role="tab" aria-selected={tab === 'p'} onClick={() => setTab('p')}>Payments</Tap>
        <Tap role="tab" aria-selected={tab === 's'} onClick={() => setTab('s')}>Settlements</Tap>
      </div>
      <main className="scroll">
        {tab === 's' ? <div className="settle"><p className="none">Money moves to your bank two working days after a shop pays.</p><ul className="txns">{SETTLEMENTS.map((x) => <li key={x.of} className="txn still"><span className="grow"><b>Collected {x.of}</b><small>{x.when}</small></span><span className="right"><b>{rs(x.amount)}</b><span className={`tag ${x.done ? '' : 'tag-wait'}`}>{x.done ? 'Settled' : 'On the way'}</span></span></li>)}</ul><p className="none">Sample amounts, before Razorpay’s fees</p></div> : <>
          {onlyGp && <p className="filter-note">Showing GetPaid payments only <Tap className="plain blue" onClick={() => setOnly(false)}>Clear</Tap></p>}
          <div className="day"><span>Today, 11 January</span><span>{sum(today)}</span></div>
          {today.length ? <ul className="txns">{today.map((p) => row(p, true))}</ul> : <p className="none">{q ? 'No payments match today' : 'No payments yet today'}</p>}
          {!onlyGp && <><div className="day"><span>Yesterday, 10 January</span><span>{sum(yest)}</span></div>
            {yest.length ? <ul className="txns">{yest.map((p) => row(p))}</ul> : <p className="none">No payments match</p>}
            {more || q ? OLDER.map((o) => { const r = o.rows.filter((p) => hit(p.name)); return r.length ? <div key={o.day}><div className="day"><span>{o.day}</span><span>{sum(r)}</span></div><ul className="txns">{r.map((p) => row(p))}</ul></div> : null })
              : <p className="none"><Tap className="plain blue" onClick={() => setMore(true)}>Show older payments</Tap></p>}</>}
        </>}
      </main>
      <Nav />
    </div>
  )
}

export function Storefront() {
  const { d } = useApp()
  return (
    <div className="screen white">
      <main className="scroll pad-top"><h1 className="big inset">Storefront</h1>
        <div className="empty"><Icon name="Storefront" size={28} /><b>Storefront stays as it is today</b><p>GetPaid doesn’t change this tab, so the prototype leaves it out.</p><Button kind="secondary" onClick={() => d({ type: 'tab', screen: 'home' })}>Go to Home</Button></div>
      </main>
      <Nav />
    </div>
  )
}
