// Where the listener stopped in each audiobook chapter, per device.
// Kept apart from data.js so the always-loaded progress saver stays small.
// Shape: { [bookId]: { last: chapterNumber, [chapterNumber]: seconds } }

const KEY = "audiobook-progress";

export function readProgress() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

export function saveProgress(bookId, n, position) {
  try {
    const all = readProgress();
    all[bookId] = { ...(all[bookId] ?? {}), last: n, [n]: Math.floor(position) };
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

// A chapter counts as heard once it is (nearly) finished.
export const isHeard = (position, duration) => duration > 0 && position >= duration * 0.97;
