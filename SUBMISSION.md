# DeadLine: submission text

Entered by one student, for the Costume Contest category and the Best Student category.

- Project: DeadLine
- Entrant: [YOUR NAME]
- School: [YOUR SCHOOL]
- Demo video: [DEMO VIDEO URL]
- Live app: [LIVE URL]
- Source: [REPOSITORY URL]

## Inspiration

Students often miss deadlines because a due date in a list is easy to ignore until the last hour. The idea was to make time pressure visible, so each task gets a ghost that is faint when the deadline is far away and hard to ignore when it is close.

## What it does

DeadLine is a deadline tracker for students. You add a task with a title, a subject (Assignment, Exam, Project or Personal), a deadline, a priority and an optional note. Each task shows a ghost whose stage comes from the real time left:

- Dormant: more than 48 hours.
- Whispering: 24 to 48 hours.
- Appearing: 6 to 24 hours.
- Haunting: under 6 hours, with a countdown that updates every second.
- Overdue: a top banner, screen ghost and fog haunt the page until the task is done.
- Exorcised: completing the task plays a particle burst, awards XP and keeps the task as a calm card.

Around that, it has a dashboard (total, overdue, exorcised, on-time rate, streak), filters, title search and urgency sort, a Graveyard of finished tasks, a 7-day week view that filters by day, JSON export and validated import, optional local browser reminders, edit and delete with confirmation, and haunt controls for intensity (Full, Calm, Off), reduced motion and sound.

Everything runs in the browser. Tasks stay in local storage. There is no account, server or paid API.

## How it was built with Kiro

I used Kiro Web, starting with files in the repo instead of a loose prompt:

- **Specs** (`.kiro/specs/deadline/`): requirements, design and a task list. They fixed the lifecycle thresholds, the data model and the order of features.
- **Steering** (`.kiro/steering/haunted-design.md`): rules for every UI change, such as using only the six-color palette, original inline SVG, transform and opacity animation, sound off by default, and ghosts that never block a control.
- **Agent hook** (`.kiro/hooks/deadline-check.json`): a session-start prompt that reviews the React clock logic. Kiro hooks do not run on browser timers, so the app's own clock does the live work.
- **Sub-agents:** an orchestrator delegated each feature to planner and coder sub-agents, and every feature was committed separately.

More detail is in `KIRO-USAGE.md`.

## Challenges

- **Keeping the ghost from getting in the way.** Decorative ghosts and fog use `pointer-events: none` so a haunted page is still usable.
- **Time logic that stays correct.** Stages are derived from absolute timestamps and are never stored. One shared clock updates the page every second and refreshes when a background tab returns.
- **Reminders without a server.** They only fire while the page is open. Each reminder is marked as sent so it is not repeated, and old milestones are not fired for a task created after they passed.
- **Safe import.** Files are size-limited and checked task by task. A bad file shows an error and changes nothing.
- **Tooling gaps.** `npm run lint` is broken because ESLint 10 does not work with the `eslint-plugin-react` version from `eslint-config-next`. I did not fix it. Also, one automated browser check hung during development and was not retried.

## Accomplishments

- A complete deadline tracker where the lifecycle drives the visuals, with every stage named in text as well as drawn.
- Ghosts, icons and effects are original inline SVG and CSS. There are no image assets, icon packages or animation libraries.
- Fonts (Fraunces and Inter) are bundled locally.
- The production build and the TypeScript check pass.

## What I learned

- Writing the lifecycle table and the data model first made the later features small and easy to check.
- A steering file is useful for design rules that would otherwise be forgotten between features.
- Pure functions for stats, filters, the week view, reminders and import made the logic easy to check outside the browser.
- Checking only the build is not enough. The full browser pass is still to be done.

## Verification, stated plainly

- `npm run build` and `npm run typecheck` pass.
- Pure logic was checked with throwaway Node scripts that are not committed.
- There is no automated test suite, and lint is broken.
- The full end-to-end browser check (keyboard, reduced motion, 360 px and laptop widths, console and network) has not been completed.

## What is next

- Run the full browser quality gate and fix what it finds.
- Fix the lint setup and add committed tests for the pure logic.
- Add the first-run sample tasks described in the spec, which are not built yet.
- Deploy, add a licence file, and record the demo.

## Category framing

**Costume Contest.** The ghost is the interface. Its look and behavior change with the deadline, and it is drawn with original inline SVG, coded fog, grain and a six-color palette. It is still usable: stage names are written out, motion can be turned down or off, and the haunting never blocks a control.

**Best Student.** It is built as a solo student project for students. It is kept to what a student needs: local data, no sign-up, and a way to back up with JSON.

## Fields the owner must fill

- [YOUR NAME]
- [YOUR SCHOOL]
- [DEMO VIDEO URL]
- [LIVE URL]
- [REPOSITORY URL]

Optional: rewrite the Inspiration section in your own words if it has a personal story. Also decide before submitting: add a licence file (none exists yet), and confirm the claims above still match the final build.
