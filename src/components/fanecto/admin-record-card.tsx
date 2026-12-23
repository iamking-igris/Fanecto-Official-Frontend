import { Link } from "@tanstack/react-router";
import { Copy, Star } from "lucide-react";
import { toast } from "sonner";
import { adminUserHref } from "@/lib/fanecto/admin-links";
import { FanectoVerifiedBadge } from "@/components/fanecto/badges";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AdminRecord, AdminUserCard } from "@/api/services/admin";
import {
  formatAdminDateTime,
  humanizeAction,
  humanizeRole,
  personInitials,
  presentAdminCard,
  starRating,
  type AdminCardModel,
} from "@/lib/fanecto/admin-display";
import { cn } from "@/lib/utils";

function tone(status: string): "success" | "warning" | "danger" | "secondary" | "outline" {
  if (
    [
      "verified",
      "published",
      "active",
      "settled",
      "captured",
      "completed",
      "report_ready",
      "paid",
      "confirmed",
      "scheduled",
      "resolved",
    ].includes(status)
  )
    return "success";
  if (
    [
      "pending",
      "processing",
      "settlement_pending",
      "negotiating",
      "in_progress",
      "payment_pending",
      "awaiting_confirmation",
      "awaiting_property_authorization",
      "awaiting_approval",
      "awaiting_acceptance",
      "reviewing",
      "submitted",
      "initiated",
      "rating",
    ].includes(status)
  )
    return "warning";
  if (
    [
      "rejected",
      "suspended",
      "failed",
      "disputed",
      "cancelled",
      "restricted",
      "declined",
      "hidden",
      "banned",
    ].includes(status)
  )
    return "danger";
  return "secondary";
}

export function CopyIdButton({
  id,
  tone = "ops",
}: {
  id: string;
  tone?: "ops" | "default";
}) {
  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      className={
        tone === "ops"
          ? "size-8 shrink-0 text-ops-foreground/50 hover:bg-ops-foreground/10 hover:text-ops-foreground"
          : "size-8 shrink-0 text-muted-foreground"
      }
      aria-label="Copy ID"
      title="Copy ID"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(id);
          toast.success("ID copied");
        } catch {
          toast.error("Could not copy ID");
        }
      }}
    >
      <Copy className="size-3.5" />
    </Button>
  );
}

export function PersonChip({
  person,
  label,
  tone = "ops",
}: {
  person: AdminUserCard;
  label?: string;
  tone?: "ops" | "default";
}) {
  const name = person.name?.trim() || person.email || "Unknown user";
  const role = humanizeRole(person.role);
  const ops = tone === "ops";
  const href = adminUserHref(person.id);
  const className = ops
    ? "flex min-w-0 items-center gap-2 rounded-xl bg-ops-foreground/5 px-2 py-1.5 transition-colors hover:bg-ops-foreground/10"
    : "flex min-w-0 items-center gap-2 rounded-xl bg-secondary/60 px-2 py-1.5 transition-colors hover:bg-secondary";
  const body = (
    <>
      <Avatar className="size-8">
        {person.avatar_url ? (
          <AvatarImage src={person.avatar_url} alt="" />
        ) : null}
        <AvatarFallback
          className={
            ops
              ? "bg-ops-foreground/10 text-[10px] text-ops-foreground"
              : "text-[10px]"
          }
        >
          {personInitials(name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        {label ? (
          <p
            className={
              ops
                ? "text-[10px] uppercase tracking-wide text-ops-foreground/50"
                : "text-[10px] uppercase tracking-wide text-muted-foreground"
            }
          >
            {label}
          </p>
        ) : null}
        <p className="truncate text-sm font-medium">{name}</p>
        <p
          className={
            ops
              ? "truncate text-xs text-ops-foreground/60"
              : "truncate text-xs text-muted-foreground"
          }
        >
          {[role, person.email].filter(Boolean).join(" · ")}
        </p>
      </div>
      {role ? (
        <Badge
          variant="outline"
          className={
            ops
              ? "ml-auto hidden border-ops-foreground/20 bg-ops-foreground/10 text-ops-foreground sm:inline-flex"
              : "ml-auto hidden sm:inline-flex"
          }
        >
          {role}
        </Badge>
      ) : null}
    </>
  );
  if (href) {
    return (
      <Link to={href as never} className={className} title={person.email ?? undefined}>
        {body}
      </Link>
    );
  }
  return (
    <div className={className} title={person.email ?? undefined}>
      {body}
    </div>
  );
}

function PropertyBlock({
  title,
  location,
  status,
}: {
  title: string;
  location?: string | null;
  status?: string | null;
}) {
  return (
    <div className="min-w-0">
      <p className="text-sm font-medium">{title}</p>
      {location ? (
        <p className="text-xs text-ops-foreground/60">{location}</p>
      ) : null}
      {status ? (
        <p className="text-xs text-ops-foreground/50">{status}</p>
      ) : null}
    </div>
  );
}

function AdminStars({ value }: { value: number }) {
  const stars = starRating(value);
  return (
    <span
      className="inline-flex items-center gap-1.5"
      aria-label={stars.label}
    >
      <span className="inline-flex">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={cn(
              "size-3.5",
              i < stars.filled
                ? "fill-amber-400 text-amber-400"
                : "text-ops-foreground/25",
            )}
          />
        ))}
      </span>
      {stars.value ? (
        <span className="text-xs tabular-nums text-ops-foreground/70">
          {stars.value.toFixed(1)}
        </span>
      ) : null}
    </span>
  );
}

