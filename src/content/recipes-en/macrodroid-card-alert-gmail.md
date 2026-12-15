---
title: "Collect card payment alerts in Gmail and total them monthly (MacroDroid + Gmail)"
description: "MacroDroid emails your Android card payment alerts to Gmail; Apps Script logs them daily into a Google Sheet with a monthly total per card."
tools: [macrodroid, gmail, apps-script]
level: setup
goals: [daily-life, zero-cost]
topics: [money]
series: card
reviewStatus: verified
verifiedAt: 2026-12-05
reviewApproved: true
updatedAt: 2026-12-05
estimatedMinutes: 60
prerequisites:
  - An Android phone that receives card payment notifications or texts
  - A Google account (Gmail and Google Sheets)
  - The MacroDroid app from Google Play
monthlyCost: "$0 (free limits)"
alwaysOnPc: false
requiredAccounts: ["Google account", "MacroDroid (Android)"]
featured: true
track: beginner
---

> This is an English summary of the Korean guide. **The full Apps Script (about 130 lines) is in the Korean guide**; its alert format and comments are Korean, so you will adapt one small part (see Steps). Menu names and alert wording vary by phone maker, Android version and app version; look for the closest matching item in each step.

## At a glance

> 🔰 **New to this?** Card alerts on your phone get emailed to your own Gmail, and a Google Sheet adds them up per card for this month. **Android only** (MacroDroid does not run on iPhone). You install an app, allow a permission and paste code. About one hour.

**Words you may not know**

- **MacroDroid:** an Android app where you set up “when this happens, do that”.
- **Macro:** one such rule. Here: “when a card alert arrives, email it to me”.
- **Notification access:** an Android permission that lets an app read other apps’ notifications. Without it nothing works.
- **Regular expression (regex):** a pattern that picks out things like an amount from text. If your alert wording differs, only this part needs changing, and an AI can help.

Flow: MacroDroid emails each alert with the subject tag `[CARD-LOG]` → a Gmail filter labels it `card-log` → a daily Apps Script reads new mail, extracts card nickname, amount and merchant, and appends a row → a `summary` sheet totals this month per card.

The total is a **rough estimate for reference**. Whether a purchase counts toward a card’s requirement depends on the issuer’s terms, so confirm in the issuer’s app.

## What you need

- An Android phone with the card app’s notifications on. If the phone is off, those alerts are not recorded.
- MacroDroid (the free version limits the number of macros; this guide uses one), plus notification access.
- A Google account and an empty Google Sheet.
- Script Properties: `SHEET_ID` and `CARD_NAMES` (comma-separated nicknames, for example `Card A,Card B`).

## Steps

1. Create a Google Sheet and copy its ID. Set the sheet’s time zone to yours.
2. Create an Apps Script project and paste the script from the Korean guide. Set the project’s time zone in `appsscript.json`.
3. Add the two script properties. Nicknames must match the names in your alert text.
4. Run `setupSheets` once and approve the permissions for your own account.
5. In MacroDroid, create a macro: trigger “Notification received” for your card app, optional text filter such as “approved”; action “Send email” to your own Gmail with the subject `[CARD-LOG] card alert` and the notification text as the body (pick it with the magic-text picker).
6. Allow notification access and exclude MacroDroid from battery optimization. Menu names differ by phone maker.
7. **Adapt the parser.** The script’s sample alert looks like `[Card A] approved 12,300 ...`. Copy one real alert (with card digits removed), paste it with the script into your AI app and ask: “Change only the amount and merchant patterns in `parseAlert_` so they read this alert format.” Test it.
8. In Gmail, search `subject:"CARD-LOG" newer_than:7d`, then create a filter that applies the label `card-log`.
9. Run `syncCardLog` by hand, check the `log` and `summary` sheets, then run `installTrigger` once to schedule it daily.

## Common problems

| Symptom | Cause | Fix |
| --- | --- | --- |
| Alerts arrive but no email | Notification access is off, or the phone killed the app | Re-allow access; exclude MacroDroid from battery optimization |
| Only some alerts are emailed | The text filter does not match your alert wording | Loosen the filter |
| `card-log` label missing | Filter does not match, or mail predates the filter | Test the search; label old mail by hand |
| “Unreadable mail” count keeps growing | Nickname not in the text, or amount format differs | Fix `CARD_NAMES` and the parser patterns |
| Same payment twice | Both an app alert and a text were captured | Capture only one source |
| Total is zero | Date column stored as text | Run `setupSheets` again and check column A |

## Cost

- About $0: Gmail, Google Sheets and Apps Script are free for a personal Google account; this setup does not call any AI API. Apps Script quotas apply ([quotas](https://developers.google.com/apps-script/guides/services/quotas), checked 2026-11-29 in the Korean guide).
- MacroDroid has a free tier with limits; see its Google Play page for current terms.
- **Privacy:** alerts contain merchants and amounts. Keep the mail in your own Gmail and do not share the sheet. The script never stores card numbers or the last four digits; better still, leave them out of the MacroDroid email body.
- The total is a rough estimate. Always confirm perks in the issuer’s app.
