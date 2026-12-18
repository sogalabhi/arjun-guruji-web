import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { makeT, pickLanguage } from "../src/i18n/translate.js";
import { formatClock, formatDay, formatMonthYear, weekdayName, monthName } from "../src/i18n/format.js";
import { formatDate, formatTime, dateMillis } from "../src/data/dates.js";
import { spokenTime } from "../src/audio/time.js";
import { table, tEn, tKn } from "./helpers/i18n.js";

const KANNADA = /[\u0C80-\u0CFF]/;
const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

// Words that stay the same in Kannada on purpose: names of services and abbreviations.
const SAME_IN_KANNADA = new Set(["lang.name.en", "books.pdf", "today.dateIst", "time.clock", "settings.sizeOf", "reader.placeOf", "ab.subtitle", "events.timesIst", "donate.upiId", "reader.ofN", "settings.shareText"]);

test("every key has a non-empty English and Kannada text", () => {
  const keys = Object.keys(table);
  assert.ok(keys.length > 300);
  for (const key of keys) {
    assert.deepEqual(Object.keys(table[key]).sort(), ["en", "kn"], key);
    assert.ok(table[key].en.trim(), `${key}: empty English`);
    assert.ok(table[key].kn.trim(), `${key}: empty Kannada`);
  }
});

test("Kannada texts are really in Kannada (apart from a few names) and use the same {placeholders}", () => {
  for (const [key, { en, kn }] of Object.entries(table)) {
    assert.equal(placeholders(kn), placeholders(en), `${key}: placeholders differ`);
    if (!SAME_IN_KANNADA.has(key) && !/^(lang\.setting|ios\.|contact\.(whatsapp|call|directionsTo|openMaps|tapSub)|consent\.text|settings\.usageText|search\.emptyMessage)/.test(key)) {
      assert.ok(KANNADA.test(kn), `${key}: Kannada text has no Kannada letters`);
    }
  }
});

test("plural keys come as .one and .other pairs", () => {
  const stems = new Set(Object.keys(table).filter((k) => /\.(one|other)$/.test(k)).map((k) => k.replace(/\.(one|other)$/, "")));
  assert.ok(stems.size >= 8);
  for (const stem of stems) assert.ok(table[`${stem}.one`] && table[`${stem}.other`], `${stem} needs .one and .other`);
});

test("first run follows the device language; a saved choice always wins", () => {
  assert.equal(pickLanguage(null, ["kn-IN", "en"]), "kn");
  assert.equal(pickLanguage(undefined, ["kn"]), "kn");
  assert.equal(pickLanguage("", ["KN_in"]), "kn");
  assert.equal(pickLanguage(null, ["en-IN", "kn"]), "en");
  assert.equal(pickLanguage(null, ["hi-IN"]), "en");
  assert.equal(pickLanguage(null, []), "en");
  assert.equal(pickLanguage(null, "kn-IN"), "kn");
  assert.equal(pickLanguage("en", ["kn-IN"]), "en");
  assert.equal(pickLanguage("kn", ["en-US"]), "kn");
  assert.equal(pickLanguage("fr", ["kn"]), "kn", "an unknown saved value is ignored");
});

test("translator fills placeholders, picks plurals and falls back", () => {
  assert.equal(tEn("nav.events"), "Events");
  assert.equal(tKn("nav.events"), "ಕಾರ್ಯಕ್ರಮಗಳು");
  assert.equal(tKn("nav.settings"), "ಸೆಟ್ಟಿಂಗ್‌ಗಳು");
  assert.equal(tKn("nav.books"), "ಪುಸ್ತಕಗಳು");
  assert.equal(tKn("nav.search"), "ಹುಡುಕಿ");
  assert.equal(tKn("common.today"), "ಇಂದು");
  assert.equal(tEn("events.every", { day: "Friday" }), "Every Friday");
  assert.equal(tEn.plural("audio.tracks", 1), "1 track");
  assert.equal(tEn.plural("audio.tracks", 3), "3 tracks");
  assert.equal(tKn.plural("audio.tracks", 3), "3 ಆಡಿಯೋಗಳು");
  const only = makeT({ a: { en: "A {x}", kn: "" } }, "kn");
  assert.equal(only("a", { x: 1 }), "A 1", "missing Kannada falls back to English");
  assert.equal(only("missing"), "missing");
});

