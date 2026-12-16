#!/usr/bin/env node
// Publishes events and announcements to Firestore from a JSON file, so nothing has to
// be typed into the Firebase console.
//
//   node tools/content/publish.mjs tools/content/entries/<file>.json            # dry run: shows what would be written
//   node tools/content/publish.mjs tools/content/entries/<file>.json --write    # writes it
//
// Credentials: a service-account key kept OUTSIDE this repo, named by
// GOOGLE_APPLICATION_CREDENTIALS. See tools/content/README.md.
//
// A file holds one entry or a list of entries:
//   { "id": "datta-jayanti-2026", "poster": "../posters/x.jpg", "fields": { ... }, "notice": { ... } }
//   { "id": "recurringEvent2", "mode": "update", "fields": { "endDate": "2030-12-31" } }
// "mode": "create" (default) fails if the event already exists; "update" changes only
// the fields given. Dates: "2026-12-23" (midnight in India) or a full ISO time.

import { readFile, stat } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PROJECT = "arjun-guruji-app";
const BUCKET = "arjun-guruji-app.appspot.com";
const SITE = "https://arjunguruji.vercel.app";
const DATE_FIELDS = new Set(["startDate", "endDate", "lastUpdated"]);
const EVENT_TYPES = new Set(["Simple", "Recurring"]);
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// What the released app needs on every event (older versions crash on a missing string or list).
const EVENT_DEFAULTS = {
  eventType: "Simple", status: "Upcoming", isFeatured: false, interestedCount: 0,
  venue: "", city: "", place: "", description: "", galleryLinks: [],
};

const args = process.argv.slice(2);
const write = args.includes("--write");
const file = args.find((a) => !a.startsWith("--"));
if (!file) fail("Usage: node tools/content/publish.mjs <entries.json> [--write]");

function fail(message) {
  console.error(`\n✗ ${message}\n`);
  process.exit(1);
}

