import type { User } from "./types";

export function canPublishAgent(
  user?: Pick<User, "role" | "accountStatus" | "verificationStatus" | "agentListingTestMode"> | null,
): boolean {
  return user?.role === "agent" && user.accountStatus === "active" &&
    (user.verificationStatus === "verified" || user.agentListingTestMode === true);
}
