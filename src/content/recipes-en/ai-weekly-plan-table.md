---
title: "Split your to-dos across the week with a weekly planner (Claude app, ChatGPT, Gemini, Modu AI)"
description: "Write down everything on your mind and an AI spreads it across the days without overloading any of them. Rules and a copy-paste request included."
tools: [claude-app, chatgpt, gemini-app, allai]
level: copy10
goals: [daily-life, zero-cost]
topics: [life]
reviewStatus: verified
verifiedAt: 2026-12-10
reviewApproved: true
updatedAt: 2026-12-15
estimatedMinutes: 15
prerequisites:
  - An account with the Claude app, ChatGPT or Gemini, or Modu AI (KakaoTalk, phone or TV)
  - This week's to-do list (a messy list is fine)
  - Your fixed commitments as time slots only, without details
monthlyCost: "$0 (free AI tier)"
alwaysOnPc: false
requiredAccounts: ["Claude, ChatGPT or Google account, or Modu AI (KakaoTalk, phone)"]
featured: false
track: beginner
---

> This is an English version of the Korean guide. The Korean original is the reference.

## At a glance

> 🔰 **New to this?** When there is a lot to do, it is hard to know where to start. List everything as it comes to mind, give it to an AI, and get back a plan **split by weekday that does not overfill any day**. You make the final call. About 15 minutes.

- You get a Monday-to-Sunday table that stays within the time you say you have each day.
- The AI places **only the tasks and times you wrote**. A rule stops it from inventing new commitments.
- A request for closing out the week moves unfinished tasks to next week.
- For appointments, write “afternoon appointment”, not names or places.
- Treat the plan as a draft. If it is unrealistic, ask the AI to change it.

**Words you may not know**

- **Fixed commitment:** something you cannot move, such as work, class or a booked appointment.
- **Buffer:** time left empty in case tasks run long.

## What you need

- One AI account.
- This week’s tasks, e.g. “write report, grocery shopping, exercise three times, read, sort paperwork”.
- A rough time for each task. If you do not know, the AI asks.
- Your fixed commitments by day and time of day, e.g. “Tue and Thu mornings: work”.
- The time you can use per day, e.g. “weekday evenings 2 hours, weekends 4 hours”.

## The rules (make once)

```text
You turn my to-dos into a weekly plan.

Rules:
1. Place only the tasks and fixed commitments I give you. Do not add new ones.
2. Keep each day within the time limit I give. If it overflows, move tasks to next week and say why.
3. Leave at least 30 minutes of buffer each day.
4. Put tasks with deadlines or long tasks on earlier days.
5. If time is not enough, say so first and suggest tasks I could shorten.
6. If a task has no time estimate, ask me before placing it.
7. Output a table by weekday: day | tasks | estimated time
```

## This week’s request

```text
Following the rules above, make this week's plan.

Tasks:
- [task] ([estimated time / blank if unknown])
- [task] ([estimated time])

Fixed commitments:
- [e.g. Tue and Thu mornings: work]
- [e.g. Wednesday evening: appointment]

Time I can use per day:
- Weekdays: [e.g. 2 hours in the evening]
- Weekends: [e.g. 4 hours a day]
```

Closing out the week:

```text
Finished this week: [list]
Not finished: [list]

Turn the unfinished tasks into next week's candidates and name three common reasons tasks slip. Do not guess reasons I did not mention.
```

## Steps

1. Spend five minutes listing everything on the weekend or Monday morning.
2. Add your fixed commitments and daily time. Set the time **a little low**; plans collapse less.
3. Send the rules and the request.
4. Answer any time questions roughly.
5. Read the table and ask yourself whether you can really do it. If not, say “Wednesday is too tight; move one task to Thursday.”
6. Copy the final table into your calendar or notes.
7. At the end of the week, use the closing request and collect leftovers in a backlog note.

## Common problems

| Symptom | Cause | Fix |
| --- | --- | --- |
| A day is too packed | The time you gave is more than you really have | Lower it and ask again, or ask for a longer buffer. |
| Commitments you never wrote appear | The AI filled free time | Keep rule 1 on top and add “do not add anything I did not list”. |
| Task times do not match reality | The AI guessed | Write the times yourself, or let the AI ask first (rule 6). |
| Rewriting every week is a chore | You repeat the same tasks | Add a “recurring” block to the rules once. |
| You plan but cannot start | The first task is too big | Ask “split the first task into a 10-minute first step”. |

## Cost

- The steps work with a free AI account, so the monthly cost is $0 (free AI tier).
- Free limits and features differ by app and change over time (as of 2026-12). Check the official pages for [Claude](https://claude.ai), [ChatGPT](https://chatgpt.com) and [Gemini](https://gemini.google.com). Modu AI is free ([ai4all.go.kr](https://ai4all.go.kr)).