// Every t("key") written in the source must exist, and every key must be used.
function sources(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) sources(path, out);
    else if (/\.jsx?$/.test(name)) out.push(path);
  }
  return out;
}
const srcRoot = new URL("../src", import.meta.url).pathname;
const files = sources(srcRoot).filter((f) => !f.includes("/gurudaari/"));

test("every translation key used in the source exists, and none is left unused", () => {
  const used = new Set();
  const missing = [];
  for (const file of files) {
    const text = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    for (const m of text.matchAll(/\bt(?:r)?(\.plural)?\(\s*["`]([\w.${}]+)["`]/g)) {
      const key = m[2];
      if (key.includes("${")) {
        const prefix = key.slice(0, key.indexOf("${"));
        Object.keys(table).filter((k) => k.startsWith(prefix)).forEach((k) => used.add(k));
        continue;
      }
      for (const k of m[1] ? [`${key}.one`, `${key}.other`] : [key]) {
        used.add(k);
        if (!table[k]) missing.push(`${relative(srcRoot, file)}: ${k}`);
      }
    }
    // Keys named in data tables, e.g. { title: "nav.books" } or ["art", "audio.view.art"].
    for (const m of text.matchAll(/["'`]((?:nav|settings|lang|audio|reader|contact)\.[\w.]+)["'`]/g)) used.add(m[1]);
  }
  assert.deepEqual(missing, []);
  // The table is shared with the app: keys only the app uses are listed in
  // i18n/app-only-keys.json. Anything else that no screen uses is a leftover.
  const appOnly = new Set(JSON.parse(readFileSync(new URL("../i18n/app-only-keys.json", import.meta.url), "utf8")));
  const unused = Object.keys(table).filter(
    (k) => !used.has(k) && !used.has(k.replace(/\.(one|other)$/, "")) && !appOnly.has(k) && !appOnly.has(k.replace(/\.(one|other)$/, "")),
  );
  assert.deepEqual(unused, [], "keys that no screen uses");
});

test("Kannada dates: weekday and month names with Western digits", () => {
  const thursday = dateMillis("2026-10-15");
  assert.equal(weekdayName(tKn, 4), "ಗುರುವಾರ");
  assert.equal(monthName(tKn, 9), "ಅಕ್ಟೋಬರ್");
  assert.equal(formatDate(thursday, true, tKn), "ಗುರುವಾರ, 15 ಅಕ್ಟೋಬರ್ 2026");
  assert.equal(formatDate(thursday, false, tKn), "15 ಅಕ್ಟೋ 2026");
  assert.equal(formatDate(thursday, true, tEn), "Thursday, 15 October 2026");
  assert.equal(formatDate(thursday, false, tEn), "15 Oct 2026");
  assert.equal(formatDay(thursday, tEn, { weekday: "short", month: "short" }), "Thu, 15 Oct");
  assert.equal(formatDay(thursday, tKn, { weekday: "short", month: "short" }), "ಗುರು, 15 ಅಕ್ಟೋ");
  assert.equal(formatMonthYear(thursday, tKn), "ಅಕ್ಟೋಬರ್ 2026");
  assert.equal(formatMonthYear(thursday, tEn), "October 2026");
});

test("clock times: AM/PM in English, part of the day in Kannada", () => {
  const at = (hh, mm = "00") => Date.parse(`2026-10-15T${hh}:${mm}:00+05:30`);
  assert.equal(formatClock(at("18"), tEn), "6:00 PM");
  assert.equal(formatClock(at("18"), tKn), "ಸಂಜೆ 6:00");
  assert.equal(formatClock(at("06", "30"), tKn), "ಬೆಳಿಗ್ಗೆ 6:30");
  assert.equal(formatClock(at("12"), tKn), "ಮಧ್ಯಾಹ್ನ 12:00");
  assert.equal(formatClock(at("13", "05"), tKn), "ಮಧ್ಯಾಹ್ನ 1:05");
  assert.equal(formatClock(at("21", "15"), tKn), "ರಾತ್ರಿ 9:15");
  assert.equal(formatClock(at("00", "30"), tKn), "ರಾತ್ರಿ 12:30");
  assert.equal(formatClock(at("00", "30"), tEn), "12:30 AM");
  assert.equal(formatClock(at("18"), undefined), "6:00 PM");
  assert.equal(formatClock(NaN, tKn), "—");
  assert.equal(formatTime(at("18"), tKn), "ಸಂಜೆ 6:00");
});

test("spoken times follow the language", () => {
  assert.equal(spokenTime(80, tEn), "1 minute 20 seconds");
  assert.equal(spokenTime(80, tKn), "1 ನಿಮಿಷ 20 ಸೆಕೆಂಡ್");
});

// A rough check that the converted screens keep no visible English in the code: text between
// tags and aria-label / placeholder / alt / title / label attributes must go through t().
const SCANNED = [
  "layout", "components", "usage", "reader", "features/home", "features/settings", "features/notices", "features/events",
  "features/audio", "features/audiobook", "features/books", "features/astottara", "features/lyrics", "features/search",
  "features/gallery", "features/contact", "features/panchang/PanchangPage.jsx", "features/panchang/CityPicker.jsx", "App.jsx",
];
// Proper names, symbols and technical words that are the same in both languages.
const ALLOWED = new Set(["Arjun Guruji", "SNSDS Trust", "A−", "A+", "PDF", "IST"]);
const FONTS = /^Noto (Sans|Serif) Kannada$/;

test("no visible English is left hard-coded in the converted screens", () => {
  const found = [];
  const scanFiles = files.filter((f) => f.endsWith(".jsx") && !f.includes("/i18n/") && SCANNED.some((s) => relative(srcRoot, f).startsWith(s)));
  assert.ok(scanFiles.length > 40);
  for (const file of scanFiles) {
    const text = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    const name = relative(srcRoot, file);
    // Text between tags: ">Some words<" or a line of plain words.
    for (const m of text.matchAll(/>\s*([A-Za-z][A-Za-z'’,.:·!?\- ]*[A-Za-z.!?])\s*</g)) {
      if (!ALLOWED.has(m[1].trim()) && /[A-Za-z]{3,}/.test(m[1])) found.push(`${name}: text "${m[1].trim()}"`);
    }
    for (const m of text.matchAll(/^\s*([A-Z][A-Za-z'’,.:·!?\- ]+[a-z.!?])\s*$/gm)) {
      if (!ALLOWED.has(m[1].trim()) && /\s/.test(m[1].trim())) found.push(`${name}: line "${m[1].trim()}"`);
    }
    // Capitalised English words in a JavaScript string, e.g. { label: "Light" } or ? "Try again" : "Pause".
    for (const m of text.matchAll(/(?<![\w-])["'`]([A-Z][a-z]+(?:[ ,'’.][A-Za-z]+)*[.…!?]?)["'`]/g)) {
      const word = m[1];
      const label = /(label|title|message|placeholder|alt):\s*$/.test(text.slice(Math.max(0, m.index - 20), m.index));
      const phrase = /[ ,.…!?]/.test(word);
      if (ALLOWED.has(word) || FONTS.test(word)) continue;
      if (phrase || label) found.push(`${name}: string "${word}"`);
    }
    for (const m of text.matchAll(/\b(aria-label|placeholder|alt|title|label|message)="([^"{}]*[A-Za-z]{3,}[^"{}]*)"/g)) {
      if (!ALLOWED.has(m[2]) && !/^(false|true|polite|date|modal|dialog|dialog)$/.test(m[2])) found.push(`${name}: ${m[1]}="${m[2]}"`);
    }
  }
  assert.deepEqual(found, []);
});
