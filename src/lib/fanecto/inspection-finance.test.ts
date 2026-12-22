import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeInspectionFees as compute,
  inspectionSplit,
  platformFeeAddedToStudentBill,
  quotedItemsTotal,
} from "./inspection-finance.ts";

describe("Inspector-deducted inspection platform fee", () => {
  it("keeps the student total at the quoted fee and pays the inspector 80%", () => {
    const f = compute({ inspectionFee: 10000 });
    assert.equal(f.totalPayable, 10000);
    assert.equal(f.fanectoShare, 2000);
    assert.equal(f.inspectorShare, 8000);
    assert.equal(f.inspectorShare + f.fanectoShare, f.totalPayable);
  });

  it("includes transport in the student total and the 20% split by default", () => {
    const f = compute({ inspectionFee: 20000, transportFee: 5000 });
    assert.equal(f.totalPayable, 25000);
    assert.equal(f.fanectoShare, 5000);
    assert.equal(f.inspectorShare, 20000);
  });

  it("rounds the deducted fee once", () => {
    const f = compute({ inspectionFee: 15003 });
    assert.equal(f.fanectoShare, 3001);
    assert.equal(f.inspectorShare, 12002);
    assert.equal(f.totalPayable, 15003);
    assert.equal(f.inspectorShare + f.fanectoShare, f.totalPayable);
  });

  it("inspectionSplit returns the deducted Fanecto share and inspector net", () => {
    assert.deepEqual(inspectionSplit(10000), { fanecto: 2000, inspector: 8000 });
  });

  it("detects legacy quotes that added the fee to the student bill", () => {
    assert.equal(quotedItemsTotal({ inspectionFee: 10000 }), 10000);
    assert.equal(
      platformFeeAddedToStudentBill({
        totalPayable: 12000,
        inspectionFee: 10000,
        transportFee: 0,
        otherFee: 0,
      }),
      true,
    );
    assert.equal(
      platformFeeAddedToStudentBill({
        totalPayable: 10000,
        inspectionFee: 10000,
        transportFee: 0,
        otherFee: 0,
      }),
      false,
    );
  });
});
