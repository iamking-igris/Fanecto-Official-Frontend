import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  clearRecentSearches,
  flattenSearchResults,
  highlightMatch,
  INITIAL_PALETTE,
  mapAdminSearch,
  paletteReducer,
  pushRecentSearch,
  readRecentSearches,
  searchResultHref,
} from "./admin-search.ts";

function memory() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
}

describe("admin search mapping", () => {
  it("maps grouped results and fills missing hrefs", () => {
    const row = mapAdminSearch({
      q: "ada",
      total: 2,
      groups: [
        {
          type: "user",
          label: "People",
          items: [{ id: "u1", title: "Ada Okoro", subtitle: "ada@example.com · Student", badge: "Active" }],
        },
        { type: "inspection", label: "Inspections", items: [] },
        {
          type: "payment",
          items: [{ id: "p1", title: "₦150,000 rent from Ada O.", href: "/admin/payments?id=p1" }],
        },
      ],
    });
    assert.equal(row.q, "ada");
    assert.equal(row.total, 2);
    assert.equal(row.groups.length, 2);
    assert.equal(row.groups[0]?.items[0]?.href, "/admin/users/u1");
    assert.equal(row.groups[1]?.label, "Payments");
    assert.equal(flattenSearchResults(row.groups).length, 2);
  });

  it("never throws on missing fields", () => {
    const row = mapAdminSearch(null);
    assert.equal(row.total, 0);
    assert.deepEqual(row.groups, []);
  });
});

describe("search href builders", () => {
  it("builds the contract routes", () => {
    assert.equal(searchResultHref("user", "u1"), "/admin/users/u1");
    assert.equal(searchResultHref("property", "pr1"), "/admin/properties?id=pr1");
    assert.equal(searchResultHref("payment", "pay1"), "/admin/payments?id=pay1");
    assert.equal(searchResultHref("support", "t1"), "/admin/support?ticket=t1");
    assert.equal(searchResultHref("dispute", "d1"), "/admin/disputes/d1");
    assert.equal(searchResultHref("inspection", "i1"), "/admin/inspections?id=i1");
    assert.equal(searchResultHref("agreement", "a1"), "/admin/agreements?id=a1");
  });
});

describe("highlight and keyboard nav", () => {
  it("highlights case-insensitive matches", () => {
    assert.deepEqual(highlightMatch("Ada Okoro", "ada"), [
      { text: "Ada", match: true },
      { text: " Okoro", match: false },
    ]);
  });

  it("moves the active index and wraps", () => {
    let state = paletteReducer(INITIAL_PALETTE, { type: "open" });
    state = paletteReducer(state, { type: "move", delta: 1, count: 3 });
    assert.equal(state.activeIndex, 1);
    state = paletteReducer(state, { type: "move", delta: -2, count: 3 });
    assert.equal(state.activeIndex, 2);
    state = paletteReducer(state, { type: "close" });
    assert.equal(state.open, false);
    assert.equal(state.query, "");
  });
});

describe("recent search storage", () => {
  it("stores unique queries newest first", () => {
    const storage = memory();
    pushRecentSearch("ada", storage);
    pushRecentSearch("lekki", storage);
    pushRecentSearch("Ada", storage);
    assert.deepEqual(readRecentSearches(storage), ["Ada", "lekki"]);
    clearRecentSearches(storage);
    assert.deepEqual(readRecentSearches(storage), []);
  });
});
