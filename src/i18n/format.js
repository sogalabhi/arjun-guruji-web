// Dates and times in either language. Indian calendar days, Western digits (as is usual in
// Karnataka), names from the translation table. Pure: callers pass `t`.
const IST_MS = 19800000;

const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

export function weekdayName(t, day, short = false) {
  const width = short ? "short" : "long";
  const name = WEEKDAYS[day];
  return t(`date.weekday.${width}.${name}`);
}
export function monthName(t, month, short = false) {
  const width = short ? "short" : "long";
  const name = MONTHS[month];
  return t(`date.month.${width}.${name}`);
}

const parts = (ms) => {
  const date = new Date(ms + IST_MS);
  return { weekday: date.getUTCDay(), day: date.getUTCDate(), month: date.getUTCMonth(), year: date.getUTCFullYear() };
};

// "Thursday, 15 October 2026" / "Thu, 15 Oct" / "15 Oct 2026" / "ಗುರುವಾರ, 15 ಅಕ್ಟೋಬರ್".
// weekday and month: "long", "short" or off. year: true to add it.
export function formatDay(ms, t, { weekday = false, month = "short", year = false } = {}) {
  const p = parts(ms);
  const date = [p.day, month ? monthName(t, p.month, month === "short") : "", year ? p.year : ""].filter((x) => x !== "").join(" ");
  return weekday ? `${weekdayName(t, p.weekday, weekday === "short")}, ${date}` : date;
}

export const dayOfWeek = (ms) => parts(ms).weekday;
export const dayOfMonth = (ms) => parts(ms).day;
export const monthIndex = (ms) => parts(ms).month;
export const yearOf = (ms) => parts(ms).year;

// "October 2026" / "ಅಕ್ಟೋಬರ್ 2026".
export const formatMonthYear = (ms, t) => `${monthName(t, parts(ms).month)} ${parts(ms).year}`;

// Part of the day for a clock hour (0-23): English only has AM and PM, Kannada also says
// morning, afternoon, evening and night ("ಸಂಜೆ 6:00").
const periodOf = (hour) => (hour < 4 ? "dawn" : hour < 12 ? "morning" : hour < 16 ? "afternoon" : hour < 21 ? "evening" : "night");

// "6:00 PM" / "ಸಂಜೆ 6:00". Without `t` it is English AM/PM.
export function formatClock(ms, t) {
  if (!Number.isFinite(ms)) return "—";
  const date = new Date(ms + IST_MS);
  const hour = date.getUTCHours();
  const h = String(hour % 12 || 12);
  const m = String(date.getUTCMinutes()).padStart(2, "0");
  if (!t) return `${h}:${m} ${hour >= 12 ? "PM" : "AM"}`;
  return t("time.clock", { h, m, p: t(`time.period.${periodOf(hour)}`) });
}
