import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import DOMPurify from "dompurify";
import Page from "../../layout/Page";
import Icon from "../../components/ui/Icon";
import { getEvent } from "../../data/events";
import { cancelled, dateOnlyEvent, eventPath, isPlaceholder, isVideoUrl, nextWeeklyOccurrence, publicUrl, seriesPath } from "../../data/eventSchedule";
import { formatDate, formatTime, istDay } from "../../data/dates";
import { toSlug } from "../../data/search";
import { useAsync } from "../../hooks/useAsync";
import { useNow } from "../../hooks/useNow";
import { EmptyState, ErrorState, EventSkeleton } from "../../components/ui/States";
import { weekdayName } from "./eventFormat";
import PhotoViewer from "./PhotoViewer";
import { useLang } from "../../i18n/lang";

// Venue, place and city without repeats or placeholders ("Gurunivasa · Gurunivasa · Mysuru" → "Gurunivasa · Mysuru").
function venueLine(event) {
  const parts = [];
  for (const value of [publicUrl(event.venue) ? "" : event.venue, event.place, event.city]) {
    const v = value.trim();
    if (v && !isPlaceholder(v) && !parts.some((p) => p.toLowerCase().includes(v.toLowerCase()))) parts.push(v);
  }
  return parts.join(" · ");
}

