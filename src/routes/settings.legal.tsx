import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/fanecto/page-header";
import { SettingsBack, SettingsSection } from "@/components/fanecto/settings-ui";

export const Route = createFileRoute("/settings/legal")({
  component: LegalSettings,
});

function LegalSettings() {
  return (
    <div className="space-y-6">
      <SettingsBack />
      <PageHeader
        title="Legal & privacy"
        description="Full policy text is still pending legal review. The public pages stay available."
      />
      <SettingsSection title="Policies">
        <Link
          to="/terms"
          className="flex items-center justify-between px-4 py-3.5 text-sm transition-colors hover:bg-secondary/40"
        >
          Terms of use
          <ChevronRight className="size-4 text-muted-foreground" />
        </Link>
        <Link
          to="/privacy"
          className="flex items-center justify-between border-t border-border px-4 py-3.5 text-sm transition-colors hover:bg-secondary/40"
        >
          Privacy
          <ChevronRight className="size-4 text-muted-foreground" />
        </Link>
      </SettingsSection>
    </div>
  );
}
