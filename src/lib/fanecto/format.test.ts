import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatPlace } from "./place.ts";

describe("formatPlace", () => {
  it("joins only parts that have text", () => {
    assert.equal(formatPlace("Yaba", "Lagos"), "Yaba, Lagos");
    assert.equal(formatPlace("Yaba", ""), "Yaba");
    assert.equal(formatPlace("", "Lagos"), "Lagos");
    assert.equal(formatPlace("  Yaba  ", "  Lagos "), "Yaba, Lagos");
  });

  it("drops null, undefined, and whitespace so labels can fall back", () => {
    assert.equal(formatPlace(null, undefined, "   "), "");
    assert.equal(formatPlace(undefined, "Lagos") || "Not set", "Lagos");
    assert.equal(formatPlace("", null) || "Not set", "Not set");
  });
});
