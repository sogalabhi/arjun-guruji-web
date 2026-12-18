import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Page from "../../layout/Page";
import { getEvents } from "../../data/events";
import { findSeries } from "../../data/eventSchedule";
import { IST_MS, formatDate, istDay } from "../../data/dates";
import { useAsync } from "../../hooks/useAsync";
import { EmptyState, ErrorState, SkeletonList } from "../../components/ui/States";
import { EventRow, RowList } from "./EventRow";
import { formatRange } from "./eventFormat";
import PhotoViewer from "./PhotoViewer";
import { useLang } from "../../i18n/lang";

// /events/series/:slug — a festival or multi-day programme, day by day, with all its photos.
export default function SeriesPage() {
  const { t } = useLang();
  const { slug } = useParams();
  const { data, error, reload } = useAsync(getEvents, []);
  const [photo, setPhoto] = useState(null);
  const series = data ? findSeries(data, slug) : null;

  const days = [];
  for (const event of series?.events ?? []) {
    const day = istDay(event.start);
    if (days.at(-1)?.day !== day) days.push({ day, start: event.start, events: [] });
    days.at(-1).events.push(event);
  }

  return (
    <Page title={t("nav.events")} docTitle={series?.name} backTo="/events" variant="gradient" maxWidth="max-w-2xl">
      {error ? <ErrorState onRetry={reload} /> : !data ? <SkeletonList /> : !series ? (
        <>
          <EmptyState title={t("common.notFound")} message={t("events.seriesNotFound")} />
          <Link to="/events" className="flex min-h-tap items-center justify-center rounded-xl bg-tile px-4 text-[17px] text-navy">{t("events.allEvents")}</Link>
        </>
      ) : (
        <>
          {series.imageUrl && <img src={series.imageUrl} alt="" className="mb-4 max-h-64 w-full rounded-2xl object-cover" />}
          <h2 className="break-words font-kannada text-2xl font-semibold leading-relaxed">{series.name}</h2>
          <p className="mt-1 text-[17px] text-tile">{formatRange(series.start, series.end, t)} {new Date(series.end + IST_MS).getUTCFullYear()} · {t.plural("events.programmeCount", series.events.length)}</p>
          {days.map((day, index) => (
            <section key={day.day} className="mt-6" aria-label={formatDate(day.start, true, t)}>
              <h3 className="text-[16px] font-semibold uppercase tracking-wide text-tile">{days.length > 1 ? `${t("events.dayN", { n: index + 1 })} · ` : ""}{formatDate(day.start, true, t)}</h3>
              <RowList label={formatDate(day.start, true, t)}>{day.events.map((event) => <EventRow key={event.id} event={event} mode="time" />)}</RowList>
            </section>
          ))}
          {series.photos.length > 0 && (
            <section className="mt-8" aria-labelledby="series-photos">
              <h3 id="series-photos" className="text-[16px] font-semibold uppercase tracking-wide text-tile">{t("common.photos")}</h3>
              <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                {series.photos.map((url, index) => (
                  <button type="button" key={url} onClick={(click) => setPhoto({ index, trigger: click.currentTarget })} aria-label={t("events.openPhotoN", { n: index + 1 })} className="overflow-hidden rounded-xl">
                    <img src={url} alt={t("events.photoAlt", { title: series.name, n: index + 1 })} loading="lazy" className="aspect-square w-full object-cover" />
                  </button>
                ))}
              </div>
            </section>
          )}
          {photo && <PhotoViewer photos={series.photos} initial={photo.index} title={series.name} restoreFocus={photo.trigger} onClose={() => setPhoto(null)} />}
        </>
      )}
    </Page>
  );
}
