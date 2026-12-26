import { createFileRoute } from "@tanstack/react-router";
import { MobileShell } from "@/components/MobileShell";
import { StatusBlock } from "@/components/StatusBlock";
import { th } from "@/i18n/th";

export const Route = createFileRoute("/")({
  component: () => (
    <MobileShell>
      <StatusBlock state="empty" message={th.scanAgain} />
    </MobileShell>
  ),
});
