import { FanectoVerifiedBadge, IdentityVerifiedBadge } from "@/components/fanecto/badges";
import {
  shouldShowIdentityVerifiedBadge,
} from "@/lib/fanecto/chat-verification";
import { cn } from "@/lib/utils";

export type ChatPersonBadgeSource = {
  role?: string | null;
  fanectoVerified?: boolean | null;
  identityVerified?: boolean | null;
  verificationStatus?: string | null;
} | null | undefined;

/** Name plus the compact Fanecto Verified check, aligned to the text baseline. */
export function ChatPersonName({
  name,
  person,
  className,
  nameClassName,
  showIdentity = false,
}: {
  name: string;
  person?: ChatPersonBadgeSource;
  className?: string;
  nameClassName?: string;
  showIdentity?: boolean;
}) {
  return (
    <span className={cn("inline-flex min-w-0 max-w-full items-center gap-1", className)}>
      <span className={cn("min-w-0 truncate", nameClassName)}>{name}</span>
      <FanectoVerifiedBadge user={person} compact passive />
      {showIdentity && shouldShowIdentityVerifiedBadge(person) ? (
        <IdentityVerifiedBadge compact />
      ) : null}
    </span>
  );
}
