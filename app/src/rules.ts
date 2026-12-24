// The sums. Plain rules, no AI: the same inputs always give the same plan.
import { GOODS, LOADS, NEW_STAR } from './data'

export const inr = (n: number) => n.toLocaleString('en-IN')
export const rs = (n: number) => '₹' + inr(n)

export interface Plan {
  collect: number
  ship: number
  hold: number
  /** Everything Dinesh owes at the end of the day if he pays `collect`. */
  owes: number
  oldLeft: number
}

/** Ship his usual order, or less if that would take him past the safe amount. Never below zero. */
export function makePlan(collect: number, n = NEW_STAR): Plan {
  const ship = Math.max(0, Math.min(n.order, n.usualOrder, n.safeToOwe - n.owes + collect))
  return { collect, ship, hold: n.order - ship, owes: n.owes - collect + ship, oldLeft: n.owes - collect }
}

/** His word sets the ask. With a date for the old bill, half of it now. With no date, all of it. The goods are the same. */
export const suggestedCollect = (hasPromise: boolean, n = NEW_STAR) => (hasPromise ? n.owes / 2 : n.owes)

export const fullCredit = (n = NEW_STAR) => ({ ship: n.order, owes: n.owes + n.order })

export const loadValue = (l: readonly number[]) => l.reduce((s, q, i) => s + q * GOODS[i].price, 0)

/** The load in the shop's own words: "Cheeni 3 bori, biscuit 3 peti" */
export const loadText = (ship: number) => {
  const t = (LOADS[ship] ?? []).flatMap((q, i) => (q ? [`${GOODS[i].said} ${q} ${GOODS[i].unit}`] : [])).join(', ')
  return t.charAt(0).toUpperCase() + t.slice(1)
}
