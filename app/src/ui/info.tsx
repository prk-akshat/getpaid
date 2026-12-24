import { useState, type ReactNode } from 'react'
import { useApp } from '../app'
import { NEW_STAR, TODAY_SHOPS, shortDate } from '../data'
import { makePlan, rs, suggestedCollect } from '../rules'
import { at } from '../state'
import { Icon, Sheet, Tap } from './kit'

export type InfoKind = 'khata' | 'sort' | 'draft' | 'reply' | 'promise' | 'order' | 'lesson'
const LABEL: Record<InfoKind, string> = { khata: 'How the khata is read', sort: 'How shops are sorted', draft: 'How reminders are written', reply: 'How replies are read', promise: 'How a promise is found', order: 'How this plan is made', lesson: 'How it learned this' }

/** The small "i" beside anything GetPaid suggests. */
export function InfoDot({ kind }: { kind: InfoKind }) {
  const { open } = useApp()
  return <Tap className="idot" aria-label={LABEL[kind]} onClick={() => open(<AiInfo kind={kind} />)}><Icon name="Info" size={19} /></Tap>
}

function useInfo(kind: InfoKind): { looks: [string, string][]; how: ReactNode[]; head?: string; of?: string; you: string; later: string } {
  const { s } = useApp()
  switch (kind) {
    case 'khata': return {
      looks: [['The photo', 'Page 1'], ['Names and amounts', '5 shops'], ['Bill dates', 'In the margin']],
      how: [<>AI reads the handwriting on each page.</>, <>If a figure could be read two ways, it asks you. It never picks one.</>, <>Nothing goes to a shop at this step.</>],
      you: 'Check each amount against the page. Nothing is added until you add the shops.',
      later: 'how this owner writes each number and name',
    }
    case 'sort': return {
      looks: [['How late, and how much', '6 shops, ₹1,00,700'], ['What got them to pay before', 'Message or call'], ['Calls already made', 'Shiv Shakti, 2']],
      how: [<><b>Send a reminder</b> if a message is worth trying first.</>, <><b>Call them</b> if they paid after a call before.</>, <><b>Decide</b> if two calls brought no payment. More reminders won’t help.</>, <>Eight smaller dues wait for Saturday, 16 January, so you chase only six today.</>],
      you: 'You choose who to message or call. No reminder goes out until you send it.',
      later: 'which way of asking works for each shop',
    }
    case 'lesson': return {
      looks: [['Message on Sat, 9 Jan', 'No reply'], [`Message at ${s.sentAt.ns ?? at(s, 'sent')}`, 'A reply, no date'], [`Call at ${at(s, 'called')}`, s.promise ? `${rs(s.promise.amount)} on ${shortDate(s.promise.date)}` : 'No date']],
      how: [<>It compares what each way of asking brought from this shop.</>, <>Two messages got no date and one call did, so it suggests a call first next time.</>, <>Three tries are thin proof. If a message works later, the suggestion changes.</>],
      you: 'Change it or forget it. It only changes where the shop sits on your list.',
      later: 'when a call is worth your time and when a message is enough',
    }
    case 'draft': return {
      of: 'What it looks at for Dinesh',
      looks: [['The bill', '14 Dec, ₹12,000'], ['How late it is', '7 days'], ['Chats you’ve shared', 'You call him “bhai”']],
      how: [<>It uses the name and tone you already use with that shop. With no past chats, it stays polite.</>, <>If a shop is slowing down, or paid in parts before, it asks for any amount today, not only the full bill.</>, <>It adds that shop’s own payment link.</>],
      you: 'Edit the words, change the tone, or leave a shop out. You press send.',
      later: 'which words and what time of day get a reply from each shop',
    }
    case 'reply': return {
      looks: [['His message', s.replyKind === 'tight' ? '“Bhai thoda tight hai…”' : '“Dekhte hain”'], ['An amount', 'None'], ['A date', 'None']],
      how: [<>An amount and a date together count as a promise for you to check.</>, <>If either is missing, no promise is saved.</>, <>If the meaning isn’t clear, it asks you instead of guessing.</>, <>Reminders pause once a shop replies, so nobody is chased mid-talk.</>],
      you: 'You can turn reminders back on, call, or reply yourself.',
      later: 'what each shop usually means by replies like “dekhte hain”',
    }
    case 'promise': return {
      looks: [['Your voice note', '5 seconds'], ['“poora 12,000”', '₹12,000'], ['“Friday ko”', 'Friday, 15 January']],
      how: [<>It turns your note into text and picks out the amount and the day.</>, <>It matches the day to the calendar. The next Friday is 15 January.</>, <>Reminders stay off until the day after the promise.</>],
      you: 'Check it before you save. Your call is never recorded, only your own note.',
      later: 'how often each shop keeps the date it gives',
    }
    case 'order': {
      const c = suggestedCollect(s.promiseSaved), p = makePlan(c)
      return {
        looks: [['Old bill, still unpaid', `${rs(NEW_STAR.owes)}, 7 days late`], ['Days to pay the last four bills', NEW_STAR.billDays.join(', ')], ['His promise', s.promiseSaved && s.promise ? `${rs(s.promise.amount)} on ${shortDate(s.promise.date)}` : 'None'], ['New order', rs(NEW_STAR.order)], ['Usual order', rs(NEW_STAR.usualOrder)]],
        head: 'When a shop orders again before paying',
        how: [<><b>Set a lower ceiling.</b> His {rs(NEW_STAR.creditLimit)} credit limit would let everything go. He is paying later each time, so this plan stops at {rs(NEW_STAR.safeToOwe)}.</>,
          s.promiseSaved ? <><b>Use what he said.</b> He gave a date, so it asks for half of the old bill now, {rs(c)}. With no date, it would ask for all of it.</> : <><b>Use what he said.</b> He gave no date, so it asks for all of the old bill first, {rs(c)}. With a date, it would ask for half.</>,
          <><b>Then send his usual order.</b> Once the money is in, his usual {rs(p.ship)} of goods goes, and he owes {rs(p.owes)}.</>,
          ...(s.promiseSaved ? [<><b>Why half.</b> He said money is tight. Asked for all of it today, he may pay nothing. This is our guess, and a pilot would test it.</>] : []),
          <><b>Hold the rest.</b> {rs(p.hold)} of goods waits until he pays more.</>,
          <><b>Ask at the right time.</b> Before the van leaves is best, because he wants the goods today.</>],
        you: 'Change the plan, ship it all on credit, or stop it later.',
        later: 'how much credit suits each shop, when to ask, and what to do when a late shop orders again',
      }
    }
  }
}

