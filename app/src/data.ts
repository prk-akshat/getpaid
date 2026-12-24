// Every name, amount, date and message in the prototype lives here. All of it is invented.

export type ShopId = 'ns' | 'vp' | 'an' | 'mk' | 'ja' | 'ss'
export type MsgShopId = 'ns' | 'vp' | 'an'

export interface Shop {
  id: string
  initials: string
  name: string
  due: number
  daysLate: number
  reason: string
}

export const MERCHANT = { name: 'Malwa Kirana Wholesale', initials: 'MK', city: 'Indore', handle: 'razorpay.me/@malwakirana', shops: 80 }

export const TODAY_SHOPS: Record<ShopId, Shop & { action: string }> = {
  ns: { id: 'ns', initials: 'NS', name: 'New Star', due: 12000, daysLate: 7, reason: '7 days overdue', action: 'Pay in parts' },
  vp: { id: 'vp', initials: 'VP', name: 'Verma Provision', due: 14000, daysLate: 16, reason: '16 days overdue', action: 'Pay in parts' },
  an: { id: 'an', initials: 'AN', name: 'Annapurna', due: 10200, daysLate: 4, reason: '4 days overdue', action: 'Pay in full' },
  mk: { id: 'mk', initials: 'MK', name: 'Maa Kripa General', due: 22000, daysLate: 12, reason: '12 days overdue', action: 'Call' },
  ja: { id: 'ja', initials: 'JA', name: 'Jai Ambe Kirana', due: 18500, daysLate: 5, reason: '5 days overdue', action: 'Call' },
  ss: { id: 'ss', initials: 'SS', name: 'Shiv Shakti Stores', due: 24000, daysLate: 64, reason: '64 days overdue, two calls made', action: 'Decide' },
}
export const MSG_SHOPS: MsgShopId[] = ['ns', 'vp', 'an']
export const ATTENTION_SHOPS = ['mk', 'ja', 'ss'] as const
export type AttentionId = (typeof ATTENTION_SHOPS)[number]

/** Late, but left alone today. Reminded on Saturday. */
export const LATER_SHOPS: { id: string; initials: string; name: string; due: number; daysLate: number }[] = [
  { id: 'l0', initials: 'SP', name: 'Sai Provision', due: 9300, daysLate: 6 },
  { id: 'l1', initials: 'PS', name: 'Patidar Stores', due: 8800, daysLate: 9 },
  { id: 'l2', initials: 'LG', name: 'Laxmi General', due: 7900, daysLate: 3 },
  { id: 'l3', initials: 'OK', name: 'Om Kirana', due: 7200, daysLate: 8 },
  { id: 'l4', initials: 'GS', name: 'Gayatri Stores', due: 6600, daysLate: 2 },
  { id: 'l5', initials: 'RK', name: 'Rathore Kirana', due: 5900, daysLate: 5 },
  { id: 'l6', initials: 'GP', name: 'Ganesh Provision', due: 5000, daysLate: 10 },
  { id: 'l7', initials: 'NS', name: 'Narmada Stores', due: 3600, daysLate: 1 },
]

export const CONTACT: Record<MsgShopId, { person: string; chat: string; avatar: string; color: string; note: string; sub: string }> = {
  ns: { person: 'Dinesh', chat: 'Dinesh New Star', avatar: 'D', color: '#4b8279', note: 'You usually call Dinesh “bhai”.', sub: 'Dinesh' },
  vp: { person: 'Verma ji', chat: 'Verma Provision', avatar: 'V', color: '#7a6a9b', note: 'No past chats, so this uses a polite default.', sub: 'Verma ji, no past chats' },
  an: { person: 'Meena ji', chat: 'Meena ji Annapurna', avatar: 'M', color: '#a8695c', note: 'You usually write “aap” to Meena ji.', sub: 'Meena ji' },
}

export const TONES = ['Friendly', 'Polite', 'Direct'] as const
export const LANGS = ['Hinglish', 'Hindi', 'English'] as const
export type Tone = (typeof TONES)[number]
export type Lang = (typeof LANGS)[number]

