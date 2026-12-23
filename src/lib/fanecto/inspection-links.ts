export type InspectionWorkspaceRole = "agent" | "landlord" | "inspector" | "student" | "seeker" | string;

export type InspectionWorkspaceTarget =
  | { to: "/agent/inspections" }
  | { to: "/landlord/inspections" }
  | { to: "/inspector/inspections/$id"; params: { id: string } }
  | { to: "/inspector/inspections" }
  | { to: "/inspections"; search: { id: string } }
  | { to: "/inspections" };

/** Role-aware destination for “Open inspection” and notification links. */
export function inspectionWorkspaceTarget(
  role: InspectionWorkspaceRole | null | undefined,
  inspectionId?: string | null,
): InspectionWorkspaceTarget {
  if (role === "agent") return { to: "/agent/inspections" };
  if (role === "landlord") return { to: "/landlord/inspections" };
  if (role === "inspector") {
    return inspectionId
      ? { to: "/inspector/inspections/$id", params: { id: inspectionId } }
      : { to: "/inspector/inspections" };
  }
  return inspectionId ? { to: "/inspections", search: { id: inspectionId } } : { to: "/inspections" };
}

export function inspectionWorkspacePath(
  role: InspectionWorkspaceRole | null | undefined,
  inspectionId?: string | null,
): string {
  const target = inspectionWorkspaceTarget(role, inspectionId);
  if (target.to === "/inspector/inspections/$id") return `/inspector/inspections/${target.params.id}`;
  if (target.to === "/inspections" && "search" in target) return `/inspections?id=${target.search.id}`;
  return target.to;
}
