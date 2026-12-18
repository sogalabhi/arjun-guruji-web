import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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

test("getGallery reads the list and fails on a bad response", async () => {
  const ok = async () => ({ ok: true, json: async () => ({ photos: [{ full: "/a.webp" }] }) });
  assert.equal((await getGallery(ok)).length, 1);
  await assert.rejects(getGallery(async () => ({ ok: false, status: 404 })), /404/);
});

test("the shipped gallery.json is valid and every file exists", () => {
  const photos = parseGallery(JSON.parse(readFileSync("public/gallery.json", "utf8")));
  assert.ok(photos.length > 0);
  for (const p of photos) for (const path of [p.full, p.thumb]) assert.ok(readFileSync(`public${path}`).length > 0, path);
  for (const p of photos) assert.ok(p.width > 0 && p.height > 0);
});
