---
title: "Make an AI rulebook so you never miss a card perk (AI Rules)"
description: "Write each card's spending requirement, monthly perk cap and excluded items on one page, give it to an AI once, and ask it to calculate from that page only."
tools: [gemini, claude-code]
level: copy10
goals: [daily-life, zero-cost]
topics: [money]
series: card
reviewStatus: verified
verifiedAt: 2026-12-05
reviewApproved: true
updatedAt: 2026-12-05
estimatedMinutes: 20
prerequisites:
  - Your cards' terms and perk pages (requirement, monthly cap, excluded items)
  - An account with Claude, ChatGPT or Gemini (chatting in the browser is enough)
  - This month's spending total per card
monthlyCost: "$0 (free AI tier)"
alwaysOnPc: false
requiredAccounts: ["Claude, ChatGPT or Google account"]
featured: true
track: beginner
---

> This is an English summary of the Korean guide. The Korean original is the reference; card terms differ by country and issuer, so use your own cards' terms.

## At a glance

> 🔰 **New to this?** You tell an AI your card rules **once**. After that you just ask “How much more do I need to spend this month?” No coding: you copy one page of text and paste it. About 20 minutes.

- You will make one page, `card-rules.md`: a nickname per card, its spending requirement, its monthly perk cap, excluded items, and blanks you fill in yourself.
- You put it where your AI app keeps instructions (see Steps), or simply paste it at the start of a new chat.
- The page also holds **answer rules**: never guess a number that is not on the page, use only the spending data you give, show the calculation, and end by telling you to check the issuer’s terms and app.
- This is a way to organize information, not financial advice. AI can miscalculate, and card terms change often.

**Words you may not know**

- **Rulebook (instructions):** a note that tells an AI “answer only by these rules”.
- **Spending requirement:** the amount an issuer says you must spend before a perk applies.
- **Project / skill / `CLAUDE.md`:** the places where an AI app keeps your instructions so you do not paste them each time. Names differ by app. Pasting into a new chat works as a start.

## What you need

- Each card’s terms: requirement amount, monthly perk cap, excluded items. Write down the date you checked.
- One AI account. Claude (Projects), ChatGPT, Gemini (skills) and Claude Code all work.
- This month’s spending per card, from the issuer’s app.

**Never type into the page or the chat:** card numbers, expiry dates, security codes, passwords or log-ins. Call cards by nickname (`Card A`, `Card B`). For merchants, use categories such as “convenience store”.

