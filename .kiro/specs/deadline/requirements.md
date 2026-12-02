# DeadLine Requirements

## Product goal

DeadLine helps students act before deadlines by turning time pressure into a visible ghost lifecycle. The ghost communicates urgency, rewards completion, and never blocks task controls.

## Users and constraints

- Primary user: a student who misses assignments, exams, projects, or personal deadlines.
- The app runs entirely in the browser. It has no account, server, database, or paid API.
- Task data remains on the device in `localStorage` and survives reloads.
- The app must work at 360 px viewport width and at laptop widths.
- Animation must use lightweight CSS transforms and opacity. Reduced motion must be respected.

## Functional requirements

### R1 — Create a task

1. A student can enter a title, subject, local deadline date and time, priority, and optional note.
2. Subject choices are Assignment, Exam, Project, and Personal.
3. Priority choices are Low, Medium, and High.
4. The app rejects a blank title and an invalid or missing deadline with an inline message.
5. If the deadline is in the past, the app presents a clear warning and requires a second confirmation before saving.
6. A saved task appears immediately and persists after a page reload.

### R2 — Ghost lifecycle

Every active task has one stage, recalculated from the current time. At a shared boundary, the more urgent stage wins.

| Stage      | Rule                                     | Required treatment                                              |
| ---------- | ---------------------------------------- | --------------------------------------------------------------- |
| Dormant    | More than 48 hours remain                | Small, faint, sleeping ghost in the card                        |
| Whispering | More than 24 and at most 48 hours remain | Visible ghost, soft glow, `tick... tock...` whisper             |
| Appearing  | More than 6 and at most 24 hours remain  | Floating ghost, cursor-following eyes, light card fog           |
| Haunting   | More than 0 and at most 6 hours remain   | Large ghost, urgent flicker, second-by-second countdown         |
| Overdue    | Deadline has passed                      | Persistent top banner plus non-interactive screen ghost and fog |
| Exorcised  | Task is complete                         | Reward burst, calm completed card, and XP award                 |

Completed state always takes precedence over time-based stages. Decorative ghosts must use `pointer-events: none` and must not cover or block controls.

### R3 — Exorcise a task

1. Active tasks expose a clearly labelled **Exorcise** action.
2. Exorcising triggers an original particle-burst animation before the task settles into a calm completed state.
3. Completion records `completedAt`, awards XP once, and persists after reload.
4. A sound toggle is visible. Sound defaults to off. If enabled, the reward sound is generated locally with the Web Audio API.
5. A task never silently disappears when completed.

### R4 — Live state

1. Time-based stage and countdown values update without a reload.
2. The nearest active deadline shows days, hours, minutes, and seconds as applicable.
3. Returning to a previously backgrounded tab refreshes time immediately.
4. Date calculations use absolute timestamps. Display uses the student's local time zone.

### R5 — Task management and discovery

After the skeleton checkpoint, add editing, confirmed deletion, search, filters for All/Today/Overdue/Exorcised, and urgency sorting.

### R6 — Dashboard and planning

After the skeleton checkpoint, add total tasks, overdue count, exorcised count, on-time completion rate, streak, Graveyard, and a compact week view.

### R7 — First-run demo data

After the skeleton checkpoint, seed exactly three clearly labelled and deletable demo tasks only on first load: one due in about two hours, one overdue by a few hours, and one exorcised. Never restore deleted demo tasks.

### R8 — Local reminders

After the skeleton checkpoint, ask once for browser notification permission. If granted, issue local reminders around 24 hours, 6 hours, 1 hour, and overdue. Persist sent-reminder markers, never send data to a server, and never ask again after refusal.

### R9 — Portability and preferences

After the skeleton checkpoint, add JSON export/import, Full/Calm/Off haunt intensity, Reduce Motion, and sound preference persistence.

## Design requirements

- Palette: `#0B0B10`, `#15151D`, `#F2EFE6`, `#7CFFB2`, `#B79CFF`, and `#FF5A5A`.
- Headings use Fraunces. Body text uses Inter. Both are loaded through Next.js fonts.
- Icons and ghosts are original inline SVG. No emoji icons.
- Visual texture uses coded fog, grain, vignette, and shadows. No gradient orbs.
- Empty states include a sleeping ghost and a clear action.
- The app is readable and operable with a keyboard, labelled controls, visible focus, and sufficient contrast.

## Persistence contract

Tasks are stored under a versioned local key. Invalid stored data must not crash the app. Each task contains:

- `id`, `title`, `subject`, `deadline`, `priority`, `note`
- `createdAt`, optional `completedAt`
- `xpAwarded`
- optional demo and reminder metadata added in later phases

## Skeleton acceptance criteria

- A student can add valid future tasks and deliberately confirm a past task.
- All six lifecycle states are derived correctly and update live.
- Exorcise animates, records completion, awards XP once, and keeps the task visible.
- Sound remains off until enabled.
- Three added tasks remain after reload.
- An overdue task produces a persistent, non-blocking page-level haunt.
- Type checking, linting, and a production build pass with no console errors.

## Final acceptance criteria

All later-phase features are complete, every interactive control works, the app has no horizontal overflow at 360 px, reduced-motion behavior is correct, and the repository contains the README, Kiro usage notes, demo script, submission copy, and an open-source licence.
