import { useEffect, useRef } from "react";
import { usePlayer, usePlayerTime } from "../../audio/context";
import { saveProgress } from "./progress";

const EVERY_MS = 5000;
const END_SLACK = 3; // seconds from the end that count as finished

// Saves the listener's place in an audiobook wherever it is playing (read-along screen,
// mini player, lock screen). Renders nothing.
export default function ProgressSaver() {
  const { track, status } = usePlayer();
  const { position } = usePlayerTime();
  const book = track?.kind === "audiobook" ? track : null;
  // played: this chapter has actually played since it was loaded, so a 0:00 before the
  // resume seek never overwrites the saved place.
  const state = useRef({ track: null, position: 0, played: false, savedAt: 0 });

  const save = (t, seconds) => {
    const finished = seconds >= t.duration - END_SLACK;
    saveProgress(t.bookId, t.n, finished ? t.duration : seconds);
    state.current.savedAt = Date.now();
  };

  // Another chapter (or nothing) now: close off the one before.
  useEffect(() => {
    const S = state.current;
    if (S.track && S.track !== book && S.played) save(S.track, S.position);
    S.track = book;
    S.position = 0;
    S.played = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book]);

  useEffect(() => {
    const S = state.current;
    if (!book || S.track !== book) return;
    if (status === "playing") S.played = true;
    if (!S.played) return;
    // The last chapter ending rewinds to 0:00: that is "finished", not "back to the start".
    const rewoundAtEnd = position < 1 && S.position >= book.duration - END_SLACK;
    if (rewoundAtEnd) {
      save(book, book.duration);
      S.played = false;
      S.position = 0;
      return;
    }
    S.position = position;
    if (status !== "playing" || Date.now() - S.savedAt > EVERY_MS) save(book, position);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book, position, status]);

  // Leaving the site mid-chapter.
  useEffect(() => {
    const onHide = () => {
      const S = state.current;
      if (S.track && S.played) save(S.track, S.position);
    };
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
