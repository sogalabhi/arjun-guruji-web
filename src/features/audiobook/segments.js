// Pure helpers for the read-along view. No browser or React imports, so node --test can load this.
//
// A chapter's timestamps are sentence-level segments: { start, end, role, text, spoken? }.
// Inside a paragraph the narrator pauses ~0.35 s between sentences; between paragraphs
// ~0.8 s; around headings and verses 1.0–1.3 s. A gap of PARA_GAP or more starts a new paragraph.

export const PARA_GAP = 0.7;

const kindOf = (role) => (role === "H" ? "heading" : role === "V" ? "verse" : "para");

// [{ kind: "heading" | "verse" | "para", items: [segmentIndex, ...] }]
export function buildBlocks(segments) {
  const blocks = [];
  let current = null;
  segments.forEach((s, i) => {
    const kind = kindOf(s.role);
    const prev = segments[i - 1];
    const gap = prev ? s.start - prev.end : Infinity;
    if (!current || kind !== "para" || current.kind !== "para" || gap >= PARA_GAP) {
      current = { kind, items: [] };
      blocks.push(current);
    }
    current.items.push(i);
  });
  return blocks;
}

// Index of the sentence being read at time t. In the silence between two sentences the
// previous one stays lit, so the highlight never blinks off. -1 before the first one.
export function segmentAt(segments, t) {
  let lo = 0;
  let hi = segments.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (segments[mid].start <= t + 0.04) {
      found = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found;
}

// Verse text uses "|" between lines and "||" at the end: break on the single bars only.
export function verseLines(text) {
  return text
    .split(/(?<!\|)\|(?!\|)/)
    .map((line) => line.trim())
    .filter(Boolean);
}

// Paragraph start times, as fractions of the chapter, for the ticks on the progress bar.
export function paragraphMarks(segments, blocks, duration) {
  if (!(duration > 0)) return [];
  return blocks.slice(1).map((b) => segments[b.items[0]].start / duration);
}
