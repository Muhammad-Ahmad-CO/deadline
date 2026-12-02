"use client";

import { Bell } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
    <section aria-labelledby="reminders-title" className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="reminders-title" className="flex items-center gap-2 text-xl">
          <Bell aria-hidden="true" className="size-5 text-mint" />
          Reminders
        </h3>
        <Badge variant="outline" className={status === "enabled" ? "border-mint/50 text-mint" : "text-bone-72"}>
          {STATE_LABEL[status]}
        </Badge>
      </div>

      <p className="mt-4 text-sm text-bone-72" aria-live="polite">
        {STATE_COPY[status]}
      </p>

      {status === "off" && (
        <Button className="mt-1" variant="outline" type="button" onClick={onEnable}>
          Turn on reminders
        </Button>
      )}

      <p className="mt-4 text-sm text-bone-48">
        Reminders only appear while DeadLine is open in a browser tab. Nothing
        is sent to a server.
      </p>
    </section>
  );
}
