import { api } from "../client";
import { uploadFile } from "./uploads";

export type TrustStatus = "pending" | "approved" | "rejected" | "needs_info" | "revoked";
export interface TrustReview {
  id: string;
  role: string;
  scope: string;
  status: TrustStatus;
  revision: number;
  reason: string | null;
  submitted_at: string;
  reviewed_at: string | null;
  business_registered: boolean | null;
  documents: string[];
  training_confirmed: boolean;
}
export interface TrustState {
  role: string;
  identity_approved: boolean;
  reviews: TrustReview[];
  properties: { id: string; title: string; status: string }[];
}
export interface QueueEntry {
  review: TrustReview;
  user_id: string;
  name: string;
  email: string;
  property_title: string | null;
}
export const documentLabels: Record<string, string> = {
  nin_evidence: "NIN identity evidence",
  cac_evidence: "CAC registration certificate",
  basic_identity: "Student ID or admission / equivalent ID",
  ownership_evidence: "Property ownership or authority evidence",
  authority_evidence: "Property-specific written authorisation",
};
export const trustStatusLabels: Record<TrustStatus, string> = {
  pending: "Under review",
  approved: "Approved",
  rejected: "Rejected",
  needs_info: "More information needed",
  revoked: "Approval withdrawn",
};

export const trustApi = {
  mine: () => api.get<TrustState>("/api/v1/trust/me"),
  async submit(scope: string, businessRegistered: boolean | null, files: Record<string, File>) {
    const documents = [];
    for (const [kind, file] of Object.entries(files)) {
      if (file.size <= 0 || file.size > 20 * 1024 * 1024) throw new Error("Choose documents up to 20 MB.");
      const uploaded = await uploadFile(file, "id_document");
      documents.push({ kind, key: uploaded.object_key });
    }
    return api.post<TrustReview>("/api/v1/trust/submissions", {
      property_id: scope === "identity" ? null : scope,
      business_registered: businessRegistered,
      documents,
      acknowledged: true,
      adult_confirmed: true,
    });
  },
  queue: (status: string, offset: number) => api.get<QueueEntry[]>("/api/v1/trust/admin/queue", { query: { status, offset } }),
  document: (reviewId: string, kind: string) => api.get<{ url: string }>(`/api/v1/trust/admin/${reviewId}/document/${kind}`),
  decide: (review: TrustReview, action: string, reason: string, trainingConfirmed: boolean) =>
    api.post<TrustReview>(`/api/v1/trust/admin/${review.id}/decision`, {
      action, revision: review.revision, reason, training_confirmed: trainingConfirmed, evidence_confirmed: action === "approve",
    }),
};
