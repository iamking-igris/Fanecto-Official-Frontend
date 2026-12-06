/**
 * Support service — the ONLY module that talks to `/api/v1/support/*`.
 *
 * Contract: `src/api/contracts.ts` (support.ticket.create and
 * support.ticket.list are `agreed`; own tickets only — there are no
 * detail/replies/status-transition endpoints).
 */

import { api } from "../client.ts";
import type { SupportTicket } from "@/lib/fanecto/types";

export interface TicketDto {
  id: string;
  category: string;
  subject: string;
  description: string;
  status: string;
  related_ref: string | null;
  user_id: string;
  created_at: string;
}

export interface TicketCreateInput {
  category: string;
  subject: string;
  description: string;
  related_ref?: string;
}

const TICKET_STATUSES: readonly string[] = ["submitted", "in_review", "resolved"];

/** Backend `TicketOut` → frontend `SupportTicket`. */
export function toSupportTicket(dto: TicketDto): SupportTicket {
  return {
    id: dto.id,
    userId: dto.user_id,
    category: dto.category,
    subject: dto.subject,
    description: dto.description,
    relatedRef: dto.related_ref ?? undefined,
    status: (TICKET_STATUSES.includes(dto.status) ? dto.status : "submitted") as SupportTicket["status"],
    createdAt: dto.created_at,
  };
}

/** POST /api/v1/support/tickets — create a ticket for the caller (auth). */
export function createTicket(input: TicketCreateInput): Promise<TicketDto> {
  return api.post<TicketDto>("/api/v1/support/tickets", input);
}

/** GET /api/v1/support/tickets — the caller's own tickets, newest first (auth). */
export function listTickets(): Promise<TicketDto[]> {
  return api.get<TicketDto[]>("/api/v1/support/tickets");
}
