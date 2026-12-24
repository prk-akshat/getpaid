![AI build log. AI searched, tested, drafted and built. I chose the problem, the order of work and the scope. 29 minutes to compare 42 rival features, 28 minutes for a PRD, four flows and 15 wireframes, 15 minutes for a first prototype, 2 hours for the final app, then four rounds of changes.](images/build-log.png)

# GetPaid: AI build log

Akshat Pareek, IIM Bangalore. Track 2.

GetPaid is a proposed section of the Razorpay app that helps a small wholesaler get late dues in. It is a student concept on sample data, not a Razorpay product. All times are IST, 23 and 24 December 2026.

AI wrote all the code and the first draft of every document. I chose the problem, the order of work, how much freedom the agent gets and what to leave out. No AI model runs inside the prototype: its messages and readings follow a fixed script.

## 1. AI tools and models used

| Tool and model | Used for | Time and output |
|---|---|---|
| Claude Opus 5.6 with web and GitHub search | Razorpay's products, merchant pain, rivals | 29 minutes to check 42 rival features against Razorpay's public pages, and to search 6,059 public Buildathon projects for the same ideas |
| Claude Opus 5.6 with Python and scikit-learn | Testing where AI beats a simple rule | Five simulations on made-up shops. Two ideas dropped before any design |
| Claude Opus 5.6, in a fresh thread | Reading 40 made-up shop replies that I had labelled first | 33 of 40 read the way I had. The pass mark was 34, so it missed by one |
| Claude Docs and its design canvas | PRD, user flows, wireframes | 28 minutes for a PRD, four user flows and 15 wireframes |
| Claude Code with Opus 5.6, React and Playwright | Both prototypes | 15 minutes for the first, about two hours for the final one, then four rounds of changes |
| ChatGPT, image generation | The look of the final app | 13 screen designs |
| Claude Opus 5.6 | Note, deck, video, this log | One numbers sheet feeds all of them |
| My own voice, and a Python script by Claude | The video's voice-over | I read the script once, in 85 seconds. The Python script matched its 23 lines to the scenes by their sounds, then evened out their loudness and tone |
| "It's Love" by Michael Ramir C., from Mixkit, free to use in videos | The video's music | A Python script by Claude cut the track so that it lifts when Dinesh pays |

Colours, sizes and icons in the app follow Blade, Razorpay's open source design system.

## 2. Key prompts, workflow and agent setup

What I typed, spelling included, and what it changed:

| When | My prompt | What it changed |
|---|---|---|
| 12:38 AM | "do not agree on everything what I say. I want you to act like my partner." | It argued back. I asked for a credit score for each shop. It warned that sharing one needs an RBI registration, so the plan starts with a score only that wholesaler sees. |
| 12:42 AM | "Directly choosing a track, I think, would be a wrong decision. And I want you to nudge me on such things" | Razorpay's products first, then merchant pain, then the track. |
| 3:39 AM | "put multiple agents in this process who will work like a team and bring something worth looking at but verify before generating output" | Two threads searched and a third checked them. 42 features went in, six came out. |
| 2:38 PM | "wait. Lets not build the prototype directly" | I stopped a working prototype. PRD, flows and wireframes came first. |
| 2:52 PM | "In indian market relations matter a lot, so we need to personalize the experience of asking for money, in the owners tone with a particular person" | The owner's tone for each shop, reading replies, a thank-you, and dues on screen during a call. |
| 10:43 PM | "keep the easy actions on the home page and increase the explanability of it" | Shops grouped by what to do next, and an info button on every AI suggestion. |

For the final screens, Claude wrote one prompt per screen and I ran them in ChatGPT. Shortened:

```text
Redraw a wireframe as a finished mobile app screen.
Image 1 is the wireframe. It decides the layout and the words.
Image 2 is the app this screen lives in. It decides the look. Do not copy its words, names or amounts.
Image 3 shows the design system's buttons, tags, cards and icons.
Use only the words below, letter for letter. No other text, numbers, badges or logos.
```

Image models can change words and amounts, so those were typed in code.

Thirteen threads had one job each, and a coordinator passed work between them. A fourteenth only read the 40 replies in section 5. I had earlier turned my course notes into reusable skills for discovery, strategy, flows and testing, and the threads used those.

![Thirteen threads and a coordinator. Research, five: Razorpay's products and gaps, merchant pain, rivals in India, rivals abroad, one Buildathon demo. Story, one: problem, numbers, PRD, flows, note, deck, video, tests. Build, two: first app and wireframes, final app. Craft and review, five: Razorpay's public style, lessons from my past decks, two that marked the files as an evaluator, one that looked only for mistakes. All share one numbers sheet, one decision log and one rule: open the source, then claim it.](images/agent-setup.png)

## 3. One AI output I rejected, and why

I rejected the first prototype. AI built nine working screens in 15 minutes and all 23 tap-through tests passed. I stopped it eight minutes later.

It solved one moment, a late shop ordering again. The bigger problem is money stuck across many shops, every morning. It also read like a collection tool: ask for all ₹12,000, remind once, hold the goods. These are shopkeepers the owner has known for years.

The submitted app starts with the whole morning: 14 late shops, six that need the owner. It asks Dinesh for ₹6,000 now and leaves the rest for Friday, the day he promised.

![The same order screen three times. 2:30 PM, rejected: asks for all 12,000 rupees before goods go. 6:16 PM, corrected: asks for 6,000 and leaves the rest for Friday. 4:15 AM, submitted: one table, two reasons, one approval.](images/before-after.png)

Smaller mistakes were caught on the way. The last five came from three fresh threads that had not worked on the files:

