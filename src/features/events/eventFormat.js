import { dateOnlyEvent } from "../../data/eventSchedule";
import { formatTime, istDay } from "../../data/dates";

// Short date and time wording shared by the event screens.
const part = (options) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...options });
export const weekdayShort = part({ weekday: "short" });
export const monthShort = part({ month: "short" });
export const dayNumber = part({ day: "numeric" });
export const shortDate = part({ weekday: "short", day: "numeric", month: "short" });
export const dayMonth = part({ day: "numeric", month: "short" });
const WEEKDAY_NAMES = { sunday: "Sunday", monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday", saturday: "Saturday" };

export const weekdayName = (day) => WEEKDAY_NAMES[day] ?? "";
export const formatShortDate = (ms) => shortDate.format(ms);

// "11–20 Oct" or "28 Sep – 2 Oct".
export function formatRange(start, end) {
  if (istDay(start) === istDay(end)) return dayMonth.format(start);
  const sameMonth = monthShort.format(start) === monthShort.format(end);
  return sameMonth ? `${dayNumber.format(start)}–${dayMonth.format(end)}` : `${dayMonth.format(start)} – ${dayMonth.format(end)}`;
}

// When, in a few words: "6:00 PM – 8:30 PM", "11 Oct – 20 Oct" for several days, or "" for a single all-day date.
export function whenText(event) {
  if (istDay(event.start) !== istDay(event.end)) return `${dayMonth.format(event.start)} – ${dayMonth.format(event.end)}`;
  if (dateOnlyEvent(event)) return "";
  return event.end > event.start ? `${formatTime(event.start)} – ${formatTime(event.end)}` : formatTime(event.start);
}
