// Audiobook catalogue: Gurudaari. Chapter list and sentence timestamps are bundled
// (each chapter's JSON loads on demand); the MP3s are in Firebase Storage under
// Audiobooks/gurudaari/. Set VITE_AUDIOBOOK_BASE (e.g. /gurudaari-audio/ in
// .env.development.local) to play local copies instead.
import index from "./gurudaari/index.json";
import books from "./books.json";
import { isHeard, readProgress, saveProgress } from "./progress";

export { isHeard, readProgress, saveProgress };

const files = import.meta.glob("./gurudaari/chap*.json");

const STORAGE = "https://firebasestorage.googleapis.com/v0/b/arjun-guruji-app.appspot.com/o/";
const LOCAL_BASE = import.meta.env.VITE_AUDIOBOOK_BASE;
const audioUrlFor = (bookId, file) =>
  LOCAL_BASE ? `${LOCAL_BASE}${file}` : `${STORAGE}${encodeURIComponent(`Audiobooks/${bookId}/${file}`)}?alt=media`;

// Book details shared with the app's list (/audiobooks/index.json, made at build time).
const META = books.find((b) => b.id === "gurudaari");
const ID = META.id;
const COVER = META.cover;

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
  bookId: META.bookId,
  title: index.book,
  subtitle: META.subtitle,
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

// "4 h 22 min" / "4 ಗಂಟೆ 22 ನಿಮಿಷ" style lengths for lists (t is the translator from useLang()).
export function lengthLabel(seconds, t) {
  const m = Math.round(seconds / 60);
  return m < 60 ? t("len.min", { m }) : t("len.hourMin", { h: Math.floor(m / 60), m: m % 60 });
}
