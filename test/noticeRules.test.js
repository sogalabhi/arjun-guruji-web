import assert from "node:assert/strict";
import test from "node:test";
import { tEn, tKn } from "./helpers/i18n.js";
import { groupNotices, isUnread, mapNotice, parseLink, parseSeen, popupNotice, relativeTime, sortNotices, unreadCount } from "../src/data/noticeRules.js";

const ist = (iso) => Date.parse(`${iso}+05:30`);
const DAY = 86400000;
// Thursday 17 Dec 2026, 15:00 IST.
const now = ist("2026-12-17T15:00:00");
const make = (id, iso, extra = {}) => mapNotice(id, { title: id, dateTime: new Date(ist(iso)), isVisible: true, ...extra });

test("a visible record maps its fields, with line breaks and cleaned links", () => {
  const n = mapNotice("a", { title: " Guru Purnima ", description: "one\r\ntwo ", dateTime: { toMillis: () => 1000 }, image: "https://x/i.jpg", onTapLink: "https://example.org/p", isVisible: true });
  assert.deepEqual(n, { id: "a", title: "Guru Purnima", time: 1000, description: "one\ntwo", imageUrl: "https://x/i.jpg", link: { internal: false, href: "https://example.org/p" } });
});

test("hidden records, missing titles and bad dates are ignored", () => {
  const ok = { title: "T", dateTime: new Date(), isVisible: true };
  assert.ok(mapNotice("a", ok));
  assert.equal(mapNotice("a", { ...ok, isVisible: false }), null);
  assert.equal(mapNotice("a", { ...ok, isVisible: "true" }), null);
  assert.equal(mapNotice("a", { ...ok, isVisible: undefined }), null);
  assert.equal(mapNotice("a", { ...ok, title: "  " }), null);
  assert.equal(mapNotice("a", { ...ok, title: 5 }), null);
  assert.equal(mapNotice("a", { ...ok, dateTime: undefined }), null);
  assert.equal(mapNotice("a", { ...ok, dateTime: "nonsense" }), null);
  assert.equal(mapNotice("a", { ...ok, dateTime: new Date("nope") }), null);
  assert.equal(mapNotice("a", null), null);
});

test("image and link accept only http(s) addresses; optional fields default to empty", () => {
  const n = mapNotice("a", { title: "T", dateTime: new Date(), isVisible: true, image: "javascript:alert(1)", onTapLink: "javascript:alert(1)" });
  assert.equal(n.imageUrl, "");
  assert.equal(n.link, null);
  assert.equal(n.description, "");
  assert.equal(mapNotice("a", { title: "T", dateTime: new Date(), isVisible: true, onTapLink: "ftp://x/y" }).link, null);
});

test("links to this site or starting with / are internal; others are external", () => {
  assert.deepEqual(parseLink("https://arjunguruji.vercel.app/events/homa?x=1#top"), { internal: true, to: "/events/homa?x=1#top" });
  assert.deepEqual(parseLink("https://arjunguruji.vercel.app"), { internal: true, to: "/" });
  assert.deepEqual(parseLink("/audio"), { internal: true, to: "/audio" });
  assert.deepEqual(parseLink("https://youtu.be/abc"), { internal: false, href: "https://youtu.be/abc" });
  assert.deepEqual(parseLink("https://arjunguruji.vercel.app.evil.com/x"), { internal: false, href: "https://arjunguruji.vercel.app.evil.com/x" });
  assert.equal(parseLink("//evil.com/x"), null);
  assert.equal(parseLink(""), null);
  assert.equal(parseLink(undefined), null);
});

test("notices are newest first", () => {
  const list = sortNotices([make("old", "2026-12-01T10:00:00"), make("new", "2026-12-16T10:00:00"), make("mid", "2026-12-10T10:00:00")]);
  assert.deepEqual(list.map((n) => n.id), ["new", "mid", "old"]);
});

test("grouping: Today, This week, Earlier, split at Indian midnight", () => {
  const list = [
    make("late-yesterday", "2026-12-16T23:59:00"),
    make("early-today", "2026-12-17T00:01:00"),
    make("six-days", "2026-12-11T09:00:00"),
    make("seven-days", "2026-12-10T23:59:00"),
    make("future", "2026-12-18T09:00:00"),
  ];
  const groups = groupNotices(list, now, tEn);
  assert.deepEqual(groups.map((g) => [g.label, g.items.map((n) => n.id)]), [
    ["Today", ["future", "early-today"]],
    ["This week", ["late-yesterday", "six-days"]],
    ["Earlier", ["seven-days"]],
  ]);
});

