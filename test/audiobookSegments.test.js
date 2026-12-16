import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildBlocks, segmentAt, verseLines } from "../src/features/audiobook/segments.js";

const seg = (start, end, role = "N") => ({ start, end, role, text: "x" });

test("segmentAt keeps the previous sentence lit in the pause between two", () => {
  const s = [seg(0, 2), seg(2.35, 4), seg(5, 6)];
  assert.equal(segmentAt(s, -1), -1);
  assert.equal(segmentAt(s, 0), 0);
  assert.equal(segmentAt(s, 2.2), 0);
  assert.equal(segmentAt(s, 2.35), 1);
  assert.equal(segmentAt(s, 4.6), 1);
  assert.equal(segmentAt(s, 99), 2);
});

test("buildBlocks splits paragraphs on the longer pause and gives headings and verses their own block", () => {
  const s = [seg(0, 1, "H"), seg(2.2, 3), seg(3.35, 4, "G"), seg(4.8, 5), seg(6.2, 7, "V"), seg(8.2, 9)];
  assert.deepEqual(
    buildBlocks(s).map((b) => [b.kind, b.items]),
    [["heading", [0]], ["para", [1, 2]], ["para", [3]], ["verse", [4]], ["para", [5]]],
  );
});

test("verseLines breaks on single bars and keeps the closing double bar", () => {
  assert.deepEqual(verseLines("ಅ | ಆ | ಇ | ಈ ||"), ["ಅ", "ಆ", "ಇ", "ಈ ||"]);
  assert.deepEqual(verseLines("| ನಮಾಮಿ |"), ["ನಮಾಮಿ"]);
});

test("Gurudaari chapter 8 groups into the book's three paragraphs plus heading and closing lines", () => {
  const { segments } = JSON.parse(readFileSync(new URL("../src/features/audiobook/gurudaari/chap8.json", import.meta.url)));
  const kinds = buildBlocks(segments).map((b) => b.kind);
  assert.deepEqual(kinds, ["heading", "para", "para", "para", "para", "para"]);
});
