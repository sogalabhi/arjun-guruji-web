import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";
import { tEn, tKn } from "./helpers/i18n.js";

// Renders the real Home and Settings screens on the server (through Vite, which understands
// JSX) in each language, to check that switching the language changes their text.
let server;
let modules;

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent", optimizeDeps: { noDiscovery: true } });
  const load = (path) => server.ssrLoadModule(path);
  modules = {
    lang: await load("/src/i18n/lang.js"),
    Home: (await load("/src/features/home/HomePage.jsx")).default,
    Settings: (await load("/src/features/settings/SettingsPage.jsx")).default,
    player: await load("/src/audio/context.js"),
    reader: await load("/src/reader/settings.jsx"),
    panchang: await load("/src/features/panchang/preferences.jsx"),
  };
});
after(() => server.close());

function render(Screen) {
  const { PlayerContext, TimeContext } = modules.player;
  const player = { status: "idle", track: null, actions: {} };
  const tree = h(MemoryRouter, null,
    h(modules.reader.ReaderSettingsProvider, null,
      h(modules.panchang.PanchangPreferencesProvider, null,
        h(PlayerContext.Provider, { value: player },
          h(TimeContext.Provider, { value: { position: 0, duration: 0, buffered: 0 } }, h(Screen))))));
  return renderToStaticMarkup(tree);
}

const TILES = ["nav.books", "nav.audiobooks", "nav.astottara", "nav.audio", "nav.lyrics", "nav.events", "nav.panchang", "nav.gallery", "nav.contact"];

test("Home is in English, then in Kannada once the language is switched", () => {
  modules.lang.setLang("en");
  const english = render(modules.Home);
  for (const key of TILES) assert.ok(english.includes(`>${tEn(key)}<`), `English tile ${key}`);
  assert.ok(english.includes(tEn("home.search")));
  assert.ok(english.includes(">ಕನ್ನಡ<"), "the switch button offers Kannada");
  assert.ok(!english.includes(">English<"));

  modules.lang.setLang("kn");
  const kannada = render(modules.Home);
  for (const key of TILES) assert.ok(kannada.includes(`>${tKn(key)}<`), `Kannada tile ${key}`);
  assert.ok(kannada.includes(tKn("home.search")));
  assert.ok(kannada.includes(">English<"), "the switch button offers English");
  assert.ok(!kannada.includes(">Books<") && !kannada.includes(">Settings<") && !kannada.includes(">Notices<"));
  assert.ok(kannada.includes(">ಪ್ರಕಟಣೆಗಳು<") && kannada.includes(">ಸೆಟ್ಟಿಂಗ್‌ಗಳು<"));
  assert.ok(kannada.includes(tKn("today.title")));
  modules.lang.setLang("en");
});

test("Settings labels change with the language, and the language choice is there", () => {
  modules.lang.setLang("en");
  const english = render(modules.Settings);
  for (const key of ["settings.reading", "settings.background", "settings.textSize", "settings.usage"]) assert.ok(english.includes(tEn(key)), key);
  assert.ok(english.includes("Language / ಭಾಷೆ"));
  assert.ok(english.includes(">English<") && english.includes(">ಕನ್ನಡ<"));

  modules.lang.setLang("kn");
  const kannada = render(modules.Settings);
  for (const key of ["settings.reading", "settings.background", "settings.textSize", "settings.usage", "settings.theme.dark", "settings.font.modern"]) assert.ok(kannada.includes(tKn(key)), key);
  assert.ok(kannada.includes("Language / ಭಾಷೆ"));
  assert.ok(!kannada.includes(">Reading<") && !kannada.includes(">Background<"));
  modules.lang.setLang("en");
});