function KindBody({ model }: { model: AdminCardModel }) {
  return (
    <div className="space-y-3">
      {model.kind === "reviews" ? (
        <div className="space-y-2">
          {model.rating != null ? <AdminStars value={model.rating} /> : null}
          {model.comment ? (
            <blockquote className="border-l-2 border-ops-foreground/20 pl-3 text-sm italic text-ops-foreground/90">
              “{model.comment}”
            </blockquote>
          ) : null}
          {model.reviewByline ? (
            <p className="text-sm text-ops-foreground/70">{model.reviewByline}</p>
          ) : null}
        </div>
      ) : null}

      {model.amountLabel ? (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <strong>{model.amountLabel}</strong>
          {model.feeLabel ? (
            <span className="text-ops-foreground/70">Fee {model.feeLabel}</span>
          ) : null}
          {model.kindLabel ? (
            <span className="text-ops-foreground/70">{model.kindLabel}</span>
          ) : null}
          {model.providerLabel ? (
            <span className="text-ops-foreground/70">{model.providerLabel}</span>
          ) : null}
        </div>
      ) : null}

      {model.people.length ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {model.people.map((slot) => (
            <PersonChip
              key={`${slot.label}-${slot.person.id || slot.person.name}`}
              person={slot.person}
              label={slot.label || undefined}
            />
          ))}
        </div>
      ) : null}

      {model.property ? (
        <PropertyBlock
          title={model.property.title}
          location={model.property.location || model.property.area}
        />
      ) : null}

      {model.listing ? (
        <PropertyBlock
          title={model.listing.title}
          location={model.listing.location}
        />
      ) : null}

      {model.scheduledLabel ? (
        <p className="text-sm text-ops-foreground/70">
          Scheduled {model.scheduledLabel}
        </p>
      ) : null}

      {model.inspection?.property_title &&
      model.inspection.property_title !== model.property?.title ? (
        <p className="text-sm text-ops-foreground/70">
          Inspection · {model.inspection.property_title}
          {model.inspection.scheduled_at
            ? ` · ${formatAdminDateTime(model.inspection.scheduled_at)}`
            : ""}
        </p>
      ) : null}

      {model.description ? (
        <p className="text-sm text-ops-foreground/80">{model.description}</p>
      ) : null}

      {model.reason ? (
        <p className="text-sm text-ops-foreground/70">Reason: {model.reason}</p>
      ) : null}

      {model.details.length ? (
        <dl className="grid gap-2 sm:grid-cols-2">
          {model.details.map((item) => (
            <div key={item.label}>
              <dt className="text-xs text-ops-foreground/50">{item.label}</dt>
              <dd className="text-sm">{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}

export function AdminRecordCard({
  kind,
  record,
}: {
  kind: string;
  record: AdminRecord;
}) {
  const model = presentAdminCard(kind, record);
  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <strong className="min-w-0 break-words text-base">{model.title}</strong>
            {model.fanectoVerified && model.role ? (
              <FanectoVerifiedBadge
                user={{
                  role: model.role as "landlord" | "agent" | "inspector",
                  fanectoVerified: true,
                }}
                compact
              />
            ) : null}
          </div>
          {model.subtitle ? (
            <p className="mt-0.5 text-sm text-ops-foreground/60">{model.subtitle}</p>
          ) : null}
          <p className="mt-1 text-xs text-ops-foreground/50">{model.dateLabel}</p>
        </div>
        <CopyIdButton id={record.id} />
      </div>
      {model.badges.length ? (
        <div className="flex flex-wrap gap-1.5">
          {model.badges.map((badge) => (
            <Badge key={badge.label + badge.status} variant={tone(badge.status)}>
              {badge.label}
            </Badge>
          ))}
        </div>
      ) : null}
      <KindBody model={model} />
    </div>
  );
}

export function actionLabel(kind: string, action: string) {
  const label = humanizeAction(action);
  if (["people", "badges"].includes(kind) && ["award", "revoke"].includes(action)) {
    return `${label} Fanecto Verified`;
  }
  return label;
}
