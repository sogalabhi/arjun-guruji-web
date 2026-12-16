import assert from "node:assert/strict";
import test from "node:test";
import { agenda, findSeries, mapEvent, seriesList, seriesPath, venueName } from "../src/data/eventSchedule.js";

// Thursday 17 Dec 2026, 10:00 IST.
const now = Date.parse("2026-12-17T10:00:00+05:30");
const ist = (iso) => `${iso}+05:30`;
const event = (id, start, end = start, extra = {}) => mapEvent(id, { title: id, eventType: "Simple", startDate: ist(start), endDate: ist(end), ...extra });
const weekly = (id, day, extra = {}) => mapEvent(id, { title: id, eventType: "Recurring", frequency: "weekly", day, startDate: ist("2025-04-12T00:00:00"), endDate: ist("2030-12-31T00:00:00"), ...extra });

test("today lists one-off, running multi-day and weekly programmes due today, weekly and all-day first", () => {
  const evening = event("evening", "2026-12-17T18:00:00", "2026-12-17T20:00:00");
  const morning = event("morning", "2026-12-17T07:00:00", "2026-12-17T08:00:00");
  const running = event("running", "2026-12-15T09:00:00", "2026-12-18T18:00:00");
  const thursday = weekly("thursday arati", "Thursday");
  const monday = weekly("monday arati", "Monday");
  const { today } = agenda([evening, morning, running, thursday, monday], now);
  assert.deepEqual(today.map((e) => e.id), ["thursday arati", "morning", "running", "evening"]);
  assert.equal(today.find((e) => e.id === "running").live, true);
  assert.equal(today.find((e) => e.id === "morning").live, false);
  assert.equal(today.find((e) => e.id === "evening").live, false);
});

test("every one-off event lands in exactly one of upcoming or past unless it is today", () => {
  const past = event("past", "2026-12-10T00:00:00");
  const yesterday = event("yesterday", "2026-12-16T18:00:00", "2026-12-16T20:00:00");
  const future = event("future", "2026-12-23T00:00:00");
  const result = agenda([past, yesterday, future], now);
  assert.deepEqual(result.upcoming.map((e) => e.id), ["future"]);
  assert.deepEqual(result.past.flatMap((y) => y.items.map((e) => e.id)), ["yesterday", "past"]);
  assert.equal(result.today.length, 0);
});

test("weekly programmes are grouped by weekday, next first, and ended or completed ones are dropped", () => {
  const sai = weekly("sai baba arti", "Thursday");
  const bhajan = weekly("bhajan", "Thursday");
  const monday = weekly("monday arati", "Monday");
  const ended = weekly("ended", "Friday", { endDate: ist("2025-12-31T00:00:00") });
  const completed = weekly("completed", "Saturday", { status: "Completed" });
  const { weekly: days, past } = agenda([monday, sai, bhajan, ended, completed], now);
  assert.deepEqual(days.map((d) => d.day), ["thursday", "monday"]);
  assert.deepEqual(days[0].events.map((e) => e.id), ["sai baba arti", "bhajan"]);
  assert.equal(days[0].next, Date.parse(ist("2026-12-17T00:00:00")));
  assert.equal(past.length, 0, "expired weekly programmes are not past events");
});

test("a series is one entry: upcoming while any day is ahead, past once it has ended", () => {
  const nav = (day, n) => event(`nv${day}_${n}`, `2026-12-${day}T09:00:00`, `2026-12-${day}T11:00:00`, { series: "Navaratri 2026", imageUrl: n === 1 && day === 16 ? "https://example.org/a.jpg" : "", galleryLinks: ["https://example.org/b.jpg", "https://youtu.be/x"] });
  const running = [nav(16, 1), nav(16, 2), nav(17, 1), nav(18, 1)];
  const result = agenda(running, now);
  assert.equal(result.upcoming.length, 1);
  assert.equal(result.upcoming[0].kind, "series");
  assert.equal(result.upcoming[0].name, "Navaratri 2026");
  assert.equal(result.upcoming[0].events.length, 4);
  assert.deepEqual(result.upcoming[0].photos, ["https://example.org/a.jpg", "https://example.org/b.jpg"]);
  assert.deepEqual(result.today.map((e) => e.id), ["nv17_1"], "today's programmes of a series are listed individually");
  assert.equal(result.past.length, 0);

  const ended = agenda(running, Date.parse("2026-12-19T10:00:00+05:30"));
  assert.equal(ended.upcoming.length, 0);
  assert.equal(ended.past[0].items.length, 1);
  assert.equal(ended.past[0].items[0].kind, "series");
});

test("series links use English letters and can be found again", () => {
  const events = [event("a", "2026-10-11T09:00:00", "2026-10-11T10:00:00", { series: "ನವರಾತ್ರಿ 2026" })];
  const [series] = seriesList(events);
  assert.equal(series.slug, "navaratri-2026");
  assert.equal(seriesPath(series), "/events/series/navaratri-2026");
  assert.equal(findSeries(events, "navaratri-2026").events.length, 1);
  assert.equal(findSeries(events, "missing"), null);
});

test("past events are grouped by year, newest first", () => {
  const result = agenda([event("2025", "2025-07-10T00:00:00"), event("2026a", "2026-10-20T00:00:00"), event("2026b", "2026-07-10T00:00:00")], now);
  assert.deepEqual(result.past.map((y) => [y.year, y.items.map((e) => e.id)]), [[2026, ["2026a", "2026b"]], [2025, ["2025"]]]);
});

test("venue names drop the postal address and links", () => {
  const named = (venue, extra = {}) => venueName(event("v", "2026-12-23T00:00:00", "2026-12-23T00:00:00", { venue, ...extra }));
  assert.equal(named("Sri Gurunivasa, No. 36, Geethanikethana, Sonarbeedi, Mysuru"), "Sri Gurunivasa");
  assert.equal(named("Santanivasa, near Ashokpuram railway station"), "Santanivasa");
  assert.equal(named("https://maps.app.goo.gl/x", { city: "Mysuru" }), "Mysuru");
  assert.equal(named("", { place: "Ashrama, Harohalli" }), "Ashrama");
});

test("placeholder venues such as TBD are not shown", () => {
  const named = (venue, city = "") => venueName(event("v", "2026-12-23T00:00:00", "2026-12-23T00:00:00", { venue, city }));
  assert.equal(named("TBD"), "");
  assert.equal(named("TBD ", "Mysuru"), "Mysuru");
  assert.equal(named("tba"), "");
});
