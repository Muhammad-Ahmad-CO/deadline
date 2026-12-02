# Haunted Design Steering

Apply these rules to every DeadLine UI change.

## The ghost carries meaning

- Treat the ghost as the deadline status indicator, never as unrelated decoration.
- Preserve the lifecycle thresholds in `lib/deadlines.ts`; do not duplicate timing logic in components.
- Show every stage name in text so meaning never depends on animation or color.
- Keep decorative ghosts and fog at `pointer-events: none`; haunting must never block a control.

## Visual language

- Palette tokens live in `app/globals.css` `:root`: charcoal-green background `#0A100E`, surface `#101A16`, surface-2 `#16241E`, border `#24382F`, bone text `#E9F1EC`, muted `#9DB2A7`, mint ghost-glow `#7CFFB2`, violet `#B79CFF`, overdue red `#FF6B6B`. Use the shadcn semantic tokens (`--background`, `--card`, `--primary`, `--muted-foreground`, `--border`, `--ring`) that map onto them.
- No navy, no amber, no Space Grotesk, no emoji.
- Use Fraunces for headings and Inter for body text and controls, both loaded locally through `next/font/local`. Make no Google Fonts requests.
- Icons come from `lucide-react` (named imports only). Ghosts are original inline SVG.
- UI primitives come from shadcn/ui (Radix based) in `components/ui/`. Merge classes with `cn()` from `lib/utils.ts`.
- Atmosphere is `components/atmosphere.tsx`, mounted once in `app/layout.tsx`: charcoal-green base, one soft radial ghost-glow, two drifting fog layers, SVG film grain, vignette. All layers are fixed, `pointer-events: none`, `aria-hidden`, and sit below content. Never add repeating line or stripe patterns, gradient orbs with a visible edge, or large images.
- Keep the dashboard dense enough to be useful while preserving clear reading order.

## Motion and sound

- Use `framer-motion` only through `LazyMotion` with `domAnimation` and `m.*` components (`components/motion-provider.tsx`). Do not import `motion.*` or use `import *`.
- Animate transform and opacity only. Never animate layout properties, filters or shadows.
- Honor the settings contract: `html[data-haunt="full|calm|off"]` and `html[data-motion="reduced"]` are set before paint by the inline script in `app/layout.tsx` and by `hooks/use-haunt-settings.ts`. Calm tones down opacity and speed. Off removes ambient motion (fog drift, float, shake) and keeps a static background. Reduced removes floating, travel, drifting, flicker and particle movement; short opacity fades remain. Read the state with `useAmbientMotion()`.
- Keep sound off by default. Generate any sound locally and play it only after direct user interaction.

## Usability

- Start at 360 px, then enhance for wider screens.
- Use at least 44 px targets, visible labels, visible focus, and wrapping text.
- Never let a ghost overlap a button or intercept a tap.
- Make validation specific and place it beside the relevant field.
- Empty states require a sleeping ghost and one direct action.

## Performance

- Keep first-load JS at or under 240 KB gzipped. Lazy-load anything that only mounts on interaction.
- No canvas loops, video backgrounds, or large assets.
- Use one shared clock for live task timing.
- Keep derived lifecycle state out of storage.
- Prevent layout shifts by reserving the ghost area inside each card.
