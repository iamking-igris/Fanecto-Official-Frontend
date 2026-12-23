import { cn } from "@/lib/utils";

/** Same compact unread pill used on Inbox / Messages. */
export function NavCountBadge({
  count,
  label,
  className,
}: {
  count: number;
  label: string;
  className?: string;
}) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        "absolute right-0 top-0 size-2 rounded-full bg-primary ring-2 ring-card",
        className,
      )}
      aria-label={label}
      data-badge-count={count}
    />
  );
}
