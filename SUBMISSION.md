# DeadLine: submission text

Entered by one student, for the Costume Contest category and the Best Student category.

- Project: DeadLine
- Entrant: Muhammad Ahmed Kaim Khani
- School: Sindh Agriculture University, Tandojam (BS Software Engineering student)
- Demo video: [DEMO VIDEO URL]
- Live app: https://deadline-nine-xi.vercel.app
- Source: https://github.com/Muhammad-Ahmad-CO/deadline

## Inspiration

I am a student and I keep missing deadlines. A due date in a list is easy to ignore until the last hour. I wanted the deadline itself to scare me into finishing, so each task gets a ghost that is faint when the deadline is far away and hard to ignore when it is close.

## What it does

DeadLine is a deadline tracker for students. You add a task with a title, a subject (Assignment, Exam, Project or Personal), a deadline, a priority and an optional note. Each task shows a ghost whose stage comes from the real time left:

- Dormant: more than 48 hours.
- Whispering: 24 to 48 hours.
- Appearing: 6 to 24 hours.
- Haunting: under 6 hours, with a countdown that updates every second.
- Overdue: a top banner, screen ghost and fog haunt the page until the task is done.
- Exorcised: completing the task plays a particle burst, awards XP and keeps the task as a calm card.

The page opens on a large animated ghost that reacts to the nearest deadline, with the headline "See pressure before it becomes panic." and a strip naming the six stages. Below it is a dashboard with count-up tiles (Total, Overdue, Exorcised, Earned XP), an on-time ring, a streak, and a nearest-deadline card with a live countdown. Task cards have a stage-coloured edge, a stage badge, a small ghost face, a ticking countdown and a gentle shake when overdue.

On the first run only, three sample tasks are added so the app is not empty: a High priority task due in 2 hours (Haunting), a Medium priority task overdue by 1 hour (Overdue), and a Low priority task completed 3 hours ago (Exorcised, 35 XP). They carry a Sample badge, can be removed one at a time or all at once, never send reminders, and are not added again after removal unless you press "Restore sample tasks". My original idea was for the 2-hour task to show Whispering and the overdue one to show Haunting. The real stage thresholds give Haunting and Overdue, and I did not change the stage logic, so the samples show what the thresholds produce.

It also has filters, title search and urgency sort, a Graveyard of finished tasks, a 7-day week view that filters by day, JSON export and validated import, optional local browser reminders, edit and delete with confirmation, and one settings panel for intensity (Full, Calm, Off), Reduce motion, sound, reminders and data.

Everything runs in the browser. Tasks stay in local storage. There is no account, server or paid API.

## How it was built with Kiro

I used Kiro Web, starting with files in the repo instead of a loose prompt:

- **Specs** (`.kiro/specs/deadline/`): requirements, design and a task list. They fixed the lifecycle thresholds, the data model and the order of features.
- **Steering** (`.kiro/steering/haunted-design.md`): rules for every UI change, such as the palette tokens, original inline SVG, transform and opacity animation, sound off by default, and ghosts that never block a control.
- **Agent hook** (`.kiro/hooks/deadline-check.json`): a session-start prompt that reviews the React clock logic. Kiro hooks do not run on browser timers, so the app's own clock does the live work.
- **Sub-agents:** an orchestrator delegated each feature to planner and coder sub-agents, and every feature was committed separately.
- **Redesign:** a planner wrote `.kiro/specs/redesign/plan.md`, the steering file was rewritten for the new rules, and coder sub-agents ran the redesign steps one at a time, each committed and pushed separately.

More detail is in `KIRO-USAGE.md`.

## Challenges

- **Keeping the ghost from getting in the way.** Decorative ghosts and fog use `pointer-events: none` so a haunted page is still usable.
- **Time logic that stays correct.** Stages are derived from absolute timestamps and are never stored. One shared clock updates the page every second and refreshes when a background tab returns.
- **Reminders without a server.** They only fire while the page is open. Each reminder is marked as sent so it is not repeated, and old milestones are not fired for a task created after they passed.
- **Safe import.** Files are size-limited and checked task by task. A bad file shows an error and changes nothing.
- **Keeping the redesign light.** The redesign added animation, so first-load JavaScript is tracked per step. It is 238.31 KB gzipped by the project's measurement (the sum of the script chunks in the built `index.html`, which includes a 39.6 KB `noModule` polyfill that modern browsers skip), against a 240 KB budget. Label and switch were rewritten without Radix and the burst is lazy-loaded to stay under it.
- **Tooling gaps.** `npm run lint` is broken because ESLint 10 does not work with the `eslint-plugin-react` version from `eslint-config-next`. I did not fix it. Also, one automated browser check hung during development and was not retried.

## Accomplishments

- A complete deadline tracker where the lifecycle drives the visuals, with every stage named in text as well as drawn.
- A redesigned interface: a charcoal-green atmosphere with fog, grain and a vignette, an animated hero ghost, count-up dashboard, cinematic task cards and a particle exorcism burst.
- Animation uses framer-motion through `LazyMotion` with the small `domMin` feature set. Ghosts and effects are original inline SVG and CSS, with lucide-react icons and shadcn-style components. There are no image assets.
- Fonts (Fraunces and Inter) are bundled locally.
- The production build and the TypeScript check pass.

## What I learned

- Writing the lifecycle table and the data model first made the later features small and easy to check.
- A steering file is useful for design rules that would otherwise be forgotten between features.
- Pure functions for stats, filters, the week view, reminders and import made the logic easy to check outside the browser.
- Checking only the build is not enough. The full browser pass is still to be done.

## Verification, stated plainly

- `npm run build` and `npm run typecheck` pass.
- Each redesign step was verified only with the build, the type check and throwaway Node logic scripts (not committed).
- **The redesigned UI has not been checked in a browser.** There are no screenshots or browser runs of the new design yet. Screenshot QA rounds and a final gate are still to come.
- Earlier headless Chromium checks (commit `81d93db`) covered the pre-redesign design, so they do not prove the new interface.
- There is no automated test suite, and lint is broken.

## What is next

- Run screenshot QA and the full browser quality gate on the redesigned UI, and fix what it finds.
- Fix the lint setup and add committed tests for the pure logic.
- Remove the two Radix dependencies that are no longer imported.
- Deploy, add a licence file, and record the demo.

## Category framing

**Costume Contest.** The ghost is the interface. Its look and behavior change with the deadline, and it is drawn with original inline SVG, coded fog, grain and a charcoal-green and mint palette. It is still usable: stage names are written out, motion can be turned down or off, and the haunting never blocks a control.

**Best Student.** It is built as a solo student project for students. It is kept to what a student needs: local data, no sign-up, and a way to back up with JSON.

## Fields the owner must fill

- [DEMO VIDEO URL] (the video is not recorded yet)

Also decide before submitting: add a licence file (none exists yet), and confirm the claims above still match the final build.
