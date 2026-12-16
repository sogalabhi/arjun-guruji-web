import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Page from "../../layout/Page";
import { getEvents, invalidateEvents } from "../../data/events";
import { agenda } from "../../data/eventSchedule";
import { dateKey } from "../../data/dates";
import { useAsync } from "../../hooks/useAsync";
import { useNow } from "../../hooks/useNow";
import { ErrorState, SkeletonList } from "../../components/ui/States";
import { EventRow, RowList, SectionTitle, SeriesRow, WeeklyRow } from "./EventRow";
import { formatShortDate } from "./eventFormat";
import CalendarView from "./CalendarView";

const PAST_SHOWN = 5;

// /events — one screen: what's on today, what's coming, the weekly routine, and what has been.
// ?view=calendar switches to the month view on the same screen.
export default function EventsPage() {
  const [params, setParams] = useSearchParams();
  const view = params.get("view") === "calendar" ? "calendar" : "list";
  const now = useNow();
  const { data, error, reload } = useAsync(getEvents, [Math.floor(now / 60000)]);
  const retry = () => { invalidateEvents(); reload(); };
  const setView = (next) => setParams(next === "calendar" ? { view: "calendar", ...(params.get("date") ? { date: params.get("date") } : {}) } : {}, { replace: true });

  return (
    <Page title="Events" variant="gradient" maxWidth="max-w-2xl">
      <div role="radiogroup" aria-label="Show events as" className="mb-5 grid grid-cols-2 rounded-xl bg-white/10 p-1">
        {[["list", "List"], ["calendar", "Calendar"]].map(([value, label]) => (
          <button key={value} type="button" role="radio" aria-checked={view === value} onClick={() => setView(value)} className={`min-h-tap rounded-lg text-[17px] font-semibold transition-colors ${view === value ? "bg-tile text-navy" : "text-white/85"}`}>{label}</button>
        ))}
      </div>
      {error ? <ErrorState onRetry={retry} /> : !data ? <SkeletonList rows={5} /> : view === "calendar" ? <CalendarView events={data} now={now} /> : <Agenda events={data} now={now} />}
    </Page>
  );
}

function Agenda({ events, now }) {
  const [showAllPast, setShowAllPast] = useState(false);
  const { today, upcoming, weekly, past } = agenda(events, now);
  const pastCount = past.reduce((n, year) => n + year.items.length, 0);
  let budget = showAllPast ? Infinity : PAST_SHOWN;
  const pastShown = past.map((year) => {
    const items = year.items.slice(0, Math.max(0, budget));
    budget -= items.length;
    return { ...year, items };
  }).filter((year) => year.items.length);

  return (
    <>
      {today.length > 0 && (
        <section aria-labelledby="today-title">
          <SectionTitle id="today-title">Today · {formatShortDate(now)}</SectionTitle>
          <RowList label="Today">{today.map((event) => <EventRow key={event.id} event={event} mode="time" />)}</RowList>
        </section>
      )}

      <section aria-labelledby="upcoming-title">
        <SectionTitle id="upcoming-title">Coming up</SectionTitle>
        {upcoming.length ? (
          <RowList label="Coming up">{upcoming.map((item) => item.kind === "series" ? <SeriesRow key={item.slug} series={item} now={now} /> : <EventRow key={item.id} event={item} />)}</RowList>
        ) : (
          <p className="py-3 text-[17px] text-white/85">No special programmes announced yet.{weekly.length ? " Weekly programmes continue as usual." : ""}</p>
        )}
      </section>

      {weekly.length > 0 && (
        <section aria-labelledby="weekly-title">
          <SectionTitle id="weekly-title">Every week</SectionTitle>
          <RowList label="Every week">{weekly.flatMap((group) => group.events.map((event) => <WeeklyRow key={event.id} event={event} next={group.next} now={now} />))}</RowList>
        </section>
      )}

      {pastCount > 0 && (
        <section aria-labelledby="past-title">
          <SectionTitle id="past-title">Past programmes</SectionTitle>
          {pastShown.map((year) => (
            <div key={year.year}>
              {(past.length > 1 || year.year !== Number(dateKey(now).slice(0, 4))) && <h3 className="mt-3 text-[16px] font-semibold text-white/70">{year.year}</h3>}
              <RowList label={`Past programmes ${year.year}`}>{year.items.map((item) => item.kind === "series" ? <SeriesRow key={item.slug} series={item} past /> : <EventRow key={item.id} event={item} mode="past" />)}</RowList>
            </div>
          ))}
          {pastCount > PAST_SHOWN && (
            <button type="button" onClick={() => setShowAllPast((v) => !v)} aria-expanded={showAllPast} className="mt-3 min-h-tap w-full rounded-xl border border-white/30 px-4 text-[17px] active:bg-white/10">
              {showAllPast ? "Show fewer" : `Show older programmes (${pastCount - PAST_SHOWN})`}
            </button>
          )}
        </section>
      )}
    </>
  );
}
