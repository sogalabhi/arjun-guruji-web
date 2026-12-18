import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Icon from "../../components/ui/Icon";
import { useAsync } from "../../hooks/useAsync";
import { usePlayer, usePlayerTime } from "../../audio/context";
import { haptic } from "../../audio/mediaSession";
import { THEMES, useReaderSettings } from "../../reader/settings";
import { BookIcon, ChevronLeft, MoonIcon, SunIcon } from "../../reader/icons";
import { formatTime } from "../../audio/time";
import Equalizer from "../audio/Equalizer";
import BottomSheet from "./BottomSheet";
import Ring from "./Ring";
import { GURUDAARI, audiobookPath, bookChapterFor, isHeard, listenPath, loadChapter, readProgress } from "./data";
import { buildBlocks, paragraphMarks, segmentAt, verseLines } from "./segments";
import "../../reader/reader.css";
import { useLang } from "../../i18n/lang";
import "./listen.css";

const BOOK = GURUDAARI;
const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const SLEEP_MINUTES = [5, 10, 15, 30, 45, 60];
const THEME_ICONS = { light: SunIcon, sepia: BookIcon, dark: MoonIcon };
const SKIP = 10;
// The sentence being read sits this far down the screen.
const READ_LINE = 0.34;

// Where a chapter should start: its saved place, or the beginning once it has been heard.
function resumeAt(n) {
  const chapter = BOOK.chapters.find((c) => c.n === n);
  const saved = readProgress()[BOOK.id]?.[n] ?? 0;
  return chapter && isHeard(saved, chapter.duration) ? 0 : saved;
}

// /audiobooks/gurudaari/:chapter — the chapter's text with the sentence being read lit up,
// following the site-wide player. ?t=seconds opens at that moment.
export default function ListenPage() {
  const { chapter } = useParams();
  const n = Number.parseInt(chapter, 10);
  const { data, error, loading, reload } = useAsync(() => loadChapter(n), [n]);
  const { settings } = useReaderSettings();
  const { t } = useLang();

  useEffect(() => {
    const title = BOOK.chapters.find((c) => c.n === n)?.title;
    document.title = title ? `${title} · ${BOOK.title} · Arjun Guruji` : `${t("ab.docTitle")} · Arjun Guruji`;
  }, [n, t]);

  let body;
  if (error) {
    body = (
      <div className="py-16 text-center font-sans" role="alert">
        <p className="text-lg">{t("ab.openError")}</p>
        <button type="button" onClick={reload} className="mt-4 min-h-tap rounded-xl border px-5" style={{ borderColor: "var(--button-edge)" }}>
          {t("common.tryAgain")}
        </button>
      </div>
    );
  } else if (loading || !data) {
    body = !loading && !data ? <p className="py-16 text-center font-sans text-lg">{t("ab.chapterNotFound")}</p> : <TextSkeleton />;
  }

  return (
    <div className="reader" data-theme={settings.theme}>
      {body ? (
        <>
          <TopBar n={n} />
          <main className="mx-auto max-w-[720px] px-5 pt-6">{body}</main>
        </>
      ) : (
        <ReadAlong key={n} chapter={data} />
      )}
    </div>
  );
}

function TopBar({ n }) {
  const navigate = useNavigate();
  const { t } = useLang();
  const { settings, update } = useReaderSettings();
  const ThemeIcon = THEME_ICONS[settings.theme];
  const bookChapter = bookChapterFor(n);
  return (
    <header className="ra-bar sticky top-0 z-30" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="mx-auto flex h-14 max-w-3xl items-center gap-1 px-1">
        <BarButton label={t("common.back")} onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate(audiobookPath(BOOK)))}>
          <ChevronLeft />
        </BarButton>
        <div className="min-w-0 flex-1 text-center leading-tight">
          <p className="truncate font-kannada text-[16px] font-semibold">{BOOK.title}</p>
          <p className="truncate text-[13px]" style={{ color: "var(--muted)" }}>
            {t("ab.chapter", { n })}
          </p>
        </div>
        {bookChapter && (
          <Link
            to={`/books/${encodeURIComponent(BOOK.bookId)}/${bookChapter}`}
            className="flex min-h-tap items-center gap-1.5 rounded-full px-3 text-[15px] active:bg-black/10"
            aria-label={t("ab.readWithoutAudio")}
          >
            <Icon name="lyrics" size={22} />
            <span>{t("common.read")}</span>
          </Link>
        )}
        <BarButton label={t("ab.changeBackground")} onClick={() => update({ theme: THEMES[(THEMES.indexOf(settings.theme) + 1) % THEMES.length] })}>
          <ThemeIcon />
        </BarButton>
      </div>
    </header>
  );
}

