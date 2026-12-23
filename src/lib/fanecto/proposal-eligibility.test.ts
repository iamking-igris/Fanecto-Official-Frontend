import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import type { ProposalOptions } from "../../api/services/agreements.ts";
import {
  canSubmitProposal,
  parseAgreementCommission,
  proposalBlockReason,
} from "./proposal-eligibility.ts";

function options(over: Partial<ProposalOptions> = {}): ProposalOptions {
  return {
    property_id: null,
    agent_id: null,
    conversation_id: null,
    defaults: {
      commission: 10,
      responsibilities: "Manage tenant enquiries, viewings, and listing updates.",
    },
    property: null,
    agent: null,
    agreement: null,
    can_propose: false,
    properties: [
      {
        id: "p-kush",
        title: "Kush apartment",
        status: "published",
        can_propose_agreement: true,
      },
    ],
    agents: [
      {
        id: "agent-1",
        role: "agent",
        displayName: "Adebayo Kerimot",
        avatarUrl: null,
        identityVerified: true,
        fanectoVerified: true,
        eligible: true,
      },
    ],
    ...over,
  };
}

describe("propose management agreement modal", () => {
  it("enables Send proposal after listing, agent, commission 5, and responsibilities are filled", () => {
    const input = {
      propertyId: "p-kush",
      agentId: "agent-1",
      commission: "5",
      responsibilities: "Manage tenant enquiries, viewings, and listing updates.",
      options: options({ can_propose: false }),
    };
    assert.equal(parseAgreementCommission("5"), 5);
    assert.equal(proposalBlockReason(input), null);
    assert.equal(canSubmitProposal(input), true);
  });

  it("does not stay stuck on an initial can_propose false from an unscoped options load", () => {
    assert.equal(
      canSubmitProposal({
        propertyId: "p-kush",
        agentId: "agent-1",
        commission: "5",
        responsibilities: "Manage tenant enquiries, viewings, and listing updates.",
        options: options({ can_propose: false, property_id: null, agent_id: null }),
      }),
      true,
    );
  });

  it("shows a clear reason when the selected pair cannot be proposed", () => {
    const reason = proposalBlockReason({
      propertyId: "p-kush",
      agentId: "agent-1",
      commission: "5",
      responsibilities: "Manage tenant enquiries, viewings, and listing updates.",
      options: options({
        can_propose: false,
        property_id: "p-kush",
        agent_id: "agent-1",
        agreement: { id: "ag-1", status: "active", commission: 10, agent_id: "agent-1" },
      }),
    });
    assert.match(reason ?? "", /already has an active agreement/);
  });

  it("rejects commission outside 0–99", () => {
    assert.equal(parseAgreementCommission("100"), null);
    assert.equal(parseAgreementCommission("5.5"), null);
    assert.equal(parseAgreementCommission("0"), 0);
  });

  it("refetches proposal-options for the selected listing and agent", () => {
    const dialog = readFileSync(
      new URL("../../components/fanecto/propose-agreement-dialog.tsx", import.meta.url),
      "utf8",
    );
    assert.match(dialog, /property_id: property \|\| undefined/);
    assert.match(dialog, /agent_id: \(isAgent \? user\?\.id : agent\) \|\| undefined/);
    assert.match(dialog, /landlord_id: landlord \|\| undefined/);
    assert.match(dialog, /canSubmitProposal/);
    assert.match(dialog, /proposalBlockReason/);
    assert.doesNotMatch(dialog, /options\?\.can_propose !== false/);
  });
});
