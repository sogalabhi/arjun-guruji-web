// Checks that every Gurudaari chapter MP3 is in Firebase Storage (Audiobooks/gurudaari/)
// and readable without signing in, as the site expects. Run: npm run check:audiobook
import { readFileSync } from "node:fs";

const index = JSON.parse(readFileSync(new URL("../src/features/audiobook/gurudaari/index.json", import.meta.url)));
const STORAGE = "https://firebasestorage.googleapis.com/v0/b/arjun-guruji-app.appspot.com/o/";

let missing = 0;
await Promise.all(
  index.chapters.map(async (c) => {
    const url = `${STORAGE}${encodeURIComponent(`Audiobooks/gurudaari/${c.audio}`)}?alt=media`;
    const res = await fetch(url, { headers: { Range: "bytes=0-0" } });
    const type = res.headers.get("content-type") ?? "";
    const ok = (res.status === 200 || res.status === 206) && type.startsWith("audio/");
    if (!ok) {
      missing++;
      console.log(`✗ ${c.audio}  (${res.status} ${type || "no type"})`);
    }
  }),
);
console.log(missing ? `\n${missing} of ${index.chapters.length} chapters are missing or not audio.` : `All ${index.chapters.length} chapters are in Storage.`);
process.exit(missing ? 1 : 0);
