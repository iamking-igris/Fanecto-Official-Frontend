import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, LogOut, Shield } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { endpointStatus } from "@/api/contracts";
import { PageHeader } from "@/components/fanecto/page-header";
import { Field, SettingsBack, SettingsSection } from "@/components/fanecto/settings-ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useFanecto } from "@/lib/fanecto/store";

export const Route = createFileRoute("/settings/security")({
  component: SecuritySettings,
});

function SecuritySettings() {
  const signOut = useFanecto((s) => s.signOut);
  const resetDemo = useFanecto((s) => s.resetDemo);
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Neither operation exists on the backend yet — nothing here may claim to
  // have changed or deleted a real account (docs/api-contracts/auth.md).
  const passwordChangeReady = endpointStatus("auth.password.change") === "agreed";
  const accountDeleteReady = endpointStatus("auth.account.delete") === "agreed";

  function changePassword() {
    if (!passwordChangeReady) return;
    if (pw.length < 8) {
      toast.error("Use at least 8 characters");
      return;
    }
    if (pw !== pw2) {
      toast.error("Passwords do not match");
      return;
    }
    setPw("");
    setPw2("");
  }

  return (
    <div className="space-y-6">
      <SettingsBack />
      <PageHeader
        title="Security"
        description="Password and account deletion run through the backend — unavailable until that contract is live."
      />

      <SettingsSection title="Password">
        <div className="space-y-4 p-4">
          <Field label="New password">
            <div className="relative">
              <Input
                type={showPw ? "text" : "password"}
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                autoComplete="new-password"
                className="pr-10"
              />
              <button
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? "Hide password" : "Show password"}
              >
                {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </Field>
          <Field label="Confirm password">
            <Input
              type={showPw ? "text" : "password"}
              value={pw2}
              onChange={(e) => setPw2(e.target.value)}
              autoComplete="new-password"
            />
          </Field>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={changePassword}
            disabled={!passwordChangeReady}
          >
            <Shield className="mr-1.5 size-3.5" />
            Update password
          </Button>
          {passwordChangeReady ? null : (
            <p className="text-xs text-muted-foreground" role="status">
              Pending backend connection — password changes can’t be submitted yet.
            </p>
          )}
        </div>
      </SettingsSection>

      <SettingsSection title="Session">
        <div className="flex flex-col gap-2 p-4 sm:flex-row sm:flex-wrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              signOut();
              toast.message("Signed out");
              void navigate({ to: "/" });
            }}
          >
            <LogOut className="mr-1.5 size-3.5" />
            Sign out
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              resetDemo();
              toast.message("Local data cleared");
            }}
          >
            Clear local data
          </Button>
          <Button type="button" variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
            Delete account
          </Button>
        </div>
      </SettingsSection>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete account?</DialogTitle>
            <DialogDescription>
              Deleting an account is a backend operation. Until the deletion contract is agreed, this
              request can’t be submitted — no data is removed and you stay signed in.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={!accountDeleteReady} onClick={() => setDeleteOpen(false)}>
              Confirm deletion
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
