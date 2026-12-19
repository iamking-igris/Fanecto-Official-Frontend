import { api } from "../client.ts";

export type Incident = {
  id: string;
  source: string;
  reason: string;
  state: string;
  created: string;
  evidence: string;
  appeal: string | null;
  resolution: string | null;
};
export type Standing = {
  id: string;
  name: string;
  flags: number;
  suspensions: number;
  status: string;
  until: string | null;
  cases: Incident[];
};
export const standing = () => api.get<Standing>("/api/v1/messages/standing");
export const queue = (offset: number) =>
  api.get<Standing[]>("/api/v1/admin/rental-safety?offset=" + offset);
export const appeal = (id: string, reason: string) =>
  api.post<Standing>(
    "/api/v1/messages/standing/" + encodeURIComponent(id) + "/appeal",
    { reason },
  );
export const decide = (
  id: string,
  action: string,
  reason: string,
  case_id?: string,
) =>
  api.post<Standing>("/api/v1/admin/rental-safety/" + encodeURIComponent(id), {
    action,
    reason,
    case_id,
  });
