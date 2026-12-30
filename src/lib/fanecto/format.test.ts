import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatPlace } from "./place.ts";
import { listingCoverPhoto, listingImageSrcSet, listingImageUrl } from "./listing-image.ts";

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

describe("listing image variants", () => {
  it("uses resized URLs when present and the original URL otherwise", () => {
    const photo = {
      url: "https://cdn.example/full.jpg",
      thumbUrl: "https://cdn.example/thumb.webp",
      mediumUrl: "https://cdn.example/medium.webp",
    };
    assert.equal(listingImageUrl(photo, "thumb"), "https://cdn.example/thumb.webp");
    assert.equal(listingImageUrl(photo, "medium"), "https://cdn.example/medium.webp");
    assert.equal(listingImageUrl({ url: photo.url, thumbUrl: null, mediumUrl: null }, "thumb"), photo.url);
    assert.equal(listingImageUrl({ url: photo.url }, "medium"), photo.url);
    assert.equal(
      listingImageUrl(
        listingCoverPhoto({
          photos: [{ url: photo.url, isCover: true, thumbUrl: photo.thumbUrl, mediumUrl: photo.mediumUrl }],
        }),
        "thumb",
      ),
      photo.thumbUrl,
    );
    assert.equal(listingImageUrl(listingCoverPhoto({ images: [photo.url] }), "medium"), photo.url);
  });

  it("builds srcset only when a resized variant exists", () => {
    assert.equal(listingImageSrcSet({ url: "https://cdn.example/full.jpg" }), undefined);
    assert.equal(
      listingImageSrcSet({
        url: "https://cdn.example/full.jpg",
        thumbUrl: "https://cdn.example/thumb.webp",
        mediumUrl: "https://cdn.example/medium.webp",
      }),
      "https://cdn.example/thumb.webp 480w, https://cdn.example/medium.webp 1280w, https://cdn.example/full.jpg 1920w",
    );
  });
});

import { compareText, compareTimestamps } from "./safe-order.ts";
it("sorts real dates chronologically and leaves absent/malformed dates last", () => {
  const values = [undefined, "2026-12-29T12:00:00+01:00", null, "invalid", "2026-12-29T10:30:00Z", "2026-12-29T10:45:00Z"];
  assert.deepEqual([...values].sort((a,b)=>compareTimestamps(a,b)), [
    "2026-12-29T10:30:00Z", "2026-12-29T10:45:00Z", "2026-12-29T12:00:00+01:00", null, "invalid", undefined,
  ]);
  assert.deepEqual([...values].sort((a,b)=>compareTimestamps(a,b,"desc")).slice(0,3), [
    "2026-12-29T12:00:00+01:00", "2026-12-29T10:45:00Z", "2026-12-29T10:30:00Z",
  ]);
  assert.deepEqual(["12:00", "", "08:00", null].sort(compareText), ["08:00", "12:00", "", null]);
});
