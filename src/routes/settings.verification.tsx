import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/fanecto/page-header";
import { SettingsBack, SettingsSection } from "@/components/fanecto/settings-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";

export const Route = createFileRoute("/settings/verification")({
  component: VerificationSettings,
});

function VerificationSettings() {
  const user = useCurrentFanectoUser();
  if (!user) return null;

  if (user.role !== "inspector") {
    return (
      <div className="space-y-6">
        <SettingsBack />
        <PageHeader title="Identity verification" description="This step is for inspectors." />
      </div>
    );
  }

  const status =
    user.verificationStatus === "pending" ? "Submitted / under review" : user.verificationStatus;

  return (
    <div className="space-y-6">
      <SettingsBack />
      <PageHeader
        title="Identity verification"
        description="Demo submission only. Fanecto reviews it — you cannot approve yourself."
      />
      <SettingsSection title="Status">
        <div className="space-y-3 p-4 text-sm">
          <p>
            Current status: <span className="font-medium capitalize">{status}</span>
          </p>
          {user.identityDocumentLabel ? (
            <p className="text-muted-foreground">Document label on file: {user.identityDocumentLabel}</p>
          ) : null}
          {user.verificationStatus === "unverified" || user.verificationStatus === "rejected" ? (
            <IdentitySubmitForm />
          ) : (
            <p className="text-muted-foreground">
              Your submission is with Fanecto operations. This demo does not automatically approve identity.
            </p>
          )}
        </div>
      </SettingsSection>
    </div>
  );
}

function IdentitySubmitForm() {
  const submitIdentityVerification = useFanecto((s) => s.submitIdentityVerification);
  const [label, setLabel] = useState("National ID (demo label)");
  const [fileName, setFileName] = useState("");
  return (
    <div className="space-y-3">
      <label className="block space-y-1">
        <span className="text-xs text-muted-foreground">Document type</span>
        <select
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        >
          <option>National ID (demo label)</option>
          <option>Passport (demo label)</option>
          <option>Driver licence (demo label)</option>
        </select>
      </label>
      <label className="block space-y-1">
        <span className="text-xs text-muted-foreground">File (local demo only)</span>
        <Input
          type="file"
          accept="image/*,.pdf"
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
        />
        {fileName ? <span className="text-xs text-muted-foreground">Selected: {fileName}</span> : null}
      </label>
      <Button
        type="button"
        size="sm"
        onClick={() => {
          const res = submitIdentityVerification(label + (fileName ? ` · ${fileName}` : ""));
          if (!res.ok) toast.error(res.error);
          else toast.success("Submitted for review (demo) — not a real identity check");
        }}
      >
        Submit for review
      </Button>
    </div>
  );
}
