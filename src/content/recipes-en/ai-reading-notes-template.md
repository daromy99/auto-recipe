---
title: "Turn a finished book into a one-page reading note (Claude app, ChatGPT, Gemini, Modu AI)"
description: "Paste the book title and your own notes and an AI tidies them into a one-page reading note with a summary, a favorite line, takeaways and a verdict."
tools: [claude-app, chatgpt, gemini-app, allai]
level: copy10
goals: [docs-notes, zero-cost]
topics: [study]
reviewStatus: verified
verifiedAt: 2026-12-10
reviewApproved: true
updatedAt: 2026-12-15
estimatedMinutes: 15
prerequisites:
  - An account with the Claude app, ChatGPT or Gemini, or Modu AI (KakaoTalk, phone or TV)
  - A book you finished and a few lines of your own notes
  - A notes app or a text file to collect the notes
monthlyCost: "$0 (free AI tier)"
alwaysOnPc: false
requiredAccounts: ["Claude, ChatGPT or Google account, or Modu AI (KakaoTalk, phone)"]
featured: false
track: beginner
---

> This is an English version of the Korean guide. The Korean original is the reference.

## At a glance

> 🔰 **New to this?** You forget a book soon after you close it. Jot down a few lines while you read, give them to an AI, and get back a tidy one-page note. No coding. About 15 minutes, then about 5 minutes per book.

- Each book gets one page with five blanks: one-line summary, a line that stuck with you, how you felt, what to try in life, and whether it is worth rereading.
- The AI only **tidies what you wrote**. A rule stops it from inventing book content.
- There is also a blank for what you hoped to get before reading, so you read with a purpose.
- Do not paste a whole book into an AI. It is copyrighted text, and long text can be handled poorly. Copy one or two favorite sentences by hand instead.

**Words you may not know**

- **Template:** a form with fixed blanks. Using the same one each time makes notes easy to compare.

Menus and limits change; this is how things looked in 2026-12.

## What you need

- One AI account.
- The book title and, if you know it, the author.
- A few lines of your own notes, such as “I liked this part” or “I did not get this”.
- A place to keep notes, such as one text file (`reading-notes.txt`) or your notes app.

## The request (copy and edit)

```text
You turn the notes I give you into a one-page reading note.

Rules:
1. Do not invent anything about the book beyond my notes and the title. If something is missing, write "not in my notes".
2. Keep my own wording as much as possible; only smooth the sentences.
3. Keep the whole note within 15 lines.

Book title: [title]
Author: [as far as I know]
What I hoped to get before reading: [one line]
My notes:
[paste your notes here]

Output format:
## [Book title]
- One-line summary:
- A line that stuck with me (only what I wrote):
- How I felt:
- What to try in life (1-2 actions):
- Worth rereading: (yes/no plus one line why)
```

A monthly look back, pasted with your collected notes:

```text
Below are the reading notes I wrote this month. Using only what I pasted:
1. Name 2-3 themes that came up in more than one note.
2. Say what I keep liking.
3. Suggest the "kind" of book to read next month, by genre or topic only. Do not make up book titles.

(paste your notes here)
```

## Steps

1. While reading, write a few lines in a notes app. Spelling does not matter.
2. Copy the request, fill in the brackets and send it.
3. Read the result. If a line is not how you feel, say “rewrite this line in my words”.
4. Add the finished note to the bottom of `reading-notes.txt`, with the date in front.
5. Once a month, use the look-back request. If it names a book, search to confirm it really exists.

## Common problems

| Symptom | Cause | Fix |
| --- | --- | --- |
| The note has things you did not read | The AI guessed the content | Put rule 1 at the top and add “do not write anything not in my notes”. |
| A quoted line differs from the real book | The AI wrote it from memory | Copy the line yourself and let only that into the note. |
| The note is thin | Your notes were too short | Write three or more lines, or ask the AI to ask you three questions first. |
| The format changes each time | The output format was left out | Keep the “Output format” block as is. |
| The monthly look-back suggests a book that does not exist | “Do not make up titles” was missing | Keep that sentence and search for any title it names. |

## Cost

- The steps work with a free AI account, so the monthly cost is $0 (free AI tier).
- Free limits and features differ by app and change over time (as of 2026-12). Check the official pages for [Claude](https://claude.ai), [ChatGPT](https://chatgpt.com) and [Gemini](https://gemini.google.com). Modu AI is free ([ai4all.go.kr](https://ai4all.go.kr)).
