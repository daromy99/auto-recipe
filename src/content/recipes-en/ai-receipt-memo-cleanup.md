---
title: "Tidy receipts and scattered notes into clean lists (Claude app, ChatGPT, Gemini, Modu AI)"
description: "Paste receipt details and notes and an AI turns them into a date, item and amount list plus a to-do list. How to mask personal details and check the sums."
tools: [claude-app, chatgpt, gemini-app, allai]
level: copy10
goals: [docs-notes, daily-life]
topics: [money]
series: budget
reviewStatus: verified
verifiedAt: 2026-12-10
reviewApproved: true
updatedAt: 2026-12-15
estimatedMinutes: 20
prerequisites:
  - An account with the Claude app, ChatGPT or Gemini, or Modu AI (KakaoTalk, phone or TV)
  - Receipt details or notes typed or copied as text
  - For photos of receipts, an app that accepts image uploads (check in the app)
monthlyCost: "$0 (free AI tier)"
alwaysOnPc: false
requiredAccounts: ["Claude, ChatGPT or Google account, or Modu AI (KakaoTalk, phone)"]
featured: false
track: beginner
---

> This is an English version of the Korean guide. The Korean original is the reference. This is not tax or accounting advice; for records you file or claim, rely on the original receipts.

## At a glance

> 🔰 **New to this?** Receipts pile up and notes scatter. Paste the contents into an AI and it makes a **date, item and amount list** and a **to-do list**. Receipts carry a lot of personal details, so **masking before you send** is the core of this guide. About 20 minutes.

- You get two things: a `date | item | amount` list, and a to-do list pulled from your notes.
- Some apps accept receipt photos, but photos often show part of a card number, a name or an address. This guide defaults to **typing the details and masking them**.
- AI can misread characters. Always compare amounts with the original.

**Words you may not know**

- **Masking:** replacing parts such as a card number, name or phone number with `OO` or `****`.
- **Checking the sums:** adding the numbers yourself to confirm the AI’s result.

## What you need

- One AI account.
- The receipt details, only date, kind of store and amount, plus your notes.
- **Remove before sending:** card numbers (even partial), approval numbers, names, phone numbers, home or work addresses, business details, barcodes and QR codes.
- If you use a photo, check first that all of the above is covered. If unsure, type the details instead.

## The requests (copy and use)

Make a receipt list:

```text
Below are receipt details I masked myself. Make a list with these rules.

Rules:
1. Use only what I gave you. Do not invent items or amounts.
2. If something is hard to read, do not guess; write "needs checking".
3. Format: date | kind of store | item | amount (with thousands separators)
4. Under the table, give the overall total and show the amounts you added.
5. If you see anything that looks like personal data, do not use it; tell me.

Details:
(paste masked receipt details here)
```

Pull to-dos out of notes:

```text
From the notes below, extract only the things I need to do.

Rules:
1. Do not invent tasks that are not in the notes.
2. Write each as a short action, e.g. "Submit the form".
3. Add a deadline in brackets only if the notes give one.
4. Put thoughts and feelings that are not tasks under "Reference" at the bottom.
5. Replace any names or contact details with "OO".

Notes:
(paste notes here)
```

Check the sums:

```text
Compare the table's amounts with my original details line by line and tell me about any missing line or any amount that differs. If all match, answer only "match".
```

## Steps

1. Type the receipt details into a notes app: date, kind of store, amount.
2. Scan the “remove before sending” list and make sure nothing personal is left.
3. Send the list request with your details.
4. When the table comes back, **compare each amount with the original**, and add the total yourself.
5. If something looks off, use the check request, but you make the final check.
6. Use the to-do request for notes.
7. Save both results. Keep the original receipts.

## Common problems

| Symptom | Cause | Fix |
| --- | --- | --- |
| An amount differs from the original | The AI copied a number wrongly | Compare line by line and tell it which lines to fix. |
| An item appears that you never had | The AI guessed to fill a gap | Keep rules 1 and 2 on top and add “if it is not in the details, write ‘needs checking’”. |
| A photo was read wrongly | The photo is blurry or tilted | Type the details instead, or retake it in good light with personal details covered. |
| You sent unmasked details | No check before pasting | Delete the chat. If a card number was exposed, follow your issuer’s guidance. |
| Too many to-dos came out | Feelings were treated as tasks | Use rule 4 so they go under “Reference”, and delete the rest yourself. |

## Cost

- The steps work with a free AI account, so the monthly cost is $0 (free AI tier).
- Photo upload, usage limits and prices differ by app and change over time (as of 2026-12). Check the official pages for [Claude](https://claude.ai), [ChatGPT](https://chatgpt.com) and [Gemini](https://gemini.google.com). Modu AI is free ([ai4all.go.kr](https://ai4all.go.kr)).