| What AI wrote | What was wrong | What caught it |
|---|---|---|
| A PRD that took a promise for Friday, then asked for all of it minutes later | It ignored what the owner had just agreed. His promise now counts when he orders. | A second AI thread |
| One tap sends three reminders | Once 24 hours have passed since the customer's last message, WhatsApp allows only approved templates. The owner now presses send in each chat. | Meta's developer docs |
| A payment link drops to what is left | A sent link's amount can't be edited. The old link closes and a new one goes out. | Razorpay's docs |
| AI picks each shop's next step | On made-up shops this ended between 4% worse and 13% better than a rule. The rule does it now. | A simulation |
| Music for the video | It didn't suit a product demo, and AI can't hear its own work. A musician's track replaced it. | My ear |
| Five files that never said how old dues get into the app | Razorpay sees only payments made through it, so the list would start empty. The owner now photographs the khata, and AI asks about a figure it can't read. | An evaluator thread |
| AI credited with ₹24,000 less at risk | That comes from a ₹15,000 ceiling I set by hand. What AI changes is how much to ask for: ₹6,000 or all ₹12,000. | An evaluator thread |
| A plan that gave more goods to a shop that named no date | Being vague paid better than being honest, and the app's reason for ₹6,000 never mentioned Friday. Now a date means half of the old bill today, no date means all of it, and the goods are the same. | An evaluator thread |
| "The owner pays ₹240 to get ₹12,000 back" | ₹240 is about the owner's whole margin on that bill, and Dinesh has always paid in the end. The deck now says so, and the pilot tests 2% and 1%. | An evaluator thread |
| "Sankranti is on Thursday", a tip for the owner before the call | In 2027 the festival is on Friday 15 January, the day Dinesh promises to pay. The tip now says when he last paid. | A thread that looked only for mistakes |

## 4. What AI did, and what I decided

| | AI did | I decided |
|---|---|---|
| Order of work | Asked me to pick a track first | Products, then pain, then track, then problem |
| Problem | Recommended a deal before each refund, then ranked 13 ideas on the brief's criteria | Turned the refund deal down. Chose shop credit |
| Control | Offered three levels of freedom for the agent | One plan for each order, approved by the owner. The agent acts only inside it |
| Scope | Built for one order | The whole morning, on the phone, without switching apps |
| Story | Wanted to open on the new order | Open on the hard part: "Dinesh owes you ₹12,000. How do you ask?" |
| Screens | Drew the wireframes, wrote the prompts | Made the final screens in ChatGPT |
| First viewer | Had only tested the app itself | Showed it to a friend, who got lost on the home page. That led to the rework |
| What to submit | Made an 18-slide deck | Six slides, and only what the brief asks for |
| Reading test | Wrote 40 replies, a keyword rule and the pass mark | Labelled all 40 before AI read them |
| Product note | Wrote it around the form's questions | Set the sections it must cover: market opportunity, persona, whitespace, why mobile, scope, what next |

## 5. Known limitations, risks and verification

### The reading test, which missed its mark

At 11:26 PM on 23 December I labelled 40 made-up Hinglish replies. At 9:20 the next morning, a thread that had not seen my labels read the same 40. The pass mark was set before I labelled them, and the first run counts.

| | Read the way I had | Promises it saw that I hadn't |
|---|---|---|
| Claude Opus 5.6 | 33 of 40 | 1 |
| Keyword rule | 30 of 40 | 0 |
| Pass mark | 34 of 40, and better than the rule | At most 1 |

- AI caught replies with no keyword in them, such as "beta bimar hai, paise hospital mein lag gaye" (my son is ill, the money went to the hospital).
- It missed two soft yeses that I had counted as promises, "theek hai" and "haan haan ho jayega". Neither names a day. It also took one offer in two parts for a promise.
- The app already asks the owner when it isn't sure. The pilot waits until AI gets 34 on 40 real replies.
- It is a small test. AI wrote the replies and the keyword rule together, which made the rule's job easier.

### Not tested yet

- Real replies from real shops.
- Whether a draft sounds like the owner.
- How long a new user takes. The main path is 14 taps, counted and not timed.

### Limits

- Every shop, amount and reply is invented. The khata photo is drawn by a script, and the messages, calls and payments are simulated.
- The evidence on wholesalers comes from one market in Shillong: 141 wholesalers, and an earlier survey there.
- Rivals were checked on public pages, not by using their products.
- No wholesaler has tried the prototype yet.
- The business case rests on my guesses: ₹48,000 a month from each shop, and 10, 30 or 60% of late money paid by link.
- Asking for half instead of all is a belief. The pilot would compare the two.

| Risk | What the design does |
|---|---|
| AI misreads a reply | Shows the shop's own words beside its reading. When unsure, it asks and saves nothing |
| A message hurts the relationship | The owner sends every first message and can stop any shop. A reply pauses reminders |
| AI gets the money wrong | It never does the sums. Rules do, and the owner approves |
| Shops don't want to be scored | A score stays private to one wholesaler. Sharing it would need consent and a lawyer |

### How it was checked

- The app has 22 tests on its rules and 315 checks made with real clicks in Chrome, at laptop and phone sizes. One test walks 4,000 random paths and checks that the clock never runs backwards. An earlier version passed its 243 checks, and a fresh thread still broke the story in two places: by leaving WhatsApp early, and by stepping on after a vague reply. Both are fixed and now have their own checks.
- Two fresh threads scored the finished files against the brief's five pillars. Their findings were fixed weakest first. A third looked only for mistakes and found seven: a festival date, a sample size, a figure worded two ways, and four "what if" moments in the app. All are fixed.
- A second thread compared the wireframes with the PRD and Razorpay's docs, and made nine corrections.
- The study and Razorpay's IPO filing were opened again to check every figure taken from them.
