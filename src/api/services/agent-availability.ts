import { api } from "../client.ts";
import {
  mapAgentAvailability,
  type AgentAvailabilityForm,
} from "../../lib/fanecto/agent-availability.ts";

const path = "/api/v1/agents/me/availability";

export async function getAgentAvailability(): Promise<AgentAvailabilityForm> {
  return mapAgentAvailability(await api.get<unknown>(path));
}

export async function saveAgentAvailability(input: {
  on: boolean;
  days: Record<string, boolean>;
  notes?: string;
  service_areas?: string[];
}): Promise<AgentAvailabilityForm> {
  return mapAgentAvailability(
    await api.put<unknown>(path, {
      on: input.on,
      days: input.days,
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
      ...(input.service_areas !== undefined ? { service_areas: input.service_areas } : {}),
    }),
  );
}
