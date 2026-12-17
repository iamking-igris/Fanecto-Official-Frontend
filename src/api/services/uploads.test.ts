import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { apiBaseUrl } from "../config.ts";
import {
  PROPERTY_VIDEO_MAX_BYTES,
  PropertyVideoError,
  assertPropertyVideo,
  isPublicUploadPurpose,
  putHeadersForSlot,
  resolvePropertyVideoContentType,
  resolveUploadedPublicUrl,
  uploadFile,
  uploadNeedsComplete,
} from "./uploads.ts";

describe("property video validation", () => {
  it("accepts mp4, webm, and quicktime, including codec parameters", () => {
    assert.equal(
      resolvePropertyVideoContentType({ name: "tour.mp4", type: "video/mp4" }),
      "video/mp4",
    );
    assert.equal(
      resolvePropertyVideoContentType({
        name: "tour.webm",
        type: "video/webm",
      }),
      "video/webm",
    );
    assert.equal(
      resolvePropertyVideoContentType({
        name: "tour.mov",
        type: "video/quicktime",
      }),
      "video/quicktime",
    );
    assert.equal(
      resolvePropertyVideoContentType({
        name: "tour.mp4",
        type: "video/mp4; codecs=avc1.42E01E",
      }),
      "video/mp4",
    );
    assert.equal(
      assertPropertyVideo({
        name: "tour.mp4",
        type: "video/mp4",
        size: PROPERTY_VIDEO_MAX_BYTES,
      }),
      "video/mp4",
    );
  });

  it("infers the MIME from the extension when the browser leaves file.type empty", () => {
    assert.equal(
      resolvePropertyVideoContentType({ name: "clip.MP4", type: "" }),
      "video/mp4",
    );
    assert.equal(
      resolvePropertyVideoContentType({ name: "clip.webm", type: "" }),
      "video/webm",
    );
    assert.equal(
      resolvePropertyVideoContentType({ name: "phone/clip.MOV", type: "" }),
      "video/quicktime",
    );
    assert.equal(
      resolvePropertyVideoContentType({
        name: "clip.mov",
        type: "application/octet-stream",
      }),
      "video/quicktime",
    );
  });

  it("rejects other formats and empty or oversized files with a friendly message", () => {
    assert.equal(
      resolvePropertyVideoContentType({
        name: "clip.avi",
        type: "video/x-msvideo",
      }),
      null,
    );
    assert.equal(
      resolvePropertyVideoContentType({ name: "clip", type: "" }),
      null,
    );

    assert.throws(
      () =>
        assertPropertyVideo({
          name: "clip.avi",
          type: "video/x-msvideo",
          size: 1024,
        }),
      (err: unknown) => {
        assert.ok(err instanceof PropertyVideoError);
        assert.match(err.message, /MP4, WebM, or MOV/);
        return true;
      },
    );
    assert.throws(
      () =>
        assertPropertyVideo({ name: "empty.mp4", type: "video/mp4", size: 0 }),
      (err: unknown) => {
        assert.ok(err instanceof PropertyVideoError);
        assert.match(err.message, /empty/);
        return true;
      },
    );
    assert.throws(
      () =>
        assertPropertyVideo({
          name: "huge.mp4",
          type: "video/mp4",
          size: PROPERTY_VIDEO_MAX_BYTES + 1,
        }),
      (err: unknown) => {
        assert.ok(err instanceof PropertyVideoError);
        assert.match(err.message, /100 MB/);
        return true;
      },
    );
  });

  it("rejects an oversized video before reserving an upload slot", async () => {
    const file = {
      name: "huge.mp4",
      type: "video/mp4",
      size: PROPERTY_VIDEO_MAX_BYTES + 1,
    } as File;
    await assert.rejects(
      () => uploadFile(file, "property_video"),
      (err: unknown) => {
        assert.ok(err instanceof PropertyVideoError);
        assert.match(err.message, /100 MB/);
        return true;
      },
    );
  });
});

describe("property video public URL", () => {
  it("treats property_video as a public purpose that must be completed", () => {
    assert.equal(isPublicUploadPurpose("property_video"), true);
    assert.equal(uploadNeedsComplete("property_video"), true);
    assert.equal(uploadNeedsComplete("property_image"), true);
    assert.equal(isPublicUploadPurpose("inspection_photo"), false);
    assert.equal(uploadNeedsComplete("avatar"), false);
  });

  it("prefers the completed public URL, then falls back to /api/v1/files/{key}", () => {
    assert.equal(
      resolveUploadedPublicUrl(
        "property_video",
        { object_key: "vids/tour.mp4", public_url: "https://slot.example/a" },
        {
          public_url: "https://cdn.example/tour.mp4",
          url: "https://cdn.example/other",
        },
      ),
      "https://cdn.example/tour.mp4",
    );
    assert.equal(
      resolveUploadedPublicUrl(
        "property_video",
        { object_key: "vids/tour.mp4", public_url: "https://slot.example/a" },
        { public_url: null, url: "https://cdn.example/from-url" },
      ),
      "https://cdn.example/from-url",
    );
    assert.equal(
      resolveUploadedPublicUrl(
        "property_video",
        { object_key: "vids/tour.mp4", public_url: null },
        null,
      ),
      `${apiBaseUrl()}/api/v1/files/vids/tour.mp4`,
    );
    assert.equal(
      resolveUploadedPublicUrl(
        "inspection_photo",
        { object_key: "private/a", public_url: null },
        null,
      ),
      null,
    );
  });

  it("sends only Content-Type when the video slot is on R2", () => {
    assert.deepEqual(
      putHeadersForSlot(
        "r2",
        {
          "Content-Type": "video/mp4",
          "X-Max-Bytes": String(PROPERTY_VIDEO_MAX_BYTES),
        },
        "video/webm",
      ),
      { "Content-Type": "video/mp4" },
    );
  });
});
