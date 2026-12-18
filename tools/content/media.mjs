#!/usr/bin/env node
// Publishes the Gallery and audiobooks to Firebase (Storage for files, Firestore for
// the lists the app and website read). Dry run by default; --write writes.
//
//   node tools/content/media.mjs gallery [--write]
//       Replaces the Gallery collection with tools/content/gallery/gallery.json
//       (one doc per photo, in order) and uploads its images to Storage Gallery/.
//   node tools/content/media.mjs audiobook <id> [--write]
//       Uploads src/features/audiobook/<id>/chap*.json (sentence timings) next to the
//       MP3s in Storage Audiobooks/<id>/, and writes Firestore Audiobooks/<id> from
//       that folder's index.json and the book's entry in src/features/audiobook/books.json.
//       The MP3s must already be in Storage Audiobooks/<id>/.
//
// Credentials: GOOGLE_APPLICATION_CREDENTIALS, as for publish.mjs.
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import admin from "firebase-admin";

const BUCKET = "arjun-guruji-app.appspot.com";
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const write = args.includes("--write");
const [what, id] = args.filter((a) => !a.startsWith("--"));

admin.initializeApp({ storageBucket: BUCKET });
const db = admin.firestore();
const bucket = admin.storage().bucket();
const readJson = async (p) => JSON.parse(await readFile(p, "utf8"));
const say = (s) => console.log(`${write ? "" : "[dry run] "}${s}`);

// Uploads a file with a download token; returns its public address.
async function upload(localPath, dest, contentType) {
  const token = randomUUID();
  const url = `https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o/${encodeURIComponent(dest)}?alt=media&token=${token}`;
  say(`upload ${path.relative(REPO, localPath)} -> ${dest}`);
  if (write) {
    await bucket.upload(localPath, {
      destination: dest,
      metadata: { contentType, cacheControl: "public, max-age=86400", metadata: { firebaseStorageDownloadTokens: token } },
    });
  }
  return url;
}

async function gallery() {
  const dir = path.join(REPO, "tools/content/gallery");
  const { photos } = await readJson(path.join(dir, "gallery.json"));
  const old = await db.collection("Gallery").get();
  for (const doc of old.docs) {
    say(`delete Gallery/${doc.id}`);
    if (write) await doc.ref.delete();
  }
  let order = 0;
  for (const p of photos) {
    order += 1;
    const full = await upload(path.join(dir, p.file), `Gallery/${p.file}`, "image/webp");
    const thumb = await upload(path.join(dir, p.thumb), `Gallery/${p.thumb}`, "image/webp");
    const docId = `photo-${String(order).padStart(3, "0")}`;
    const data = { full, thumb, width: p.width, height: p.height, caption: p.caption ?? "", order };
    say(`set Gallery/${docId} ${JSON.stringify({ ...data, full: "…", thumb: "…" })}`);
    if (write) await db.collection("Gallery").doc(docId).set(data);
  }
}

async function audiobook(bookId) {
  if (!bookId) throw new Error("Usage: media.mjs audiobook <id> [--write]");
  const dir = path.join(REPO, "src/features/audiobook", bookId);
  const meta = (await readJson(path.join(REPO, "src/features/audiobook/books.json"))).find((b) => b.id === bookId);
  if (!meta) throw new Error(`${bookId} is not in src/features/audiobook/books.json`);
  const index = await readJson(path.join(dir, "index.json"));
  const [existing] = await bucket.getFiles({ prefix: `Audiobooks/${bookId}/` });
  const inStorage = new Set(existing.map((f) => f.name.split("/").pop()));
  const missing = index.chapters.filter((c) => !inStorage.has(c.audio) && !c.audio.startsWith("http"));
  if (missing.length) throw new Error(`MP3s not in Storage Audiobooks/${bookId}/: ${missing.map((c) => c.audio).join(", ")}`);
  for (const c of index.chapters) await upload(path.join(dir, c.timestamps), `Audiobooks/${bookId}/${c.timestamps}`, "application/json");
  const data = {
    title: meta.title ?? index.book,
    subtitle: meta.subtitle ?? "",
    cover: meta.cover ?? "",
    writtenBook: meta.writtenBook ?? null,
    bookChapterOffset: meta.bookChapterOffset ?? 1,
    lastBookChapter: meta.lastBookChapter ?? null,
    order: meta.order ?? 1,
    visible: meta.visible ?? true,
    chapters: index.chapters.map((c) => ({ chapter: c.chapter, title: c.title, audio: c.audio, timestamps: c.timestamps, duration: c.duration })),
  };
  say(`set Audiobooks/${bookId}: ${data.title}, ${data.chapters.length} chapters`);
  if (write) await db.collection("Audiobooks").doc(bookId).set(data);
}

if (what === "gallery") await gallery();
else if (what === "audiobook") await audiobook(id);
else throw new Error("Usage: media.mjs gallery|audiobook <id> [--write]");
console.log(write ? "Done." : "Dry run only. Add --write to publish.");
process.exit(0);