const T: Record<MsgShopId, Record<Lang, Record<Tone, string>>> = {
  ns: {
    Hinglish: {
      Friendly: 'Dinesh bhai, kaise ho? 14 Dec ke bill ka ₹12,000 baaki hai. Aaj poora nahi ho paaye toh jitna ho sake is link se bhej dena.',
      Polite: 'Dinesh bhai, namaste. 14 Dec ke bill ka ₹12,000 baaki hai. Jitna ho sake, aaj is link se bhej dijiye. Dhanyavaad.',
      Direct: 'Dinesh bhai, 14 Dec ke bill ka ₹12,000 baaki hai. Aaj jitna ho sake is link se bhej do.',
    },
    Hindi: {
      Friendly: 'दिनेश भाई, कैसे हो? 14 दिसंबर के बिल का ₹12,000 बाकी है। आज पूरा नहीं हो पाए तो जितना हो सके इस लिंक से भेज देना।',
      Polite: 'दिनेश भाई, नमस्ते। 14 दिसंबर के बिल का ₹12,000 बाकी है। जितना हो सके, आज इस लिंक से भेज दीजिए। धन्यवाद।',
      Direct: 'दिनेश भाई, 14 दिसंबर के बिल का ₹12,000 बाकी है। आज जितना हो सके इस लिंक से भेज दो।',
    },
    English: {
      Friendly: 'Dinesh bhai, how are you? ₹12,000 from the 14 Dec bill is still due. If you can’t pay all of it today, send what you can on this link.',
      Polite: 'Hello Dinesh bhai. ₹12,000 from the 14 Dec bill is still due. Please send what you can today on this link. Thank you.',
      Direct: 'Dinesh bhai, ₹12,000 from the 14 Dec bill is due. Please send what you can today on this link.',
    },
  },
  vp: {
    Hinglish: {
      Friendly: 'Verma ji, kaise hain aap? ₹14,000 ka bill kaafi din se baaki hai. Aaj jitna ho sake is link se bhej dijiye.',
      Polite: 'Verma ji, namaste. ₹14,000 ka bill kaafi din se baaki hai. Aaj jitna ho sake bhej dijiye, link bhej raha hoon.',
      Direct: 'Verma ji, ₹14,000 ka bill 16 din se baaki hai. Aaj jitna ho sake is link se bhej dijiye.',
    },
    Hindi: {
      Friendly: 'वर्मा जी, कैसे हैं आप? ₹14,000 का बिल काफी दिन से बाकी है। आज जितना हो सके इस लिंक से भेज दीजिए।',
      Polite: 'वर्मा जी, नमस्ते। ₹14,000 का बिल काफी दिन से बाकी है। आज जितना हो सके भेज दीजिए, लिंक भेज रहा हूँ।',
      Direct: 'वर्मा जी, ₹14,000 का बिल 16 दिन से बाकी है। आज जितना हो सके इस लिंक से भेज दीजिए।',
    },
    English: {
      Friendly: 'Verma ji, how are you? The ₹14,000 bill has been due for a while. Please send what you can today on this link.',
      Polite: 'Hello Verma ji. The ₹14,000 bill has been due for a while. Please send what you can today. I’m sharing the link.',
      Direct: 'Verma ji, the ₹14,000 bill is 16 days late. Please send what you can today on this link.',
    },
  },
  an: {
    Hinglish: {
      Friendly: 'Meena ji, kaise hain aap? ₹10,200 ka bill thoda late ho gaya hai. Jab ho sake, is link se bhej dijiye.',
      Polite: 'Namaste Meena ji. Aapka ₹10,200 ka bill thoda late ho gaya hai. Jab suvidha ho, is link se bhej dijiye. Dhanyavaad.',
      Direct: 'Meena ji, ₹10,200 ka bill 4 din late hai. Is link se bhej dijiye.',
    },
    Hindi: {
      Friendly: 'मीना जी, कैसी हैं आप? ₹10,200 का बिल थोड़ा लेट हो गया है। जब हो सके, इस लिंक से भेज दीजिए।',
      Polite: 'नमस्ते मीना जी। आपका ₹10,200 का बिल थोड़ा लेट हो गया है। जब सुविधा हो, इस लिंक से भेज दीजिए। धन्यवाद।',
      Direct: 'मीना जी, ₹10,200 का बिल 4 दिन लेट है। इस लिंक से भेज दीजिए।',
    },
    English: {
      Friendly: 'Meena ji, how are you? The ₹10,200 bill is a little late. Please send it on this link when you can.',
      Polite: 'Hello Meena ji. Your ₹10,200 bill is a little late. Please pay on this link when it suits you. Thank you.',
      Direct: 'Meena ji, the ₹10,200 bill is 4 days late. Please pay on this link.',
    },
  },
}
export const draftText = (id: MsgShopId, tone: Tone, lang: Lang) => T[id][lang][tone]
export const DEFAULT_TONE: Record<MsgShopId, Tone> = { ns: 'Friendly', vp: 'Polite', an: 'Polite' }

