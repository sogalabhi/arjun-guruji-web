import { Link } from "react-router-dom";
import { cancelled, dateOnlyEvent, eventPath, isVideoUrl, seriesPath, venueName } from "../../data/eventSchedule";
import { formatTime, istDay } from "../../data/dates";
import { dayMonth, dayNumber, formatRange, monthShort, weekdayShort, whenText } from "./eventFormat";
import Icon from "../../components/ui/Icon";
import { useLang } from "../../i18n/lang";

const photoCount = (event) => [...new Set([event.imageUrl, ...event.gallery].filter((url) => url && !isVideoUrl(url)))].length;

function Row({ to, lead, title, meta, badge }) {
  return (
    <li>
      <Link to={to} className="flex min-h-[64px] items-center gap-3 py-3 active:bg-white/10">
        {lead}
        <div className="min-w-0 flex-1">
          {badge}
          <p className="break-words font-kannada text-[18px] font-semibold leading-snug">{title}</p>
          {meta && <p className="mt-0.5 text-[16px] text-white/80">{meta}</p>}
        </div>
        <Icon name="arrow" size={20} className="shrink-0 text-white/60" />
      </Link>
    </li>
  );
}

function DateBlock({ ms, top }) {
  const { t } = useLang();
  return (
    <div className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-white/10 py-1.5 leading-tight" aria-hidden="true">
      <span className="text-[14px] uppercase text-white/80">{top ?? weekdayShort(ms, t)}</span>
      <span className="text-[22px] font-semibold">{dayNumber(ms)}</span>
      <span className="text-[14px] uppercase text-white/80">{monthShort(ms, t)}</span>
    </div>
  );
}

function TextBlock({ children }) {
  return <div className="flex min-h-[56px] w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-white/10 text-center text-[15px] font-semibold uppercase leading-tight" aria-hidden="true">{children}</div>;
}

const Badge = ({ children }) => <p className="mb-0.5 text-[15px] font-semibold text-tile">{children}</p>;

// One programme. mode: "date" (date block), "time" (today / a chosen day: time instead of date),
// "past" (date block plus photo count).
export function EventRow({ event, mode = "date" }) {
  const { t } = useLang();
  const isCancelled = cancelled(event);
  const when = whenText(event, t);
  const photos = mode === "past" ? photoCount(event) : 0;
  // A weekly programme's dates bound its schedule; they are not a span to show.
  const multiDay = !event.weekly && istDay(event.start) !== istDay(event.end);
  // On a day's list the lead block already says the time, so only a multi-day span is repeated.
  const meta = [event.weekly ? "" : mode !== "time" || multiDay ? when : "", venueName(event), photos ? t.plural("events.photoCount", photos) : ""].filter(Boolean).join(" · ");
  const lead = mode === "time"
    ? <TextBlock>{event.weekly ? t("events.weekly") : dateOnlyEvent(event) || multiDay ? t("events.allDay") : formatTime(event.start, t)}</TextBlock>
    : <DateBlock ms={event.start} />;
  const badge = isCancelled ? <Badge>{t("events.cancelled")}</Badge> : event.live ? <Badge><span className="mr-1.5 inline-block h-2 w-2 animate-pulse rounded-full bg-tile align-middle" aria-hidden="true" />{t("events.happeningNow")}</Badge> : null;
  return <Row to={eventPath(event)} lead={lead} title={event.title} meta={meta} badge={badge} />;
}

// A weekly programme: weekday block, then "Today", "Tomorrow" or "Next: 21 Dec", and the venue.
export function WeeklyRow({ event, next, now }) {
  const { t } = useLang();
  const days = istDay(next) - istDay(now);
  const when = days === 0 ? t("common.today") : days === 1 ? t("common.tomorrow") : t("events.next", { date: dayMonth(next, t) });
  return <Row to={eventPath(event)} lead={<TextBlock>{weekdayShort(next, t)}</TextBlock>} title={event.title} meta={[when, venueName(event)].filter(Boolean).join(" · ")} />;
}

// A festival or multi-day series as one entry.
export function SeriesRow({ series, now = Date.now(), past = false }) {
  const { t } = useLang();
  const started = istDay(series.start) <= istDay(now);
  const meta = [formatRange(series.start, series.end, t), t.plural("events.programmeCount", series.events.length), past && series.photos.length ? t.plural("events.photoCount", series.photos.length) : ""].filter(Boolean).join(" · ");
  const lead = series.imageUrl
    ? <img src={series.imageUrl} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
    : <DateBlock ms={series.start} />;
  return <Row to={seriesPath(series)} lead={lead} title={series.name} meta={meta} badge={!past && started ? <Badge>{t("events.underWay")}</Badge> : null} />;
}

export function RowList({ label, children }) {
  return <ul aria-label={label} className="divide-y divide-white/15">{children}</ul>;
}

export function SectionTitle({ children, id }) {
  return <h2 id={id} className="mb-1 mt-7 text-[16px] font-semibold uppercase tracking-wide text-tile first:mt-0">{children}</h2>;
}
