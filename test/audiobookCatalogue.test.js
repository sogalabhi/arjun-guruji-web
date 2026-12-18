import test from "node:test";
import assert from "node:assert/strict";
import { cwd } from "node:process";
import { buildAudiobookFiles } from "../tools/audiobooks/catalogue.mjs";

test("publishes the audiobook list and every chapter's timings for the app", () => {
  const files = buildAudiobookFiles(cwd());
  const { books } = JSON.parse(files["audiobooks/index.json"]);
  const gurudaari = books.find((b) => b.id === "gurudaari");
  assert.equal(gurudaari.title, "ಗುರುದಾರಿ");
  assert.equal(gurudaari.chapters.length, 38);
  assert.equal(gurudaari.writtenBook, "ಗುರುದಾರಿ");
  assert.equal(gurudaari.bookChapterOffset, 1);
  assert.equal(gurudaari.lastBookChapter, 37);
  assert.match(gurudaari.cover, /^https:\/\//);
  for (const c of gurudaari.chapters) {
    const timing = JSON.parse(files[`audiobooks/gurudaari/${c.timestamps}`]);
    assert.ok(timing.segments.length > 0, c.timestamps);
    assert.ok(c.duration > 0 && c.audio.endsWith(".mp3"));
  }
});
