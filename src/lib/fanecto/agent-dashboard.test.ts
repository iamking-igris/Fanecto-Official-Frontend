import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { agentLeadMessagesSearch, openAgentLeads } from "./agent-leads.ts";
import type { Conversation } from "./types.ts";

function chat(over: Partial<Conversation> = {}): Conversation {
  return {
    id: "c-1",
    context: "rental",
    title: "Rental chat",
    participantIds: ["agent-1", "student-1"],
    circumventionWarnings: 0,
    restricted: false,
    updatedAt: "2026-12-23T12:00:00Z",
    ...over,
  };
}

describe("agent dashboard leads", () => {
  it("counts only open rental leads", () => {
    const rows = openAgentLeads(
      [
        chat({ id: "open" }),
        chat({ id: "restricted", restricted: true }),
        chat({ id: "agreement", context: "agreement" }),
        chat({ id: "other", participantIds: ["agent-2", "student-1"] }),
      ],
      "agent-1",
    );
    assert.deepEqual(rows.map((row) => row.id), ["open"]);
  });

  it("deep-links Open to /agent/messages?c=", () => {
    assert.deepEqual(agentLeadMessagesSearch("conv-9"), { c: "conv-9" });
    const dashboard = readFileSync(new URL("../../routes/agent/index.tsx", import.meta.url), "utf8");
    const messages = readFileSync(new URL("../../routes/agent/messages.tsx", import.meta.url), "utf8");
    assert.match(dashboard, /agentLeadMessagesSearch/);
    assert.match(dashboard, /openAgentLeads/);
    assert.match(dashboard, /Inspections/);
    assert.match(messages, /initialId=\{c\}/);
    assert.match(messages, /c: z.string\(\)\.optional\(\)/);
  });
});
