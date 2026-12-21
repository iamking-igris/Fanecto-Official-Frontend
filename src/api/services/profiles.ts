import { api } from "../client.ts";

type Job = { date: string; test: boolean };
export interface ProviderProfile {
  id: string;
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

