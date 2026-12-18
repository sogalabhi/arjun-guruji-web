// Publishes the audiobooks for the app: /audiobooks/index.json (every book and its
// chapters) and /audiobooks/<id>/<chapter>.json (sentence timings), made at build
// time from src/features/audiobook/books.json and each book's folder there
// (index.json + chap*.json). The app reads these, so a new audiobook needs no app
// update. The MP3s stay in Firebase Storage under Audiobooks/<id>/.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));

// { "audiobooks/index.json": "...", "audiobooks/gurudaari/chap0.json": "...", ... }
export function buildAudiobookFiles(root) {
  const dir = join(root, "src/features/audiobook");
  const files = {};
  const books = read(join(dir, "books.json")).map((meta) => {
    const index = read(join(dir, meta.id, "index.json"));
    const chapters = index.chapters.map((c) => {
      files[`audiobooks/${meta.id}/${c.timestamps}`] = readFileSync(join(dir, meta.id, c.timestamps), "utf8");
      return { chapter: c.chapter, title: c.title, audio: c.audio, timestamps: c.timestamps, duration: c.duration };
    });
    return {
      id: meta.id,
      title: meta.title ?? index.book,
      subtitle: meta.subtitle ?? "",
      cover: meta.cover ?? "",
      writtenBook: meta.writtenBook ?? null,
      bookChapterOffset: meta.bookChapterOffset ?? 1,
      lastBookChapter: meta.lastBookChapter ?? null,
      chapters,
    };
  });
  files["audiobooks/index.json"] = JSON.stringify({ books });
  return files;
}

export function audiobookCatalogue() {
  let root = process.cwd();
  return {
    name: "audiobook-catalogue",
    configResolved(config) {
      root = config.root;
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(buildAudiobookFiles(root))) {
        this.emitFile({ type: "asset", fileName, source });
      }
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? "").split("?")[0].replace(/^\//, "");
        if (!path.startsWith("audiobooks/") || !path.endsWith(".json")) return next();
        const body = buildAudiobookFiles(root)[path];
        if (body == null) return next();
        res.setHeader("Content-Type", "application/json");
        res.end(body);
      });
    },
  };
}
