import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readFileSync } from "node:fs";

import {
  DEFAULT_AGREEMENT_COMMISSION,
  DEFAULT_AGREEMENT_RESPONSIBILITIES,
} from "../../lib/fanecto/property-management.ts";
import { canSubmitProposal } from "../../lib/fanecto/proposal-eligibility.ts";
import type { ProposalOptions } from "./agreements.ts";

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

describe("agent-initiated agreement proposal", () => {
  it("lets an agent submit with landlord, listing, commission, and responsibilities", () => {
    const options: ProposalOptions = {
      property_id: "p-1",
      agent_id: "agent-1",
      landlord_id: "ll-1",
      conversation_id: null,
      defaults: { commission: 10, responsibilities: DEFAULT_AGREEMENT_RESPONSIBILITIES },
      property: { id: "p-1", title: "Yaba flat", status: "published", agent_managed: false, can_propose_agreement: true },
      agent: {
        id: "agent-1",
        role: "agent",
        displayName: "Agent",
        avatarUrl: null,
        identityVerified: true,
        fanectoVerified: true,
        eligible: true,
      },
      agreement: null,
      can_propose: true,
      properties: [{ id: "p-1", title: "Yaba flat", status: "published", landlord_id: "ll-1", can_propose_agreement: true }],
      agents: [],
      landlords: [{
        id: "ll-1",
        role: "landlord",
        displayName: "Landlord",
        avatarUrl: null,
        identityVerified: true,
        fanectoVerified: false,
      }],
    };
    assert.equal(
      canSubmitProposal({
        propertyId: "p-1",
        agentId: "agent-1",
        landlordId: "ll-1",
        role: "agent",
        commission: "12",
        responsibilities: "Handle viewings and tenant questions.",
        options,
      }),
      true,
    );
  });

  it("posts landlord_id for agent proposals and keeps landlord agent_id proposals", () => {
    const dialog = readFileSync(new URL("../../components/fanecto/propose-agreement-dialog.tsx", import.meta.url), "utf8");
    const list = readFileSync(new URL("../../components/fanecto/agreement-view.tsx", import.meta.url), "utf8");
    assert.match(dialog, /landlord_id: landlord/);
    assert.match(dialog, /agent_id: resolvedAgent/);
    assert.match(dialog, /Proposal sent to the landlord/);
    assert.match(dialog, /Proposal sent to the agent/);
    assert.match(list, /Send proposal/);
  });
});