test("grouping follows India's day, not UTC's, across midnight", () => {
  // 18:29 UTC is 23:59 IST; 18:31 UTC is 00:01 IST the next day.
  const before = ist("2026-12-17T23:59:00");
  const after = ist("2026-12-18T00:01:00");
  const notice = make("n", "2026-12-17T23:30:00");
  assert.equal(groupNotices([notice], before, tEn)[0].label, "Today");
  assert.equal(groupNotices([notice], after, tEn)[0].label, "This week");
  assert.equal(groupNotices([], now, tEn).length, 0);
});

test("relative time wording", () => {
  const at = (iso) => relativeTime(ist(iso), now, tEn);
  assert.equal(at("2026-12-17T14:59:40"), "Just now");
  assert.equal(relativeTime(now + 5000, now, tEn), "Just now");
  assert.equal(at("2026-12-17T14:59:00"), "1 minute ago");
  assert.equal(at("2026-12-17T14:15:00"), "45 minutes ago");
  assert.equal(at("2026-12-17T14:00:00"), "1 hour ago");
  assert.equal(at("2026-12-17T13:00:00"), "2 hours ago");
  assert.equal(at("2026-12-17T00:05:00"), "14 hours ago");
  assert.equal(at("2026-12-16T23:55:00"), "Yesterday");
  assert.equal(at("2026-12-16T01:00:00"), "Yesterday");
  assert.equal(at("2026-12-15T10:00:00"), "15 Dec");
  assert.equal(at("2026-03-02T10:00:00"), "2 Mar");
  assert.equal(at("2025-12-30T10:00:00"), "30 Dec 2025");
});

test("yesterday is by Indian day even less than 24 hours ago", () => {
  assert.equal(relativeTime(ist("2026-12-17T23:50:00"), ist("2026-12-18T00:10:00"), tEn), "Yesterday");
});

test("unread counting uses the last-seen time and ignores very old notices", () => {
  const list = [make("a", "2026-12-17T10:00:00"), make("b", "2026-12-15T10:00:00"), make("c", "2026-12-01T10:00:00"), make("ancient", "2026-10-01T10:00:00")];
  assert.equal(unreadCount(list, 0, now), 3);
  assert.equal(unreadCount(list, ist("2026-12-14T00:00:00"), now), 2);
  assert.equal(unreadCount(list, now, now), 0);
  assert.equal(unreadCount([], 0, now), 0);
  assert.equal(isUnread(list[3], 0, now), false);
});

test("stored last-seen values: damaged becomes zero", () => {
  assert.equal(parseSeen("1700000000000"), 1700000000000);
  assert.equal(parseSeen(""), 0);
  assert.equal(parseSeen("abc"), 0);
  assert.equal(parseSeen(null), 0);
  assert.equal(parseSeen("-5"), 0);
});

test("popup: the newest notice, once, if recent and unread", () => {
  const latest = make("latest", "2026-12-16T10:00:00");
  const older = make("older", "2026-12-10T10:00:00");
  const list = [older, latest];
  assert.equal(popupNotice(list, { now }).id, "latest");
  // Already offered once.
  assert.equal(popupNotice(list, { now, shownId: "latest" }), null);
  // A newer notice is offered even after an older one was.
  assert.equal(popupNotice(list, { now, shownId: "older" }).id, "latest");
  // Already read.
  assert.equal(popupNotice(list, { now, seen: ist("2026-12-16T12:00:00") }), null);
  // Only the newest is considered: an unread older one is not offered when the newest was read.
  assert.equal(popupNotice([older, latest], { now, seen: latest.time }), null);
  assert.equal(popupNotice([], { now }), null);
});

test("popup: not after seven days", () => {
  const edge = make("edge", "2026-12-10T15:00:00");
  const old = make("old", "2026-12-10T14:59:00");
  assert.equal(popupNotice([edge], { now }).id, "edge");
  assert.equal(popupNotice([old], { now }), null);
  assert.equal(popupNotice([old], { now: old.time + 7 * DAY }).id, "old");
});

test("notice groups and times read in Kannada, with Western digits", () => {
  const list = [make("a", "2026-12-17T10:00:00"), make("b", "2026-12-01T10:00:00")];
  assert.deepEqual(groupNotices(list, now, tKn).map((g) => g.label), ["ಇಂದು", "ಹಿಂದಿನವು"]);
  const at = (iso) => relativeTime(ist(iso), now, tKn);
  assert.equal(at("2026-12-17T14:59:40"), "ಈಗಷ್ಟೇ");
  assert.equal(at("2026-12-17T14:15:00"), "45 ನಿಮಿಷಗಳ ಹಿಂದೆ");
  assert.equal(at("2026-12-17T14:00:00"), "1 ಗಂಟೆಯ ಹಿಂದೆ");
  assert.equal(at("2026-12-16T23:55:00"), "ನಿನ್ನೆ");
  assert.equal(at("2026-12-15T10:00:00"), "15 ಡಿಸೆಂ");
  assert.equal(at("2025-12-30T10:00:00"), "30 ಡಿಸೆಂ 2025");
});