// Calls onTick whenever the player publishes a new time (seeks while paused, resume, …).
function TimeTick({ onTick }) {
  const time = usePlayerTime();
  useEffect(() => {
    onTick();
  }, [time, onTick]);
  return null;
}

function ReadAlong({ chapter }) {
  const navigate = useNavigate();
  const { t } = useLang();
  const [params] = useSearchParams();
  const { settings } = useReaderSettings();
  const player = usePlayer();
  const { actions } = player;
  const segs = chapter.segments;
  const blocks = useMemo(() => buildBlocks(segs), [segs]);
  const marks = useMemo(() => paragraphMarks(segs, blocks, chapter.duration), [segs, blocks, chapter.duration]);
  const tracks = BOOK.tracks;
  const index = tracks.findIndex((t) => t.n === chapter.n);
  const prevChapter = BOOK.chapters[index - 1] ?? null;
  const nextChapter = BOOK.chapters[index + 1] ?? null;

  // Is the site-wide player on this chapter? If not (something else is playing), the page
  // shows the chapter at `preview` and takes over only when the listener presses Play.
  const attached = player.track?.kind === "audiobook" && player.track.bookId === BOOK.id && player.track.n === chapter.n;
  const status = attached ? player.status : "paused";
  const playing = status === "playing" || status === "loading";

  const startAt = useMemo(() => {
    const t = Number.parseFloat(params.get("t") ?? "");
    return Number.isFinite(t) ? t : resumeAt(chapter.n);
  }, [params, chapter.n]);
  const [preview, setPreviewState] = useState(startAt);
  const previewRef = useRef(startAt);
  const setPreview = (t) => {
    const v = Math.max(0, Math.min(t, chapter.duration - 0.5));
    previewRef.current = v;
    setPreviewState(v);
  };
  const attachedRef = useRef(attached);
  attachedRef.current = attached;

  const [current, setCurrent] = useState(-1);
  const [follow, setFollow] = useState(true);
  const [away, setAway] = useState(0); // where the lit sentence is when off screen: -1 above, 1 below
  const [sheet, setSheet] = useState(null); // null | "chapters" | "sleep"
  const followRef = useRef(true);
  followRef.current = follow;

  const sentenceEls = useRef([]);
  const fill = useRef(null);
  const range = useRef(null);
  const elapsed = useRef(null);
  const remaining = useRef(null);
  const dock = useRef(null);

  // Open the chapter in the player (paused, at the saved place) unless something else is
  // playing, so the lock screen and mini player know about it.
  useLayoutEffect(() => {
    const busy = player.status === "playing" || player.status === "loading";
    if (attached) {
      if (params.get("t") != null) actions.seek(startAt);
    } else if (!busy) {
      actions.load(tracks, index, { at: startAt });
    }
    // Once, when the chapter opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The player moved on by itself (end of chapter, lock-screen Next): bring the text along.
  const wasAttached = useRef(attached);
  useEffect(() => {
    const t = player.track;
    if (wasAttached.current && t?.kind === "audiobook" && t.bookId === BOOK.id && t.n !== chapter.n) {
      navigate(listenPath(BOOK, t.n), { replace: true });
    }
    wasAttached.current = attached;
  }, [player.track, attached, chapter.n, navigate]);

  // Time → progress bar (straight to the DOM) and the lit sentence (React, only on change).
  const sync = useCallback(() => {
    const t = attachedRef.current ? actions.position() : previewRef.current;
    const d = chapter.duration;
    if (fill.current) fill.current.style.transform = `scaleX(${Math.min(t / d, 1)})`;
    if (range.current && document.activeElement !== range.current) range.current.value = String(t);
    if (elapsed.current) elapsed.current.textContent = formatTime(t);
    if (remaining.current) remaining.current.textContent = `−${formatTime(d - t)}`;
    setCurrent(t > 0.05 ? segmentAt(segs, t) : -1);
  }, [actions, segs, chapter.duration]);

  useEffect(sync, [sync, attached, preview]);

  // Every frame while playing, so the bar glides and sentences change on time.
  useEffect(() => {
    if (!attached || status !== "playing") return undefined;
    let id = requestAnimationFrame(function tick() {
      sync();
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [attached, status, sync]);

  // ---- Following the voice: a critically damped spring on the page scroll. ----
  // It keeps its velocity when the target moves, so back-to-back sentences flow into one
  // smooth curve instead of a series of starts and stops, and a finger can take over any time.
  const spring = useRef({ x: 0, v: 0, target: 0, raf: 0, last: 0 });
  const stopSpring = () => {
    const s = spring.current;
    if (s.raf) cancelAnimationFrame(s.raf);
    s.raf = 0;
    s.v = 0;
  };
  const glideTo = useCallback((target) => {
    const s = spring.current;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    s.target = Math.max(0, Math.min(target, max));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo(0, s.target);
      return;
    }
    if (s.raf) return;
    s.x = window.scrollY;
    s.last = performance.now();
    const K = 70; // stiffness: settles in about 0.7 s
    const C = 2 * Math.sqrt(K); // critical damping: no overshoot
    const step = (now) => {
      const dt = Math.min((now - s.last) / 1000, 1 / 30);
      s.last = now;
      s.v += (K * (s.target - s.x) - C * s.v) * dt;
      s.x += s.v * dt;
      if (Math.abs(s.target - s.x) < 0.5 && Math.abs(s.v) < 4) {
        window.scrollTo(0, s.target);
        s.raf = 0;
        s.v = 0;
        return;
      }
      window.scrollTo(0, s.x);
      s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  }, []);

  const placeOf = (i) => {
    const el = sentenceEls.current[i];
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, y: r.top + window.scrollY };
  };
  const visible = (i) => {
    const p = placeOf(i);
    if (!p) return false;
    const bottom = dock.current?.getBoundingClientRect().top ?? window.innerHeight;
    return p.bottom > 56 && p.top < bottom;
  };

  // A new sentence: glide to it, or, if the listener has scrolled away but is looking at
  // the sentence that just finished, quietly start following again.
  const prev = useRef(-1);
  useLayoutEffect(() => {
    const before = prev.current;
    prev.current = current;
    if (current < 0) return;
    if (!followRef.current && before >= 0 && visible(before)) {
      followRef.current = true;
      setFollow(true);
    } else if (!followRef.current) {
      return;
    }
    const p = placeOf(current);
    if (p) glideTo(p.y - window.innerHeight * READ_LINE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  // The listener's own scrolling stops the follow; the "Back to now" pill appears when the
  // lit sentence is off screen.
  useEffect(() => {
    const takeOver = (e) => {
      if (e.target instanceof Element && e.target.closest(".ra-sheet-root, .ra-dock")) return;
      stopSpring();
      if (!followRef.current) return;
      followRef.current = false; // now, not on the next render: scroll events are already on their way
      setFollow(false);
    };
    const onKey = (e) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(e.key)) takeOver(e);
    };
    const onScroll = () => {
      if (followRef.current || prev.current < 0) {
        setAway(0);
        return;
      }
      const p = placeOf(prev.current);
      if (!p) return;
      setAway(visible(prev.current) ? 0 : p.top < 0 ? -1 : 1);
    };
    window.addEventListener("wheel", takeOver, { passive: true });
    window.addEventListener("touchmove", takeOver, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", takeOver);
      window.removeEventListener("touchmove", takeOver);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      stopSpring();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (follow) setAway(0);
  }, [follow]);

  // The dock's height, for the text's bottom space and the "Back to now" pill.
  useLayoutEffect(() => {
    const el = dock.current;
    if (!el) return undefined;
    const apply = () => document.documentElement.style.setProperty("--ra-dock-h", `${el.offsetHeight}px`);
    apply();
    const observer = window.ResizeObserver ? new window.ResizeObserver(apply) : null;
    observer?.observe(el);
    return () => observer?.disconnect();
  }, []);

  // ---- Controls ----
  const playFrom = (at) => {
    haptic();
    actions.play(tracks, index, { fresh: !attachedRef.current, at });
  };
  const toggle = () => {
    haptic();
    if (attachedRef.current) actions.toggle();
    else playFrom(previewRef.current);
  };
  const seek = (t) => {
    if (attachedRef.current) actions.seek(t);
    else setPreview(t);
  };
  const skip = (s) => {
    if (attachedRef.current) actions.skip(s);
    else setPreview(previewRef.current + s);
  };
  const jumpTo = (i) => {
    followRef.current = true;
    setFollow(true);
    playFrom(segs[i].start);
  };
  const backToNow = () => {
    followRef.current = true;
    setFollow(true);
    const p = placeOf(Math.max(current, 0));
    if (p) glideTo(p.y - window.innerHeight * READ_LINE);
  };
  // Another chapter: the player follows if it is on this book, then the page follows the player.
  const goChapter = (n) => {
    const j = tracks.findIndex((t) => t.n === n);
    if (j < 0) return;
    if (attachedRef.current) {
      if (playing) actions.play(tracks, j, { fresh: true, at: resumeAt(n) });
      else actions.load(tracks, j, { at: resumeAt(n) });
    } else {
      navigate(listenPath(BOOK, n), { replace: true });
    }
  };

  // Space plays and pauses.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== " " || sheet || e.target.closest?.("button, a, input")) return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const closeSheet = useCallback(() => setSheet(null), []);
  const fontFamily = settings.fontStyle === "serif" ? "'Noto Serif Kannada', serif" : "'Noto Sans Kannada', sans-serif";
  const stateOf = (i) => (current < 0 ? "" : i < current ? "past" : i === current ? "current" : "next");
  const shownAt = attached ? null : preview;

  return (
    <>
      <TopBar n={chapter.n} />
      {attached && <TimeTick onTick={sync} />}

      <main className="ra-enter mx-auto max-w-[680px] px-5 pt-5" style={{ fontSize: settings.fontSize, fontFamily, paddingBottom: "calc(var(--ra-dock-h, 240px) + 40vh)" }}>
        <p className="mb-1 text-center font-sans text-[13px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--muted)" }}>
          {t("ab.chapterMinutes", { n: chapter.n, m: Math.round(chapter.duration / 60) })}
        </p>
        <div className={`ra-text ${current < 0 ? "is-idle" : ""}`}>
          {blocks.map((block) => {
            const first = block.items[0];
            if (block.kind === "heading") {
              return (
                <h2 key={first} className="ra-heading">
                  <Sentence i={first} seg={segs[first]} state={stateOf(first)} els={sentenceEls} onPick={jumpTo} />
                </h2>
              );
            }
            if (block.kind === "verse") {
              return (
                <blockquote key={first} className="ra-verse">
                  <Sentence i={first} seg={segs[first]} state={stateOf(first)} els={sentenceEls} onPick={jumpTo} verse />
                </blockquote>
              );
            }
            return (
              <p key={first} className="ra-para">
                {block.items.map((i) => (
                  <Sentence key={i} i={i} seg={segs[i]} state={stateOf(i)} els={sentenceEls} onPick={jumpTo} />
                ))}
              </p>
            );
          })}
        </div>

        {nextChapter && (
          <button
            type="button"
            onClick={() => goChapter(nextChapter.n)}
            className="mt-10 flex w-full items-center gap-3 border-t pt-5 text-left font-sans"
            style={{ borderColor: "var(--line)" }}
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[14px]" style={{ color: "var(--accent-line)" }}>
                {t("ab.upNext", { n: nextChapter.n })}
              </span>
              <span className="block truncate font-kannada text-[17px] font-semibold">{nextChapter.title}</span>
            </span>
            <Icon name="next" size={24} />
          </button>
        )}
      </main>

      <button
        type="button"
        onClick={backToNow}
        className={`ra-now ${!follow && away !== 0 ? "is-shown" : ""}`}
        aria-hidden={follow || away === 0}
        tabIndex={!follow && away !== 0 ? 0 : -1}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="ra-now-arrow" style={{ transform: `rotate(${away < 0 ? 180 : 0}deg)` }} aria-hidden="true">
          <path d="M12 5v14M6 13l6 6 6-6" />
        </svg>
        {t("ab.backToNow")}
      </button>

      <div ref={dock} className="ra-dock fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto max-w-[680px] px-4 pb-3 pt-3">
          {status === "error" && (
            <div role="alert" className="mb-3 flex items-center gap-3 py-1">
              <p className="min-w-0 flex-1 text-[15px]">
                <span className="font-semibold">{t("ab.cantPlay")}</span> {t("audio.checkInternet")}
              </p>
              <button type="button" onClick={actions.retry} className="ra-chip min-h-[40px] text-[15px]">
                {t("common.tryAgain")}
              </button>
            </div>
          )}
          <div className="relative h-6">
            <div className="ra-track absolute inset-x-0 top-1/2 h-[5px] -translate-y-1/2 overflow-hidden rounded-full">
              <div ref={fill} className="ra-fill h-full w-full origin-left" style={{ transform: `scaleX(${(shownAt ?? 0) / chapter.duration})` }} />
            </div>
            {marks.map((m, k) => (
              <span key={k} className="ra-tick" style={{ left: `${m * 100}%` }} aria-hidden="true" />
            ))}
            <input
              ref={range}
              type="range"
              min="0"
              max={chapter.duration}
              step="0.1"
              defaultValue={startAt}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label={t("ab.position")}
              className="ra-range absolute inset-0 h-full w-full cursor-pointer"
            />
          </div>
          <div className="mt-0.5 flex justify-between font-sans text-[13px] tabular-nums" style={{ color: "var(--muted)" }}>
            <span ref={elapsed}>{formatTime(startAt)}</span>
            <span className="truncate px-3 font-kannada">{chapter.title}</span>
            <span ref={remaining}>−{formatTime(chapter.duration - startAt)}</span>
          </div>

          <div className="mt-1.5 flex items-center justify-between">
            <button type="button" onClick={() => prevChapter && goChapter(prevChapter.n)} disabled={!prevChapter} className="ra-round" aria-label={t("ab.prevChapter")}>
              <Icon name="previous" size={26} />
            </button>
            <button type="button" onClick={() => skip(-SKIP)} className="ra-round" aria-label={t("audio.skipBackSr")}>
              <Icon name="rewind10" size={32} />
            </button>
            <button type="button" onClick={toggle} className={`ra-play ${status === "loading" ? "is-loading" : ""}`} aria-label={playing ? t("audio.pause") : t("audio.play")}>
              <span className={`ra-pp ${playing ? "" : "is-on"}`}>
                <Icon name="play" size={30} />
              </span>
              <span className={`ra-pp ${playing ? "is-on" : ""}`}>
                <Icon name="pause" size={30} />
              </span>
            </button>
            <button type="button" onClick={() => skip(SKIP)} className="ra-round" aria-label={t("audio.skipForwardSr")}>
              <Icon name="forward10" size={32} />
            </button>
            <button type="button" onClick={() => nextChapter && goChapter(nextChapter.n)} disabled={!nextChapter} className="ra-round" aria-label={t("ab.nextChapter")}>
              <Icon name="next" size={26} />
            </button>
          </div>

          <div className="mt-1 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => actions.setRate(SPEEDS[(SPEEDS.indexOf(player.bookRate) + 1) % SPEEDS.length] ?? 1)}
              className="ra-tool"
              aria-label={t("ab.speedLabel", { x: player.bookRate })}
            >
              <span key={player.bookRate} className="ra-tool-value">
                {player.bookRate}×
              </span>
              <span>{t("ab.speed")}</span>
            </button>
            <button type="button" onClick={() => setSheet("sleep")} className={`ra-tool ${player.sleep ? "is-on" : ""}`} aria-label={t("ab.sleepTimer")}>
              <Icon name="sleep" size={20} />
              <SleepLabel sleep={player.sleep} />
            </button>
            <button type="button" onClick={() => setSheet("chapters")} className="ra-tool" aria-label={t("ab.allChapters")}>
              <Icon name="queue" size={20} />
              <span>{t("ab.chapters")}</span>
            </button>
          </div>
        </div>
      </div>

      <BottomSheet open={sheet === "chapters"} onClose={closeSheet} title={t("ab.chapters")} subtitle={t("ab.subtitle", { book: BOOK.title, n: BOOK.chapters.length })}>
        <ChapterList
          current={chapter.n}
          playing={attached && playing}
          onPick={(n) => {
            closeSheet();
            if (n !== chapter.n) goChapter(n);
          }}
        />
      </BottomSheet>

      <BottomSheet open={sheet === "sleep"} onClose={closeSheet} title={t("ab.sleepTimer")} subtitle={t("ab.sleepSubtitle")}>
        <SleepOptions
          sleep={player.sleep}
          onPick={(value) => {
            actions.setSleep(value);
            closeSheet();
          }}
        />
      </BottomSheet>
    </>
  );
}

// One sentence. Tapping it plays from there.
function Sentence({ i, seg, state, els, onPick, verse = false }) {
  return (
    <>
      <span ref={(el) => (els.current[i] = el)} role="button" tabIndex={-1} data-state={state || undefined} className="ra-seg" onClick={() => onPick(i)}>
        {verse
          ? verseLines(seg.text).map((line, k) => (
              <span key={k} className="block">
                {line}
              </span>
            ))
          : seg.text}
      </span>{" "}
    </>
  );
}

// "Sleep", "End of ch.", or a live m:ss countdown.
function SleepLabel({ sleep }) {
  const { t } = useLang();
  const [, tick] = useState(0);
  useEffect(() => {
    if (sleep?.mode !== "time") return undefined;
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [sleep]);
  if (!sleep) return <span>{t("ab.sleep")}</span>;
  if (sleep.mode === "end") return <span>{t("ab.endOfChShort")}</span>;
  return <span className="tabular-nums">{formatTime(Math.max(0, (sleep.until - Date.now()) / 1000))}</span>;
}

function SleepOptions({ sleep, onPick }) {
  const { t } = useLang();
  const option = (value, label, active) => (
    <li key={label}>
      <button type="button" onClick={() => onPick(value)} className="ra-option" aria-pressed={active}>
        <span className="flex-1">{label}</span>
        {active && (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        )}
      </button>
    </li>
  );
  return (
    <ul className="px-3 pb-4">
      {SLEEP_MINUTES.map((m) => option(m, t("ab.minutesOption", { m }), false))}
      {option("end", t("ab.endOfChapter"), sleep?.mode === "end")}
      {sleep && option(null, t("ab.turnOffSleep"), false)}
    </ul>
  );
}

function ChapterList({ current, playing, onPick }) {
  const { t } = useLang();
  const row = useRef(null);
  const progress = readProgress()[BOOK.id] ?? {};
  useEffect(() => {
    row.current?.scrollIntoView({ block: "center" });
  }, []);
  return (
    <ol className="pb-4">
      {BOOK.chapters.map((c) => {
        const pos = progress[c.n] ?? 0;
        const isCurrent = c.n === current;
        return (
          <li key={c.n} ref={isCurrent ? row : null}>
            <button
              type="button"
              onClick={() => onPick(c.n)}
              aria-current={isCurrent ? "true" : undefined}
              className="flex min-h-[64px] w-full items-center gap-3 px-4 py-2 text-left"
            >
              <Ring fraction={pos / c.duration} label={c.n} current={isCurrent} track="var(--line)" fill="var(--accent)" currentColor="var(--accent-line)" />
              <span className="min-w-0 flex-1">
                <span className="block font-kannada text-[17px] font-semibold leading-snug" style={isCurrent ? { color: "var(--accent-line)" } : undefined}>
                  {c.title}
                </span>
                <span className="flex items-center gap-1.5 font-sans text-[14px]" style={{ color: "var(--muted)" }}>
                  {isCurrent && <Equalizer playing={playing} />}
                  {isCurrent ? (playing ? t("ab.playing") : t("ab.thisChapter")) : isHeard(pos, c.duration) ? t("ab.heard") : pos > 0 ? t("ab.left", { time: formatTime(c.duration - pos) }) : formatTime(c.duration)}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function BarButton({ label, onClick, children }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="flex min-h-tap min-w-tap shrink-0 items-center justify-center rounded-full active:bg-black/10">
      {children}
    </button>
  );
}

function TextSkeleton() {
  const { t } = useLang();
  return (
    <div className="animate-pulse space-y-3" aria-label={t("common.loading")}>
      {[92, 100, 96, 70, 0, 100, 88, 94, 60].map((w, k) => (
        <div key={k} className="h-4 rounded" style={{ width: `${w}%`, background: w ? "var(--line)" : "transparent" }} />
      ))}
    </div>
  );
}
