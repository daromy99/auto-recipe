---
title: "Sync Obsidian notes between phone and PC for free (Android + Google Drive)"
description: "How to keep an Obsidian vault the same on an Android phone and a PC through Google Drive, with backup and conflict tips. Menu names may vary by app version."
tools: [obsidian]
level: setup
goals: [docs-notes, zero-cost]
reviewStatus: verified
verifiedAt: 2026-12-05
reviewApproved: true
updatedAt: 2026-12-05
estimatedMinutes: 40
prerequisites:
  - A Google account (free Drive storage)
  - Obsidian installed on your PC and on your Android phone
  - Spare space to copy your whole notes folder as a backup
monthlyCost: "$0 and up"
alwaysOnPc: false
requiredAccounts: ["Google"]
featured: true
track: beginner
---

> This is an English summary of the Korean guide. App names and menu positions vary by phone model and app version; look for the closest matching item in each step.

## At a glance

> 🔰 **New to this?** Obsidian notes are just text files in a folder. “Syncing” simply means keeping that folder the same on your PC and your phone. No coding. The most important step is a **backup before you start**. About 40 minutes.

| Way | Idea | Good | Watch out |
| --- | --- | --- | --- |
| A. Folder-sync app | Install an app on the phone that syncs a Drive folder with your vault folder | Nearly automatic once set up | Each app works differently; learn how it handles conflicts first |
| B. Manual upload and download | Upload to Drive and download when needed | No extra app; simple | Easy to forget and overwrite |

Rules for both:

- Back up the whole vault folder before you start.
- Do not edit the same note on two devices at the same time.
- Decide whether the `.obsidian` settings folder is synced.
- Check which copy is newest whenever a conflict appears.

Obsidian’s own help says Google Drive is not an officially supported way to sync a vault, and describes using folder-sync apps on Android ([sync help](https://obsidian.md/help/sync-notes), checked 2026-11-29). Obsidian also sells an official paid sync service; compare it if free is not a must.

**Words you may not know**

- **Vault:** the folder where Obsidian keeps your notes.
- **Sync:** making a change on one device appear on the other.
- **Conflict:** the same note was edited on two devices, so the app cannot tell which is right.
- **Backup:** a full copy of the folder so you can go back if something breaks.

## What you need

- Obsidian on the PC and on the phone, a Google account and the Drive app.
- (Way A) a folder-sync app. Read recent reviews, the privacy policy and the permissions it asks for before choosing.
- A backup location, such as an external drive or another folder.
- A check on whether your notes hold sensitive information: syncing to the cloud creates a copy on someone else’s server.

## Steps

1. **Back up first.** Copy the whole vault folder to a new folder named with today’s date and open the copy to confirm it works. (A PowerShell one-liner is in the Korean guide, but dragging a copy of the folder is the same thing.)
2. **Pick a “source of truth” device.** Start with the PC vault.
3. **Choose your way.**
   - Way A: install the app, connect a Drive folder to the vault folder on the phone, and check the direction (two-way or one-way) and the conflict option.
   - Way B: zip the vault on the PC, upload to Drive, download on the phone and open the folder in Obsidian. Upload back after editing.
4. **Try it on a practice vault.** Write one line on the PC, see it on the phone, edit on the phone and see it return to the PC.
5. **Create a conflict on purpose** (edit the same note on both). Learn what happens (a copy, an overwrite) so it does not surprise you later.
6. **Apply to your real vault.** Back up once more just before.
7. **Keep backing up** on a schedule, and look for conflict copies. Searching your vault folder for file names containing “conflict” or “copy” is a good start.
8. **Close the app only after sync finishes** on each device.

Tip: for the `.obsidian` folder, sync only the notes at first and set up each device’s plug-ins separately, which is safer.

## Common problems

| Symptom | Possible cause | Fix |
| --- | --- | --- |
| Phone edits do not reach the PC | Sync not finished, or one-way setup | Check the sync status and direction |
| Several copies of one note | Edited on two devices at once | Open both, merge by hand, then delete extras (after confirming a backup) |
| A note vanished on one device | Deletion was synced | Restore from backup; check Drive’s trash |
| Plug-in errors on the phone | Desktop-only plug-ins in synced settings | Turn them off on the phone or sync fewer settings |
| The vault will not open on the phone | Storage permission or folder location | Check permissions and where the folder is; limits vary by Android version |
| Images missing | Attachment folder not synced | Make sure the attachments folder is included |

## Cost

- Google Drive includes free storage per account; policies change (checked 2026-11). Text notes are small, images add up.
- Folder-sync apps range from free to paid, and terms change; check price, ads and permissions before installing.
- For Obsidian’s own terms and its official sync pricing, see Obsidian’s website.
- There is a time cost too: untangling conflicts and checking backups.