export function AiInfo({ kind }: { kind: InfoKind }) {
  const { looks, how, head, of, you, later } = useInfo(kind)
  const [all, setAll] = useState(false)
  const shown = all ? how : how.slice(0, 3)
  return (
    <Sheet title={LABEL[kind]}>
      <div className="ai-info">
        <h3>{head ?? 'How it decides'}</h3>
        <ol>{shown.map((x, i) => <li key={i}><span>{i + 1}</span><p>{x}</p></li>)}</ol>
        {all ? <><h3>{of ?? 'What it looks at'}</h3><dl className="facts">{looks.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></>
          : <Tap className="plain blue strong more" onClick={() => setAll(true)}>Show what it looks at<Icon name="ChevronDown" size={18} /></Tap>}
        <h3>You stay in charge</h3>
        <p>{you}</p>
        <div className="honest">
          <p><b>In this demo</b> It uses sample data and fixed rules.{kind === 'order' && ` The ${rs(NEW_STAR.safeToOwe)} ceiling was set by hand.`} Nothing has been trained.</p>
          <p><b>After a pilot</b> With consent, we propose starting from Razorpay’s payment history and your own record with each shop, to learn {later}. What it learns about a shop stays private to you.</p>
        </div>
      </div>
    </Sheet>
  )
}

export function PartsInfo() {
  const owes = TODAY_SHOPS.ns.due
  return (
    <Sheet title="What is “pay in parts”?">
      <p className="sheet-text">The shop pays some of the bill now and the rest later. It helps when a shop can’t pay everything today.</p>
      <div className="parts" role="img" aria-label="Example. Dinesh owes ₹12,000. He pays ₹6,000 today and ₹6,000 on Friday."><p>Example: Dinesh owes {rs(owes)}</p><div><span><b>{rs(owes / 2)}</b>pays today</span><span><b>{rs(owes / 2)}</b>pays Friday</span></div></div>
      <p className="sheet-text">The payment link lets the shop type any amount up to the full bill. GetPaid keeps count of what is left.</p>
      <p className="sheet-text"><b>Pay in full</b> means the message asks for the whole bill, because that shop usually pays it all.</p>
    </Sheet>
  )
}