export default function EventDetailsPage() {
  const { id } = useParams();
  const { t } = useLang();
  const { data: event, loading, error, reload } = useAsync(() => getEvent(id), [id]);
  const navigate = useNavigate();
  // Links shared before slugs (Firestore id, often Kannada) move to the English-letter address.
  useEffect(() => {
    if (event?.slug && id !== event.slug) navigate(eventPath(event), { replace: true });
  }, [event, id, navigate]);
  const now = useNow();
  const [photo, setPhoto] = useState(null);
  const [shared, setShared] = useState("");

  if (error) return <Shell><ErrorState onRetry={reload} /></Shell>;
  if (loading) return <Shell><EventSkeleton /></Shell>;
  if (!event) return <Shell><EmptyState title={t("events.notFoundTitle")} message={t("events.notFoundMessage")} /><Link to="/events" className="flex min-h-tap items-center justify-center rounded-xl bg-tile px-4 text-[17px] text-navy">{t("events.allEvents")}</Link></Shell>;

  const photos = [...new Set([event.imageUrl, ...event.gallery].filter((url) => url && !isVideoUrl(url)))];
  const videos = event.gallery.filter(isVideoUrl);
  const weekly = event.type === "recurring";
  const next = weekly ? nextWeeklyOccurrence(event, now) : null;
  const venue = venueLine(event);
  const map = event.mapUrl || (venue ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}` : "");
  const multiDay = istDay(event.start) !== istDay(event.end);
  const when = weekly
    ? t("events.every", { day: weekdayName(event.day, t) })
    : multiDay ? `${formatDate(event.start, true, t)} – ${formatDate(event.end, true, t)}` : formatDate(event.start, true, t);
  const time = !weekly && !dateOnlyEvent(event) ? `${formatTime(event.start, t)}${event.end > event.start && !multiDay ? ` – ${formatTime(event.end, t)}` : ""} IST` : "";
  const ended = !weekly && istDay(event.end) < istDay(now);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title: event.title, url }); return; }
      await navigator.clipboard.writeText(url);
      setShared(t("events.linkCopied"));
    } catch (err) {
      if (err?.name !== "AbortError") setShared(t("events.shareFailed"));
    }
  };

  const button = "inline-flex min-h-tap flex-1 items-center justify-center gap-2 rounded-xl px-4 text-[17px] font-semibold";
  return (
    <Shell title={event.title}>
      {photos[0] && (
        <button type="button" onClick={(click) => setPhoto({ index: 0, trigger: click.currentTarget })} aria-label={t("events.openPhoto")} className="mb-4 block w-full overflow-hidden rounded-2xl">
          <img src={photos[0]} alt="" className="h-auto w-full" />
        </button>
      )}
      {cancelled(event) && <p role="status" className="mb-3 rounded-xl border border-tile p-3 text-lg font-semibold text-tile">{t("events.cancelledNote")}</p>}
      {event.series && <Link to={seriesPath({ slug: toSlug(event.series) || "series" })} className="mb-1 inline-flex min-h-tap items-center gap-1 text-[16px] font-semibold text-tile">{event.series}<Icon name="arrow" size={18} /></Link>}
      <h2 className="break-words font-kannada text-2xl font-semibold leading-relaxed">{event.title}</h2>

      <div className="mt-3 space-y-1 text-[18px]">
        <p className="font-semibold">{when}</p>
        {weekly && next != null && <p className="text-white/85">{istDay(next) === istDay(now) ? t("common.today") : t("events.next", { date: formatDate(next, true, t) })}</p>}
        {weekly && next == null && <p className="text-white/85">{t("events.noLongerWeekly")}</p>}
        {time && <p className="text-white/85">{time}</p>}
        {ended && <p className="text-[16px] text-white/70">{t("events.ended")}</p>}
        {venue && <p className="break-words pt-1 text-[17px] text-white/85">{venue}</p>}
      </div>

      <div className="mt-4 flex gap-3">
        {map && <a href={map} target="_blank" rel="noopener noreferrer" className={`${button} bg-tile text-navy`}><Icon name="pin" size={20} />{t("events.directions")}</a>}
        <button type="button" onClick={share} className={`${button} border border-white/40`}><Icon name="share" size={20} />{t("events.share")}</button>
      </div>
      {shared && <p role="status" className="mt-2 text-[16px] text-white/85">{shared}</p>}

      {event.guest && <p className="mt-5 text-[17px]">{t("events.guest", { name: event.guest })}</p>}
      {event.description && (
        <section className="mt-6">
          <h3 className="mb-2 text-[16px] font-semibold uppercase tracking-wide text-tile">{t("events.about")}</h3>
          <div className="event-description break-words whitespace-pre-line font-kannada text-[18px] leading-relaxed [&_a]:underline [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(event.description, { ALLOWED_TAGS: ["p", "br", "strong", "b", "em", "i", "ul", "ol", "li", "a"], ALLOWED_ATTR: ["href"] }) }} />
        </section>
      )}
      {event.activities.length > 0 && (
        <section className="mt-6">
          <h3 className="text-[16px] font-semibold uppercase tracking-wide text-tile">{t("events.schedule")} <span className="font-normal normal-case tracking-normal text-white/70">· {t("events.timesIst")}</span></h3>
          <ol className="mt-1 divide-y divide-white/15">
            {event.activities.map((item, index) => (
              <li key={index} className="flex gap-4 py-3">
                <p className="w-20 shrink-0 text-[17px] font-semibold text-tile">{item.time || "—"}</p>
                <div className="min-w-0"><p className="font-kannada text-[18px]">{item.activity}</p>{item.venue && <p className="mt-0.5 break-words text-[16px] text-white/80">{item.venue}</p>}</div>
              </li>
            ))}
          </ol>
        </section>
      )}
      {weekly && !event.activities.length && <p className="mt-5 text-[16px] text-white/80">{t("events.timeContactPre")} <Link to="/contact" className="underline underline-offset-4">{t("events.timeContactLink")}</Link>.</p>}
      {photos.length > 1 && (
        <section className="mt-6">
          <h3 className="text-[16px] font-semibold uppercase tracking-wide text-tile">{t("common.photos")}</h3>
          <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-4">
            {photos.map((url, index) => (
              <button type="button" key={url} onClick={(click) => setPhoto({ index, trigger: click.currentTarget })} aria-label={t("events.openPhotoN", { n: index + 1 })} className="overflow-hidden rounded-xl">
                <img src={url} alt={t("events.photoAlt", { title: event.title, n: index + 1 })} loading="lazy" className="aspect-square w-full object-cover" />
              </button>
            ))}
          </div>
        </section>
      )}
      {videos.length > 0 && (
        <section className="mt-6">
          <h3 className="text-[16px] font-semibold uppercase tracking-wide text-tile">{t("events.videos")}</h3>
          <ul className="mt-2 space-y-2">{videos.map((url, index) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer" className="flex min-h-tap items-center gap-2 rounded-xl border border-white/30 px-4 text-[17px]"><Icon name="video" size={20} />{videos.length > 1 ? t("events.watchVideoN", { n: index + 1 }) : t("events.watchVideo")}</a></li>)}</ul>
        </section>
      )}
      {photo != null && <PhotoViewer key={id} photos={photos} initial={photo.index} title={event.title} restoreFocus={photo.trigger} onClose={() => setPhoto(null)} />}
    </Shell>
  );
}

function Shell({ title, children }) {
  const { t } = useLang();
  return <Page title={t("nav.event")} docTitle={title} backTo="/events" variant="gradient" maxWidth="max-w-2xl">{children}</Page>;
}
