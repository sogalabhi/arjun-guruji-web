// The site-wide language (English or Kannada): saved in this browser, read by every screen.
// First visit: the browser's language. A saved choice always wins. No provider needed: a
// tiny store that React subscribes to, so a switch re-renders at once with no reload.
import { useMemo, useSyncExternalStore } from "react";
import strings from "./strings.json";
import { makeT, pickLanguage } from "./translate.js";

const KEY = "language";
const listeners = new Set();

function readSaved() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

const initial = () => pickLanguage(readSaved(), typeof navigator === "undefined" ? [] : (navigator.languages?.length ? navigator.languages : [navigator.language]));

let current = initial();
const apply = () => { if (typeof document !== "undefined") document.documentElement.lang = current; };
apply();

export const getLang = () => current;
const subscribe = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };

export function setLang(next) {
  if (next !== "en" && next !== "kn") return;
  try { localStorage.setItem(KEY, next); } catch { /* Memory is enough for this visit. */ }
  if (next === current) return;
  current = next;
  apply();
  listeners.forEach((listener) => listener());
}

// { lang, setLang, t }: t("key", { param }) and t.plural("key", n).
export function useLang() {
  const lang = useSyncExternalStore(subscribe, getLang, getLang);
  const t = useMemo(() => makeT(strings, lang), [lang]);
  return { lang, setLang, t };
}
