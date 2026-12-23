import type { ReactNode } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ADMIN_RANGES,
  rangeLabel,
  type AdminRange,
} from "@/lib/fanecto/admin-format";
import { cn } from "@/lib/utils";

export function AdminPageHeader({
  title,
  description,
  crumbs,
  backTo,
  backLabel = "Back",
  range,
  onRangeChange,
  onRefresh,
  refreshing,
  actions,
}: {
  title: string;
  description?: string;
  crumbs?: Array<{ label: string; to?: string }>;
  backTo?: string;
  backLabel?: string;
  range?: AdminRange;
  onRangeChange?: (range: AdminRange) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  actions?: ReactNode;
}) {
  const router = useRouter();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-xs text-ops-foreground/55">
        {backTo ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-ops-foreground/80 hover:bg-ops-foreground/10 hover:text-ops-foreground"
            onClick={() => {
              if (window.history.length > 1) router.history.back();
              else void router.navigate({ to: backTo as never });
            }}
          >
            <ArrowLeft className="size-4" />
            {backLabel}
          </Button>
        ) : null}
        <nav aria-label="Breadcrumb" className="flex min-w-0 flex-wrap items-center gap-1">
          {(crumbs ?? [{ label: "Control Centre", to: "/admin" }, { label: title }]).map(
            (crumb, index, list) => (
              <span key={`${crumb.label}-${index}`} className="flex items-center gap-1">
                {index > 0 ? <span aria-hidden="true">/</span> : null}
                {crumb.to && index < list.length - 1 ? (
                  <Link
                    to={crumb.to as never}
                    className="truncate hover:text-ops-foreground"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="truncate text-ops-foreground/80">{crumb.label}</span>
                )}
              </span>
            ),
          )}
        </nav>
      </div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 max-w-3xl">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Fanecto Control Centre
          </p>
          <h1 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-2 text-sm text-ops-foreground/65 sm:text-base">{description}</p>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {range && onRangeChange ? (
            <AdminRangeSelector value={range} onChange={onRangeChange} />
          ) : null}
          {onRefresh ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-ops-foreground/15 bg-transparent text-ops-foreground hover:bg-ops-foreground/10"
              onClick={onRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={cn("size-4", refreshing && "animate-spin")} />
              Refresh
            </Button>
          ) : null}
          {actions}
        </div>
      </div>
    </div>
  );
}

export function AdminRangeSelector({
  value,
  onChange,
}: {
  value: AdminRange;
  onChange: (range: AdminRange) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Date range"
      className="inline-flex flex-wrap rounded-full bg-ops-foreground/8 p-1"
    >
      {ADMIN_RANGES.map((range) => (
        <button
          key={range}
          type="button"
          role="radio"
          aria-checked={value === range}
          onClick={() => onChange(range)}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
            value === range
              ? "bg-primary text-primary-foreground"
              : "text-ops-foreground/70 hover:text-ops-foreground",
          )}
        >
          {rangeLabel(range)}
        </button>
      ))}
    </div>
  );
}

export function AdminCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "surface-ops p-4 transition-[box-shadow,background-color] duration-200 hover:bg-ops-foreground/[0.08] sm:p-5",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function AdminSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-live="polite">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-28 bg-ops-foreground/10" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-16 bg-ops-foreground/10" />
      ))}
    </div>
  );
}

export function AdminError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <AdminCard className="border border-dashed border-ops-foreground/15">
      <h2 className="text-lg font-semibold">This page didn’t load</h2>
      <p className="mt-2 text-sm text-ops-foreground/70">
        {message || "The admin API is unavailable. Retry in a moment."}
      </p>
      <Button className="mt-4" onClick={onRetry}>
        Retry
      </Button>
    </AdminCard>
  );
}

export function AdminEmpty({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <AdminCard className="border border-dashed border-ops-foreground/15">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-ops-foreground/70">{body}</p>
    </AdminCard>
  );
}

export function Sparkline({ values }: { values: number[] }) {
  const points = values.length ? values : [0, 0];
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const span = Math.max(max - min, 1);
  const d = points
    .map((value, index) => {
      const x = (index / Math.max(points.length - 1, 1)) * 100;
      const y = 28 - ((value - min) / span) * 24;
      return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 100 32" className="h-8 w-full text-primary" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
