![AI build log. AI searched, tested, drafted and built. I chose the problem, the order of work and the scope. Seven stages of product development: 1 Discover, 42 rival features checked, six kept. 2 Define, 5 simulations, two ideas dropped. 3 Ideate, 7 must-haves, three for later. 4 Design, 15 wireframes, after a PRD. 5 Build, 2 prototypes; I stopped the first. 6 Test, 365 checks made by clicking. 7 Launch plan, 12 weeks of pilot, then go or stop.](images/build-log.png)

# GetPaid: AI build log

Akshat Pareek, IIM Bangalore. Track 2. [Open the prototype](https://getpaid-demo.vercel.app)

GetPaid is a proposed section of the Razorpay app that helps a small wholesaler get late dues in. It is a student concept on sample data, not a Razorpay product. All times are IST, 23 and 24 December 2026.

AI wrote all the code and the first draft of every document. I chose the problem, the order of work, how much freedom the agent gets and what to leave out. No AI model runs inside the prototype: its messages and readings follow a fixed script.

## 1. AI tools and models used, stage by stage

From the brief to the last file took about 37 hours. I worked through the product development life cycle (PDLC), stage by stage, and each stage had a question to answer. When AI skipped ahead, I sent it back (section 3). Testing sent me back to design three times: a friend got lost on the home page, an evaluator thread asked how old dues get into the app, and three more people, one of them from a wholesale shop, asked for filters, a fuller Insights page and plainer dates. It also wasn't clear that the same Dinesh was ordering again, so the order screen now opens with his morning in order.

| Stage | Question | Tools and models | Time and output |
|---|---|---|---|
| 1. Discover | What hurts merchants, and what does Razorpay already do about it? | WhatsApp chat with a medicine distributor I know, Claude Opus 5.6 with web search | 16 merchant pains ranked by evidence. 42 rival features checked against Razorpay's public pages in 29 minutes, six kept |
| 2. Define | Which one job, for whom, and does it need AI? | Claude Opus 5.6, Python, scikit-learn | Late dues, for a grocery wholesaler. Five simulations on made-up shops. Two ideas dropped before any design |
| 3. Ideate | What would help the owner most in one morning? | Miro, Claude Opus 5.6 | My ideas on a Miro board, then seven must-haves and three for later |
| 4. Design | How does that morning run, tap by tap? | Claude Docs, Whimsical, Claude's design canvas, ChatGPT image generation | 28 minutes for a PRD, the steps of four user flows and 15 wireframes. Flow diagrams in Whimsical. 13 final screens in ChatGPT |
| 5. Build | Does it work as an app? | Claude Code with Opus 5.6, React, TypeScript | 15 minutes for the first prototype, about two hours for the final one, then five rounds of changes |
| 6. Test | Where does it break? | Vitest, Playwright, a friend, three more people, fresh Claude threads | 27 tests, 365 checks by clicking, and 40 replies read by AI after I had labelled them |
| 7. Launch plan | Would it pay, and what would prove it? | Claude Opus 5.6, Python, GitHub, Vercel | One success metric, two prices to test, [a five-year model as an Excel workbook](https://github.com/prk-akshat/getpaid/tree/main/business-model) with a stress test, and a 12-week pilot with a go or stop rule |

Colours, sizes and icons in the app follow Blade, Razorpay's open source design system. One numbers sheet feeds the note, deck, video and this log.

The voice in the video is mine, read once in 85 seconds. A Python script by Claude fitted its 23 lines to the scenes and adjusted the pace and the sound. The music is "It's Love" by Michael Ramir C., from Mixkit, free to use in videos.

## 2. Key prompts, workflow and agent setup

### My prompts

Spelling included, and what each one changed:

| Stage | My prompt | What it changed |
|---|---|---|
| Before the brief, 18 December | "what all skills will make the process followed [...] while covering all the edge cases and producing best UI and following the whole PDLC" | The skills below, ready before I started |
| All stages, 12:38 AM | "do not agree on everything what I say. I want you to act like my partner." | It argued back. I asked for a credit score for each shop. It warned that sharing one needs an RBI registration, so the plan starts with a score only that wholesaler sees |
| 1. Discover, 12:42 AM | "Directly choosing a track, I think, would be a wrong decision. And I want you to nudge me on such things" | Razorpay's products first, then merchant pain, then the track |
| 1. Discover, 3:39 AM | "put multiple agents in this process who will work like a team and bring something worth looking at but verify before generating output" | Two threads searched and a third checked them. 42 features went in, six came out |
| Back to 3, 2:38 and 2:45 PM | "wait. Lets not build the prototype directly" and "we will first prioritize then build some wireframes to understand and also userflows" | I stopped a working prototype. Priorities, a PRD, flows and wireframes came first |
| 3. Ideate, 2:52 PM | "In indian market relations matter a lot, so we need to personalize the experience of asking for money, in the owners tone with a particular person" | The owner's tone for each shop, reading replies, a thank-you, and dues on screen during a call |
| 6. Test, 10:43 PM | "keep the easy actions on the home page and increase the explanability of it" | Shops grouped by what to do next, and an info button on every AI suggestion |
| 7. Launch plan, 11:56 PM | "keep limited number of slides, put maximum information in that" | An 18-slide deck became six |
| 7. Launch plan, 12:05 PM on 24 December | "show how this solution will build data and intelligence layer which can be used to create and sell new credit worthiness type of product" | Two more slides: the wider market over five years, and what a shop's payment record could become, with its yes and a licensed lender |
| Back to 4, 12:20 PM on 24 December | "it is not coming out well that this is the same Dinesh" | The order screen opens with Dinesh's morning in order, and every date carries its day |

### The skills I brought

A skill is a written method that Claude loads before a task. I had built mine, with Claude, from my course notes at IIM Bangalore and my last case competition. Seven were used:

| Stage | Skill | What came of it |
|---|---|---|
| 1 | case-plan | The brief turned into a scorecard, before any idea |
| 1 | product-discovery | Each merchant pain ranked by its evidence, with the evidence against it |
| 2 and 7 | product-strategy-metrics | Market size, the price test and the success metric |
| 4 | engagement-and-flow-design | A next shop instead of a dead end. A pre-ticked send box became two plain buttons |
| 4 | product-ux-ai-review | Every wireframe fits one phone, with its main button in view |
| 5 | prototype-build, ai-pm-prototyping | Every amount in one file, with tests on the sums, and a log of versions |

### The agents

More than ten Claude threads shared the work, and a coordinator passed it between them. For the big pieces, a second thread checked the first at the source.

![Me: the question, the order of work, every choice and every yes. A coordinator passes messages and work between threads. Discover: Razorpay's products and gaps, merchant pain, rival features in India, rival features abroad. Define to design: problem and numbers, simulations, PRD and flow steps, wireframes, Razorpay's public style. Build: the first app, which I stopped, and the final app. Test: three that marked the files as an evaluator, one that looked only for mistakes, one that read 40 made-up replies. Launch plan: note, deck and video, lessons from my past decks. All share one numbers sheet, one decision log and one rule: open the source, then claim it.](images/agent-setup.png)

### One prompt, shortened

For the final screens, Claude wrote one prompt per screen and I ran them in ChatGPT. Image models can change words and amounts, so those were typed in code.

```text
Redraw a wireframe as a finished mobile app screen.
Image 1 is the wireframe. It decides the layout and the words.
Image 2 is the app this screen lives in. It decides the look. Do not copy its words, names or amounts.
Image 3 shows the design system's buttons, tags, cards and icons.
Use only the words below, letter for letter. No other text, numbers, badges or logos.
```

## 3. One AI output I rejected, and why

I rejected the first prototype. AI built nine working screens in 15 minutes and all 23 tap-through tests passed. I stopped it eight minutes later.

It had jumped from stage 2 to stage 5, so nobody had asked what the owner's whole morning needs. It solved one moment, a late shop ordering again. The bigger problem is money stuck across many shops, every day. It also read like a collection tool: ask for all ₹12,000, remind once, hold the goods. These are shopkeepers the owner has known for years.

The submitted app starts with the whole morning: 14 late shops, six that need the owner. When Dinesh orders again, it shows what he promised fifteen minutes earlier. It asks him for ₹6,000 now and leaves the rest for Friday, the day he named.

![The same order screen three times. 2:30 PM, rejected: asks for all 12,000 rupees before goods go. 6:16 PM, corrected: asks for 6,000 and leaves the rest for Friday. 12:32 PM the next day, submitted: it opens with his morning in order, then one table and one approval.](images/before-after.png)

Smaller mistakes were caught on the way. The last six came from four fresh threads that had not worked on the files:

| What AI wrote | What was wrong | What caught it |
|---|---|---|
| A PRD that took a promise for Friday, then asked for all of it minutes later | It ignored what the owner had just agreed. His promise now counts when he orders | A second AI thread |
| One tap sends three reminders | Once 24 hours have passed since the customer's last message, WhatsApp allows only approved templates. The owner now presses send in each chat | Meta's developer docs |
| A payment link drops to what is left | A sent link's amount can't be edited. The old link closes and a new one goes out | Razorpay's docs |
| AI picks each shop's next step | On made-up shops this ended between 4% worse and 13% better than a rule. The rule does it now | A simulation |
| Music for the video | It didn't suit a product demo, and AI can't hear its own work. A musician's track replaced it | My ear |
| Five files that never said how old dues get into the app | Razorpay sees only payments made through it, so the list would start empty. The owner now photographs the khata, and AI asks about a figure it can't read | An evaluator thread |
| AI credited with ₹24,000 less at risk | That comes from a ₹15,000 ceiling I set by hand. What AI changes is how much to ask for: ₹6,000 or all ₹12,000 | An evaluator thread |
| A plan that gave more goods to a shop that named no date | Being vague paid better than being honest. Now a date means half of the old bill today, no date means all of it, and the goods are the same | An evaluator thread |
| "The owner pays ₹240 to get ₹12,000 back" | ₹240 is about the owner's whole margin on that bill, and Dinesh has always paid in the end. The deck now says so, and the pilot tests 2% and 1% | An evaluator thread |
| "Sankranti is on Thursday", a tip for the owner before the call | In 2027 the festival is on Friday 15 January, the day Dinesh promises to pay. The tip now says when he last paid | A thread that looked only for mistakes |
| A cover that led with ₹211 crore of profit | That needs 1.3 lakh wholesalers and a lender by year 5. The cover now leads with the first 10,000 owners and fees alone, and the deck shows the model breaking | An evaluator thread |

## 4. What AI did, and what I decided or did myself

| Stage | AI | Me |
|---|---|---|
| 1. Discover | Asked me to pick a track first | Set the order: Razorpay's products, then merchant pain, then the track, then the problem |
| 1. Discover | Ranked merchant pains from public pages | Asked a medicine distributor I know what they need from an app. Following up on udhaar came first. Short of cash, they delay their supplier or go a little tight on credit |
| 2. Define | Recommended a deal before each refund | Turned it down, and chose shop credit |
| 2. Define | Offered three levels of freedom for the agent | Chose one plan for each order, approved by the owner. The agent acts only inside it |
| 3. Ideate | Planned for a single order. After I widened it, ranked my ideas with rivals' features | Put my ideas on a Miro board, and widened the job to the owner's whole morning, on the phone, without switching apps |
| 4. Design | Wrote out the steps of each flow | Made the flow diagrams in Whimsical |
| 4. Design | Wanted to open on the new order | Opened on the hard part: "Dinesh owes you ₹12,000. How do you ask?" |
| 4. Design | Drew the wireframes, wrote the prompts | Made the final screens in ChatGPT |
| 6. Test | Had only tested the app itself | Showed it to a friend, who got lost on the home page. That led to the rework |
| 6. Test | Had passed every path in its own checks | Had three more people try it, untimed. One is from a wholesale shop. They asked for filters, a fuller Insights page and plainer dates. The app now has all three |
| 6. Test | Wrote 40 replies, a keyword rule and the pass mark | Labelled all 40 before AI read them |
| 7. Launch plan | Made an 18-slide deck | Cut it to six slides, with only what the brief asks for |
| 7. Launch plan | Had sized grocery only. Then sized all wholesale firms, built the model in Python and Excel, and tried to break it | Asked for a bigger market, for what the payment record could become, and for the working in a sheet anyone can open. That made it eight slides |
| 7. Launch plan | Wrote the note around the form's questions | Set the sections it must cover: market opportunity, persona, whitespace, why mobile, scope, what next |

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
- The version with filters, fuller Insights and plainer dates. The three people who asked for them have not seen it yet.

### Limits

- Every shop, amount and reply is invented. The khata photo is drawn by a script, and the messages, calls and payments are simulated.
- The detailed evidence comes from one market in Shillong: 141 wholesalers, and an earlier survey there. Beside it are a press quote, one India-wide survey and one chat with a medicine distributor, who is not a grocer.
- Rivals were checked on public pages, not by using their products.
- Three testers are too few, and nobody has used GetPaid on their own dues yet.
- The business case rests on my guesses: ₹48,000 a month from each shop, 10, 30 or 60% of late money paid by link, and 0.5% of a bill from a lender. The five-year figures are a model, not a forecast. The workbook marks every input as a source or my guess.
- At a 4% margin, AI's plan and the rule's plan earn almost the same in my simulation: ₹2.74 and ₹2.71 for every ₹100 ordered. So a rule does the sums.
- Asking for half instead of all is a belief. The pilot would compare the two.

| Risk | What the design does |
|---|---|
| AI misreads a reply | Shows the shop's own words beside its reading. When unsure, it asks and saves nothing |
| A message hurts the relationship | The owner sends every first message and can stop any shop. A reply pauses reminders |
| AI gets the money wrong | It never does the sums. Rules do, and the owner approves |
| WhatsApp's policy bars debt collection | It doesn't say whether a seller reminding its own customers counts. That needs a legal check before launch |
| Shops don't want to be scored | A score stays private to one wholesaler. Using it for credit needs the shop's yes and a licensed lender, and sharing it needs a lawyer |

### How it was checked

- The app has 27 tests on its rules and paths, and 365 checks made with real clicks in Chrome, at laptop and phone sizes. One test walks 4,000 random paths and checks that the clock never runs backwards. An earlier version passed its 243 checks, and a fresh thread still broke the story in two places. Both now have their own checks.
- Three fresh threads scored the finished files against the brief's five pillars. Their findings were fixed weakest first. A fourth looked only for mistakes and found seven: a festival date, a sample size, a figure worded two ways, and four "what if" moments in the app. All are fixed.
- A second thread compared the wireframes with the PRD and Razorpay's docs, and made nine corrections.
- The study and Razorpay's IPO filing were opened again to check every figure taken from them. The press quote and the India-wide survey figure in the deck were read on the pages they came from. The workbook's figures were checked against the same model in code.
