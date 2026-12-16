#!/usr/bin/env node
// Play Store screenshots: captures the live website at phone size (the app has the
// same screens), then puts each capture in a phone frame with a caption, in the
// style of the current store listing. Output: 1080×1920 PNGs (9:16, what Play
// recommends), ready for Play Console or fastlane (`fastlane/metadata/android/...`).
//
//   node tools/store-screenshots/make.mjs [--base https://arjunguruji.vercel.app] [--out dir] [--only home,events]
//
// Needs Playwright + Chromium; set PLAYWRIGHT_CORE / CHROME if they live elsewhere.

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const BASE = arg("base", "https://arjunguruji.vercel.app");
const OUT = path.resolve(arg("out", path.join(HERE, "out")));
const ONLY = arg("only", "").split(",").filter(Boolean);
const PLAYWRIGHT = process.env.PLAYWRIGHT_CORE ?? "/home/abhijith/coding/kv-nitk.github.io/node_modules/playwright-core/index.mjs";
const CHROME = process.env.CHROME ?? `${process.env.HOME}/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome`;

// The screens, in store order. `layout`: "top" = caption above the phone on yellow,
// "bottom" = phone above a caption band on white (alternating, like the old listing).
const SHOTS = [
  { id: "home", path: "/", kicker: "WELCOME TO", title: "ARJUN GURUJI", sub: "Books, audio and programmes in one place", layout: "top" },
  { id: "events", path: "/events", kicker: "NEVER MISS A", title: "PROGRAMME", sub: "Weekly aratis, jayantis and festivals", layout: "bottom" },
  { id: "event", path: "/events/datta-jayanti-2026", kicker: "EVERY DETAIL", title: "SCHEDULE", sub: "Venue, timings and directions", layout: "top" },
  { id: "panchang", path: "/panchang", kicker: "DAILY", title: "PANCHANGA", sub: "Tithi, nakshatra and muhurtas for your city", layout: "bottom" },
  { id: "books", path: "/books", kicker: "READ THE", title: "BOOKS", sub: "Gurudaari and more, in Kannada", layout: "top" },
  { id: "audiobook", path: "/audiobooks/gurudaari/1", kicker: "LISTEN AND READ", title: "AUDIOBOOK", sub: "The text follows the voice", layout: "bottom" },
  { id: "audio", path: "/audio", kicker: "BHAJANS AND", title: "AUDIO", sub: "Keeps playing in the background", layout: "top" },
  { id: "astottara", path: "/astottara", kicker: "CHANT THE", title: "ASTOTTARA", sub: "Clear text you can follow", layout: "bottom" },
];

const VIEW = { width: 390, height: 844 };

