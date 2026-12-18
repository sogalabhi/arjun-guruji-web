#!/usr/bin/env node
// One-off Firestore tidy-up from the 18 Dec 2026 review. Dry run by default; --write writes.
//  * events: the `id` field matches the document id; missing fields get the defaults
//    publish.mjs uses (status, interestedCount, city, place); unused fields are removed
//    (organizerInfo, rsvp, rsvpCount, and activities/guest/tags when null).
//  Document ids are kept as they are (some are Kannada titles; they work, and links use slugs).
//  * Books: null leftovers (content, imageBytes, pdfFilePath) on chapter books are removed.
// Announcements are not touched: re-creating one would push it to every phone.
import admin from "firebase-admin";

const write = process.argv.includes("--write");
admin.initializeApp();
const db = admin.firestore();
const del = admin.firestore.FieldValue.delete();
const say = (s) => console.log(`${write ? "" : "[dry run] "}${s}`);

const RENAME = {};
const DEFAULTS = { status: "Upcoming", interestedCount: 0, city: "", place: "" };

for (const doc of (await db.collection("events").get()).docs) {
  const d = doc.data();
  const newId = RENAME[doc.id] ?? doc.id;
  const changes = {};
  if (d.id !== newId) changes.id = newId;
  for (const [k, v] of Object.entries(DEFAULTS)) if (!(k in d)) changes[k] = v;
  for (const k of ["organizerInfo", "rsvp", "rsvpCount"]) if (k in d) changes[k] = del;
  for (const k of ["activities", "guest", "tags"]) if (k in d && d[k] == null) changes[k] = del;
  if (newId !== doc.id) {
    const copy = { ...d };
    for (const [k, v] of Object.entries(changes)) if (v === del) delete copy[k]; else copy[k] = v;
    say(`rename events/${doc.id} -> events/${newId}`);
    if (write) {
      const target = db.collection("events").doc(newId);
      if ((await target.get()).exists) throw new Error(`events/${newId} already exists`);
      await target.set(copy);
      await doc.ref.delete();
    }
  } else if (Object.keys(changes).length) {
    say(`update events/${doc.id}: ${Object.entries(changes).map(([k, v]) => (v === del ? `-${k}` : `${k}=${JSON.stringify(v)}`)).join(", ")}`);
    if (write) await doc.ref.update(changes);
  }
}

for (const doc of (await db.collection("Books").get()).docs) {
  const d = doc.data();
  const changes = {};
  for (const k of ["content", "imageBytes", "pdfFilePath"]) if (k in d && d[k] == null && d.bookType === "chapters") changes[k] = del;
  for (const k of ["imageBytes", "pdfFilePath"]) if (k in d && d[k] == null) changes[k] = del;
  if (Object.keys(changes).length) {
    say(`update Books/${doc.id}: ${Object.keys(changes).map((k) => `-${k}`).join(", ")}`);
    if (write) await doc.ref.update(changes);
  }
}
console.log(write ? "Done." : "Dry run only. Add --write to apply.");
process.exit(0);
