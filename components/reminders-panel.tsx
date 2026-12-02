"use client";

import type { ReminderStatus } from "@/hooks/use-reminders";

interface RemindersPanelProps {
  status: ReminderStatus;
  onEnable: () => void;
}

const STATE_LABEL: Record<ReminderStatus, string> = {
  loading: "Checking",
  unsupported: "Not supported",
  off: "Off",
  enabled: "On",
  blocked: "Blocked in browser",
  dismissed: "Off",
};

const STATE_COPY: Record<ReminderStatus, string> = {
  loading: "Checking whether this browser can show notifications.",
  unsupported:
    "This browser cannot show notifications, so reminders are unavailable here. Your deadlines are still tracked on the page.",
  off: "Get a notice 24 hours, 6 hours and 1 hour before a deadline, and once when it passes. Your browser asks once, after you press the button.",
  enabled:
    "You will be notified 24 hours, 6 hours and 1 hour before each active deadline, and once when it passes.",
  blocked:
    "Notifications are blocked for this site. To turn reminders on, allow notifications in your browser's site settings, then reload this page. DeadLine will not ask again.",
  dismissed:
    "The browser prompt was closed without an answer. DeadLine will not ask again. To turn reminders on, allow notifications in your browser's site settings, then reload this page.",
};

export function RemindersPanel({ status, onEnable }: RemindersPanelProps) {
  return (
    <section className="data-panel" aria-labelledby="reminders-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Alerts</p>
          <h2 id="reminders-title">Reminders</h2>
        </div>
        <span>{STATE_LABEL[status]}</span>
      </div>

      {status === "off" && (
        <div className="data-panel__actions">
          <button className="text-button" type="button" onClick={onEnable}>
            Turn on reminders
          </button>
        </div>
      )}

      <p className="data-panel__hint" aria-live="polite">
        {STATE_COPY[status]}
      </p>
      <p className="data-panel__hint">
        Reminders only appear while DeadLine is open in a browser tab. Nothing
        is sent to a server.
      </p>
    </section>
  );
}
