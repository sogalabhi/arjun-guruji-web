import { dateOnlyEvent } from "../../data/eventSchedule";
import { formatTime, istDay } from "../../data/dates";
import { dayOfMonth, dayOfWeek, formatDay, monthIndex, monthName, weekdayName as nameOfDay } from "../../i18n/format";

// Short date and time wording shared by the event screens. `t` is the translator from useLang().
export const weekdayShort = (ms, t) => nameOfDay(t, dayOfWeek(ms), true);
export const monthShort = (ms, t) => monthName(t, monthIndex(ms), true);
export const dayNumber = (ms) => String(dayOfMonth(ms));
export const dayMonth = (ms, t) => formatDay(ms, t, { month: "short" });
export const formatShortDate = (ms, t) => formatDay(ms, t, { weekday: "short", month: "short" });

// "Friday" / "ಶುಕ್ರವಾರ" for an event's day ("friday") from Firestore.
export function weekdayName(day, t) {
  if (typeof day !== "string" || day.length < 3) return "";
  const name = day.slice(0, 3).toLowerCase();
  return t(`date.weekday.long.${name}`);
}

// "11–20 Oct" or "28 Sep – 2 Oct".
export function formatRange(start, end, t) {
  if (istDay(start) === istDay(end)) return dayMonth(start, t);
  const sameMonth = monthIndex(start) === monthIndex(end);
  return sameMonth ? `${dayNumber(start)}–${dayMonth(end, t)}` : `${dayMonth(start, t)} – ${dayMonth(end, t)}`;
}

// When, in a few words: "6:00 PM – 8:30 PM", "11 Oct – 20 Oct" for several days, or "" for a single all-day date.
export function whenText(event, t) {
  if (istDay(event.start) !== istDay(event.end)) return `${dayMonth(event.start, t)} – ${dayMonth(event.end, t)}`;
  if (dateOnlyEvent(event)) return "";
  return event.end > event.start ? `${formatTime(event.start, t)} – ${formatTime(event.end, t)}` : formatTime(event.start, t);
}
