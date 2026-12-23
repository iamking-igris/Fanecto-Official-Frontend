import { api } from "../client.ts";
import type { User, InspectorAvailabilityStatus } from "@/lib/fanecto/types";

type Job = { date: string; test: boolean };
export interface ProviderProfile {
  id: string;
  /** Canonical inspector user id. Directory cards now send this alongside `id`. */
  user_id?: string;
  role: "landlord" | "agent" | "inspector";
  display_name: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  area: string | null;
  city: string | null;
  school: string | null;
  campus: string | null;
  bio: string | null;
  created_at: string;
  identity_verified: boolean;
  fanecto_verified: boolean;
  completed: number;
  availability_status?: InspectorAvailabilityStatus | null;
  service_areas?: string[];
  inspector_fee_min?: number | null;
  inspector_fee_max?: number | null;
  include_test_history?: boolean;
  test_completed?: number;
  test_review_count?: number;
  test_rating?: number | null;
  rating: number | null;
  review_count: number;
  work: Job[];
  reviews: (Job & { rating: number; comment: string | null })[];
  reviewable: (Job & { id: string })[];
}

const path = (id: string) => "/api/v1/profiles/" + encodeURIComponent(id);

export function fetchProfile(id: string) {
  return api.get<ProviderProfile>(path(id));
}

export function submitFeedback(id: string, workId: string, rating: number, comment: string) {
  return api.post<{ rating: number }>(path(id) + "/reviews", { work_id: workId, rating, comment });
}



export type DirectoryInspector = User & {
  directoryStatus?: InspectorAvailabilityStatus | null;
  userId?: string;
};

/** Prefer the canonical user id so two inspectors who share a name stay distinct. */
export function directoryInspectorId(profile: Pick<ProviderProfile, "id" | "user_id">): string {
  return (profile.user_id || profile.id || "").trim();
}

export async function listInspectors(): Promise<DirectoryInspector[]> {
  const rows = await api.get<ProviderProfile[]>("/api/v1/profiles/inspectors");
  return rows.map<DirectoryInspector>(p => {
    const id = directoryInspectorId(p);
    return {
      id, userId: id, role: "inspector", firstName: p.first_name ?? "", lastName: p.last_name ?? "",
      displayName: p.display_name, avatar: p.avatar_url ?? "", city: p.city ?? "",
      area: p.area ?? "", bio: p.bio ?? "", email: "", phone: "", accountStatus: "active",
      verificationStatus: p.identity_verified ? "verified" : "unverified",
      fanectoVerified: p.fanecto_verified, joinedAt: p.created_at,
      completedInspections: p.completed, rating: p.rating ?? undefined, reviewCount: p.review_count,
      serviceAreas: p.service_areas ?? [], directoryStatus: p.availability_status,
      feeRangeMin: p.inspector_fee_min ?? undefined, feeRangeMax: p.inspector_fee_max ?? undefined,
    };
  }).filter((row) => row.id);
}
