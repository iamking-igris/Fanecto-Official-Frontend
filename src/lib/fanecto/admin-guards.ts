/**
 * Client-side guards for admin moderation. The backend still enforces these;
 * the UI hides or disables the action and explains why.
 */

export type AdminModerationAction =
  | "suspend"
  | "ban"
  | "restore"
  | "delete"
  | "edit"
  | "message"
  | "revoke";

export type GuardResult = { allowed: true } | { allowed: false; reason: string };

export function emailsMatch(typed: unknown, email: unknown): boolean {
  const a = typeof typed === "string" ? typed.trim().toLowerCase() : "";
  const b = typeof email === "string" ? email.trim().toLowerCase() : "";
  return Boolean(a) && Boolean(b) && a === b;
}

/** Permanent delete requires typing the user's email exactly (case-insensitive). */
export function canConfirmDelete(typed: unknown, email: unknown): boolean {
  return emailsMatch(typed, email);
}

export function selfActionGuard(opts: {
  actorId: string | null | undefined;
  targetId: string | null | undefined;
  action: AdminModerationAction;
}): GuardResult {
  const actor = (opts.actorId ?? "").trim();
  const target = (opts.targetId ?? "").trim();
  if (!actor || !target) {
    return { allowed: false, reason: "This action needs a signed-in admin and a target account." };
  }
  if (actor !== target) return { allowed: true };
  if (opts.action === "message" || opts.action === "edit") return { allowed: true };
  const labels: Record<AdminModerationAction, string> = {
    suspend: "suspend",
    ban: "ban",
    restore: "restore",
    delete: "delete",
    edit: "edit",
    message: "message",
    revoke: "revoke",
  };
  return {
    allowed: false,
    reason: `You cannot ${labels[opts.action]} your own admin account.`,
  };
}

export function lastAdminGuard(opts: {
  targetRole?: string | null;
  adminCount: number;
  action: AdminModerationAction;
}): GuardResult {
  const role = (opts.targetRole ?? "").trim().toLowerCase();
  if (role !== "admin") return { allowed: true };
  if (!["ban", "suspend", "delete", "revoke", "edit"].includes(opts.action)) {
    return { allowed: true };
  }
  if (opts.adminCount > 1) return { allowed: true };
  return {
    allowed: false,
    reason: "This is the last remaining admin. Create another admin before removing this one.",
  };
}

export function moderationGuard(opts: {
  actorId: string | null | undefined;
  targetId: string | null | undefined;
  targetRole?: string | null;
  adminCount?: number;
  action: AdminModerationAction;
}): GuardResult {
  const self = selfActionGuard(opts);
  if (!self.allowed) return self;
  if (opts.adminCount != null) {
    return lastAdminGuard({
      targetRole: opts.targetRole,
      adminCount: opts.adminCount,
      action: opts.action,
    });
  }
  return { allowed: true };
}

export type PasswordStrength = {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Too short" | "Weak" | "Fair" | "Good" | "Strong";
  ok: boolean;
};

export function passwordStrength(password: unknown): PasswordStrength {
  const value = typeof password === "string" ? password : "";
  if (value.length < 10) {
    return { score: 0, label: "Too short", ok: false };
  }
  let score = 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value) || value.length >= 14) score += 1;
  const clamped = Math.min(4, score) as 1 | 2 | 3 | 4;
  const labels = { 1: "Weak", 2: "Fair", 3: "Good", 4: "Strong" } as const;
  return { score: clamped, label: labels[clamped], ok: true };
}

export function passwordsMatch(password: unknown, confirm: unknown): boolean {
  return typeof password === "string" && password.length > 0 && password === confirm;
}
