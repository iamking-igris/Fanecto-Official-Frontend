import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mapAgentPayoutLedger } from "./agent-payouts.ts";

describe("agent payouts commission ledger", () => {
  it("maps pending payouts, commission rows, and totals", () => {
    const mapped = mapAgentPayoutLedger({
      mode: "test",
      account: null,
      history: [],
      pending_payouts: [
        {
          amount: 10000,
          status: "awaiting_approval",
          reference: "rent-test-1",
          payment_id: "pay-1",
          rental_id: "rent-1",
          property_id: "p-1",
          property_title: "Commission ledger flat",
          created_at: "2026-12-23T12:00:00+00:00",
        },
      ],
      commission_ledger: [
        {
          rental_id: "rent-1",
          payment_id: "pay-1",
          property_id: "p-1",
          property_title: "Commission ledger flat",
          rent_amount: 100000,
          agent_commission: 10000,
          status: "awaiting_approval",
          created_at: "2026-12-23T12:00:00+00:00",
        },
      ],
      total_commission_earned: 10000,
      pending_payout_total: 10000,
      paid_out_total: 0,
    });
    assert.equal(mapped.pending_payouts[0]?.property_title, "Commission ledger flat");
    assert.equal(mapped.pending_payouts[0]?.status, "awaiting_approval");
    assert.equal(mapped.commission_ledger[0]?.agent_commission, 10000);
    assert.equal(mapped.commission_ledger[0]?.rent_amount, 100000);
    assert.equal(mapped.total_commission_earned, 10000);
    assert.equal(mapped.pending_payout_total, 10000);
    assert.equal(mapped.paid_out_total, 0);
  });

  it("returns empty ledger defaults when additive fields are missing", () => {
    const mapped = mapAgentPayoutLedger({ mode: "test", history: [] });
    assert.deepEqual(mapped.pending_payouts, []);
    assert.deepEqual(mapped.commission_ledger, []);
    assert.equal(mapped.total_commission_earned, 0);
  });
});
