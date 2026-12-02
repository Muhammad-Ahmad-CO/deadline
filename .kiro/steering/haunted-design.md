# Haunted Design Steering

Apply these rules to every DeadLine UI change.

## The ghost carries meaning

- Treat the ghost as the deadline status indicator, never as unrelated decoration.
- Preserve the lifecycle thresholds in `lib/deadlines.ts`; do not duplicate timing logic in components.
- Show every stage name in text so meaning never depends on animation or color.
- Keep decorative ghosts and fog at `pointer-events: none`; haunting must never block a control.

## Visual language

- Use only the core palette: charcoal `#0B0B10`, surface `#15151D`, bone `#F2EFE6`, mint `#7CFFB2`, violet `#B79CFF`, and overdue red `#FF5A5A`, plus transparent forms of those colors.
- Use Fraunces for headings and Inter for body text and controls.
- Draw icons and ghosts as original inline SVG. Do not use emoji, stock characters, copied artwork, large images, or external icon packages.
- Build atmosphere with coded fog, film grain, vignette, solid surfaces, and real shadows. Do not add gradient orbs or a generic sparse template layout.
- Keep the dashboard dense enough to be useful while preserving clear reading order.

## Motion and sound

- Animate transform and opacity wherever possible. Avoid layout-affecting animation.
- Under `prefers-reduced-motion`, remove floating, travel, flicker, and particle movement; retain short fades so state changes remain legible.
- Keep sound off by default. Generate any sound locally and play it only after direct user interaction.

## Usability

- Start at 360 px, then enhance for wider screens.
- Use at least 44 px targets, visible labels, visible focus, and wrapping text.
- Never let a ghost overlap a button or intercept a tap.
- Make validation specific and place it beside the relevant field.
- Empty states require a sleeping ghost and one direct action.

## Performance

- Do not add animation libraries, canvas loops, video backgrounds, or large assets.
- Use one shared clock for live task timing.
- Keep derived lifecycle state out of storage.
- Prevent layout shifts by reserving the ghost area inside each card.
