# AI against fixed rules, on made-up data

23 Dec 2026, about 1 PM IST. Run: `python3 sim.py 40` (needs numpy, pandas, scikit-learn).

**This tests the logic, not the market.** All 80 shops and their orders are invented. The world was written by hand, so it can only show that the idea is consistent. It is not evidence about real merchants.

**Setup.** 40 invented years. The model learns from weeks 1 to 32 and is tested on later orders. One setting (how much credit a shop can carry) was chosen so that about 17% of bills are late or unpaid, near the 18% delinquency in the Shillong study. It was chosen before seeing any policy result at that setting. An earlier run with far too many late bills was thrown away as unrealistic.

| Policy | Shipped, % of value ordered | Shipped and paid on time | Bad debt | Profit after bad debt |
|---|---|---|---|---|
| Ship everything on credit | 100.0 | 71.3 | 4.53 | 1.07 |
| Fixed limit, block if over | 64.1 | 57.4 | 0.19 | 3.58 |
| Limit, and block if the last bill was late | 57.4 | 53.2 | 0.15 | 3.24 |
| Same rule, but split the order instead of blocking | 73.4 | 68.2 | 0.17 | 4.18 |
| Model picks the split | 78.7 | 72.3 | 0.20 | 4.45 |

All figures are per 100 rupees ordered, averaged over 40 runs. The model beat every rule with a limit in all 40 runs on both goods paid on time and profit.

**What it tells us**
1. Most of the gain comes from splitting the order, not from AI. Splitting by a rule adds 15.0 points over the same rule that blocks. The model adds a further 4.1.
2. So the honest claim is: the split is the product, and AI makes the split better. Do not claim AI does it all.
3. "Shipped and paid on time" cannot be the only metric. Shipping everything scores almost the same as the model on it, with over 20 times the bad debt. It needs a bad-debt limit beside it.

**Assumptions that matter:** 6% gross margin, 21-day credit, 7 days' grace, some good shops walk away when asked for a lot upfront. None is measured.

**What if the margin is 4%?** 24 Dec 2026. Run: `python3 sim.py 40 0.04`. Consumer goods distributors report margins of 3.5 to 5%, so 6% is kind to every policy.

| Policy | Profit at 6% | Profit at 4% |
|---|---|---|
| Ship everything on credit | 1.07 | -0.93 |
| Fixed limit, block if over | 3.58 | 2.30 |
| Limit, and block if the last bill was late | 3.24 | 2.10 |
| Same rule, but split the order instead of blocking | 4.18 | 2.71 |
| Model picks the split | 4.45 | 2.74 |

Splitting still wins. But the model's lead over the split rule falls from 0.27 to 0.03, and it makes more profit in only 24 of 40 runs. So a rule is enough to start with, and AI has to earn its place on real bills.

## Second test: would an early-payment discount add to AI's share?

23 Dec 2026, about 1:55 PM IST. Run: `python3 sim_discount.py 40`, in the folder with `sim.py`. Same 80 invented shops, same 40 runs. **Answer: no, not in a useful way.**

A shop can get up to 2% off the money asked for first. How shops respond is not known, so the response was swept. The strength shown is the extra money a fully responsive shop brings per 1% off; the average shop brings about half that, and a shop in cash trouble brings less. The model learns who responds from 32 weeks of past offers made at random.

