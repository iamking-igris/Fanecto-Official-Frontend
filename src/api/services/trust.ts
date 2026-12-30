import { api, upload } from "../client.ts";
import { apiBaseUrl } from "../config.ts";
import { isApiError } from "../errors.ts";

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

export const verificationAccept = "application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp";
export const verificationLimit = 20 * 1024 * 1024;
const mimeByExtension: Record<string, string> = { pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
export function verificationMime(file: Pick<File, "name" | "size" | "type">): string {
  const mime = file.type.toLowerCase().split(";")[0].trim();
  const resolved = !mime || mime === "application/octet-stream" ? mimeByExtension[file.name.split(".").pop()?.toLowerCase() ?? ""] : mime;
  if (!resolved || !Object.values(mimeByExtension).includes(resolved)) throw new Error("Choose a PDF, JPEG, PNG or WebP document.");
  if (file.size <= 0 || file.size > verificationLimit) throw new Error("Choose a nonempty document of up to 20 MB.");
  return resolved;
}

export function verificationPath(role: string) {
  return role === "landlord" ? "/landlord/verification" : role === "agent" ? "/agent/verification" : role === "admin" ? "/admin/verification" : "/settings/verification";
}

export function trustError(error: unknown, stage: "upload" | "submit" | "load" | "review") {
  if (isApiError(error)) {
    if (error.kind === "network" || error.kind === "timeout") return stage === "upload"
      ? "The private document upload did not finish. Check your connection and retry."
      : stage === "submit" ? "We could not confirm your submission. Refresh your verification status before trying again." : "Could not reach the verification service. Please retry.";
    if (error.kind === "server") return stage === "upload" ? "Private document storage is temporarily unavailable. Please retry or contact support." : "The verification service is temporarily unavailable. Please try again or contact support.";
    if (error.kind === "not_found") return "The verification service or document is not available yet. Refresh and try again.";
  }
  return error instanceof Error ? error.message : "Unable to complete the verification request. Please try again.";
}

interface SubmitOptions {
  acknowledged: boolean;
  adultConfirmed: boolean;
  onProgress?: (message: string) => void;
  staged?: Map<File, string>;
}

export const trustApi = {
  mine: () => api.get<TrustState>("/api/v1/trust/me"),
  async submit(scope: string, businessRegistered: boolean | null, files: Record<string, File>, options: SubmitOptions) {
    if (!options.acknowledged || !options.adultConfirmed) throw new Error("Complete the consent steps before uploading, or contact support.");
    if (!apiBaseUrl()) throw new Error("The verification service is not configured.");
    const documents = [];
    const entries = Object.entries(files);
    // Validate all files before making any private upload request.
    for (const [, file] of entries) verificationMime(file);
    for (const [index, [kind, file]] of entries.entries()) {
      let key = options.staged?.get(file);
      if (!key) {
        options.onProgress?.(`Uploading document ${index + 1} of ${entries.length}…`);
        try {
          const result = await upload<{ object_key: string }>({
            url: `${apiBaseUrl()}/api/v1/trust/evidence?acknowledged=true&adult_confirmed=true`, method: "POST",
            bytes: file, headers: { "Content-Type": verificationMime(file) }, auth: true, timeoutMs: 180_000,
          });
          if (!result?.object_key) throw new Error("The server did not confirm the upload.");
          key = result.object_key;
          options.staged?.set(file, key);
        } catch (error) { throw new Error(trustError(error, "upload")); }
      }
      documents.push({ kind, key });
    }
    options.onProgress?.("Submitting for review…");
    try {
      return await api.post<TrustReview>("/api/v1/trust/submissions", {
        property_id: scope === "identity" ? null : scope,
        business_registered: businessRegistered,
        documents,
        acknowledged: options.acknowledged,
        adult_confirmed: options.adultConfirmed,
      }, { timeoutMs: 180_000 });
    } catch (error) {
      if (isApiError(error) && error.kind === "not_found") options.staged?.clear();
      throw new Error(trustError(error, "submit"));
    }
  },
  queue: (status: string, offset: number, role = "all", scope = "all", signal?: AbortSignal) => api.get<QueueEntry[]>("/api/v1/trust/admin/queue", { query: { status, offset, role, scope }, signal }),
  document: (reviewId: string, kind: string) => api.get<{ url: string }>(`/api/v1/trust/admin/${reviewId}/document/${kind}`),
  decide: (review: TrustReview, action: string, reason: string, trainingConfirmed: boolean) =>
    api.post<TrustReview>(`/api/v1/trust/admin/${review.id}/decision`, {
      action, revision: review.revision, reason, training_confirmed: trainingConfirmed, evidence_confirmed: action === "approve",
    }),
};