async function capture(browser, shot) {
  const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: "en-IN", timezoneId: "Asia/Kolkata" });
  // No cookie banner, install hint or announcement card in the pictures.
  await context.addInitScript(() => {
    localStorage.setItem("analytics-consent", "denied");
    localStorage.setItem("ios-install-hint-dismissed", "1");
    localStorage.setItem("notices-seen", String(Date.now()));
  });
  const page = await context.newPage();
  await page.goto(BASE + shot.path, { waitUntil: "networkidle", timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  // Let skeletons resolve and images decode.
  await page.waitForFunction(() => !document.querySelector("[aria-busy='true'], .animate-pulse"), null, { timeout: 20000 }).catch(() => {});
  await page.waitForFunction(() => [...document.images].every((img) => img.complete), null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(800);
  const png = await page.screenshot({ type: "png" });
  await context.close();
  return png;
}

const decorations = `
  <i class="d tri" style="left:120px;top:250px;transform:rotate(-18deg)"></i>
  <i class="d x" style="right:70px;top:40px"></i>
  <i class="d line" style="left:-20px;top:40px;transform:rotate(16deg)"></i>
  <i class="d line" style="left:40px;top:1200px;width:90px"></i>
  <i class="d box" style="left:60px;top:1640px"></i>
  <i class="d x small" style="right:60px;top:1500px"></i>`;

function frameHtml(shot, png) {
  const img = `data:image/png;base64,${png.toString("base64")}`;
  const phone = `
    <div class="phone ${shot.layout}">
      <div class="screen"><div class="status"><b>9:41</b><span>▂▄▆█ &nbsp;◔ &nbsp;▮▮▮▯</span></div><img src="${img}" alt=""></div>
      <div class="island"></div>
    </div>`;
  const caption = shot.layout === "top"
    ? `<header class="cap top"><p class="kicker">${shot.kicker}</p><h1>${shot.title}</h1><p class="sub">${shot.sub}</p></header>`
    : `<header class="cap bottom"><p class="kicker">${shot.kicker}</p><h1><span>${shot.title}</span></h1><p class="sub">${shot.sub}</p></header>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; }
    body { width: 1080px; height: 1920px; overflow: hidden; position: relative; font-family: "Inter Display", Inter, "Poppins", sans-serif;
           background: ${shot.layout === "top" ? "#FFB703" : "#FFFFFF"}; }
    .d { position: absolute; display: block; opacity: .9; }
    .tri { width: 0; height: 0; border-left: 34px solid transparent; border-right: 34px solid transparent; border-bottom: 58px solid #fff; }
    .x { width: 130px; height: 130px; }
    .x::before, .x::after { content: ""; position: absolute; left: 50%; top: 0; width: 16px; height: 100%; background: #fff; border-radius: 3px; }
    .x::before { transform: translateX(-50%) rotate(45deg); } .x::after { transform: translateX(-50%) rotate(-45deg); }
    .x.small { width: 70px; height: 70px; opacity: .6; }
    .line { width: 110px; height: 12px; background: #fff; border-radius: 3px; }
    .box { width: 60px; height: 110px; border: 8px solid #fff; opacity: .8; }
    body.white .d { display: none; }
    .cap { position: absolute; left: 0; right: 0; text-align: center; }
    .cap.top { top: 310px; color: #fff; }
    .cap.top .kicker { font-size: 44px; font-weight: 500; letter-spacing: 2px; }
    .cap h1 { display: inline-block; }
    .cap.top h1 { font-size: 150px; line-height: 1.02; font-weight: 800; letter-spacing: -2px; margin: 4px 0 10px; }
    .cap.top .sub { font-size: 42px; font-weight: 500; }
    .cap.bottom { top: 1560px; color: #1a1a1a; }
    .cap.bottom .kicker { font-size: 40px; font-weight: 600; letter-spacing: 2px; color: #555; }
    .cap.bottom h1 { margin: 10px 0 14px; font-size: 100px; line-height: 1; font-weight: 800; color: #fff; }
    .cap.bottom h1 span { display: inline-block; padding: 18px 70px 14px; background: #FFB703;
      clip-path: polygon(2% 8%, 12% 0, 30% 6%, 52% 1%, 74% 7%, 90% 0, 99% 10%, 100% 52%, 97% 92%, 80% 100%, 58% 94%, 36% 100%, 16% 94%, 3% 100%, 0 55%); }
    .cap.bottom .sub { font-size: 46px; font-weight: 700; color: #1a1a1a; }
    .phone { position: absolute; left: 50%; width: 760px; height: 1647px; transform: translateX(-50%);
             background: #0b0b0d; border-radius: 104px; padding: 22px; box-shadow: 0 0 0 4px #2a2a2e, 0 40px 80px rgba(0,0,0,.28); }
    .phone.top { top: 650px; } .phone.bottom { top: -110px; }
    .screen { width: 100%; height: 100%; border-radius: 84px; overflow: hidden; background: #010036; }
    .screen img { width: 100%; display: block; }
    .status { height: 54px; display: flex; align-items: center; justify-content: space-between; padding: 6px 54px 0;
              background: linear-gradient(90deg, #010036, #332FFF); color: #fff; font: 600 24px "Inter Display", sans-serif; }
    .status span { font-size: 17px; letter-spacing: 1px; }
    .island { position: absolute; top: 46px; left: 50%; transform: translateX(-50%); width: 190px; height: 50px; border-radius: 26px; background: #0b0b0d; }
    .phone.bottom .island { display: none; }
  </style></head><body class="${shot.layout === "top" ? "" : "white"}">${decorations}${phone}${caption}</body></html>`;
}

async function main() {
  const { chromium } = await import(PLAYWRIGHT);
  const browser = await chromium.launch({ executablePath: CHROME });
  await mkdir(path.join(OUT, "raw"), { recursive: true });
  const shots = SHOTS.filter((s) => !ONLY.length || ONLY.includes(s.id));
  const composer = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (const [i, shot] of shots.entries()) {
    const png = await capture(browser, shot);
    await writeFile(path.join(OUT, "raw", `${shot.id}.png`), png);
    await composer.setContent(frameHtml(shot, png), { waitUntil: "load" });
    await composer.evaluate(async () => {
      await document.fonts.ready;
      // Long titles shrink until they fit the width.
      const h1 = document.querySelector("h1");
      const target = h1.querySelector("span") ?? h1;
      let size = parseFloat(getComputedStyle(h1).fontSize);
      while (target.getBoundingClientRect().width > 960 && size > 60) {
        size -= 4;
        h1.style.fontSize = `${size}px`;
      }
    });
    const file = path.join(OUT, `${String(SHOTS.indexOf(shot) + 1).padStart(2, "0")}-${shot.id}.png`);
    await composer.screenshot({ path: file, type: "png" });
    console.log(`✓ ${i + 1}/${shots.length} ${path.relative(process.cwd(), file)}`);
  }
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});