Profit per 100 rupees ordered (model's split, no discount: 4.45):

| Response strength | 1% to every shop | AI picks who gets it | Perfect knowledge |
|---|---|---|---|
| 10% | 4.39 | 4.45 | 4.45 |
| 20% | 4.40 | 4.44 | 4.45 |
| 40% | 4.41 | 4.45 | 4.46 |
| 80% | 4.44 | 4.46 | 4.49 |

1. A flat 1% discount loses profit at every strength tried with the model's split. Under the plain rule split it gains 0.01, only at 80%.
2. AI mostly learns to offer nothing. Its best case adds about 0.01 to profit and 0.6 to goods paid on time. Even perfect knowledge adds only 0.04 to profit.
3. Why: at 6% gross margin, a 1% discount needs the shop to bring 20% more money to break even (1 / (6 - 1)). A 2% discount needs 50% more.

**Not tested:** a discount on old dues, how a discount changes a good shop's choice to walk away, and the risk that shops learn to pay late to get an offer. The value of time alone is small: 21 days at 18% a year is about 1% of the amount.

## Third test: can AI pick whom to ask, so a supplier bill is met?

23 Dec 2026, about 2 PM IST. Run: `python3 sim_collect.py 100`. 80 invented shops, 100 runs. Each week the owner asks 8 shops. How far a shop's own habits decide whether it pays when asked is not known, so that was swept (0 to 2).

Share of all dues collected within four days:

| Whom to ask | Habits don't matter (0) | 0.5 | 1 | Matter a lot (2) |
|---|---|---|---|---|
| Oldest dues first | 1.8% | 1.8% | 2.0% | 2.3% |
| Rule: largest dues among shops that paid last time asked | 4.8% | 5.1% | 5.5% | 6.7% |
| Model picks | 5.2% | 5.3% | 5.7% | 7.0% |
| Perfect knowledge | 6.7% | 6.9% | 7.3% | 8.4% |
| Ask all 80 shops | 24.2% | 24.3% | 24.3% | 24.8% |

1. The model collects about three times as much as oldest-first, in every run. But the test assumes very old dues are often stuck, which hurts oldest-first by design.
2. A simple rule gets nearly all of that. AI adds 0.2 to 0.4 points, about 5 to 12% of the total gain. In the order-split test AI added about 21% (4.1 of 19.1).
3. Asking everyone collects four to five times as much as any pick of 8. So picking only matters if asking has a cost, such as annoyed shops or the owner's time. That cost was not measured.
4. The test also set a bill equal to 10% of all dues. Eight shops rarely covered it under any method (best: 26% of weeks with perfect knowledge), so that target was too hard to separate the methods.

## Fourth test: message everyone, then call only a few

23 Dec 2026, about 2:15 PM IST. Run: `python3 sim_calls.py 100`. I had asked to keep AI choosing whom to call, because it may help other merchants. The third test did not cover that case fairly: messages are cheap, calls are not. So here all 80 shops get a message, about 36 still owe, and the owner calls 8 of them.

Average rupees collected per call, by how much a shop's own habits matter:

| Whom to call | 0 | 0.5 | 1 | 2 |
|---|---|---|---|---|
| Oldest dues first | 7,323 | 6,954 | 6,724 | 6,664 |
| Largest dues first | 10,952 | 10,158 | 9,678 | 9,147 |
| Rule: largest dues, paid after last call | 10,234 | 9,754 | 10,267 | 12,734 |
| Model picks | 12,184 | 11,560 | 11,410 | 13,589 |
| Perfect knowledge | 14,701 | 14,151 | 14,628 | 16,406 |

1. AI collects 7 to 14% more per call than the better simple rule, on average. It beat each rule in 72 to 98% of runs, not all.
2. The call list earns its place only when more shops are late than the owner can call. With 5 or 6 late shops, call them all and show no ranking.
3. The test assumes that owners with many late shops cannot call everyone. I have no public evidence for it yet.

## Fifth test: does AI choosing the action per shop beat a simple rule?

23 Dec 2026, about 2:50 PM IST. Run: `python3 sim_actions.py 100`. **Answer: not reliably. A simple rule that varies the action gives most of the gain.**

Each week every late shop is left alone, reminded for the full amount, or offered to pay half now. Then the owner calls 4 shops that have not paid. Each way of deciding runs its own 20 weeks from the same start, with the same luck. Score: late money still stuck. This is stricter than the fourth test, which scored one week at a time, so the two results can't be compared directly.

Change in stuck money against the best simple rule (minus means less stuck), by how differently shops respond:

| Way of deciding | 0 | 0.5 | 1 | 2 |
|---|---|---|---|---|
| Remind everyone, call the largest | +49% | +58% | +56% | +54% |
| Best rule: offer half to a shop whose last message failed, call the largest that paid after its last call | 0 | 0 | 0 | 0 |
| Best rule, but AI ranks the calls | 0 | 0 | +1% | -1% |
| AI picks the message and the calls | +4% | +1% | -1% | -13% |
| Same, but AI may also leave a shop alone | +28% | +22% | +12% | -5% |
| Perfect knowledge | -12% | -14% | -21% | -31% |

(Figures are averages over 100 runs. The standard error is 0.5 to 4 points.)

1. **Varying the action matters; AI choosing it mostly does not.** Against reminding everyone, the best rule leaves about a third less money stuck. AI beats that rule clearly only when shops differ a lot in how they respond.
2. **AI needs varied history.** If the owner tried different actions in only 20% of past weeks, AI does up to 23% worse than the rule, and is level with it at best.
3. **Leaving a shop alone costs money in this test.** No harm from needless reminders was counted, because I found no sourced figure. It saved 4 to 7 messages a week, but only about half a needless one. The case for it is the relationship, not recovery.
4. **The call ranking's 7 to 14% per call (fourth test) did not turn into less stuck money here.** The likely reason is that a shop not called this week can be reminded or called next week. This was not tested separately.
5. Room for improvement exists: perfect knowledge would cut 12 to 31% more. I have no evidence of how much of that real data could reach.

**Setting.** The first try had about 50 of 80 shops late, which is not believable, so it was thrown away. Fresh credit was then stopped to shops over 35 days late, tiny leftovers were cleared, and how often bills go late was set to land near 17 late shops, the number in an early version of the story (the final one has 14). The first try's results had been seen by then, but only the number of late shops was tuned.

**What the answer depends on.** How readily shops accept paying half is a guess. If they accept much less often, the rule's lead over reminding everyone shrinks (to 9% in the worst case), and AI still trails it unless shops differ a lot. With 27 late shops and 8 calls the pattern is the same: AI from 1% worse to 15% better.

**Not tested:** promises to pay, message tone, timing, and the order moment (first test).
