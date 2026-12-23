export const AGREEMENT_END_BUTTON_CLASS =
  "border-destructive/50 bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive";

export function agreementCanEnd(
  agreement: { status: string; can_end?: boolean },
  role: "landlord" | "agent" | "admin",
): boolean {
  if (role === "admin") return false;
  if (typeof agreement.can_end === "boolean") return agreement.can_end;
  return agreement.status === "active" || agreement.status === "pending";
}

export function agreementEndLabel(status: string): string {
  return status === "active" ? "End agreement" : "Cancel proposal";
}