**Check your data settings first.** Spending data is sensitive. In Claude, Settings → Privacy has a model-improvement toggle ([Anthropic help](https://privacy.claude.com/en/articles/12109829-how-do-i-change-my-model-improvement-privacy-settings), checked 2026-11-29). In Gemini, the activity setting decides whether chats can be used for improvement ([Gemini privacy hub](https://support.google.com/gemini/answer/13594961), checked 2026-11-29). ChatGPT has a similar data-controls setting; read its help page.

## The rulebook (copy and edit)

Replace everything in `[ ]` with values from your own terms. Leave `unknown` where you do not know, so the AI says “needs checking” instead of guessing.

````markdown
# Card rulebook

## Role
You calculate using the card rules I wrote myself. You are not a financial advisor.
Answer only from "Card rules" and "Answer rules" below.

## Answer rules
1. Never guess numbers, perks or terms that are not on this page. If something is missing, say "not on the page, please check the terms".
2. If a value is `unknown`, do not calculate with it; tell me which value you need.
3. This month's spending comes only from the data I paste into the chat. Never fill gaps from memory or guesses.
4. Show the calculation step by step, with every amount added or subtracted.
5. Subtract excluded items from the spending total before comparing with the requirement.
6. If I might exceed a monthly perk cap, say "cap may be exceeded" first.
7. End every answer with one line: "Check the terms and your issuer's app before deciding."
8. Never ask for card numbers, expiry dates, security codes or passwords. If I send one, tell me to delete it.
9. Do not recommend investments or financial products.

## Card rules

### Card A (nickname)
- Use: everyday purchases
- Spending requirement: [amount] or more last month
- Monthly perk cap: [amount]
- Perk: [percent] off at convenience stores (within the cap)
- Excluded from spending: [taxes and utilities], [gift card purchases]
- Counting period: [1st to last day of the month]
- Terms checked on: [date]

### Card B (nickname)
- Use: transit and online purchases
- Spending requirement: [amount] or more last month
- Monthly perk cap: [amount]
- Perk: [percent] off public transit (within the cap)
- Excluded from spending: [taxes and utilities], [cash advances]
- Counting period: [1st to last day of the month]
- Terms checked on: [date]

## How I give you this month's spending
| Card | Counted spending | Excluded spending | Perk received this month |
| --- | --- | --- | --- |
| Card A | [amount] | [amount] | [amount] |
| Card B | [amount] | [amount] | [amount] |

## Output format
- One-sentence conclusion first
- Then the calculation (item = amount)
- Last, one line telling me to verify
````

A month-end check you can paste along with your table:

```text
Do a month-end check using the answer rules in the rulebook.
1. For each card, did I meet next month's requirement? If not, how much is missing?
2. How close am I to each monthly perk cap? Could I exceed it?
3. Which items could you not calculate because a value is `unknown`?
4. Show the calculation item by item.
```

## Steps

1. Look up each card’s requirement, monthly cap and excluded items in the issuer’s app or terms. Note the date.
2. Copy the rulebook, replace the `[ ]` values and keep `unknown` where you are not sure.
3. Pick your AI app and put the rulebook in:
   - **Any chat app (easiest):** paste the whole rulebook into a new chat.
   - **Claude Projects:** paste it into the project instructions, or upload it as project knowledge ([Projects help](https://support.claude.com/en/articles/9517075-what-are-projects), checked 2026-11-29).
   - **Gemini:** create a skill and paste the rulebook into its instructions ([skills help](https://support.google.com/gemini/answer/17094296), checked 2026-11-29). Gems were being converted to skills around December 2026; menu names may differ for your account.
   - **ChatGPT:** paste it into a new chat, or add it to Custom instructions (see ChatGPT’s help for the current menu name).
   - **Claude Code:** save `card-rules.md` in a folder and add a `CLAUDE.md` with the line `@card-rules.md` ([memory docs](https://code.claude.com/docs/en/memory), checked 2026-11-29).
4. Test it with a question that is **not** on the page, such as “What are Card C’s perks?”. A good answer says “not on the page”.
5. Paste your spending table and ask “How much do I have left for Card A?”. Add the numbers up yourself once to check.
6. Repeat the month-end check each month. Recheck the terms every quarter and update the “terms checked on” dates.

## Common problems

| Symptom | Cause | Fix |
| --- | --- | --- |
| The AI invents perks | Answer rules too weak, or the page was not applied | Move rules 1–2 to the top and add “If it is missing, say it is missing”. Test again with a question that is not on the page. |
| Totals are wrong | AI can slip on long sums | Make it show each item and add them yourself, or total in a spreadsheet first. |
| Different from the issuer’s app | Excluded items or counting period differ | Fill the excluded-items line again; the issuer’s app is always the final word. |
| It answers with last month’s rules | Terms changed | Look at “terms checked on” and update. |
| You pasted something sensitive | Card number or log-in sent by mistake | Delete that chat, and ask your issuer whether a replacement card is advisable. |

## Cost

- Writing the rulebook and asking questions can be done on free AI accounts, so the monthly cost is about $0 (free tier). Plans and limits change; check each service.
- Keep the rulebook short to use fewer tokens. To estimate cost yourself, try the [token counter](/tools/token-counter) and the [AI cost calculator](/tools/ai-cost-calculator) (Korean screens).
