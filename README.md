# DeadLine

DeadLine is a haunted deadline tracker for students. Every task gets a ghost, and the ghost becomes more present as the deadline gets closer. When the deadline passes, the whole page is haunted until you exorcise the task.

It runs entirely in the browser. There is no account, server, database or paid API. Tasks stay in `localStorage` on your device.

## Features

- **Hero:** a large animated SVG ghost that reacts to the nearest deadline, the headline "See pressure before it becomes panic.", and a six-stage strip that names every stage.
- **Sample tasks:** on the first run only, three sample tasks are added so the app is not empty (see "Sample tasks" below).
- **Task form:** title, subject (Assignment, Exam, Project, Personal), local deadline, priority (Low, Medium, High) and an optional note. An empty title or missing deadline shows an inline message. A deadline in the past needs a second click on "Add overdue task anyway".
- **Ghost lifecycle:** the stage is calculated from the real time left (see the table below). It updates without a reload and refreshes when a background tab becomes visible.
- **Task cards:** a stage-coloured edge, a stage badge, a small ghost face, a ticking countdown, and a gentle shake on overdue cards (a CSS transform keyframe). Buttons use lucide icons.
- **Exorcise:** completing a task plays a lazy-loaded particle burst (22 particles on Full, 10 on Calm, opacity only on Off or Reduce motion), awards XP once, and keeps the task visible as a calm completed card.
- **Dashboard:** count-up tiles for Total, Overdue, Exorcised and Earned XP, an on-time ring (it reads "No data yet" until a task is exorcised), a streak with a flame icon, and a nearest-deadline card with a live countdown. The nearest card shows the soonest upcoming deadline and falls back to the most overdue task. It has a designed empty state.
- **Filters, search and sort:** All, Today, Overdue and Exorcised filters, title search, and urgency sorting.
- **Graveyard:** exorcised tasks with the finish date, whether each was on time, and the XP earned. Items appear with a short stagger.
- **Week view:** the next 7 days. Selecting a day filters the task list to that day.
- **Overdue banner:** a persistent top banner and screen ghost while any task is overdue (the overdue sample triggers it too). They do not block clicks.
- **Settings panel:** one panel, loaded on demand, with three groups: Haunt (intensity Full, Calm or Off, a Reduce motion switch and a Sound switch), Reminders and Data (export and import). Reduce motion and Sound are `role="switch"` controls.
- **Export and import:** download all tasks as JSON and load them back. Imports are validated, and a bad file shows a clear error and changes nothing. A valid file can be merged or can replace all tasks, with a confirmation step for replace.
- **Local reminders:** if you allow browser notifications (asked once, after you press a button), you get a notice about 24 hours, 6 hours and 1 hour before a deadline, and one when it passes. Reminders only fire while the page is open. Nothing is sent to a server. Sample tasks never trigger reminders.
- **Sound:** off by default. It is generated in the browser with the Web Audio API and plays only after you turn it on.
- **Edit and delete:** both are available on each card. Delete asks for confirmation.

## Sample tasks

On the very first run (no saved tasks and no saved sample marker), DeadLine adds three samples, stored under the key `deadline.samples.v1`:

| Sample | Priority | State | Stage shown |
| --- | --- | --- | --- |
| Due in 2 hours | High | Active | Haunting |
| Overdue by 1 hour | Medium | Active | Overdue |
| Completed 3 hours ago | Low | Exorcised | Exorcised, 35 XP |

Note on the stage names: the original brief asked for the 2-hour task to show Whispering and the 1-hour-overdue task to show Haunting. The real thresholds (table below) put 2 hours left in Haunting and a passed deadline in Overdue, and the stage logic was deliberately not changed. The samples show what the thresholds produce.

Behaviour:

- Each sample has a "Sample" badge and a one-tap "Remove sample" button. "Clear all samples" removes every sample at once.
- Editing a sample turns it into a normal task.
- Samples are excluded from reminders. They are counted in the dashboard stats.
- Samples are never added again after you remove them, except through the "Restore sample tasks" button.

## Design and libraries