export const SATURDAY_MESSAGE = 'Dinesh bhai, 14 Dec ka bill yaad hai na? 12,000 baaki hain.'
export const REPLY = { tight: 'Bhai thoda tight hai abhi, baat karte hain', unclear: 'Dekhte hain' } as const
export const VOICE_NOTE = 'Friday ko poora 12,000 dega'
export const VERMA_REPLY = 'Budhwar ko 7,000 bhej dunga, pakka'
export const MEENA_REPLY = 'Ji, abhi bhej rahi hoon'
export const MEENA_THANKS = 'Meena ji, 10,200 mil gaye. Bahut dhanyavaad!'
export const ORDER_TEXT = 'Bhai aaj ki gaadi mein bhej do: cheeni 4 bori, refined 5 tin, detergent 3 peti, biscuit 5 peti'

export const VERMA_PROMISE = 7000

/** New Star. The safe amount is set by hand in this demo. No model works it out. */
export const NEW_STAR = { owes: 12000, order: 27000, usualOrder: 9000, creditLimit: 40000, safeToOwe: 15000, billDays: [18, 22, 27, 33] }

export const GOODS = [
  { key: 'sugar', name: 'Sugar, 50 kg', said: 'cheeni', unit: 'bori', price: 2100, ordered: 4 },
  { key: 'oil', name: 'Refined oil, 15 L', said: 'refined', unit: 'tin', price: 1950, ordered: 5 },
  { key: 'detergent', name: 'Detergent carton', said: 'detergent', unit: 'peti', price: 1450, ordered: 3 },
  { key: 'biscuits', name: 'Biscuit carton', said: 'biscuit', unit: 'peti', price: 900, ordered: 5 },
] as const
/** What goes on the van for each shipped value: sugar, oil, detergent, biscuits. */
export const LOADS: Record<number, [number, number, number, number]> = {
  3000: [1, 0, 0, 1],
  8000: [2, 0, 2, 1],
  9000: [3, 0, 0, 3],
  27000: [4, 5, 3, 5],
}
export const COLLECT_OPTIONS = [0, 5000, 6000, 12000]

/** One way to write a date, always with its day. The story runs from December 2026 to January 2027. */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const dayOf = (date: string) => { const [d, m] = date.split(' '); return DAYS[new Date(Date.UTC(m === 'January' ? 2027 : 2026, { January: 0, November: 10, December: 11 }[m]!, +d)).getUTCDay()] }
/** '15 January' becomes 'Friday, 15 January'. */
export const longDate = (date: string) => `${dayOf(date)}, ${date}`
/** For narrow rows: 'Fri, 15 Jan'. */
export const shortDate = (date: string) => { const [d, m] = date.split(' '); return `${dayOf(date).slice(0, 3)}, ${d} ${m.slice(0, 3)}` }
export const TODAY = '11 January'
/** When the eight smaller dues get their reminder. */
export const LATER_DAY = '16 January'

export const PROMISE_DATES = [
  { day: 'Wednesday', date: '13 January', next: 'Thursday' },
  { day: 'Friday', date: '15 January', next: 'Saturday' },
  { day: 'Saturday', date: '16 January', next: 'Sunday' },
  { day: 'Monday', date: '18 January', next: 'Tuesday' },
]

/** Money collected each day, 5 to 10 January. Today is added live. */
export const TREND = [35000, 56000, 27500, 69500, 38000, 58500]
export const TREND_DAYS = ['5 Jan', '6 Jan', '7 Jan', '8 Jan', '9 Jan', '10 Jan', '11 Jan']
export const PREVIOUS_WEEK = 253100

export const YESTERDAY = [
  { name: 'Gupta General Store', amount: 18500, method: 'UPI', time: '6:42 pm' },
  { name: 'Sharma Traders', amount: 15000, method: 'Netbanking', time: '4:15 pm' },
  { name: 'Lakshmi Mart', amount: 13000, method: 'UPI', time: '1:28 pm' },
  { name: 'Raj Provision Store', amount: 12000, method: 'UPI', time: '10:05 am' },
]

/** The day the khata was photographed. Today is 11 January, so there are three weeks of use behind the list. */
export const SET_UP = { short: shortDate('17 December'), long: longDate('17 December') }
/** Page 1 of the paper khata. Bills are due after 21 days, so the date in the margin gives the days late. */
export const KHATA: { name: string; due: number; bill: string; unclear?: number[] }[] = [
  { name: 'Maa Kripa', due: 22000, bill: '9/12' },
  { name: 'Jai Ambe', due: 18500, bill: '16/12' },
  { name: 'Verma', due: 14000, bill: '5/12' },
  { name: 'New Star (Dinesh)', due: 12000, bill: '14/12' },
  { name: 'Om Kirana', due: 7200, bill: '13/12', unclear: [7200, 1200] },
]
/** The rest of the khata, photographed before this page. With page 1 it covers all 80 shops. */
export const PAGES_BEFORE = { pages: 15, shops: 75 }

