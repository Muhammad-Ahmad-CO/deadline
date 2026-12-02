# DeadLine Design

## Architecture

DeadLine is a static, client-side Next.js App Router application.

```text
app/
  layout.tsx              fonts, metadata, global frame
  page.tsx                product entry point
  globals.css             tokens, responsive layout, motion
components/
  deadline-app.tsx        state owner and orchestration
  task-form.tsx           validated task capture
  task-card.tsx           task presentation and actions
  ghost.tsx               original stage-aware SVG
  haunted-overlay.tsx     non-interactive overdue treatment
lib/
  deadlines.ts            pure stage/countdown/date functions
  storage.ts              versioned localStorage adapter
  sound.ts                opt-in Web Audio reward
  ids.ts                  browser-safe task IDs
hooks/
  use-deadline-clock.ts   immediate/live time updates
  use-persisted-tasks.ts  hydration-safe storage state
types/
  task.ts                 domain types
```

Later phases may add focused components without moving lifecycle rules out of `lib/deadlines.ts`.

## State model

```ts
type Subject = "Assignment" | "Exam" | "Project" | "Personal";
type Priority = "Low" | "Medium" | "High";
type GhostStage =
  "dormant" | "whispering" | "appearing" | "haunting" | "overdue" | "exorcised";

interface Task {
  id: string;
  title: string;
  subject: Subject;
  deadline: string;
  priority: Priority;
  note: string;
  createdAt: string;
  completedAt: string | null;
  xpAwarded: number;
}
```

The stored task is the source of truth. `stage` and countdown labels are derived values and are never persisted.

## Lifecycle algorithm

`getGhostStage(task, now)` first checks `completedAt`. Otherwise it compares `Date.parse(task.deadline) - now` against 48, 24, and 6 hour thresholds. The more urgent stage wins at exact boundaries. Pure functions make boundary behavior testable.

A single page clock updates once per second for countdowns and stage transitions, refreshes on `visibilitychange`, and clears its interval on unmount. Decorative animation never drives business state.

## Persistence

- Key: `deadline.tasks.v1`
- Preferences use separate versioned keys.
- Storage reads occur only in the browser after mount.
- Parsed values pass a small runtime shape guard. Bad data falls back to an empty list rather than crashing.
- Writes follow user state changes after initial hydration. The first render never overwrites existing storage with an empty array.

## Component behavior

### Task form

The form uses native controls and inline errors. A past deadline creates a pending warning state. The submit button changes to **Add overdue task anyway** so the second click is informed and explicit. Editing any deadline value resets that confirmation.

### Ghost

`Ghost` is one inline SVG component. Body posture, eyelids, mouth, opacity, and eye movement vary by stage. Appearing and more urgent stages use pointer coordinates from the task card, clamped to a few SVG units. SVGs carry `aria-hidden="true"`; adjacent text names the stage.

### Exorcism

Clicking Exorcise marks the task complete immediately for reliable persistence and sets a short-lived animation ID. The card renders coded particles for about 800 ms, then remains as an exorcised card. XP is computed from priority and urgency and stored once. Sound uses a short oscillator sequence only when the student enabled sound.

### Overdue overlay

The app chooses the most overdue active task for the page banner. The overlay is fixed, `aria-hidden` where decorative, and `pointer-events: none`. The banner itself is readable but has no controls, ensuring no taps are blocked.

## Design tokens

```css
--background: #0b0b10;
--surface: #15151d;
--text: #f2efe6;
--mint: #7cffb2;
--violet: #b79cff;
--danger: #ff5a5a;
```

Fraunces supplies cinematic headings. Inter supplies all controls and body copy. Surfaces use solid colors, borders, fog pseudo-elements, grain, vignette, and shadows rather than decorative gradient orbs.

## Responsive and performance rules

- Mobile is the base layout; columns appear only when space permits.
- Controls keep a minimum 44 px target.
- Text may wrap and cards use `min-width: 0` to prevent overflow.
- Animated properties are transform and opacity. Flicker may animate opacity and box shadow only.
- There are no image assets or animation libraries.
- `prefers-reduced-motion` disables movement and uses opacity transitions.

## Accessibility

- A skip link leads to the main content.
- Every input has a visible label and errors use `role="alert"`.
- Task changes and XP rewards use a polite live region.
- Stage is conveyed in text, not color alone.
- Focus indicators use ectoplasm mint.

## Verification plan

For the skeleton checkpoint:

1. Run TypeScript, ESLint, and production build.
2. Exercise task validation, past-deadline confirmation, each stage boundary, persistence, and XP idempotence.
3. Use a browser at 360 px and laptop width to add tasks, reload, trigger overdue state, exorcise, inspect console/network, and capture screenshots.
4. Stop for product review before later features or final polish.
