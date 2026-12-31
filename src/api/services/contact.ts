import { api } from "../client.ts";

export interface ContactInput {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export interface ContactEnquiry extends ContactInput {
  id: string;
  status: "new" | "replied";
  created_at: string;
}

export interface ContactReply {
  id: string;
  actor_id: string;
  body: string;
  status: "sending" | "sent" | "failed" | "unknown";
  created_at: string;
  sent_at: string | null;
}

export interface ContactDetail extends ContactEnquiry {
  replies: ContactReply[];
}

export type ContactFilter = "all" | "new" | "replied";

export function submitContact(input: ContactInput) {
  return api.post<{ ok: boolean }>("/api/v1/contact", input, { auth: false });
}

export function listContact(status: ContactFilter, q: string, page: number) {
  return api.get<{ items: ContactEnquiry[]; total: number; email_ready: boolean }>(
    "/api/v1/admin/contact", { query: { status, q, page } },
  );
}

export function getContact(id: string) {
  return api.get<ContactDetail>("/api/v1/admin/contact/" + encodeURIComponent(id));
}

export function sendContactReply(id: string, requestId: string, body: string) {
  return api.post<ContactReply>("/api/v1/admin/contact/" + encodeURIComponent(id) + "/reply",
    { request_id: requestId, body }, { timeoutMs: 25000 });
}
