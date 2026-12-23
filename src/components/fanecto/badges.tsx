import { BadgeCheck, Eye, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { shouldShowFanectoVerifiedBadge } from "@/lib/fanecto/chat-verification";

import type { User } from "@/lib/fanecto/types";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

export function FanectoVerifiedBadge({
  user,
  compact,
  passive = false,
}: {
  user?: Pick<User, "role" | "fanectoVerified"> | { role?: string | null; fanectoVerified?: boolean | null } | null;
  compact?: boolean;
  passive?: boolean;
}) {
  if (!shouldShowFanectoVerifiedBadge(user))
    return null;
  if (passive) return (
    <span role="img" aria-label="Fanecto Verified" title="Fanecto Verified" className="inline-flex shrink-0 align-middle">
      <BadgeCheck className={compact ? "size-4" : "size-5"} fill="#C11932" stroke="white" aria-hidden="true" />
    </span>
  );
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label="About Fanecto Verified"
          className="inline-flex shrink-0 align-middle rounded-full focus-visible:ring-2"
        >
          <BadgeCheck
            className={compact ? "size-4" : "size-5"}
            fill="#C11932"
            stroke="white"
          />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-[85vw] text-sm">
        <DialogTitle>Fanecto Verified</DialogTitle>
        <p className="mt-1">
          Awarded by Fanecto for consistent service, successful transactions and
          professional conduct. Individual properties and transactions still
          need your own review.
        </p>
      </DialogContent>
    </Dialog>
  );
}

export function InspectedBadge({ inspected }: { inspected?: boolean }) {
  if (!inspected) return null;
  return (
    <Badge variant="inspected">
      <Eye className="size-3" />
      Inspected by Fanecto
    </Badge>
  );
}

export function IdentityVerifiedBadge({ compact }: { compact?: boolean }) {
  return (
    <Badge variant="outline" className="gap-1">
      <ShieldCheck className="size-3 text-primary" />
      {compact ? "ID checked" : "Identity verified"}
    </Badge>
  );
}
