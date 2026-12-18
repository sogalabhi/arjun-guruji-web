import { test } from "node:test";
import assert from "node:assert/strict";
import { getGallery, parseGallery } from "../src/data/gallery.js";

test("parseGallery maps entries and fills in defaults", () => {
  const photos = parseGallery({ photos: [{ full: "/gallery/1.webp", thumb: "/gallery/1-thumb.webp", width: 800.4, height: 600, caption: " Darshan " }, { full: "/gallery/2.webp" }] });
  assert.deepEqual(photos[0], { full: "/gallery/1.webp", thumb: "/gallery/1-thumb.webp", width: 800, height: 600, caption: "Darshan" });
  assert.deepEqual(photos[1], { full: "/gallery/2.webp", thumb: "/gallery/2.webp", width: 0, height: 0, caption: "" });
});

test("parseGallery skips entries without a full photo and bad sizes", () => {
  const photos = parseGallery({ photos: [null, {}, { full: "" }, { full: 3 }, { full: "/a.webp", width: -4, height: "x" }] });
  assert.deepEqual(photos, [{ full: "/a.webp", thumb: "/a.webp", width: 0, height: 0, caption: "" }]);
});

test("parseGallery rejects documents of the wrong shape", () => {
  for (const bad of [null, [], "x", {}, { photos: "no" }]) assert.throws(() => parseGallery(bad));
  assert.deepEqual(parseGallery({ photos: [] }), []);
});

test("getGallery reads the documents in order and fails when loading fails", async () => {
  const photos = await getGallery(async () => [{ full: "https://x/b.webp", order: 2 }, { full: "https://x/a.webp", order: 1 }, { full: "https://x/c.webp" }]);
  assert.deepEqual(photos.map((p) => p.full), ["https://x/c.webp", "https://x/a.webp", "https://x/b.webp"]);
  await assert.rejects(getGallery(async () => { throw new Error("offline"); }), /offline/);
});
