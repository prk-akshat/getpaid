# Can AI read a shop's reply better than a keyword rule?

**Not run yet.** The replies and the rule were frozen on 23 December 2026, before any label or AI answer existed.

- `data.js` holds 40 made-up replies in mixed Hindi and English, written by AI. Each is one of six kinds: a promise, wants time, says it's paid, a complaint, about goods, or unclear.
- A person labels all 40 first. Then AI reads them with only the instructions, and the keyword rule in the same file reads them too.
- Pass mark, set in advance: AI matches the person on at least 34 of 40, sees at most one promise that isn't there, and beats the rule.
- Limits: the replies are invented, one person labels them, and the same company's model writes and reads them. It tests the idea, not real shops.
