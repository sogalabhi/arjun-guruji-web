import { useSyncExternalStore } from "react";
import { parseSeen } from "../../data/noticeRules";

// What this browser has seen: the time the Notices page was last opened, and the
// id of the notice last offered as a banner on Home.
const SEEN_KEY = "notices-seen";
const POPUP_KEY = "notices-popup";
const listeners = new Set();
const read = (key) => { try { return localStorage.getItem(key) ?? ""; } catch { return ""; } };
let seen = parseSeen(read(SEEN_KEY));
let shown = read(POPUP_KEY);

const subscribe = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };

export const useSeen = () => useSyncExternalStore(subscribe, () => seen, () => seen);
export const getSeen = () => seen;
export const getShownId = () => shown;

export function markSeen(ms = Date.now()) {
  if (ms <= seen) return;
  seen = ms;
  try { localStorage.setItem(SEEN_KEY, String(ms)); } catch { /* Memory is enough for this visit. */ }
  listeners.forEach((listener) => listener());
}

export function markPopupShown(id) {
  shown = id;
  try { localStorage.setItem(POPUP_KEY, id); } catch { /* Memory is enough for this visit. */ }
}