- **Atmosphere** (`components/atmosphere.tsx`): charcoal-green base `#0a100e`, a mint glow, drifting fog layers, `feTurbulence` film grain and a vignette. All layers are fixed and ignore pointer events. The earlier pinstripe background and `tw-animate-css` were removed.
- **framer-motion** `^14.14.0`, used through `LazyMotion` with `domMin` and `m` components (`components/motion-provider.tsx`). It drives fog drift (`atmosphere.tsx`), the hero ghost float and blink (`ghost.tsx`), the count-up numbers via `useSpring` (`count-up.tsx`), the ring `pathLength` (`progress-ring.tsx`), card enter and exit with `AnimatePresence` (`task-list.tsx`), the Graveyard stagger, scroll reveals with an `IntersectionObserver` (`reveal.tsx`) and the exorcism burst (`exorcism-burst.tsx`, lazy-loaded).
- **shadcn-style components** in `components/ui`: button, badge, card, input, label and switch. Label and switch are plain elements without Radix, to save bundle size. Dialog, progress and tabs were installed and then removed because nothing used them.
- **@radix-ui/react-slot** for `Button asChild`, **lucide-react** icons, and **class-variance-authority**, **clsx** and **tailwind-merge** for class handling.
- **Fonts:** Fraunces and Inter, bundled in `public/fonts`.
- **Bundle:** first-load JS is 238.31 KB gzipped by this project's measurement: the sum of the script chunks listed in the built `index.html`. That sum includes a 39.6 KB `noModule` polyfill that modern browsers do not download. The steering budget is 240 KB.
- `package.json` still lists `@radix-ui/react-label` and `@radix-ui/react-switch`. No source file imports them any more, so they are unused dependencies that have not been removed.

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

The first run shows the three sample tasks described above. To see other stages, add tasks with different deadlines. To get an overdue task, enter a past deadline and confirm it.

## Project structure

```text
app/          layout, page and global styles (fonts, tokens, motion)
components/   deadline-app (state owner), hero, ghost, stage strip, dashboard,
              count-up, progress ring, nearest-deadline card, task form, list,
              card and controls, exorcism burst, overdue overlay, graveyard,
              settings panel (haunt, reminders, data), atmosphere, reveal,
              motion provider
components/ui shadcn-style button, badge, card, input, label, switch
hooks/        shared clock, persisted tasks, reminders, haunt settings, sound
lib/          pure logic: lifecycle, stats, filters, week, transfer, reminders,
              haunt settings, task edit, storage
types/        task model
.kiro/        specs, steering and hook used while building (see KIRO-USAGE.md)
```

## Verification status

What has been checked on the redesigned app:

- `npm run build` (Next.js 16.3.0) and `npm run typecheck` pass.
- Each redesign step was verified only with `npm run build`, `npm run typecheck` and throwaway Node logic scripts (not committed).

What has not been done or does not work:

- **The redesigned UI has not been checked in a browser.** No browser run and no screenshots exist for the new hero, dashboard, cards, burst, settings panel or samples. Visual quality, layout at 360 px and laptop widths, keyboard use, reduced motion in a real browser and console errors are all unconfirmed. Screenshot QA rounds and a final gate are the next steps.
- **Earlier browser checks do not cover the new UI.** Two rounds of headless Chromium checks (commit `81d93db`) were run against the pre-redesign design. They show the logic and the old interface worked at that time. They do not prove the redesigned interface.
- **There is no automated test suite.** The project has no test runner and no committed tests.
- **`npm run lint` is broken.** ESLint 10 is not compatible with the `eslint-plugin-react` version that `eslint-config-next` pulls in. This is a known issue and has not been fixed.
- **Not verified at any point:** real notification delivery at real 24h, 6h and 1h marks and the real browser permission prompt; real audio output; browsers other than headless Chromium; real touch devices and screen readers.
- The 238.31 KB first-load figure is a build-output measurement, not a measured page load.
- The project is MIT-licensed (see LICENSE).

## Kiro usage

DeadLine was built with Kiro Web. A primary agent delegated the work to planner and coder sub-agents, and each feature was committed separately. The repo keeps the Kiro inputs in `.kiro/`:

- `.kiro/specs/deadline/` holds the requirements, design and task list.
- `.kiro/specs/redesign/plan.md` holds the plan for the visual redesign.
- `.kiro/steering/haunted-design.md` holds the design rules for the ghost, palette, motion and accessibility. It was rewritten for the redesign.
- `.kiro/hooks/deadline-check.json` is a SessionStart agent hook that reviews the React clock logic. Kiro hooks do not run on browser timers, so the app's own clock does the live checks.

See [KIRO-USAGE.md](KIRO-USAGE.md) for details, including where the build differs from the spec.
