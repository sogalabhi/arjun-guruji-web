// Pure translation helpers. No React, no storage and no JSON import, so node --test can
// load this file; the table itself is handed in (see src/i18n/lang.js and test/i18n.test.js).

export const LANGS = ["en", "kn"];
export const DEFAULT_LANG = "en";
export const isLang = (value) => LANGS.includes(value);

// The language to start in. A saved choice always wins; otherwise Kannada when the
// device or browser prefers Kannada (its first language), else English.
export function pickLanguage(saved, locales = []) {
  if (isLang(saved)) return saved;
  const list = (Array.isArray(locales) ? locales : [locales]).filter((value) => typeof value === "string" && value);
  const primary = (list[0] ?? "").toLowerCase().split(/[-_]/)[0];
  return primary === "kn" ? "kn" : DEFAULT_LANG;
}

// t("key", { name }) fills {name}. t.plural("key", n) uses "key.one" for 1 and "key.other"
// otherwise (and passes n along as {n}). A missing Kannada entry falls back to English,
// a missing key to the key itself (a test checks that never happens).
export function makeT(table, lang) {
  const t = (key, params) => {
    const entry = table[key];
    const text = entry?.[lang] || entry?.en || key;
    return params ? text.replace(/\{(\w+)\}/g, (whole, name) => (name in params ? String(params[name]) : whole)) : text;
  };
  t.plural = (key, n, params) => t(`${key}.${n === 1 ? "one" : "other"}`, { n, ...params });
  t.lang = lang;
  return t;
}
