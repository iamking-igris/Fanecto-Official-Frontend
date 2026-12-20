import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { computeInspectionFees as compute } from "./inspection-finance.ts";

describe("Student-paid inspection surcharge", () => {
  it("adds the fee without reducing the inspector's quote", () => {
    const f = compute({inspectionFee: 10000});
    assert.equal(f.totalPayable, 12000);
    assert.equal(f.inspectorShare, 10000);
    assert.equal(f.fanectoShare, 2000);
  });
  it("includes transport by default", () => {
    const f = compute({inspectionFee: 20000, transportFee: 5000});
    assert.equal(f.totalPayable, 30000);
    assert.equal(f.inspectorShare, 25000);
  });
  it("rounds the fee once", () => {
    const f = compute({inspectionFee: 15003});
    assert.equal(f.totalPayable, 18004);
    assert.equal(f.inspectorShare + f.fanectoShare, f.totalPayable);
  });
});
