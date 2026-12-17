import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isDirectVideoUrl, isExternalTourLink } from "./property-video.ts";

describe("property walkthrough URLs", () => {
  it("plays uploaded files in a native video element", () => {
    assert.equal(
      isDirectVideoUrl("https://cdn.example/api/v1/files/vids/tour.mp4"),
      true,
    );
    assert.equal(isDirectVideoUrl("https://cdn.example/tour.webm"), true);
    assert.equal(
      isDirectVideoUrl("https://cdn.example/tour.mov?token=1"),
      true,
    );
    assert.equal(
      isDirectVideoUrl("http://127.0.0.1:8000/api/v1/files/vids/tour"),
      true,
    );
    assert.equal(isExternalTourLink("https://cdn.example/tour.mp4"), false);
  });

  it("keeps YouTube and Vimeo as links", () => {
    for (const url of [
      "https://www.youtube.com/watch?v=abc",
      "https://youtu.be/abc",
      "https://m.youtube.com/watch?v=abc",
      "https://www.youtube-nocookie.com/embed/abc",
      "https://vimeo.com/123",
      "https://player.vimeo.com/video/123",
    ]) {
      assert.equal(isExternalTourLink(url), true, url);
      assert.equal(isDirectVideoUrl(url), false, url);
    }
  });

  it("does not treat a lookalike host as a tour page", () => {
    assert.equal(isDirectVideoUrl("https://notyoutube.com/tour.mp4"), true);
    assert.equal(
      isDirectVideoUrl("https://youtube.com.evil.example/tour.mp4"),
      true,
    );
    assert.equal(isDirectVideoUrl(""), false);
    assert.equal(isDirectVideoUrl("not a url"), false);
  });
});
