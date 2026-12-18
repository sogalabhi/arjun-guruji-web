// The photo list lives in public/gallery.json (see docs/gallery.md); the app reads the same file.

export const GALLERY_URL = "/gallery.json";

const positive = (n) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);

// Turns the JSON document into [{ full, thumb, width, height, caption }].
// Entries without a usable "full" address are skipped; a missing thumb falls back to the full photo.
// Throws when the document is not the expected shape, so the page can offer "Try again".
export function parseGallery(json) {
  if (!json || typeof json !== "object" || !Array.isArray(json.photos)) throw new Error("Gallery data is not in the expected format");
  return json.photos.flatMap((entry) => {
    const full = typeof entry?.full === "string" ? entry.full.trim() : "";
    if (!full) return [];
    const thumb = typeof entry.thumb === "string" && entry.thumb.trim() ? entry.thumb.trim() : full;
    return [{ full, thumb, width: positive(entry.width), height: positive(entry.height), caption: typeof entry.caption === "string" ? entry.caption.trim() : "" }];
  });
}

export async function getGallery(fetchFn = fetch) {
  const response = await fetchFn(GALLERY_URL, { cache: "no-cache" });
  if (!response.ok) throw new Error(`Gallery request failed (${response.status})`);
  return parseGallery(await response.json());
}
