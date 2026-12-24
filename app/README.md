# GetPaid prototype

A tappable phone app with a guided demo beside it. It follows a wholesaler in Indore through one morning of collecting overdue payments.

**Student concept, not a Razorpay product.** All shops, people and amounts are sample data. The Razorpay name and logo belong to Razorpay.

## Open it

- Quickest: open the single HTML file in Chrome. It works without internet. Other browsers should work but were not tested.
- To work on it: `npm install`, then `npm run dev`.
- To host it: `npm run build`, then put the `dist` folder on any static host. On Vercel, choose the Vite preset.
- To remake the single file: `npm run offline`. It is written to `dist-offline/index.html`.

## Show it

- **Play the story** taps through the whole morning by itself in 90 seconds.
- Or tap the phone. The green ring shows where to tap next, and the "Show where to tap" switch turns it off. It is 12 steps.
- The steps are in four stages: Ask, Listen, Decide, Get paid. Each step says what to tap and why it matters.
- The arrow buttons and the left and right arrow keys move between steps. They carry on from what you did: an edited message, another date, a changed plan or a vague reply all stay. Any step can be opened by link, such as `#/order`.
- On "Dinesh wants to talk" and "Wait, or stop", choose what Dinesh does.
- **What if** opens the two hard moments directly: AI isn't sure, and the money doesn't come.
- The **Insights** tab, inside GetPaid, is there to explore after the last step.
- **Start again** goes back to the beginning.
- On a phone, the app fills the screen. The bar at the top has the steps and the "What if" button.

## What is real and what is not

| Part | In this prototype |
| --- | --- |
| Screens, buttons, sums, plan options, edits, stop controls | Work |
| WhatsApp, calls, payment link, QR, payment, loading slip | Simulated. Nothing leaves the page |
| Reminder text, reading a reply, voice note to promise | Fixed script. No AI model is called |
| Insights | Added up from the shops in the sample data. The call and message results are invented |
| Info buttons on AI suggestions | Say what each rule looks at. Nothing is trained |
| Reading the khata photo | Scripted. The page was drawn by `scripts/khata` from the sample data. No camera and no real khata were used |
| The plan on the order screen | Simple rules in `src/rules.ts`: with a date for the old bill, ask for half now; with no date, ask for all of it; then send his usual order. The ₹15,000 ceiling was set by hand |

Leaving or refreshing the page returns to the start of the current step. Edits are not kept.

## Where things are

- `src/data.ts`: every name, amount and message
- `src/rules.ts`: the sums, with tests in `src/rules.test.ts`
- `src/state.ts`: what each action changes
- `src/story.ts`: the guide's steps and notes
- `src/screens`: the phone screens, with the dashboard in `insights.tsx`
- `src/ui/info.tsx`: what each info button says
- `src/demo`: the phone frame and guide
- `src/page-look.css`: the look of the page around the phone

## Check it

With `npm run dev` running on port 5183 (`npm run dev -- --port 5183`), `npm run check` tests the sums and walks every path in Chrome. `ONLY="khata|order" node scripts/paths.mjs` walks only the paths whose name matches.

Colours, type sizes, corner sizes and icons follow Razorpay's Blade design system, version 12.131.0 (MIT licence). The peach and mint state colours are measured from Razorpay's RazorSense. The logo and blue header follow Razorpay's app. WhatsApp and call screens keep their own look. Fonts are TASA Orbiter, Inter, Inter Tight and Geist Mono (Open Font License). Licence texts are in `licenses`.
