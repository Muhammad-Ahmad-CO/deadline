# DeadLine

DeadLine is a haunted deadline tracker for students. Every task gets a ghost, and the ghost becomes more present as the deadline gets closer. When the deadline passes, the whole page is haunted until you exorcise the task.

It runs entirely in the browser. There is no account, server, database or paid API. Tasks stay in `localStorage` on your device.

## Features

- **Task form:** title, subject (Assignment, Exam, Project, Personal), local deadline, priority (Low, Medium, High) and an optional note. An empty title or missing deadline shows an inline message. A deadline in the past needs a second click on "Add overdue task anyway".
- **Ghost lifecycle:** the stage is calculated from the real time left (see the table below). It updates without a reload and refreshes when a background tab becomes visible.
- **Exorcise:** completing a task plays a particle burst, awards XP once, and keeps the task visible as a calm completed card.
- **Dashboard:** total tasks, overdue, exorcised, on-time rate and current streak, plus earned XP and the nearest active deadline.
- **Filters, search and sort:** All, Today, Overdue and Exorcised filters, title search, and urgency sorting.
- **Graveyard:** a list of exorcised tasks with the finish date, whether each was on time, and the XP earned.
- **Week view:** the next 7 days. Selecting a day filters the task list to that day.
- **Export and import:** download all tasks as JSON and load them back. Imports are validated, and a bad file shows a clear error and changes nothing. A valid file can be merged or can replace all tasks, with a confirmation step for replace.
- **Local reminders:** if you allow browser notifications (asked once, after you press a button), you get a notice about 24 hours, 6 hours and 1 hour before a deadline, and one when it passes. Reminders only fire while the page is open. Nothing is sent to a server.
- **Haunt controls:** intensity Full, Calm or Off, a Reduce Motion toggle, and a sound toggle (off by default). The sound is generated in the browser with the Web Audio API and plays only after you turn it on.
- **Edit and delete:** both are available on each card. Delete asks for confirmation.
- **Design:** original inline SVG ghosts, Fraunces and Inter bundled locally, a six-colour palette, coded fog, grain and vignette. Animation uses transform and opacity.

## Ghost lifecycle

| Time remaining | Stage | What you see |
| --- | --- | --- |
| More than 48 hours | Dormant | Small, faint, sleeping ghost. |
| More than 24 and up to 48 hours | Whispering | Visible ghost with a soft glow and a whisper line. |
| More than 6 and up to 24 hours | Appearing | Floating ghost with eyes that follow the pointer. |
| More than 0 and up to 6 hours | Haunting | Larger ghost, flicker, and a countdown that updates every second. |
| Deadline passed | Overdue | Persistent top banner, screen ghost and fog. None of it blocks clicks. |
| Task completed | Exorcised | Particle burst, XP, calm completed card. |

At an exact boundary the more urgent stage wins. A completed task is always Exorcised. The thresholds live in `lib/deadlines.ts`.

XP for an exorcism is a priority value (Low 20, Medium 30, High 40) plus a stage value (Dormant 25, Whispering 20, Appearing 15, Haunting 10, Overdue 5).

## Run locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Other scripts:

```bash
npm run build       # production build
npm run start       # serve the production build
npm run typecheck   # tsc --noEmit
```

The app starts empty. There is no sample data, so add a few tasks with different deadlines to see the stages. To get an overdue task, enter a past deadline and confirm it.

## Project structure

```text
app/          layout, page and global styles (fonts, tokens, motion)
components/   deadline-app (state owner), task form and card, ghost SVG,
              overdue overlay, graveyard, data transfer, reminders, haunt controls
hooks/        shared clock, persisted tasks, reminders, haunt settings, sound
lib/          pure logic: lifecycle, stats, filters, week, transfer, reminders,
              haunt settings, task edit, storage
types/        task model
.kiro/        specs, steering and hook used while building (see KIRO-USAGE.md)
```

## Verification status

What has been checked:

- `npm run build` (Next.js 16.3.0) and `npm run typecheck` pass.
- Pure logic for stats, filters, week view, import/export, reminders, haunt settings and task editing was checked with throwaway Node scripts during development. Those scripts were not committed.

What has not been done or does not work:

- **There is no automated test suite.** The project has no test runner and no committed tests.
- **`npm run lint` is broken.** ESLint 10 is not compatible with the `eslint-plugin-react` version that `eslint-config-next` pulls in. This is a known issue and has not been fixed.
- **Browser checks.** Two rounds were run in headless Chromium against the production build (`npm run build`, served from disk), at 1280 px and 360 px, with zero console errors.
  - Round 1: adding tasks and reload persistence, past-deadline confirmation, overdue and Haunting stages, ticking countdown, Exorcise with live stats and Graveyard, sound toggle and exorcise sound call, filters, search, week days and Earlier, local fonts.
  - Round 2: edit (save, empty-title error, past-deadline second confirm, Cancel and Escape returning focus, locked deadline on a completed task, id and createdAt unchanged); delete (Keep, Confirm delete, focus on the task-list heading, live announcement, Graveyard count); export (envelope, filename, disabled when empty); import (good envelope, bare array, not JSON, wrong shape, one invalid task, merge, replace with confirmation, re-import adds nothing); haunt intensity Full, Calm and Off, Reduce motion, persistence after reload, and `prefers-reduced-motion` emulation; reminders with a stubbed `Notification` (denied flow asks once, granted flow fires the 1h notice once); no horizontal overflow with the edit form, delete confirmation or import choice open.
- **Not verified:** real notification delivery at real 24h, 6h and 1h time marks and the real browser permission prompt (only a stubbed `Notification` was used); real audio output (only calls on a stubbed `AudioContext` were counted); browsers other than headless Chromium; real touch devices and screen readers; the file picker dialog (files were set directly on the input). A deadline edited to a different time resets that task's sent reminders in code, but this was not exercised in the browser.
- No licence file has been added yet.

## Kiro usage

DeadLine was built with Kiro Web. A primary agent delegated the work to planner and coder sub-agents, and each feature was committed separately. The repo keeps the Kiro inputs in `.kiro/`:

- `.kiro/specs/deadline/` holds the requirements, design and task list.
- `.kiro/steering/haunted-design.md` holds the design rules for the ghost, palette, motion and accessibility.
- `.kiro/hooks/deadline-check.json` is a SessionStart agent hook that reviews the React clock logic. Kiro hooks do not run on browser timers, so the app's own clock does the live checks.

See [KIRO-USAGE.md](KIRO-USAGE.md) for details, including where the build differs from the spec.
