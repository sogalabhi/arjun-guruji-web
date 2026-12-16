import { istDay } from "./dates.js";
import { publicUrl } from "./eventSchedule.js";

// Pure rules for announcements ("Notices"): mapping, grouping, wording, unread
// counts and the Home popup. No Firebase imports, so tests can load this file.

export const SITE_HOSTS = ["arjunguruji.vercel.app", "www.arjunguruji.vercel.app"];
export const POPUP_DAYS = 7;
export const UNREAD_DAYS = 30;
const DAY_MS = 86400000;
const text = (value) => (typeof value === "string" ? value.trim() : "");

function millis(value) {
  if (value == null) return null;
  const ms = typeof value.toMillis === "function" ? value.toMillis()
    : value instanceof Date ? value.getTime()
    : typeof value === "string" ? Date.parse(value) : NaN;
  return Number.isFinite(ms) ? ms : null;
}

// A link in a notice: a path on this site ("/events/x", or the site's own address)
// becomes { internal: true, to }, any other http(s) address { internal: false, href }.
export function parseLink(value) {
  const raw = text(value);
  if (!raw) return null;
  if (raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\")) return { internal: true, to: raw };
  const href = publicUrl(raw);
  if (!href) return null;
  const url = new URL(href);
  if (SITE_HOSTS.includes(url.hostname)) return { internal: true, to: `${url.pathname}${url.search}${url.hash}` || "/" };
  return { internal: false, href };
}

// One Firestore "Notifications" document, or null when it must not be shown:
// not visible, no title, or no valid date.
export function mapNotice(id, data) {
  if (!data || data.isVisible !== true) return null;
  const title = text(data.title);
  const time = millis(data.dateTime);
  if (!title || time == null) return null;
  return {
    id, title, time,
    description: text(data.description).replace(/\r\n?/g, "\n"),
    imageUrl: publicUrl(data.image),
    link: parseLink(data.onTapLink),
  };
}

// Newest first (ties broken by id so the order is stable).
export const sortNotices = (notices) => [...notices].sort((a, b) => b.time - a.time || (a.id < b.id ? -1 : 1));

// Today / This week (the six days before today) / Earlier, by Indian calendar days.
// A notice dated in the future counts as Today. Empty groups are left out.
export function groupNotices(notices, now = Date.now()) {
  const groups = [
    { key: "today", label: "Today", items: [] },
    { key: "week", label: "This week", items: [] },
    { key: "earlier", label: "Earlier", items: [] },
  ];
  const today = istDay(now);
  for (const notice of sortNotices(notices)) {
    const age = today - istDay(notice.time);
    groups[age <= 0 ? 0 : age < 7 ? 1 : 2].items.push(notice);
  }
  return groups.filter((group) => group.items.length);
}

const dayMonth = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });
const dayMonthYear = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });
const year = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", year: "numeric" });
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"} ago`;

// "Just now", "5 minutes ago", "2 hours ago" (same Indian day), "Yesterday", else "12 Dec" ("12 Dec 2025" in another year).
export function relativeTime(ms, now = Date.now()) {
  const diff = now - ms;
  if (diff < 60000) return "Just now";
  const days = istDay(now) - istDay(ms);
  if (days <= 0) return diff < 3600000 ? plural(Math.floor(diff / 60000), "minute") : plural(Math.floor(diff / 3600000), "hour");
  if (days === 1) return "Yesterday";
  return year.format(ms) === year.format(now) ? dayMonth.format(ms) : dayMonthYear.format(ms);
}

// The "last seen" time kept in storage, or 0 when missing or damaged.
export function parseSeen(raw) {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

// Unread: newer than the last visit to the Notices page, and not older than 30 days
// (so a first visit doesn't show a badge for months-old announcements).
export const isUnread = (notice, seen, now = Date.now()) => notice.time > seen && now - notice.time <= UNREAD_DAYS * DAY_MS;
export const unreadCount = (notices, seen, now = Date.now()) => notices.filter((notice) => isUnread(notice, seen, now)).length;

// The notice to offer as a banner on Home, or null: the newest one, if it is at most
// 7 days old, unread, and not already offered.
export function popupNotice(notices, { seen = 0, shownId = "", now = Date.now() } = {}) {
  const latest = sortNotices(notices)[0];
  if (!latest || latest.id === shownId) return null;
  if (now - latest.time > POPUP_DAYS * DAY_MS || !isUnread(latest, seen, now)) return null;
  return latest;
}
