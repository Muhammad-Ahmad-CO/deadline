# Kiro usage

This file records how Kiro was used on DeadLine and what each piece contributed. It only describes things that exist in the repository.

## Specs

Files: `.kiro/specs/deadline/requirements.md`, `design.md`, `tasks.md`.

- **requirements.md** defines the product (R1 to R9), the ghost lifecycle table, the persistence contract and the acceptance criteria. The stage thresholds in `lib/deadlines.ts` (48, 24 and 6 hours, more urgent stage wins at a boundary, completed always wins) come from the lifecycle table in R2.
- **design.md** sets the architecture and the rules that shaped the code:
  - Stage and countdown are derived values and are never stored. `Task` in `types/task.ts` has no stage field.
  - One page clock drives all live timing (`hooks/use-deadline-clock.ts`). It sets the time on mount, ticks every second, refreshes on `visibilitychange` and clears the timer and listener on unmount.
  - Storage reads happen only in the browser after mount, with a shape guard (`isTask` in `lib/storage.ts`) so bad data cannot crash the app. The tasks key is `deadline.tasks.v1`.
  - The past-deadline flow uses a changed submit button ("Add overdue task anyway") as the second confirmation.
- **tasks.md** splits the work into three checkpoints: skeleton, complete product behavior, and presentation and release. The later feature commits follow its order (filters, dashboard, Graveyard and week view, reminders, export and import, haunt controls). The checkboxes in `tasks.md` were never ticked, so the file does not show progress. The git history does.

### Where the build differs from the spec

- R7 asks for three labelled demo tasks on first load. That was not built. The app starts empty, and the demo has to be set up by adding tasks by hand.
- `tasks.md` lists deployment to Vercel, a demo recording and an open-source licence. None of these exist yet.
- `requirements.md` asks for a lint pass as an acceptance criterion. `npm run lint` is currently broken (ESLint 10 and `eslint-plugin-react` from `eslint-config-next` are incompatible).

## Steering

File: `.kiro/steering/haunted-design.md`. It applies to every UI change. Rules that can be seen in the code:

- **Ghost carries meaning, stage always in text.** Each card shows the stage name next to the ghost, and the ghost SVG is hidden from assistive tech.
- **Thresholds stay in `lib/deadlines.ts`.** Components call `getGhostStage` and do not repeat the numbers.
- **Decorative layers never block controls.** `app/globals.css` sets `pointer-events: none` on the fog and ghost layers.
- **Palette and fonts.** Only the six listed colors, with Fraunces for headings and Inter for body text. Both fonts are bundled in `public/fonts` and loaded with `next/font/local`.
- **Original inline SVG, no emoji, no icon packages, no image assets.**
- **Motion.** Transform and opacity only. The performance commit (`adb0d49`) moved remaining transitions to transform and opacity and took the overdue banner out of the page flow.
- **Sound off by default,** generated locally, played only after the user turns it on.
- **Targets of at least 44 px.** Controls use `min-height: 2.75rem` in the stylesheet.
- **Empty states** show a sleeping ghost and one action ("No ghosts have been summoned").

## Agent hook

File: `.kiro/hooks/deadline-check.json`. A `SessionStart` hook that runs an agent prompt:

> Review DeadLine's React clock and lifecycle calculation. Verify that deadline state is calculated immediately on mount, refreshed at least every 60 seconds using the current time, refreshed when the tab becomes visible, and that all timers and listeners are cleaned up. Report or fix any issue without changing the lifecycle thresholds.

Limits to be clear about:

- It is a code review prompt for the React clock logic. Kiro hooks do not run on browser timers, so the hook does not keep deadlines up to date. `use-deadline-clock.ts` does.
- The repo does not record the output of any hook run, so this file does not claim what the hook found or changed.

## Agent workflow

The work was done in Kiro Web. A primary orchestrator agent delegated each feature to a planner sub-agent and a coder sub-agent. The coder implemented one feature at a time and committed it separately, so `git log` reads as one commit per feature:

1. Skeleton: task form, lifecycle, exorcise, persistence.
2. Local fonts.
3. Dashboard.
4. Filters, search and urgency sort (plus a focus fix after Reset filters).
5. Graveyard.
6. Week view.
7. JSON export and import.
8. Local browser reminders.
9. Haunt controls.
10. Edit and delete.
11. Layout polish.
12. Performance audit.
13. Documentation (this file, README, demo script, submission text).

During development, one sub-agent's browser automation call hung and timed out. The next step did not retry it, and the already committed work was kept and built on.

## What each part contributed

| Part | Contribution |
| --- | --- |
| Specs | Fixed the lifecycle rules, data model and feature order before code was written. |
| Steering | Kept UI changes consistent: palette, fonts, motion limits, non-blocking haunting, text stage labels. |
| Hook | A configured review prompt for the clock logic. Its effect is not recorded in the repo. |
| Planner and coder sub-agents | Split the build into small features, each built, checked and committed on its own. |

## What Kiro did not verify

Checks were limited to `npm run build`, `npm run typecheck` and throwaway Node scripts for pure logic. There is no committed test suite, lint does not run, and the full browser quality gate is still to be done. See the verification section of [README.md](README.md).
