import { readFileSync } from "node:fs";
import { makeT } from "../../src/i18n/translate.js";

// The shared translation table, read from disk (node can't import JSON without attributes
// that the linter doesn't parse), and translators for both languages.
export const table = JSON.parse(readFileSync(new URL("../../src/i18n/strings.json", import.meta.url), "utf8"));
export const tEn = makeT(table, "en");
export const tKn = makeT(table, "kn");
