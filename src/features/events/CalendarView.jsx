import { Link, useSearchParams } from "react-router-dom";
import Icon from "../../components/ui/Icon";
import { dateKey, dateMillis, formatDate, monthCells, shiftMonth, validDate, MIN_DATE, MAX_DATE } from "../../data/dates";
import { eventsOnDate, nextWeeklyOccurrence } from "../../data/eventSchedule";
import { usePanchangPreferences } from "../panchang/preferences";
import { EventRow, RowList } from "./EventRow";
import { useLang } from "../../i18n/lang";
import { formatMonthYear, weekdayName } from "../../i18n/format";

// Month grid on the Events screen: a dot marks days with programmes; the chosen day's
// programmes are listed underneath. The date is kept in the address (?view=calendar&date=).
export default function CalendarView({ events, now }) {
  const { t } = useLang();
  const [params, setParams] = useSearchParams();
  const { city } = usePanchangPreferences();
  const today = dateKey(now);
  const raw = params.get("date");
  const date = validDate(raw) ? raw : today;
  const select = (value) => { if (validDate(value)) setParams({ view: "calendar", date: value }, { replace: true }); };
  const dayEvents = eventsOnDate(events, date).map((event) => event.type === "recurring" ? { ...event, weekly: true } : event);
  const thisMonth = date.slice(0, 7) === today.slice(0, 7);
  const navButton = "flex min-h-tap min-w-tap items-center justify-center rounded-xl text-2xl active:bg-white/10 disabled:opacity-30";

  return (
    <>
      <div className="flex items-center gap-1">
        <button type="button" aria-label={t("events.prevMonth")} onClick={() => select(shiftMonth(date, -1))} disabled={date.slice(0, 7) === MIN_DATE.slice(0, 7)} className={navButton}>‹</button>
        <h2 className="flex-1 text-center text-xl font-semibold" aria-live="polite">{formatMonthYear(dateMillis(date), t)}</h2>
        <button type="button" aria-label={t("events.nextMonth")} onClick={() => select(shiftMonth(date, 1))} disabled={date.slice(0, 7) === MAX_DATE.slice(0, 7)} className={navButton}>›</button>
      </div>
      <div className="mt-2 grid grid-cols-7 text-center text-[15px] text-white/70 [html[lang=kn]_&]:text-[14px]" aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6].map((day) => <span key={day} className="py-1">{weekdayName(t, day, true)}</span>)}</div>
      <div className="grid grid-cols-7 gap-y-1">
        {monthCells(date).map((key, index) => {
          if (!key) return <span key={`empty-${index}`} aria-hidden="true" />;
          const count = eventsOnDate(events, key).length;
          const selected = key === date;
          return (
            <button key={key} type="button" onClick={() => select(key)} aria-pressed={selected} aria-current={key === today ? "date" : undefined}
              aria-label={count ? t.plural("events.dayCount", count, { date: formatDate(dateMillis(key), true, t) }) : t("events.dayNone", { date: formatDate(dateMillis(key), true, t) })}
              className={`mx-auto flex h-12 w-12 flex-col items-center justify-center rounded-full text-[18px] ${selected ? "bg-tile font-semibold text-navy" : key === today ? "font-semibold ring-2 ring-inset ring-tile" : "active:bg-white/10"}`}>
              <span>{Number(key.slice(-2))}</span>
              <span className={`mt-0.5 h-1.5 w-1.5 rounded-full ${count ? (selected ? "bg-navy" : "bg-tile") : "bg-transparent"}`} aria-hidden="true" />
            </button>
          );
        })}
      </div>
      {!thisMonth && <button type="button" onClick={() => select(today)} className="mt-3 min-h-tap rounded-xl border border-white/30 px-4 text-[16px] active:bg-white/10">{t("events.backToToday")}</button>}

      <section className="mt-6" aria-labelledby="day-title">
        <h2 id="day-title" className="text-[16px] font-semibold uppercase tracking-wide text-tile">{formatDate(dateMillis(date), true, t)}</h2>
        {dayEvents.length ? (
          <RowList label={t("events.dayList")}>{dayEvents.map((event) => <EventRow key={event.id} event={event} mode="time" />)}</RowList>
        ) : (
          <p className="py-3 text-[17px] text-white/85">{t("events.dayEmpty")}{" "}
            <NextHint events={events} date={date} onPick={select} />
          </p>
        )}
        <Link to={`/panchang?${new URLSearchParams({ date, city })}`} className="mt-2 inline-flex min-h-tap items-center gap-1 text-[16px] text-white/85 underline decoration-white/40 underline-offset-4">{t("events.panchangForDay")}<Icon name="arrow" size={18} /></Link>
      </section>
    </>
  );
}

// "Next: Wed, 23 Dec" — jumps to the next day that has a programme.
function NextHint({ events, date, onPick }) {
  const { t } = useLang();
  const from = dateMillis(date);
  let next = null;
  for (const event of events) {
    const at = event.type === "recurring" ? nextWeeklyOccurrence(event, from) : event.start >= from ? event.start : null;
    if (at != null && dateKey(at) > date && (next == null || at < next)) next = at;
  }
  if (next == null) return null;
  const key = dateKey(next);
  return <button type="button" onClick={() => onPick(key)} className="underline decoration-white/40 underline-offset-4">{t("events.nextProgrammeOn", { date: formatDate(dateMillis(key), false, t) })}</button>;
}