// "2026-12-23" → midnight IST; anything else must be a full ISO time with a zone.
function toDate(value, field) {
  if (typeof value !== "string") fail(`${field} must be a date string, got ${JSON.stringify(value)}`);
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00+05:30` : value;
  if (!/(Z|[+-]\d{2}:\d{2})$/.test(iso)) fail(`${field} "${value}" needs a time zone (e.g. +05:30)`);
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) fail(`${field} "${value}" is not a valid date`);
  return new Date(ms);
}

function prepareEvent(entry, where) {
  const { id, mode = "create", fields = {} } = entry;
  if (!id || typeof id !== "string" || id.includes("/")) fail(`${where}: "id" is required (no slashes)`);
  if (!["create", "update"].includes(mode)) fail(`${where}: mode must be "create" or "update"`);
  const out = mode === "create" ? { ...EVENT_DEFAULTS, ...fields } : { ...fields };
  for (const key of Object.keys(out)) if (DATE_FIELDS.has(key)) out[key] = toDate(out[key], `${where} ${key}`);
  if (mode === "create") {
    if (!out.title?.trim()) fail(`${where}: fields.title is required`);
    if (!out.startDate) fail(`${where}: fields.startDate is required`);
    out.endDate ??= out.startDate;
  }
  if ("eventType" in out && !EVENT_TYPES.has(out.eventType)) fail(`${where}: eventType must be one of ${[...EVENT_TYPES].join(", ")}`);
  if (out.startDate && out.endDate && out.endDate < out.startDate) fail(`${where}: endDate is before startDate`);
  if ("interestedCount" in out && !Number.isInteger(out.interestedCount)) fail(`${where}: interestedCount must be a whole number`);
  if ("galleryLinks" in out && !Array.isArray(out.galleryLinks)) fail(`${where}: galleryLinks must be a list`);
  return { id, mode, fields: out };
}

function prepareNotice(entry, where) {
  if (!entry.notice) return null;
  const { title, description = "", link } = entry.notice;
  if (!title?.trim()) fail(`${where}: notice.title is required`);
  return {
    // A fixed id per event, so running the file twice never posts (or pushes) twice.
    id: `event-${entry.id}`,
    fields: {
      title, description,
      onTapLink: link ?? `${SITE}/events/${entry.id}`,
      isVisible: entry.notice.isVisible ?? true,
    },
  };
}

async function main() {
  const filePath = path.resolve(file);
  const raw = JSON.parse(await readFile(filePath, "utf8"));
  const entries = Array.isArray(raw) ? raw : [raw];
  const plan = [];
  for (const [i, entry] of entries.entries()) {
    const where = `entry ${i + 1} (${entry.id ?? "?"})`;
    const event = prepareEvent(entry, where);
    let poster = null;
    if (entry.poster) {
      const local = path.resolve(path.dirname(filePath), entry.poster);
      await stat(local).catch(() => fail(`${where}: poster not found: ${local}`));
      poster = { local, dest: `events/${entry.id}${path.extname(local).toLowerCase()}` };
    }
    plan.push({ event, poster, notice: prepareNotice(entry, where) });
  }

  for (const { event, poster, notice } of plan) {
    console.log(`\n● events/${event.id}  (${event.mode})`);
    if (poster) console.log(`  poster: ${path.relative(REPO, poster.local)} → gs://${BUCKET}/${poster.dest}`);
    console.log(indent(show(event.fields)));
    if (notice) console.log(`  + announcement Notifications/${notice.id}:\n${indent(show(notice.fields), 4)}`);
  }
  if (!write) {
    console.log("\nDry run: nothing was written. Add --write to publish.\n");
    return;
  }

  const keyFile = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!keyFile) fail("Set GOOGLE_APPLICATION_CREDENTIALS to your service-account key file (kept outside the repo).");
  if (path.resolve(keyFile).startsWith(REPO + path.sep)) fail("The key file is inside the repo. Move it outside (e.g. ~/.config/arjun-guruji/) so it can never be committed.");

  const { initializeApp, applicationDefault } = await import("firebase-admin/app");
  const { getFirestore } = await import("firebase-admin/firestore");
  const { getStorage } = await import("firebase-admin/storage");
  initializeApp({ credential: applicationDefault(), projectId: PROJECT, storageBucket: BUCKET });
  const db = getFirestore();
  const bucket = getStorage().bucket();

  for (const { event, poster, notice } of plan) {
    const ref = db.collection("events").doc(event.id);
    const exists = (await ref.get()).exists;
    if (event.mode === "create" && exists) fail(`events/${event.id} already exists. Use "mode": "update" to change it.`);
    if (event.mode === "update" && !exists) fail(`events/${event.id} doesn't exist, so it can't be updated.`);

    if (poster) {
      const token = randomUUID();
      await bucket.upload(poster.local, {
        destination: poster.dest,
        metadata: { contentType: contentType(poster.local), cacheControl: "public, max-age=86400", metadata: { firebaseStorageDownloadTokens: token } },
      });
      event.fields.imageUrl = `https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o/${encodeURIComponent(poster.dest)}?alt=media&token=${token}`;
      console.log(`✓ uploaded ${poster.dest}`);
    }

    if (event.mode === "create") await ref.create(event.fields);
    else await ref.update(event.fields);
    console.log(`✓ ${event.mode === "create" ? "created" : "updated"} events/${event.id}`);

    if (notice) {
      const noticeRef = db.collection("Notifications").doc(notice.id);
      if ((await noticeRef.get()).exists) {
        console.log(`• Notifications/${notice.id} already exists; left as is`);
      } else {
        const image = event.fields.imageUrl ?? (exists ? (await ref.get()).get("imageUrl") : undefined);
        await noticeRef.create({ ...notice.fields, ...(image ? { image } : {}), dateTime: new Date() });
        console.log(`✓ posted announcement Notifications/${notice.id}`);
      }
    }
    console.log(`  ${SITE}/events/${event.id}`);
  }
  console.log("\nDone. The website shows changes within about 5 minutes; the app on its next refresh.\n");
}

const contentType = (file) => ({ ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" })[path.extname(file).toLowerCase()] ?? "application/octet-stream";
const show = (fields) => Object.entries(fields).map(([k, v]) => `${k}: ${v instanceof Date ? `${v.toISOString()} (${v.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST)` : JSON.stringify(v)}`).join("\n");
const indent = (text, n = 2) => text.split("\n").map((line) => " ".repeat(n) + (line.length > 160 ? `${line.slice(0, 157)}…` : line)).join("\n");

main().catch((error) => fail(error.message));
