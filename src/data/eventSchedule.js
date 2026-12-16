import { DAY_MS as DAY, IST_MS as IST, istDay as dayOf, dateMillis } from "./dates.js";
import { toSlug } from "./search.js";
const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const text = (value) => typeof value === "string" ? value.trim() : "";
const isMidnight = (ms) => Math.floor(((ms + IST) % DAY) / 60000) === 0;

function timestamp(value) {
  if (value == null) return null;
  const ms = typeof value.toMillis === "function" ? value.toMillis()
    : value instanceof Date ? value.getTime()
    : typeof value === "string" ? Date.parse(value) : NaN;
  return Number.isFinite(ms) ? ms : null;
}

export function publicUrl(value) {
  try {
    const url = new URL(text(value));
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}

export const isVideoUrl = (url) => /(?:youtube\.com|youtu\.be|vimeo\.com|\.(?:mp4|webm)(?:[?#]|$))/i.test(url);
export const eventPath = (event) => `/events/${encodeURIComponent(event.slug || event.id)}`;

// Gives each event a link in English letters, so shared links don't turn into
// %E0%B2... strings: the title plus the start date ("shri-mahaganapati-homa-2025-09-22"),
// or just the title for weekly programmes. Digits in the title are dropped since
// the date is added. An event's own "slug" field, when set, is used instead.
// Repeated slugs get -2, -3 in id order so they stay stable.
export function withSlugs(events) {
  const taken = new Map();
  const slugs = new Map();
  for (const event of [...events].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))) {
    const name = toSlug(event.title.replace(/[0-9೦-೯]+/g, " "));
    const date = new Date(dayOf(event.start) * DAY).toISOString().slice(0, 10);
    const base = event.linkName || (!name ? toSlug(event.id) || "event" : event.frequency === "weekly" ? name : `${name}-${date}`);
    const count = (taken.get(base) ?? 0) + 1;
    taken.set(base, count);
    slugs.set(event, count === 1 ? base : `${base}-${count}`);
  }
  return events.map((event) => ({ ...event, slug: slugs.get(event) }));
}

// Finds an event by its slug, or by its Firestore id so links shared before slugs still work.
export const findEvent = (events, key) =>
  events.find((event) => event.slug === key) ?? events.find((event) => event.id === key) ?? null;
export const cancelled = (event) => ["cancelled", "canceled"].includes(event.status);
export const dateOnlyEvent = (event) => isMidnight(event.start) && isMidnight(event.end);

export function nextWeeklyOccurrence(event, from = Date.now()) {
  const weekday = WEEKDAYS.indexOf(event.day);
  if (event.frequency !== "weekly" || weekday < 0) return null;
  const firstDay = Math.max(dayOf(from), dayOf(event.start));
  const occurrenceDay = firstDay + (weekday - new Date(firstDay * DAY).getUTCDay() + 7) % 7;
  return occurrenceDay > dayOf(event.end) ? null : occurrenceDay * DAY - IST;
}

export function mapEvent(id, data) {
  const start = timestamp(data.startDate);
  const end = timestamp(data.endDate) ?? start;
  const title = text(data.title);
  // Malformed test records should not hide valid programmes.
  if (!title || (title === id && /^[A-Za-z0-9]{20}$/.test(id)) || start == null || end == null || end < start) return null;
  return {
    id, title, start, end,
    type: text(data.eventType).toLowerCase(),
    frequency: text(data.frequency).toLowerCase(),
    day: text(data.day).toLowerCase(),
    status: text(data.status).toLowerCase(),
    venue: text(data.venue), city: text(data.city), place: text(data.place),
    description: text(data.description), guest: text(data.guest),
    featured: data.isFeatured === true || text(data.eventType).toLowerCase() === "featured",
    gallery: Array.isArray(data.galleryLinks) ? data.galleryLinks.map(publicUrl).filter(Boolean) : [],
    imageUrl: publicUrl(data.imageUrl), mapUrl: publicUrl(data.mapUrl) || publicUrl(data.venue),
    activities: Array.isArray(data.activities) ? data.activities.filter((a) => a && typeof a === "object").map((a) => ({ time: text(a.time), activity: text(a.activity), venue: text(a.venue) })).filter((a) => a.activity) : [],
    tags: Array.isArray(data.tags) ? data.tags.map(text).filter(Boolean) : [],
    // Optional: programmes that belong together (e.g. "Navaratri 2026") share a series name
    // and are listed as one entry.
    series: text(data.series),
    // Optional: a fixed link name ("sai-baba-arti"), so the link stays short and doesn't
    // change when the title does.
    linkName: toSlug(text(data.slug)),
  };
}

// One-off programmes running right now: timed events between their start and end,
// and date-only events on any of their days. Weekly programmes have no times, so
// they're never "happening now"; Home shows them as today's programme instead.
export function happeningNow(events, now = Date.now()) {
  const today = dayOf(now);
  return events
    .filter((event) => {
      if (event.type === "recurring" || ["cancelled", "canceled", "completed", "past"].includes(event.status)) return false;
      return dateOnlyEvent(event) ? dayOf(event.start) <= today && today <= dayOf(event.end) : event.start <= now && now < event.end;
    })
    .sort((a, b) => a.start - b.start || a.id.localeCompare(b.id))
    .map((event) => ({ ...event, live: true, dateOnly: dateOnlyEvent(event) }));
}

export function nextProgramme(events, now = Date.now()) {
  const today = dayOf(now);
  const candidates = [];
  for (const event of events) {
    if (["cancelled", "canceled", "completed", "past"].includes(event.status) || dayOf(event.end) < today) continue;

    if (event.type === "recurring") {
      // A recurring document's dates bound its schedule; they are not a
      // single event running continuously between those dates.
      const occurrence = nextWeeklyOccurrence(event, now);
      if (occurrence == null) continue;
      candidates.push({ ...event, occurrence, today: dayOf(occurrence) === today, recurring: true });
    } else {
      const dateOnly = dateOnlyEvent(event);
      if (!dateOnly && event.end < now) continue;
      candidates.push({ ...event, occurrence: event.start, today: dayOf(event.start) <= today, recurring: false, dateOnly });
    }
  }
  candidates.sort((a, b) => Number(b.today) - Number(a.today) || a.occurrence - b.occurrence || a.id.localeCompare(b.id));
  return candidates[0] ?? null;
}

export function groupEvents(events, now = Date.now()) {
  const today = dayOf(now);
  const groups = { happening: [], weekly: [], upcoming: [], past: [] };
  for (const event of events) {
    if (dayOf(event.end) < today) groups.past.push(event);
    else if (dayOf(event.start) > today) groups.upcoming.push(event);
    else if (event.type === "recurring") groups.weekly.push(event);
    else groups.happening.push(event);
  }
  groups.past.sort((a, b) => b.end - a.end);
  groups.happening.sort((a, b) => a.start - b.start);
  for (const key of ["weekly", "upcoming"]) groups[key].sort((a, b) => (a.type === "recurring" ? nextWeeklyOccurrence(a, now) ?? a.start : a.start) - (b.type === "recurring" ? nextWeeklyOccurrence(b, now) ?? b.start : b.start));
  return groups;
}

export function eventsOnDate(events, key) {
  const date = dateMillis(key);
  if (date == null) return [];
  const day = dayOf(date);
  return events.filter((event) => {
    if (day < dayOf(event.start) || day > dayOf(event.end)) return false;
    if (event.type !== "recurring") return true;
    return event.frequency === "weekly" && WEEKDAYS[new Date(day * DAY).getUTCDay()] === event.day;
  }).sort((a, b) => a.start - b.start);
}

// ---- Agenda: the Events page, organised around "what's on, and when do I go?" ----

export const seriesPath = (series) => `/events/series/${encodeURIComponent(series.slug)}`;
const seriesSlug = (name) => toSlug(name) || "series";

// A venue's name without its postal address: "Sri Gurunivasa, No. 36, …" → "Sri Gurunivasa".
// Placeholders such as "TBD" count as no venue.
const PLACEHOLDER = /^(tbd|tba|to be (decided|announced)|-+|na|n\/a)$/i;
export const isPlaceholder = (value) => PLACEHOLDER.test(value.trim());
export function venueName(event) {
  const first = (value) => {
    const name = (publicUrl(value) ? "" : value).split(",")[0].trim();
    return PLACEHOLDER.test(name) ? "" : name;
  };
  return first(event.venue) || first(event.place) || first(event.city);
}

const active = (event) => !["completed", "past"].includes(event.status);
const isWeekly = (event) => event.type === "recurring" && event.frequency === "weekly" && WEEKDAYS.includes(event.day);

// Every series by slug: { slug, name, events (by start), start, end, imageUrl, photos }.
export function seriesList(events) {
  const byName = new Map();
  for (const event of events) {
    if (!event.series || event.type === "recurring") continue;
    if (!byName.has(event.series)) byName.set(event.series, []);
    byName.get(event.series).push(event);
  }
  return [...byName].map(([name, members]) => {
    members.sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
    const photos = [...new Set(members.flatMap((e) => [e.imageUrl, ...e.gallery]).filter((url) => url && !isVideoUrl(url)))];
    return { kind: "series", slug: seriesSlug(name), name, events: members, start: members[0].start, end: Math.max(...members.map((e) => e.end)), imageUrl: members.find((e) => e.imageUrl)?.imageUrl || photos[0] || "", photos };
  });
}

export const findSeries = (events, slug) => seriesList(events).find((series) => series.slug === slug) ?? null;

// today:    programmes on today's IST date (one-off, multi-day running, and weekly ones due today), by time.
// upcoming: later one-off programmes and series, soonest first. A series already under way stays here until it ends.
// weekly:   active weekly programmes grouped by weekday, starting with the next one: [{ day, next, events }].
// past:     ended programmes and series, most recent first, grouped by year: [{ year, items }].
export function agenda(events, now = Date.now()) {
  const today = dayOf(now);
  const series = seriesList(events);
  const result = { today: [], upcoming: [], weekly: [], past: [] };

  for (const event of events) {
    if (isWeekly(event)) {
      if (dayOf(event.end) < today || !active(event)) continue;
      const next = nextWeeklyOccurrence(event, now);
      if (next == null) continue;
      if (dayOf(next) === today) result.today.push({ ...event, kind: "event", weekly: true });
      const group = result.weekly.find((g) => g.day === event.day);
      if (group) group.events.push(event);
      else result.weekly.push({ day: event.day, next, events: [event] });
      continue;
    }
    if (event.type === "recurring") continue;
    const onToday = dayOf(event.start) <= today && today <= dayOf(event.end);
    if (onToday) result.today.push({ ...event, kind: "event", live: !cancelled(event) && (dateOnlyEvent(event) || (event.start <= now && now < event.end)) });
    if (event.series) continue;
    if (dayOf(event.start) > today) result.upcoming.push({ ...event, kind: "event" });
    else if (dayOf(event.end) < today) result.past.push({ ...event, kind: "event" });
  }
  for (const group of series) {
    if (dayOf(group.end) < today) result.past.push(group);
    else if (group.events.some((e) => dayOf(e.start) > today)) result.upcoming.push(group);
  }

  const timeOfDay = (e) => (e.weekly || dateOnlyEvent(e) ? -1 : (e.start + IST) % DAY);
  result.today.sort((a, b) => timeOfDay(a) - timeOfDay(b) || a.title.localeCompare(b.title));
  result.upcoming.sort((a, b) => a.start - b.start || (a.id ?? a.slug).localeCompare(b.id ?? b.slug));
  result.weekly.sort((a, b) => a.next - b.next);
  result.past.sort((a, b) => b.end - a.end);
  const years = new Map();
  for (const item of result.past) {
    const year = new Date(item.end + IST).getUTCFullYear();
    if (!years.has(year)) years.set(year, []);
    years.get(year).push(item);
  }
  result.past = [...years].map(([year, items]) => ({ year, items }));
  return result;
}
