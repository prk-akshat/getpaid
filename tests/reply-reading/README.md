# Can AI read a shop's reply better than a keyword rule?

**AI read 33 of 40 replies the way I had. The pass mark was 34, so it missed by one.** A keyword rule got 30.

| | Same as my label | Promises it saw that I hadn't | Promises it missed |
|---|---|---|---|
| Claude Opus 5.6, first run | 33 of 40 | 1 | 2 |
| Keyword rule | 30 of 40 | 0 | 3 |
| Pass mark, set in advance | 34, and better than the rule | At most 1 | |

## How it ran

1. 11:17 PM, 23 December 2026: AI wrote 40 replies in mixed Hindi and English and the keyword rule. Both are in `data.js`. The pass mark was set at the same time.
2. 11:26 PM: I labelled all 40, each as one of six kinds: a promise, wants time, says it's paid, a complaint, about goods, or unclear.
3. 9:20 AM, 24 December: a Claude Opus 5.6 thread that had not seen my labels read them once, ten at a time, with only the instructions below.

`results.json` holds my labels and AI's answers. `node score.js` adds them up.

## Where AI and I differed

| Reply | My label | AI |
|---|---|---|
| "Haan haan ho jayega" | Promise | Wants time |
| "theek hai" | Promise | Unclear |
| "7 tareekh tak aadha, baaki month end" | Wants time | Promise |
| "Dekhte hain bhai" | Unclear | Wants time |
| "kal kal karte ho, itni jaldi kya hai" | Unclear | Wants time |
| "Link nahi khul raha, dusra bhejo" | Complaint | Unclear |
| "bhai order cancel kar do, maal nahi chahiye" | Wants time | About goods |

The two promises it missed name no day. The app already asks the owner when it isn't sure. The one it saw and I didn't would have paused a reminder, not moved money.

## What this does not show

- The replies are invented, one person labelled them, and the same company's model wrote and read them.
- The keyword rule was written together with the replies, which made its job easier.
- Three replies out of 40 is a small gap. The pilot waits until AI gets 34 on 40 real replies.

## The instructions AI got

```text
You read WhatsApp replies that small Indian shops send to a wholesaler who asked for an overdue payment. For each reply choose exactly one kind:
promise: Promise to pay. Gives a day to pay
time: Wants time. Will pay or can't pay, with no clear day
paid: Says it's paid. Claims the money is already given
complaint: Complaint. Problem with goods, rate or bill
order: About goods. Wants or asks about goods
other: Unclear or other. Can't tell, or something else
If two fit, pick the one the wholesaler should deal with first. Choose "promise" only when the reply itself gives a day to pay. Never guess a promise.
Return only a JSON array of the kinds, in order, one per reply.
```
