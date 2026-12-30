import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { records, type AdminRecord } from "@/api/services/admin";
import {
  BanUserDialog,
  DeleteUserDialog,
  MessageUserDialog,
  RestoreUserDialog,
  SuspendUserDialog,
  type ModerationTarget,
} from "@/components/fanecto/admin-moderation";
import { PersonChip } from "@/components/fanecto/admin-record-card";
import {
  AdminCard,
  AdminEmpty,
  AdminError,
  AdminPageHeader,
  AdminSkeleton,
} from "@/components/fanecto/admin/chrome";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { humanizeRole, humanizeStatus } from "@/lib/fanecto/admin-display";
import { adminUserHref } from "@/lib/fanecto/admin-links";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";

function targetFromRecord(record: AdminRecord): ModerationTarget {
  const person = record.display.user;
  return {
    id: person?.id || record.id,
    name: person?.name || record.title,
    email: person?.email || String(record.fields.email ?? ""),
    role: person?.role || String(record.fields.role ?? ""),
  };
}

export function AdminUsersPage() {
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(0);
  const query = useAdminQuery(
    () => records("users", page, q, role, status),
    [page, q, role, status],
  );
  const actor = useCurrentFanectoUser();
  const navigate = useNavigate();
  const [action, setAction] = useState<{
    kind: "message" | "suspend" | "ban" | "restore" | "delete";
    target: ModerationTarget;
  }>();

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;

  return (
    <div className="mx-auto min-w-0 max-w-7xl space-y-6">
      <AdminPageHeader
        title="User Management"
        description="Search every account, open a profile, and moderate access live."
        onRefresh={query.refresh}
        refreshing={query.loading}
      />
      <AdminCard className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder="Search by name, email or ID"
            className="bg-transparent text-ops-foreground"
          />
          <select
            aria-label="Filter by role"
            className="rounded-md border border-ops-foreground/15 bg-transparent p-2 text-ops-foreground"
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All roles</option>
            {["student", "seeker", "landlord", "agent", "inspector", "admin"].map((item) => (
              <option key={item} value={item}>
                {humanizeRole(item)}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by status"
            className="rounded-md border border-ops-foreground/15 bg-transparent p-2 text-ops-foreground"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All statuses</option>
            {["active", "restricted", "suspended", "banned"].map((item) => (
              <option key={item} value={item}>
                {humanizeStatus(item)}
              </option>
            ))}
          </select>
        </div>
      </AdminCard>
      {query.loading && !query.data ? <AdminSkeleton rows={5} /> : null}
      {query.error && !query.data ? (
        <AdminError message={query.error} onRetry={query.refresh} />
      ) : null}
      {query.data && !items.length ? (
        <AdminEmpty title="No matching users" body="Try a different search or filter." />
      ) : null}
      <div className="space-y-3">
        {items.map((record) => {
          const target = targetFromRecord(record);
          const href = adminUserHref(target.id);
          const accountStatus = String(record.fields.account_status ?? "active");
          const self = actor?.id === target.id;
          return (
            <AdminCard key={record.id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                {href ? (
                  <Link to={href as never} className="min-w-0 flex-1">
                    <PersonChip
                      person={
                        record.display.user ?? {
                          id: target.id,
                          name: target.name,
                          email: target.email,
                          role: target.role ?? null,
                          avatar_url: null,
                        }
                      }
                    />
                  </Link>
                ) : (
                  <PersonChip
                    person={{
                      id: target.id,
                      name: target.name,
                      email: target.email,
                      role: target.role ?? null,
                      avatar_url: null,
                    }}
                  />
                )}
                <Badge variant="outline">{humanizeStatus(accountStatus)}</Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {href ? (
                  <Button asChild size="sm" variant="outline">
                    <Link to={href as never}>View profile</Link>
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setAction({ kind: "message", target })}
                >
                  Message
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={self}
                  title={self ? "You cannot suspend your own account." : undefined}
                  onClick={() => setAction({ kind: "suspend", target })}
                >
                  Suspend
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={self}
                  title={self ? "You cannot ban your own account." : undefined}
                  onClick={() => setAction({ kind: banOrRestore(accountStatus), target })}
                >
                  {accountStatus === "active" ? "Ban" : "Restore"}
                </Button>
                <Button
                  size="sm"
                  variant="destructiveQuiet"
                  disabled={self}
                  title={self ? "You cannot delete your own account." : undefined}
                  onClick={() => setAction({ kind: "delete", target })}
                >
                  Delete
                </Button>
              </div>
              {self ? (
                <p className="text-xs text-ops-muted">
                  This is your account. Suspend, ban and delete are disabled.
                </p>
              ) : null}
            </AdminCard>
          );
        })}
      </div>
      <div className="flex items-center gap-3">
        <Button variant="outline" disabled={!page} onClick={() => setPage(page - 1)}>
          Previous
        </Button>
        <span className="text-sm">{page + 1}</span>
        <Button
          variant="outline"
          disabled={(page + 1) * 20 >= total}
          onClick={() => setPage(page + 1)}
        >
          Next
        </Button>
      </div>
      {action?.kind === "message" ? (
        <MessageUserDialog
          target={action.target}
          open
          onOpenChange={(open) => !open && setAction(undefined)}
          onSent={(conversationId) => {
            if (conversationId) {
              void navigate({
                to: "/admin/communications",
                search: { id: conversationId } as never,
              });
            }
          }}
        />
      ) : null}
      {action?.kind === "suspend" ? (
        <SuspendUserDialog
          target={action.target}
          open
          onOpenChange={(open) => !open && setAction(undefined)}
          onDone={query.refresh}
        />
      ) : null}
      {action?.kind === "ban" ? (
        <BanUserDialog
          target={action.target}
          open
          onOpenChange={(open) => !open && setAction(undefined)}
          onDone={query.refresh}
        />
      ) : null}
      {action?.kind === "restore" ? (
        <RestoreUserDialog
          target={action.target}
          open
          onOpenChange={(open) => !open && setAction(undefined)}
          onDone={query.refresh}
        />
      ) : null}
      {action?.kind === "delete" ? (
        <DeleteUserDialog
          target={action.target}
          open
          onOpenChange={(open) => !open && setAction(undefined)}
          onDeleted={query.refresh}
        />
      ) : null}
    </div>
  );
}

function banOrRestore(status: string): "ban" | "restore" {
  return status === "active" ? "ban" : "restore";
}
