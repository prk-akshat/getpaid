# How GetPaid works

Architecture notes for the full product. The prototype walks through the same steps on a fixed script: no AI model, camera, WhatsApp account or payment gateway is connected to it.

![Six steps. A signal comes in, AI reads it, a rule makes the plan, the owner approves, the agent follows it through, and it learns. Below, four places where it can stop: AI isn't sure, no money by 10:15, AI is down, the shop says stop.](images/how-it-works.png)

## How the dues and replies get in

| Source | How it gets in | Who checks it |
|---|---|---|
| The paper khata | Razorpay sees only the payments made through it, so old dues come from the owner. They photograph each page once. AI reads the name, date and amount on each line | The owner. A figure that could be read two ways is asked about, and nothing is added before their yes |
| WhatsApp chats and orders | The owner links a WhatsApp Business number once, through a Meta partner, and agrees to share chats. Up to 180 days of past chats can come across, and the tone comes from those. Groups don't. On personal WhatsApp the owner shares a reply by hand | The shop's own words always sit beside AI's reading |
| Phone calls | Not recorded. After the call the owner says one line | The owner, before it is saved as a promise |
| Payments | Razorpay's own alert, for money paid by its link. The owner marks cash and direct UPI | The owner, for cash and direct UPI. A screenshot never counts as payment |

## Who does each job

| Job | Done by | Why |
|---|---|---|
| Read a khata page | AI | Every owner writes it their own way |
| Write a message in the owner's tone for that shop | AI | A template can't sound like one person talking to another |
| Read a reply, an order or a voice note in Hindi and English | AI | People say the same thing a hundred ways. On 40 made-up replies AI read 33 right and a keyword rule 30 ([results](tests/reply-reading)) |
| Sort the list and suggest the next step for a shop | Rule | In simulations AI did not reliably beat it ([results](tests/ai-vs-rule)) |
| Work out what to collect, ship and hold | Rule | The owner has to be able to check the sum |
| Spot a payment and pause reminders | Payment alert from Razorpay | It must never be a guess |
| First message, a promise from a call, every plan, any credit | Owner | It is their customer and their goods |

## The rule for a new order

What the shop said sets how much to ask for. The goods stay the same. The code is in [`app/src/rules.ts`](app/src/rules.ts).

```text
collect = half of the late bill, if the shop gave a date     12,000 / 2                =  6,000
          all of it, if it did not                                                       12,000
ship    = the smallest of
            what it ordered                                                              27,000
            what it usually orders                                                        9,000
            safe amount - what it owes + what it pays now    15,000 - 12,000 + 6,000   =  9,000
hold    = order - ship                                       27,000 - 9,000            = 18,000
```

Why half: he has just said money is tight, so asking for all of it may bring nothing. That is a belief, and the pilot would compare the two.

The safe amount of ₹15,000 is set by hand in this demo. After a pilot it could come from how each shop has paid, but only once that beats the rule on bills it hasn't seen.

## What it learns

| What happened | What changes next time |
|---|---|
| A promise was kept | The safe amount for that shop can go up |
| A promise was broken | It can go down, and the next order asks for the old bill first |
| A call got a date and messages didn't | The list says to call that shop first |
| The owner edits a message or a plan | The next draft starts from the edit |

The owner can see, change or forget any of it. The prototype shows one of these: after the call works, it suggests calling Dinesh first next time.

## What the payment record could become

This is a later step. Nothing is scored, trained or lent today.

| Stage | What it is | What must be true first |
|---|---|---|
| Now | One owner's record of each shop: bills, dates promised, dates kept, what it orders | In the prototype, on sample data |
| After a pilot | A private payment score for that owner's own shops, for better plans | It beats a simple rule, "was the last bill late?", on bills it hasn't seen |
| With the shop's yes | The shop shows its record to a licensed lender, who can pay the wholesaler today and let the shop pay over 30 days | Consent each time, a licensed lender who takes the risk, and RBI's digital lending rules |
| Never | A shared list of bad payers, or a score sold to other wholesalers | It can shut a shop, and selling scores needs a credit bureau licence |

## What the agent may do

| Alone, inside an approved plan | Only with the owner's yes | Never |
|---|---|---|
| Send the offer and link, pause reminders, save a clear written promise, say thank you, send the loading slip | First message to a shop, a promise heard on a call, a cash claim, any change to a bill, any goods on credit | Threaten or shame a shop, agree to new terms, mark cash as paid, write late at night, record a call, tell one shop about another |

## What it needs from Razorpay

| Piece | Status, from public pages |
|---|---|
| Part payment by link | Exists: Payment Links |
| Knowing when a link is paid or part paid | Exists: webhooks |
| Letting an agent use links | Exists: Razorpay's MCP server |
| Hearing a Hindi voice note | Extend: RAY on WhatsApp already takes them |
| Following up on dues | Extend: the Receivables Agent calls about unpaid invoices |
| Reading a khata photo | New |
| The owner's tone and saved promises | New |
| The plan for the next order | New |

## Limits it has to respect

- WhatsApp lets a business write freely only within 24 hours of the customer's last message. So the owner sends the first message, and later ones use an approved template or wait for the owner's tap.
- A sent payment link's amount can't be edited, and a link can be cancelled only before any money comes in. So the app replaces links and never has two open for one shop.
- WhatsApp's business policy bars debt collection. It does not say whether a seller reminding its own customers counts, so that needs a legal check before launch.
- Phones don't let an app like this record calls. The owner says one line after the call instead.
- What it learns about a shop stays with that owner. A score shared between wholesalers would need consent and a lawyer.
