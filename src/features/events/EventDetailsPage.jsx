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
import { EmptyState, ErrorState, SkeletonList } from "../../components/ui/States";
import { weekdayName } from "./eventFormat";
import PhotoViewer from "./PhotoViewer";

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
  if (loading) return <Shell><SkeletonList /></Shell>;
  if (!event) return <Shell><EmptyState title="Event not found" message="This event may have been removed." /><Link to="/events" className="flex min-h-tap items-center justify-center rounded-xl bg-tile px-4 text-[17px] text-navy">All events</Link></Shell>;

  const photos = [...new Set([event.imageUrl, ...event.gallery].filter((url) => url && !isVideoUrl(url)))];
  const videos = event.gallery.filter(isVideoUrl);
  const weekly = event.type === "recurring";
  const next = weekly ? nextWeeklyOccurrence(event, now) : null;
  const venue = venueLine(event);
  const map = event.mapUrl || (venue ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}` : "");
  const multiDay = istDay(event.start) !== istDay(event.end);
  const when = weekly
    ? `Every ${weekdayName(event.day)}`
    : multiDay ? `${formatDate(event.start, true)} – ${formatDate(event.end, true)}` : formatDate(event.start, true);
  const time = !weekly && !dateOnlyEvent(event) ? `${formatTime(event.start)}${event.end > event.start && !multiDay ? ` – ${formatTime(event.end)}` : ""} IST` : "";
  const ended = !weekly && istDay(event.end) < istDay(now);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title: event.title, url }); return; }
      await navigator.clipboard.writeText(url);
      setShared("Link copied");
    } catch (err) {
      if (err?.name !== "AbortError") setShared("Could not share. Copy the address from the browser.");
    }
  };

  const button = "inline-flex min-h-tap flex-1 items-center justify-center gap-2 rounded-xl px-4 text-[17px] font-semibold";
  return (
    <Shell title={event.title}>
      {photos[0] && (
        <button type="button" onClick={(click) => setPhoto({ index: 0, trigger: click.currentTarget })} aria-label="Open photo" className="mb-4 block w-full overflow-hidden rounded-2xl">
          <img src={photos[0]} alt="" className="max-h-72 w-full object-cover" />
        </button>
      )}
      {cancelled(event) && <p role="status" className="mb-3 rounded-xl border border-tile p-3 text-lg font-semibold text-tile">This programme has been cancelled.</p>}
      {event.series && <Link to={seriesPath({ slug: toSlug(event.series) || "series" })} className="mb-1 inline-flex min-h-tap items-center gap-1 text-[16px] font-semibold text-tile">{event.series}<Icon name="arrow" size={18} /></Link>}
      <h2 className="break-words font-kannada text-2xl font-semibold leading-relaxed">{event.title}</h2>

      <div className="mt-3 space-y-1 text-[18px]">
        <p className="font-semibold">{when}</p>
        {weekly && next != null && <p className="text-white/85">{istDay(next) === istDay(now) ? "Today" : `Next: ${formatDate(next, true)}`}</p>}
        {weekly && next == null && <p className="text-white/85">No longer held every week.</p>}
        {time && <p className="text-white/85">{time}</p>}
        {ended && <p className="text-[16px] text-white/70">This programme has ended.</p>}
        {venue && <p className="break-words pt-1 text-[17px] text-white/85">{venue}</p>}
      </div>

      <div className="mt-4 flex gap-3">
        {map && <a href={map} target="_blank" rel="noopener noreferrer" className={`${button} bg-tile text-navy`}><Icon name="pin" size={20} />Directions</a>}
        <button type="button" onClick={share} className={`${button} border border-white/40`}><Icon name="share" size={20} />Share</button>
      </div>
      {shared && <p role="status" className="mt-2 text-[16px] text-white/85">{shared}</p>}

      {event.guest && <p className="mt-5 text-[17px]">Guest: {event.guest}</p>}
      {event.description && (
        <section className="mt-6">
          <h3 className="mb-2 text-[16px] font-semibold uppercase tracking-wide text-tile">About</h3>
          <div className="event-description break-words whitespace-pre-line font-kannada text-[18px] leading-relaxed [&_a]:underline [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(event.description, { ALLOWED_TAGS: ["p", "br", "strong", "b", "em", "i", "ul", "ol", "li", "a"], ALLOWED_ATTR: ["href"] }) }} />
        </section>
      )}
      {event.activities.length > 0 && (
        <section className="mt-6">
          <h3 className="text-[16px] font-semibold uppercase tracking-wide text-tile">Schedule <span className="font-normal normal-case tracking-normal text-white/70">· times in IST</span></h3>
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
      {weekly && !event.activities.length && <p className="mt-5 text-[16px] text-white/80">For the time, please <Link to="/contact" className="underline underline-offset-4">contact the trust</Link>.</p>}
      {photos.length > 1 && (
        <section className="mt-6">
          <h3 className="text-[16px] font-semibold uppercase tracking-wide text-tile">Photos</h3>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {photos.map((url, index) => (
              <button type="button" key={url} onClick={(click) => setPhoto({ index, trigger: click.currentTarget })} aria-label={`Open photo ${index + 1}`} className="overflow-hidden rounded-xl">
                <img src={url} alt={`${event.title}, photo ${index + 1}`} loading="lazy" className="aspect-square w-full object-cover" />
              </button>
            ))}
          </div>
        </section>
      )}
      {videos.length > 0 && (
        <section className="mt-6">
          <h3 className="text-[16px] font-semibold uppercase tracking-wide text-tile">Videos</h3>
          <ul className="mt-2 space-y-2">{videos.map((url, index) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer" className="flex min-h-tap items-center gap-2 rounded-xl border border-white/30 px-4 text-[17px]"><Icon name="video" size={20} />Watch video {videos.length > 1 ? index + 1 : ""}</a></li>)}</ul>
        </section>
      )}
      {photo != null && <PhotoViewer key={id} photos={photos} initial={photo.index} title={event.title} restoreFocus={photo.trigger} onClose={() => setPhoto(null)} />}
    </Shell>
  );
}

function Shell({ title, children }) {
  return <Page title="Event" docTitle={title} backTo="/events" variant="gradient" maxWidth="max-w-2xl">{children}</Page>;
}
