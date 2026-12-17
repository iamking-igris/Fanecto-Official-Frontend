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
        description="Submission only. Fanecto reviews it — you cannot approve yourself."
      />
      <SettingsSection title="Status">
        <div className="space-y-3 p-4 text-sm">
          <p>
            Current status: <span className="font-medium capitalize">{status}</span>
          </p>
          {user.identityDocumentOnFile ? (
            <p className="text-muted-foreground">
              Document on file{user.identityDocumentLabel ? `: ${user.identityDocumentLabel}` : ""}
            </p>
          ) : null}
          {user.verificationStatus === "unverified" || user.verificationStatus === "rejected" ? (
            <IdentitySubmitForm />
          ) : user.verificationStatus === "verified" ? (
            <p className="text-muted-foreground">
              Your identity is verified. Fanecto Verified is awarded separately by Fanecto.
            </p>
          ) : (
            <p className="text-muted-foreground">
              Your submission is with Fanecto operations. Approval is not automatic — a Fanecto admin
              reviews it.
            </p>
          )}
        </div>
      </SettingsSection>
    </div>
  );
}

function IdentitySubmitForm() {
  const submitIdentityVerification = useFanecto((s) => s.submitIdentityVerification);
  const [label, setLabel] = useState("National ID");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  return (
    <div className="space-y-3">
      <label className="block space-y-1">
        <span className="text-xs text-muted-foreground">Document type</span>
        <select
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        >
          <option>National ID</option>
          <option>Passport</option>
          <option>Driver licence</option>
        </select>
      </label>
      <label className="block space-y-1">
        <span className="text-xs text-muted-foreground">Identity document</span>
        <Input
          type="file"
          accept="image/*,.pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        {file ? <span className="text-xs text-muted-foreground">Selected: {file.name}</span> : null}
      </label>
      <Button
        type="button"
        size="sm"
        disabled={saving}
        onClick={async () => {
          if (!file) {
            toast.error("Choose a document to upload");
            return;
          }
          setSaving(true);
          const res = await submitIdentityVerification({ documentLabel: label, file });
          setSaving(false);
          if (!res.ok) toast.error(res.error ?? "Could not submit the document");
          else toast.success("Submitted for review — your status is now pending");
        }}
      >
        {saving ? "Submitting…" : "Submit for review"}
      </Button>
    </div>
  );
}
