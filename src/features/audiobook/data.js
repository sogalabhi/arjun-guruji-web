// Audiobook catalogue: Gurudaari. Chapter list and sentence timestamps are bundled
// (each chapter's JSON loads on demand); the MP3s are in Firebase Storage under
// Audiobooks/gurudaari/. Set VITE_AUDIOBOOK_BASE (e.g. /gurudaari-audio/ in
// .env.development.local) to play local copies instead.
import index from "./gurudaari/index.json";
import { isHeard, readProgress, saveProgress } from "./progress";

export { isHeard, readProgress, saveProgress };

const files = import.meta.glob("./gurudaari/chap*.json");

const STORAGE = "https://firebasestorage.googleapis.com/v0/b/arjun-guruji-app.appspot.com/o/";
const LOCAL_BASE = import.meta.env.VITE_AUDIOBOOK_BASE;
const audioUrlFor = (bookId, file) =>
  LOCAL_BASE ? `${LOCAL_BASE}${file}` : `${STORAGE}${encodeURIComponent(`Audiobooks/${bookId}/${file}`)}?alt=media`;

const ID = "gurudaari";
const COVER =
  "https://firebasestorage.googleapis.com/v0/b/arjun-guruji-app.appspot.com/o/Books%2Fimages%2Fbookgurudaari.jpg?alt=media&token=efa44a7c-6cea-42b2-9b1e-4d398c156955";

export const audiobookPath = (book) => `/audiobooks/${book.id}`;
export const listenPath = (book, n, t) => `${audiobookPath(book)}/${n}${t ? `?t=${Math.floor(t)}` : ""}`;

const chapters = index.chapters.map((c) => ({
  n: c.chapter,
  title: c.title,
  duration: c.duration,
  audioUrl: audioUrlFor(ID, c.audio),
  file: c.timestamps,
}));

export const GURUDAARI = {
  id: ID,
  // The same book in Books: its chapter n is audio chapter n - 1 (the audio starts at 0, ಪೀಠಿಕೆ).
  bookId: "1. gurudaari",
  title: index.book,
  subtitle: "ಶ್ರೀ ಅರ್ಜುನ ಗುರೂಜಿಯವರ ಚರಿತ್ರೆ",
  imageUrl: COVER,
  chapters,
  // The whole book as one queue for the site-wide player. One stable array, so the player
  // can tell it is the same queue.
  tracks: chapters.map((c) => ({
    id: `ch${c.n}`,
    categoryId: `audiobook:${ID}`,
    kind: "audiobook",
    bookId: ID,
    n: c.n,
    title: c.title,
    category: `${index.book} · ಅಧ್ಯಾಯ ${c.n}`,
    imageUrl: COVER,
    audioUrl: c.audioUrl,
    duration: c.duration,
    href: `/audiobooks/${ID}/${c.n}`,
  })),
};

export const AUDIOBOOKS = [GURUDAARI];

export const totalDuration = (book) => book.chapters.reduce((sum, c) => sum + c.duration, 0);

// Book chapter (1-based) for an audio chapter, or null when the chapter is audio-only.
export const bookChapterFor = (n) => (n + 1 <= 37 ? n + 1 : null);
export const audioChapterFor = (bookChapter) => bookChapter - 1;

export async function loadChapter(n) {
  const meta = GURUDAARI.chapters.find((c) => c.n === n);
  const load = meta && files[`./gurudaari/${meta.file}`];
  if (!load) return null;
  const json = (await load()).default;
  return { ...meta, segments: json.segments };
}

// "4 h 22 min" style lengths for lists.
export function lengthLabel(seconds) {
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}
