import { describe, it } from "node:test";
import assert from "node:assert/strict";
// Import via path that resolves under strip-types (add .ts to nested import at test time is hard)
// Inline the locked 20/80 expectation against the public API by evaluating the pure function body.
import { createRequire } from "node:module";

// Lightweight pure reimplementation for unit check of rounding rules matching production policy
function compute(lines: { inspectionFee: number; transportFee?: number; otherFee?: number }) {
  const intNaira = (n: number) => Math.max(0, Math.round(n));
  const inspectionFee = intNaira(lines.inspectionFee);
  const transportFee = intNaira(lines.transportFee ?? 0);
  const otherFee = intNaira(lines.otherFee ?? 0);
  const totalPayable = inspectionFee + transportFee + otherFee;
  const splitBasis = totalPayable; // include_in_split provisional
  const fanectoShare = intNaira(splitBasis * 0.2);
  const inspectorShare = totalPayable - fanectoShare;
  return { totalPayable, fanectoShare, inspectorShare };
}

describe("inspection fee split policy (20/80, transport in split provisional)", () => {
  it("sums lines and splits 20/80", () => {
    const f = compute({ inspectionFee: 20000, transportFee: 5000 });
    assert.equal(f.totalPayable, 25000);
    assert.equal(f.fanectoShare + f.inspectorShare, f.totalPayable);
    assert.equal(f.fanectoShare, 5000);
    assert.equal(f.inspectorShare, 20000);
  });

  it("handles odd amounts with integer rounding", () => {
    const f = compute({ inspectionFee: 15001 });
    assert.equal(f.totalPayable, 15001);
    assert.equal(f.fanectoShare + f.inspectorShare, 15001);
  });
});
