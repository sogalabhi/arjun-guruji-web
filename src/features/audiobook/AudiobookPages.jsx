import { Link, useParams } from "react-router-dom";
import Page from "../../layout/Page";
import Icon from "../../components/ui/Icon";
import { EmptyState } from "../../components/ui/States";
import { formatTime } from "../../audio/time";
import { AUDIOBOOKS, audiobookPath, isHeard, lengthLabel, listenPath, readProgress, totalDuration } from "./data";
import Ring from "./Ring";
import { useLang } from "../../i18n/lang";
import "./listen.css";

// Where the listener is in a book: { n, position, chapter } or null. A finished chapter
// hands over to the one after it.
function resumePoint(book) {
  const p = readProgress()[book.id];
  if (!p || typeof p.last !== "number") return null;
  const k = book.chapters.findIndex((c) => c.n === p.last);
  if (k < 0) return null;
  const chapter = book.chapters[k];
  const position = p[p.last] ?? 0;
  if (isHeard(position, chapter.duration)) {
    const next = book.chapters[k + 1];
    return next ? { n: next.n, position: 0, chapter: next } : null;
  }
  return { n: chapter.n, position, chapter };
}

// Fraction of the whole book heard, from each chapter's saved place.
function bookFraction(book) {
  const p = readProgress()[book.id] ?? {};
  const heard = book.chapters.reduce((s, c) => s + Math.min(p[c.n] ?? 0, c.duration), 0);
  return heard / totalDuration(book);
}

// /audiobooks — the shelf, a sibling of Books and Astottara.
export function AudiobooksPage() {
  const { t } = useLang();
  return (
    <Page title={t("nav.audiobooks")} variant="gradient" maxWidth="max-w-2xl">
      <p className="mb-4 text-[16px] text-white/80">{t("ab.intro")}</p>
      <ul className="grid gap-4">
        {AUDIOBOOKS.map((book, k) => {
          const r = resumePoint(book);
          const fraction = bookFraction(book);
          return (
            <li key={book.id} className="ab-rise" style={{ animationDelay: `${k * 70}ms` }}>
              <Link to={audiobookPath(book)} className="flex gap-4 rounded-2xl py-2 transition-transform active:scale-[0.98]">
                <img src={book.imageUrl} alt="" className="h-36 w-[100px] shrink-0 rounded-xl object-cover" />
                <div className="flex min-w-0 flex-1 flex-col py-1">
                  <h2 className="font-kannada text-[22px] font-bold leading-snug">{book.title}</h2>
                  <p className="font-kannada text-[15px] text-white/80">{book.subtitle}</p>
                  <p className="mt-1 text-[14px] text-white/70">
                    {t("ab.chapterCount", { n: book.chapters.length, length: lengthLabel(totalDuration(book), t) })}
                  </p>
                  <div className="mt-auto">
                    {r && (
                      <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-white/20">
                        <div className="h-full rounded-full bg-tile" style={{ width: `${Math.max(fraction * 100, 2)}%` }} />
                      </div>
                    )}
                    <span className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-tile px-4 text-[15px] font-semibold text-navy">
                      <Icon name="play" size={18} />
                      {r ? t("ab.continueChapter", { n: r.n }) : t("ab.start")}
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}

// /audiobooks/:bookId — cover, Continue, and every chapter. Books › Gurudaari › Listen lands here too.
export function AudiobookPage() {
  const { bookId } = useParams();
  const { t } = useLang();
  const book = AUDIOBOOKS.find((b) => b.id === bookId);
  if (!book) {
    return (
      <Page title={t("nav.audiobooks")} backTo="/audiobooks" variant="gradient">
        <EmptyState title={t("ab.notFound")} />
      </Page>
    );
  }
  const progress = readProgress()[book.id] ?? {};
  const r = resumePoint(book);

  return (
    <Page title={book.title} backTo="/audiobooks" variant="gradient" maxWidth="max-w-2xl">
      <section className="ab-rise flex items-end gap-4">
        <img src={book.imageUrl} alt="" className="h-40 w-[112px] shrink-0 rounded-xl object-cover" />
        <div className="min-w-0 pb-1">
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-tile">{t("ab.label")}</p>
          <h2 className="font-kannada text-[28px] font-bold leading-tight">{book.title}</h2>
          <p className="font-kannada text-[15px] text-white/80">{book.subtitle}</p>
          <p className="mt-1 text-[14px] text-white/70">
            {t("ab.chapterCount", { n: book.chapters.length, length: lengthLabel(totalDuration(book), t) })}
          </p>
        </div>
      </section>

      <div className="ab-rise mt-5 grid grid-cols-[1fr_auto] gap-3" style={{ animationDelay: "60ms" }}>
        <Link
          to={r ? listenPath(book, r.n) : listenPath(book, book.chapters[0].n)}
          className="flex min-h-[64px] items-center gap-3 rounded-2xl bg-tile px-4 text-navy active:scale-[0.98] transition-transform"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy text-tile">
            <Icon name="play" size={22} />
          </span>
          <span className="min-w-0">
            <span className="block text-[17px] font-bold leading-tight">{r ? t("ab.continue") : t("ab.start")}</span>
            <span className="block truncate text-[14px]">
              {r ? (
                t("ab.chapterLeft", { n: r.n, time: formatTime(r.chapter.duration - r.position) })
              ) : (
                <span className="font-kannada">{book.chapters[0].title}</span>
              )}
            </span>
          </span>
        </Link>
        <Link to={`/books/${encodeURIComponent(book.bookId)}`} className="flex min-h-[64px] flex-col items-center justify-center rounded-2xl border border-white/30 px-4 text-[14px] active:bg-white/10">
          <Icon name="book" size={22} />
          {t("common.read")}
        </Link>
      </div>

      <h3 className="mb-2 mt-7 text-[15px] font-semibold uppercase tracking-[0.12em] text-white/70">{t("ab.chapters")}</h3>
      <ol className="ab-rise border-y border-white/15" style={{ animationDelay: "120ms" }}>
        {book.chapters.map((c) => {
          const pos = progress[c.n] ?? 0;
          const heard = Math.min(pos / c.duration, 1);
          const isCurrent = r?.n === c.n;
          return (
            <li key={c.n} className="border-b border-white/15 last:border-0">
              <Link to={listenPath(book, c.n)} className={`flex min-h-[68px] items-center gap-3 px-3 py-2.5 active:bg-white/10`}>
                <Ring fraction={heard} label={c.n} current={isCurrent} />
                <span className="min-w-0 flex-1">
                  <span className={`block font-kannada text-[17px] font-semibold leading-snug ${isCurrent ? "text-tile" : ""}`}>{c.title}</span>
                  <span className="block text-[14px] text-white/65">
                    {isHeard(pos, c.duration) ? t("ab.heard") : pos > 0 ? t("ab.left", { time: formatTime(c.duration - pos) }) : formatTime(c.duration)}
                  </span>
                </span>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${isCurrent ? "bg-tile text-navy" : "border border-white/30"}`}>
                  <Icon name="play" size={18} />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </Page>
  );
}
