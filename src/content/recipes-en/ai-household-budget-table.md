---
title: "Turn a month of spending into a simple budget table (Claude app, ChatGPT, Gemini, Modu AI)"
description: "Paste what you spent and an AI sorts it into categories and totals. A safe budget template with no card or account numbers, and a way to check the sums."
tools: [claude-app, chatgpt, gemini-app, allai]
level: copy10
goals: [daily-life, zero-cost]
topics: [money]
series: budget
reviewStatus: verified
verifiedAt: 2026-12-10
reviewApproved: true
updatedAt: 2026-12-15
estimatedMinutes: 20
prerequisites:
  - An account with the Claude app, ChatGPT or Gemini, or Modu AI (KakaoTalk, phone or TV)
  - This month's spending as date, item and amount (your own notes or receipts are enough)
  - A spreadsheet app or a text file to save the table (optional)
monthlyCost: "$0 (free AI tier)"
alwaysOnPc: false
requiredAccounts: ["Claude, ChatGPT or Google account, or Modu AI (KakaoTalk, phone)"]
featured: false
track: beginner
---

> This is an English version of the Korean guide. The Korean original is the reference. All numbers below are made up.

## At a glance

> 🔰 **New to this?** A budget is tedious because you must collect, sort and add up. Paste your spending as it is and the AI does the **sorting and the table**. You double-check the total. About 20 minutes.

- You get one monthly table with date, item, category and amount, plus a category-total table.
- **Never include card numbers, account details or full store names.** “Convenience store 3,500” is enough.
- Once you fix the categories, next month is sorted the same way.
- This is a way to organize, not financial advice.
- AI can add long lists of numbers wrongly. Always check the total with a calculator or a spreadsheet.

**Words you may not know**

- **Category:** a group such as food, transport or household.
- **Check the total:** adding the amounts again yourself and comparing with the AI’s number.

## What you need

- One AI account.
- This month’s spending in a rough form like this:

```text
12/1 convenience store 3,500
12/2 subway 1,550
12/3 lunch 9,000
```

- Never type card numbers, account details, log-ins, exact store addresses or other people’s names.

## The rules (make once, paste each month)

```text
You tidy the spending list I give you into a budget table. You are not a financial advisor.

Rules:
1. Use only my list. Do not add items or change amounts.
2. Choose categories only from: food, transport, household, culture, health, other. If unsure, use "other" and flag it.
3. Write amounts as plain numbers with thousands separators.
4. List unsure lines under the table as "needs checking".
5. Give two totals: per category and overall. Show the amounts you added.
6. If you see card numbers or account details, do not use them; tell me to delete them.
```

Then the request:

```text
Following the rules above, turn this list into a table.

Columns: date | item | category | amount
Below it: a category-total table, the overall total, and the items that need checking.

List:
(paste your list here)
```

A month-end look-back:

```text
Using only the table above, tell me:
1. The two biggest categories and their share
2. My three largest purchases
3. Any "other" items that could move to another category
4. One category I could try to reduce next month, and why
```

## Steps

1. Keep a one-line note per purchase through the month.
2. Save the rules in a text file. Paste them at the start of each month’s chat, then paste the request and your list.
3. Skim the table: are any lines missing, or any amounts changed from your list?
4. Add the amounts yourself with a calculator or a spreadsheet and compare with the AI’s total. If they differ, say “My total is X. Add it again and show your steps.”
5. Decide the category for each “needs checking” line and tell the AI.
6. Save the final table. At month end, use the look-back request, and judge the suggestions yourself.

## Common problems

| Symptom | Cause | Fix |
| --- | --- | --- |
| The total is wrong | The AI mis-added a long list | Ask for the steps and compute the final total yourself. Adding by category lowers the error risk. |
| Items you never listed appear | The AI filled gaps | Keep rule 1 on top and ask “count the lines and confirm it matches my list”. |
| Categories change each month | The category list was not pasted | Paste the same rules every month. |
| A spreadsheet does not split the table into cells | The app did not recognize the text table | Ask the AI for CSV and check your app’s help for importing it. |
| You pasted a sensitive value | No check before pasting | Delete the chat and restart without it. If a card number was exposed, follow your issuer’s guidance. |

## Cost

- The steps work with a free AI account, so the monthly cost is $0 (free AI tier).
- Free limits and features differ by app and change over time (as of 2026-12). Check the official pages for [Claude](https://claude.ai), [ChatGPT](https://chatgpt.com) and [Gemini](https://gemini.google.com). Modu AI is free ([ai4all.go.kr](https://ai4all.go.kr)).
