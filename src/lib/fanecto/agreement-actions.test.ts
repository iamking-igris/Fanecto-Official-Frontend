import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import {
  AGREEMENT_END_BUTTON_CLASS,
  agreementCanEnd,
  agreementEndLabel,
} from "./agreement-actions.ts";

describe("active agreement card actions", () => {
  it("shows End agreement for active agreements and respects can_end", () => {
    assert.equal(agreementCanEnd({ status: "active" }, "landlord"), true);
    assert.equal(agreementCanEnd({ status: "pending" }, "agent"), true);
    assert.equal(agreementCanEnd({ status: "ended" }, "landlord"), false);
    assert.equal(agreementCanEnd({ status: "active", can_end: false }, "landlord"), false);
    assert.equal(agreementCanEnd({ status: "ended", can_end: true }, "landlord"), true);
    assert.equal(agreementCanEnd({ status: "active" }, "admin"), false);
    assert.equal(agreementEndLabel("active"), "End agreement");
    assert.equal(agreementEndLabel("pending"), "Cancel proposal");
  });

  it("renders End agreement as a visible destructive outline button", () => {
    const view = readFileSync(
      new URL("../../components/fanecto/agreement-view.tsx", import.meta.url),
      "utf8",
    );
    assert.match(view, /agreementEndLabel/);
    assert.match(view, /AGREEMENT_END_BUTTON_CLASS/);
    assert.match(view, /variant="outline"/);
    assert.doesNotMatch(view, /variant="ghost"[\s\S]*End agreement/);
    assert.match(AGREEMENT_END_BUTTON_CLASS, /border-destructive/);
    assert.match(AGREEMENT_END_BUTTON_CLASS, /bg-destructive\/10/);
    assert.match(AGREEMENT_END_BUTTON_CLASS, /text-destructive/);
  });
});
