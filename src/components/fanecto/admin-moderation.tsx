import { useState } from "react";
import { toast } from "sonner";
import {
  banUser,
  deleteUser,
  messageUser,
  patchUser,
  restoreUser,
  suspendUser,
} from "@/api/services/admin";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { canConfirmDelete } from "@/lib/fanecto/admin-guards";

export type ModerationTarget = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
};

export function MessageUserDialog({
  target,
  open,
  onOpenChange,
  ticketId,
  onSent,
}: {
  target: ModerationTarget;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticketId?: string;
  onSent?: (conversationId: string) => void;
}) {
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="text-foreground">
        <DialogHeader>
          <DialogTitle>Message {target.name}</DialogTitle>
          <DialogDescription>
            This opens the Fanecto Support conversation in the user’s normal inbox.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={5}
          placeholder="Write a reply…"
        />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={busy || !body.trim()}
            onClick={async () => {
              setBusy(true);
              try {
                const result = await messageUser(target.id, body.trim(), ticketId);
                toast.success("Message sent");
                setBody("");
                onOpenChange(false);
                onSent?.(result.conversationId);
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Unable to send");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Sending…" : "Send message"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function SuspendUserDialog({
  target,
  open,
  onOpenChange,
  onDone,
}: {
  target: ModerationTarget;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDone?: () => void;
}) {
  const [reason, setReason] = useState("");
  const [hours, setHours] = useState("72");
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="text-foreground">
        <DialogHeader>
          <DialogTitle>Suspend {target.name}</DialogTitle>
          <DialogDescription>
            The account stays in the database. Leave duration empty for an indefinite
            suspension.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label htmlFor="suspend-reason">Reason</Label>
            <Textarea
              id="suspend-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="suspend-hours">Duration (hours)</Label>
            <Input
              id="suspend-hours"
              inputMode="numeric"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={busy || !reason.trim()}
            onClick={async () => {
              setBusy(true);
              try {
                const duration = hours.trim() ? Number(hours) : null;
                await suspendUser(
                  target.id,
                  reason.trim(),
                  duration != null && Number.isFinite(duration) ? duration : null,
                );
                toast.success(`${target.name} suspended`);
                onOpenChange(false);
                onDone?.();
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Unable to suspend");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Saving…" : "Suspend"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function BanUserDialog({
  target,
  open,
  onOpenChange,
  onDone,
}: {
  target: ModerationTarget;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDone?: () => void;
}) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="text-foreground">
        <DialogHeader>
          <DialogTitle>Ban {target.name}</DialogTitle>
          <DialogDescription>
            Banned accounts cannot sign in or write. This is audited.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason"
        />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={busy || !reason.trim()}
            onClick={async () => {
              setBusy(true);
              try {
                await banUser(target.id, reason.trim());
                toast.success(`${target.name} banned`);
                onOpenChange(false);
                onDone?.();
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Unable to ban");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Saving…" : "Ban user"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function RestoreUserDialog({
  target,
  open,
  onOpenChange,
  onDone,
}: {
  target: ModerationTarget;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDone?: () => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="text-foreground">
        <DialogHeader>
          <DialogTitle>Restore {target.name}</DialogTitle>
          <DialogDescription>Return this account to active status.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await restoreUser(target.id, "Restored by admin");
                toast.success(`${target.name} restored`);
                onOpenChange(false);
                onDone?.();
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Unable to restore");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Saving…" : "Restore"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteUserDialog({
  target,
  open,
  onOpenChange,
  onDeleted,
}: {
  target: ModerationTarget;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const ready = canConfirmDelete(typed, target.email);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="text-foreground">
        <DialogHeader>
          <DialogTitle>Delete {target.name} permanently</DialogTitle>
          <DialogDescription>
            This removes the user from the database. Type {target.email || "their email"} to
            confirm.
          </DialogDescription>
        </DialogHeader>
        <Input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder={target.email}
          autoComplete="off"
        />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={busy || !ready}
            onClick={async () => {
              setBusy(true);
              try {
                await deleteUser(target.id, typed.trim());
                toast.success(`${target.name} deleted`);
                onOpenChange(false);
                onDeleted?.();
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Unable to delete");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Deleting…" : "Delete permanently"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function EditUserDialog({
  target,
  initial,
  open,
  onOpenChange,
  onDone,
}: {
  target: ModerationTarget;
  initial: {
    name: string;
    role: string;
    verificationStatus: string;
    fanectoVerified: boolean;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDone?: () => void;
}) {
  const [name, setName] = useState(initial.name);
  const [role, setRole] = useState(initial.role);
  const [verification, setVerification] = useState(initial.verificationStatus);
  const [verified, setVerified] = useState(initial.fanectoVerified);
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="text-foreground">
        <DialogHeader>
          <DialogTitle>Edit {target.name}</DialogTitle>
          <DialogDescription>Role, verification and Fanecto Verified are audited.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label htmlFor="edit-name">Display name</Label>
            <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="edit-role">Role</Label>
            <select
              id="edit-role"
              className="mt-1 w-full rounded-md border bg-background p-2"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              {["student", "seeker", "landlord", "agent", "inspector", "admin"].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="edit-verification">Verification</Label>
            <select
              id="edit-verification"
              className="mt-1 w-full rounded-md border bg-background p-2"
              value={verification}
              onChange={(e) => setVerification(e.target.value)}
            >
              {["unverified", "pending", "verified", "rejected", "suspended", "expired"].map(
                (item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ),
              )}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={verified}
              onChange={(e) => setVerified(e.target.checked)}
            />
            Fanecto Verified
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={busy || !name.trim()}
            onClick={async () => {
              setBusy(true);
              try {
                await patchUser(target.id, {
                  display_name: name.trim(),
                  role,
                  verification_status: verification,
                  fanecto_verified: verified,
                });
                toast.success("Profile updated");
                onOpenChange(false);
                onDone?.();
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Unable to save");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
