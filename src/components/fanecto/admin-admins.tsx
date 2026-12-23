import { useState } from "react";
import { toast } from "sonner";
import { createAdmin, listAdmins, revokeAdmin } from "@/api/services/admin";
import {
  AdminCard,
  AdminEmpty,
  AdminError,
  AdminPageHeader,
  AdminSkeleton,
} from "@/components/fanecto/admin/chrome";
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
import { formatAdminDateTime } from "@/lib/fanecto/admin-display";
import { lastAdminGuard, passwordStrength, passwordsMatch } from "@/lib/fanecto/admin-guards";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";
import { cn } from "@/lib/utils";

export function AdminAdminsPage() {
  const query = useAdminQuery(() => listAdmins(), []);
  const admins = query.data ?? [];
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [revokeId, setRevokeId] = useState<string>();
  const strength = passwordStrength(password);
  const target = admins.find((row) => row.id === revokeId);

  return (
    <div className="mx-auto min-w-0 max-w-7xl space-y-6">
      <AdminPageHeader
        title="Administration"
        description="Create admin accounts and revoke access. The last remaining admin cannot be removed."
        onRefresh={query.refresh}
        refreshing={query.loading}
      />
      {query.loading && !query.data ? <AdminSkeleton rows={3} /> : null}
      {query.error && !query.data ? (
        <AdminError message={query.error} onRetry={query.refresh} />
      ) : null}

      <AdminCard>
        <h2 className="mb-4 text-lg font-semibold">Create admin</h2>
        <form
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!strength.ok || !passwordsMatch(password, confirm)) return;
            setBusy(true);
            try {
              await createAdmin({
                email: email.trim(),
                password,
                display_name: name.trim(),
              });
              toast.success("Admin account created");
              setEmail("");
              setName("");
              setPassword("");
              setConfirm("");
              query.refresh();
            } catch (error) {
              toast.error(error instanceof Error ? error.message : "Unable to create admin");
            } finally {
              setBusy(false);
            }
          }}
        >
          <div>
            <Label htmlFor="admin-name">Display name</Label>
            <Input
              id="admin-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-transparent text-ops-foreground"
            />
          </div>
          <div>
            <Label htmlFor="admin-email">Email</Label>
            <Input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-transparent text-ops-foreground"
            />
          </div>
          <div>
            <Label htmlFor="admin-password">Password</Label>
            <Input
              id="admin-password"
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-transparent text-ops-foreground"
            />
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ops-foreground/10">
              <div
                className={cn(
                  "h-full transition-[width]",
                  strength.score <= 1 && "bg-destructive",
                  strength.score === 2 && "bg-amber-400",
                  strength.score >= 3 && "bg-emerald-400",
                )}
                style={{ width: `${(strength.score / 4) * 100}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-ops-foreground/60">
              {strength.label} · minimum 10 characters
            </p>
          </div>
          <div>
            <Label htmlFor="admin-confirm">Confirm password</Label>
            <Input
              id="admin-confirm"
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="bg-transparent text-ops-foreground"
            />
            {confirm && !passwordsMatch(password, confirm) ? (
              <p className="mt-1 text-xs text-red-300">Passwords do not match.</p>
            ) : null}
          </div>
          <div className="sm:col-span-2">
            <Button
              type="submit"
              disabled={
                busy ||
                !name.trim() ||
                !email.trim() ||
                !strength.ok ||
                !passwordsMatch(password, confirm)
              }
            >
              {busy ? "Creating…" : "Create admin"}
            </Button>
          </div>
        </form>
      </AdminCard>

      {query.data && !admins.length ? (
        <AdminEmpty title="No admins listed" body="Create the first additional admin above." />
      ) : null}
      <div className="space-y-3">
        {admins.map((admin) => {
          const guard = lastAdminGuard({
            targetRole: "admin",
            adminCount: admins.length,
            action: "revoke",
          });
          return (
            <AdminCard key={admin.id} className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">
                  {admin.name}
                  {admin.isSelf ? " · you" : ""}
                </p>
                <p className="text-sm text-ops-foreground/60">{admin.email}</p>
                <p className="text-xs text-ops-foreground/50">
                  Joined {formatAdminDateTime(admin.createdAt)}
                  {admin.lastSeenAt ? ` · Last seen ${formatAdminDateTime(admin.lastSeenAt)}` : ""}
                </p>
              </div>
              <Button
                variant="outline"
                disabled={admin.isSelf || !guard.allowed}
                title={
                  admin.isSelf
                    ? "You cannot revoke your own admin access."
                    : !guard.allowed
                      ? guard.reason
                      : undefined
                }
                onClick={() => setRevokeId(admin.id)}
              >
                Revoke admin
              </Button>
            </AdminCard>
          );
        })}
      </div>

      <Dialog open={Boolean(revokeId)} onOpenChange={(open) => !open && setRevokeId(undefined)}>
        <DialogContent className="text-foreground">
          <DialogHeader>
            <DialogTitle>Revoke admin access</DialogTitle>
            <DialogDescription>
              {target
                ? `${target.name} will lose Control Centre access. This is audited.`
                : "This admin will lose Control Centre access."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevokeId(undefined)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (!revokeId) return;
                try {
                  await revokeAdmin(revokeId);
                  toast.success("Admin access revoked");
                  setRevokeId(undefined);
                  query.refresh();
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Unable to revoke");
                }
              }}
            >
              Revoke
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
