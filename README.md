![GetPaid. Dinesh owes you 12,000 rupees. You've known him for years. How do you ask? The case in four pictures: a message to a regular customer, typed and still not sent; a page of the paper khata that becomes a short list; Friday ko poora 12,000 dega, so collect 6,000 now and ship 9,000; 13 lakh wholesale firms, starting with grocery, and 19.9 crore rupees a year from the first 10,000.](images/cover.png)

# GetPaid

A proposed section of the Razorpay app that helps a small wholesaler get late dues in without losing the customer.

**[Open the prototype](https://getpaid-demo.vercel.app)** · [AI build log](AI_BUILD_LOG.md) · [How it works](ARCHITECTURE.md)

The same prototype also opens [on GitHub Pages](https://prk-akshat.github.io/getpaid/).

By Akshat Pareek, IIM Bangalore. Track 2. This is a student concept, not a Razorpay product. Every shop, person and amount is invented. Razorpay's name and logo belong to Razorpay.

## One morning in the prototype

1. Photograph a page of the paper khata. AI reads five shops and asks about one figure.
2. The GetPaid card on Home says six shops need the owner today.
3. Read the three reminders, then press send in each chat.
4. Dinesh replies that money is tight. Call him, then say in one line what you agreed.
5. Fifteen minutes after promising Friday, the same Dinesh orders ₹27,000 more. Approve the plan: collect ₹6,000, ship ₹9,000.
6. Choose whether he pays. At 10:30, see where all six shops stand. The list has filters, and Insights sums up who owes what and when it should come in.

The green dot shows where to tap. **Play the story** taps through it for you in 90 seconds. **What if** opens the two hard moments: AI isn't sure, and the money doesn't come.

## What is in this repository

| Where | What |
|---|---|
| [`AI_BUILD_LOG.md`](AI_BUILD_LOG.md) | How I went from problem to pilot plan: AI tools, prompts, skills, what I rejected, who did what, limits |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | What AI does, what rules do, what the owner approves |
| `index.html` | The prototype in one file. It also works offline |
| [`app/`](app) | Its source, in React and TypeScript, with tests |
| [`business-model/`](business-model) | The five-year model in Excel, with live formulas, every input marked as a source or my guess, and what happens if I am wrong |
| [`tests/ai-vs-rule/`](tests/ai-vs-rule) | Five simulations of AI against simple rules, on made-up shops |
| [`tests/reply-reading/`](tests/reply-reading) | 40 made-up replies, my labels, AI's first answers and a keyword rule. AI read 33 right, one short of the pass mark |

To run the source: `cd app`, `npm install`, `npm run dev`.
