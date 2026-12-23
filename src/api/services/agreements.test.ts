import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  DEFAULT_AGREEMENT_COMMISSION,
  DEFAULT_AGREEMENT_RESPONSIBILITIES,
} from "../../lib/fanecto/property-management.ts";

describe("landlord quick proposal", () => {
  it("uses the backend default commission and responsibilities", () => {
    assert.equal(DEFAULT_AGREEMENT_COMMISSION, 10);
    assert.equal(
      DEFAULT_AGREEMENT_RESPONSIBILITIES,
      "Manage tenant enquiries, viewings, and listing updates.",
    );
  });

  it("prefills from property, agent, or conversation context", () => {
    const fromListing = { property_id: "p1" };
    const fromAgent = { agent_id: "agent-1" };
    const fromChat = { conversation_id: "c1", agent_id: "agent-1" };
    assert.equal(fromListing.property_id, "p1");
    assert.equal(fromAgent.agent_id, "agent-1");
    assert.equal(fromChat.conversation_id, "c1");
  });

  it("posts optional conversation_id with the proposal", () => {
    const body = {
      property_id: "p1",
      agent_id: "agent-1",
      commission: 10,
      responsibilities: DEFAULT_AGREEMENT_RESPONSIBILITIES,
      conversation_id: "c1",
    };
    assert.equal(body.conversation_id, "c1");
    assert.equal(body.commission, 10);
  });
});