/** What the owner already knows about each shop, written down. */
export interface Past { person: string; area: string; usual: number; days: [number, number, number, number]; paid: [number, string]; best: string }
export const PAST: Record<string, Past> = {
  ns: { person: 'Dinesh', area: 'Palasia', usual: 9000, days: [18, 22, 27, 33], paid: [9000, '19 December'], best: 'Not sure yet. Try a message first' },
  vp: { person: 'Verma ji', area: 'Vijay Nagar', usual: 7500, days: [30, 28, 33, 31], paid: [6500, '30 December'], best: 'Smaller parts, with a date' },
  an: { person: 'Meena ji', area: 'Sudama Nagar', usual: 10000, days: [19, 21, 18, 20], paid: [9800, '17 December'], best: 'A polite message' },
  mk: { person: 'Rakesh ji', area: 'Bhanwarkuan', usual: 14000, days: [26, 29, 31, 30], paid: [13500, '22 December'], best: 'A call. Paid after the last two' },
  ja: { person: 'Santosh bhai', area: 'Rajwada', usual: 12500, days: [21, 22, 20, 23], paid: [12000, '28 December'], best: 'A call' },
  ss: { person: 'Mahesh ji', area: 'Khajrana', usual: 8000, days: [38, 47, 61, 74], paid: [5000, '6 November'], best: 'Nothing yet. Two calls, no payment' },
  l0: { person: 'Anil bhai', area: 'Tilak Nagar', usual: 9000, days: [22, 20, 23, 21], paid: [8700, '2 January'], best: 'A message' },
  l1: { person: 'Patidar ji', area: 'Rau', usual: 8500, days: [24, 25, 23, 26], paid: [8200, '29 December'], best: 'A message' },
  l2: { person: 'Kavita ji', area: 'Annapurna Road', usual: 8000, days: [20, 19, 21, 20], paid: [7600, '4 January'], best: 'A message' },
  l3: { person: 'Om bhai', area: 'Malharganj', usual: 7000, days: [23, 24, 22, 25], paid: [7100, '27 December'], best: 'A message' },
  l4: { person: 'Gayatri ji', area: 'Scheme 54', usual: 6500, days: [18, 19, 18, 20], paid: [6400, '5 January'], best: 'Pays without a reminder' },
  l5: { person: 'Rathore ji', area: 'Chhawni', usual: 6000, days: [21, 23, 22, 22], paid: [5800, '31 December'], best: 'A message' },
  l6: { person: 'Ganesh bhai', area: 'Bengali Square', usual: 5000, days: [25, 24, 27, 26], paid: [4900, '26 December'], best: 'A message' },
  l7: { person: 'Narmada ji', area: 'Navlakha', usual: 3500, days: [17, 18, 17, 19], paid: [3400, '7 January'], best: 'Pays without a reminder' },
}
/** Paid within three days of being asked, since the khata went in. */
export const WORKED = { call: [11, 16], message: [9, 22] } as const

export const OLDER = [
  { day: 'Saturday, 9 January', rows: [
    { name: 'Bansal Kirana', amount: 14500, method: 'UPI', time: '7:05 pm' }, { name: 'Mahakal Stores', amount: 12800, method: 'UPI', time: '3:20 pm' }, { name: 'Agrawal General', amount: 10700, method: 'Netbanking', time: '11:48 am' }] },
  { day: 'Friday, 8 January', rows: [
    { name: 'Shree Ganesh Traders', amount: 24000, method: 'Netbanking', time: '5:32 pm' }, { name: 'Jain Provision', amount: 19500, method: 'UPI', time: '2:10 pm' }, { name: 'Khandelwal Mart', amount: 15400, method: 'UPI', time: '12:35 pm' }, { name: 'City Kirana', amount: 10600, method: 'UPI', time: '9:50 am' }] },
]
export const SETTLEMENTS = [
  { of: '9 and 10 January', amount: 96500, when: 'Arriving 12 January', done: false }, { of: '8 January', amount: 69500, when: 'Arriving 12 January', done: false },
  { of: '7 January', amount: 27500, when: 'Reached your bank on 11 January', done: true }, { of: '6 January', amount: 56000, when: 'Reached your bank on 8 January', done: true }, { of: '5 January', amount: 35000, when: 'Reached your bank on 7 January', done: true },
]
