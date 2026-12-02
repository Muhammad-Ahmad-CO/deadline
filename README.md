# DeadLine

DeadLine is a haunted deadline tracker where each task becomes more visible and urgent as its due time approaches. This skeleton focuses on task creation, real-time ghost stages, completion rewards, and local persistence.

## Run locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. For a production verification build, run `npm run build`.

## Ghost lifecycle

| Time remaining | Stage | Behavior |
| --- | --- | --- |
| More than 48 hours | Dormant | The ghost sleeps. |
| 24–48 hours | Whispering | The ghost begins to stir. |
| 6–24 hours | Appearing | The ghost becomes visible. |
| 0–6 hours | Haunting | The countdown updates every second. |
| Past deadline | Overdue | A warning banner and fog haunt the page. |
| Task completed | Exorcised | A burst plays and the task awards XP. |

Tasks and the sound preference are stored in browser `localStorage`.

## Kiro Usage

The skeleton was guided by `.kiro/specs/deadline/requirements.md`, `.kiro/specs/deadline/design.md`, and `.kiro/specs/deadline/tasks.md`. Visual direction comes from `.kiro/steering/haunted-design.md`, and `.kiro/hooks/deadline-check.json` checks the runtime clock and lifecycle-refresh design at session start.
