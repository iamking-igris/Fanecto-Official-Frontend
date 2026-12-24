import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { listAdminDisputes } from "@/api/services/admin";
import { PersonChip } from "@/components/fanecto/admin-record-card";
import {
  AdminCard,
  AdminEmpty,
  AdminError,
  AdminPageHeader,
  AdminSkeleton,
} from "@/components/fanecto/admin/chrome";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatAdminDateTime } from "@/lib/fanecto/admin-display";
import { formatAdminMoney } from "@/lib/fanecto/admin-format";
import { adminUserHref } from "@/lib/fanecto/admin-links";
import {
  DISPUTE_CATEGORIES,
  DISPUTE_PRIORITIES,
  DISPUTE_STATUSES,
  DISPUTE_TYPES,
  humanizeDisputeLabel,
  type DisputeUserCard,
} from "@/lib/fanecto/disputes";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";
import { cn } from "@/lib/utils";

function toChip(person: DisputeUserCard) {
  return {
    id: person.id,
    name: person.name,
    email: person.email,
    role: person.role,
    avatar_url: person.avatarUrl,
  };
}

function priorityTone(priority: string) {
  if (priority === "urgent") return "bg-red-500/20 text-ops-danger";
  if (priority === "high") return "bg-amber-500/20 text-ops-warning";
  if (priority === "low") return "bg-ops-foreground/10 text-ops-muted";
  return "bg-sky-500/15 text-ops-info";
}

export function AdminDisputesPage() {
  const [status, setStatus] = useState("open");
  const [type, setType] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const query = useAdminQuery(
    () => listAdminDisputes({ status, type, category, priority, q, page }),
    [status, type, category, priority, q, page],
  );
  const counts = query.data?.counts;

  return (
    <div className="mx-auto min-w-0 max-w-7xl space-y-6">
      <AdminPageHeader
        title="Disputes & Reports"
        description="Investigate payment, listing, inspection and behaviour cases from every role."
        backTo="/admin"
        backLabel="Overview"
        onRefresh={query.refresh}
        refreshing={query.loading}
      />
      <div className="flex flex-wrap gap-2">
        {DISPUTE_STATUSES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setStatus(item);
              setPage(0);
            }}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium",
              status === item ? "bg-primary text-primary-foreground" : "bg-ops-foreground/10",
            )}
          >
            {humanizeDisputeLabel(item)}
            {counts ? ` · ${counts[item]}` : ""}
          </button>
        ))}
      </div>
      <AdminCard className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
          placeholder="Search subject or party"
          className="bg-transparent"
        />
        <select
          aria-label="Filter by type"
          className="rounded-md border border-ops-foreground/15 bg-transparent p-2 text-ops-foreground"
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All types</option>
          {DISPUTE_TYPES.map((item) => (
            <option key={item} value={item}>
              {humanizeDisputeLabel(item)}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by category"
          className="rounded-md border border-ops-foreground/15 bg-transparent p-2 text-ops-foreground"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All categories</option>
          {DISPUTE_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {humanizeDisputeLabel(item)}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by priority"
          className="rounded-md border border-ops-foreground/15 bg-transparent p-2 text-ops-foreground"
          value={priority}
          onChange={(e) => {
            setPriority(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All priorities</option>
          {DISPUTE_PRIORITIES.map((item) => (
            <option key={item} value={item}>
              {humanizeDisputeLabel(item)}
            </option>
          ))}
        </select>
      </AdminCard>
      {query.loading && !query.data ? <AdminSkeleton /> : null}
      {query.error && !query.data ? (
        <AdminError message={query.error} onRetry={query.refresh} />
      ) : null}
      {query.data && !query.data.items.length ? (
        <AdminEmpty title="No cases" body="New disputes and reports will appear here." />
      ) : null}
      <div className="space-y-2">
        {query.data?.items.map((item) => (
          <Link
            key={item.id}
            to="/admin/disputes/$disputeId"
            params={{ disputeId: item.id }}
            className="surface-ops block space-y-3 p-4 transition-colors hover:bg-ops-foreground/10"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{item.subject}</p>
                <p className="text-xs text-ops-muted">
                  {humanizeDisputeLabel(item.type)} · {humanizeDisputeLabel(item.category)} ·{" "}
                  {formatAdminDateTime(item.lastActivityAt || item.createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">{humanizeDisputeLabel(item.status)}</Badge>
                <span className={cn("rounded-full px-2 py-0.5 text-xs", priorityTone(item.priority))}>
                  {humanizeDisputeLabel(item.priority)}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {item.openedBy ? (
                <span onClick={(e) => e.preventDefault()}>
                  {adminUserHref(item.openedBy.id) ? (
                    <Link to={adminUserHref(item.openedBy.id) as never}>
                      <PersonChip person={toChip(item.openedBy)} label="Opened by" />
                    </Link>
                  ) : (
                    <PersonChip person={toChip(item.openedBy)} label="Opened by" />
                  )}
                </span>
              ) : null}
              {item.against ? (
                <span onClick={(e) => e.preventDefault()}>
                  {adminUserHref(item.against.id) ? (
                    <Link to={adminUserHref(item.against.id) as never}>
                      <PersonChip person={toChip(item.against)} label="Against" />
                    </Link>
                  ) : (
                    <PersonChip person={toChip(item.against)} label="Against" />
                  )}
                </span>
              ) : null}
            </div>
            {item.amountAtStake != null ? (
              <p className="text-sm text-ops-muted">
                Amount at stake {formatAdminMoney(item.amountAtStake)}
              </p>
            ) : null}
          </Link>
        ))}
      </div>
    </div>
  );
}
