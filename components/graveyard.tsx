import { formatFinishedDate, type GraveEntry } from "@/lib/graveyard";

interface GraveyardProps {
  entries: GraveEntry[];
}

function GraveMarker() {
  return (
    <svg aria-hidden="true" className="grave-marker" viewBox="0 0 48 56">
      <ellipse className="grave-marker__shadow" cx="24" cy="51" rx="19" ry="3" />
      <path
        className="grave-marker__stone"
        d="M9 50V22C9 11 15.5 5 24 5s15 6 15 17v28Z"
      />
      <path className="grave-marker__cross" d="M24 15v16M17.5 21h13" />
      <path className="grave-marker__grass" d="M5 50q4-5 8 0m22 0q4-5 8 0" />
    </svg>
  );
}

export function Graveyard({ entries }: GraveyardProps) {
  return (
    <section className="graveyard" aria-labelledby="graveyard-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Laid to rest</p>
          <h2 id="graveyard-title">Graveyard</h2>
        </div>
        <span>
          {entries.length} {entries.length === 1 ? "ghost" : "ghosts"} at rest
        </span>
      </div>

      {entries.length === 0 ? (
        <div className="graveyard__empty">
          <GraveMarker />
          <h3>Nothing is buried yet</h3>
          <p>
            When you exorcise a task, it rests here with the date you finished
            it, whether it was on time or late, and the XP it earned. Finish a
            task above to lay its ghost to rest.
          </p>
        </div>
      ) : (
        <ol className="graveyard__list">
          {entries.map(({ task, completedAt, onTime }) => (
            <li key={task.id} className="grave">
              <GraveMarker />
              <div className="grave__body">
                <h3>{task.title}</h3>
                <p className="grave__meta">
                  <span>{task.subject}</span>
                  <time dateTime={completedAt}>
                    Finished {formatFinishedDate(completedAt)}
                  </time>
                </p>
              </div>
              <div className="grave__result">
                <span
                  className={`grave__badge ${onTime ? "grave__badge--on-time" : "grave__badge--late"}`}
                >
                  {onTime ? "On time" : "Late"}
                </span>
                <strong>+{task.xpAwarded} XP</strong>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
