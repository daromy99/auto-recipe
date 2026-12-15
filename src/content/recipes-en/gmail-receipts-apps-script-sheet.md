---
title: "Log receipt emails into a Google Sheet automatically (Apps Script + Gemini)"
description: "Find unprocessed receipt emails with a Gmail search, let Apps Script ask Gemini for date, merchant and amount, and add one row per receipt to a Google Sheet."
tools: [gmail, apps-script, gemini]
level: setup
goals: [daily-life, docs-notes, zero-cost]
topics: [money]
series: budget
reviewStatus: verified
verifiedAt: 2026-12-05
reviewApproved: true
updatedAt: 2026-12-05
estimatedMinutes: 40
prerequisites:
  - A Google account (Gmail and Google Sheets)
  - A Gemini API key from Google AI Studio
  - Willingness to paste code into Apps Script and click Run (no coding skill needed)
monthlyCost: "$0 (free limits)"
alwaysOnPc: false
requiredAccounts: ["Google account", "Google AI Studio"]
featured: true
track: beginner
---

> This is an English summary of the Korean guide. **The full script (about 150 lines) lives in the Korean guide** so there is one copy to maintain. Its comments are in Korean; the logic is language-neutral, and any AI app can translate the comments for you (see “Steps”).

## At a glance

> 🔰 **New to this?** An AI reads your payment emails and writes one line per receipt into a Google Sheet. You do not write code, only paste it and press a few buttons in Google’s Apps Script screen. About 40 minutes. Payment emails contain personal data, so read the privacy note under Cost.

**Words you may not know**

- **Apps Script:** a free Google tool that runs small programs inside your Google account. Your PC does not need to stay on.
- **API key:** a secret string that lets you use a service (here, Gemini). Never paste it into code; store it only as a “script property”.
- **Trigger:** an alarm that runs the program automatically on a schedule.
- **Label:** a tag on a Gmail message. It marks which emails were already handled.

How it works:

1. A Gmail search finds emails not yet handled, for example `subject:(receipt OR payment OR invoice) newer_than:2d -label:receipt-done -label:receipt-skip`. Adjust the words to the language of your receipts.
2. The script masks card-number-like digits, phone numbers and email addresses in the body and cuts it to 3,000 characters before sending anything to Gemini.
3. Gemini returns date, merchant, amount, currency and payment type as JSON. The script re-checks the shape of the answer and never stores card numbers.
4. The script adds one row to the sheet, then labels that email `receipt-done`. Non-receipts get `receipt-skip`.
5. A time trigger (hourly) repeats this. A lock prevents two runs overlapping.

## What you need

- A Google account; an empty Google Sheet (its ID is the text between `/d/` and `/edit` in the address).
- A Gemini API key, stored only in Script Properties as `GEMINI_API_KEY`.
- A model name stored as `GEMINI_MODEL` (check Google’s pricing page for current names) and the sheet ID as `SHEET_ID`.

## Steps

1. Create the sheet and copy its ID.
2. Open [script.google.com](https://script.google.com), create a project, and paste the script from the Korean guide into `Code.gs`.
3. Optional but helpful: paste the script into your AI app and ask “Translate the comments to English and change nothing else.” Compare the result with the original before using it.
4. In Project Settings → Script Properties, add `GEMINI_API_KEY`, `GEMINI_MODEL` and `SHEET_ID`.
5. Change the search query constant to match your receipts’ language. Test the query in the Gmail search box first.
6. Select `processReceipts` and run it. Google will ask you to authorize access; read the screen and allow it only for a script you made yourself.
7. Check the sheet for new rows and Gmail for the `receipt-done` label. Run it a second time: the row count should not grow.
8. Run `installTrigger` **once** to schedule it hourly, then confirm in the Triggers screen that there is only one.
9. A few days later, check the run history for failures and compare some amounts with the real emails.

## Common problems

| Symptom | Cause | Fix |
| --- | --- | --- |
| “register GEMINI_API_KEY…” error | A property is missing or misnamed | Add all three properties with exact names |
| Log says `400` or `403` from Gemini | Wrong key or model name | Create the key again; check the model name on the pricing page |
| `429` | Free-tier limit reached | Lower `MAX_THREADS` or run less often; unfinished emails are retried |
| Receipts get `receipt-skip` | Model said it is not a receipt, or the amount was masked | Look at that label now and then; remove the label to retry |
| Two triggers | `installTrigger` ran twice | Delete the extra one in the Triggers screen |
| “Unverified app” warning | A script you created asks for sensitive scopes | Fine for your own script; never run a stranger’s script without reading it |

## Cost

- Apps Script is free; quotas apply ([quotas page](https://developers.google.com/apps-script/guides/services/quotas), checked 2026-11-29 in the Korean guide).
- The Gemini API had a free tier at the time of writing ([pricing](https://aistudio.google.com/docs/pricing), checked 2026-11-29). Limits and model names change.
- **Privacy:** on the free tier, Google says content may be used to improve its products, while on the paid tier it is not. That is why the script masks card numbers, phones and emails first. Masking is not perfect: names, addresses and order numbers can remain. If your payment emails are sensitive, use a paid-tier key or narrow the search with `from:`.
- The sheet stores only a payment *type* (for example “Card A”), never a card number. Keep the sheet private.
