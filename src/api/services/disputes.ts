import { api } from "../client.ts";
import {
  mapDisputeDetail,
  mapMineDisputes,
  type DisputeDetail,
  type DisputeListItem,
} from "../../lib/fanecto/disputes.ts";

/** POST /api/v1/disputes */
export function createDispute(body: Record<string, unknown>): Promise<DisputeDetail> {
  return api.post<unknown>("/api/v1/disputes", body).then((raw) => mapDisputeDetail(raw, false));
}

/** GET /api/v1/disputes/mine */
export function listMyDisputes(): Promise<DisputeListItem[]> {
  return api.get<unknown>("/api/v1/disputes/mine").then(mapMineDisputes);
}

/** GET /api/v1/disputes/{id} */
export function getMyDispute(id: string): Promise<DisputeDetail> {
  return api
    .get<unknown>("/api/v1/disputes/" + encodeURIComponent(id))
    .then((raw) => mapDisputeDetail(raw, false));
}

/** POST /api/v1/disputes/{id}/messages */
export function sendDisputeMessage(
  id: string,
  body: string,
  evidence?: string[],
): Promise<DisputeDetail> {
  return api
    .post<unknown>("/api/v1/disputes/" + encodeURIComponent(id) + "/messages", {
      body,
      ...(evidence?.length ? { evidence } : {}),
    })
    .then((raw) => mapDisputeDetail(raw, false));
}
