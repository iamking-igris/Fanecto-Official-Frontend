import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { agentLeadMessagesSearch, openAgentLeads, agentPipeline, leadPeer } from "./agent-leads.ts";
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
    assert.match(dashboard, /AgentPipelineCard/);
    assert.match(dashboard, /agentPipeline/);
    assert.match(dashboard, /Inspections/);
    assert.match(messages, /initialId=\{c\}/);
    assert.match(messages, /c: z.string\(\)\.optional\(\)/);
  });
});

it("includes agreements and standalone chats without counting linked conversations twice", () => {
  const agreement = { id: "a1", agent_id: "agent-1", landlord_id: "landlord", landlord_name: "Owner", agent_name: "Agent", property_id: "p1", property_title: "Home", proposer_id: "landlord", version: 1, status: "pending" as const, commission: 5, responsibilities: "", conversation_id: "linked", history: [] };
  const items = agentPipeline([chat(), chat({id: "linked", context: "agreement", agreementId: "a1"}), chat({id: "pitch", context: "agreement"}), chat({id: "blocked", restricted: true})], [agreement, {...agreement, id:"other", agent_id:"different"}], "agent-1");
  assert.equal(items.length, 3);
  assert.equal(items.filter(i => i.kind === "agreement").length, 1);
  assert.equal(items.find(i => i.kind === "agreement")?.conversation?.id, "linked");
  assert.equal(leadPeer(chat({participantNames: {"student-1": "Student Name"}}), "agent-1").name, "Student Name");
});
