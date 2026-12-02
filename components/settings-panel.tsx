"use client";

import { DataTransfer } from "@/components/data-transfer";
import { HauntControls } from "@/components/haunt-controls";
import { RemindersPanel } from "@/components/reminders-panel";
import { Card } from "@/components/ui/card";

type SettingsPanelProps = {
  haunt: React.ComponentProps<typeof HauntControls>;
  reminders: React.ComponentProps<typeof RemindersPanel>;
  data: React.ComponentProps<typeof DataTransfer>;
};

export function SettingsPanel({ haunt, reminders, data }: SettingsPanelProps) {
  return (
    <Card
      role="region"
      aria-labelledby="settings-title"
      className="mt-8 min-w-0 gap-0 bg-card/80 p-4 md:p-5"
    >
      <div className="border-b border-border pb-4">
        <p className="eyebrow">Settings</p>
        <h2 id="settings-title" className="m-0 text-[clamp(1.5rem,4vw,2rem)]">
          Atmosphere, alerts and backup
        </h2>
      </div>
      <div className="grid gap-6 pt-5 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-border [&>section]:min-w-0 lg:[&>section]:px-6 lg:[&>section:first-child]:pl-0 lg:[&>section:last-child]:pr-0 max-lg:[&>section+section]:border-t max-lg:[&>section+section]:border-border max-lg:[&>section+section]:pt-6">
        <HauntControls {...haunt} />
        <RemindersPanel {...reminders} />
        <DataTransfer {...data} />
      </div>
    </Card>
  );
}
