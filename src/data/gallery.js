// The photo list is the Firestore "Gallery" collection, one document per photo
// ({ full, thumb, width, height, caption, order }), the images in Storage under Gallery/.
// The app reads the same collection. Change it with tools/content/media.mjs gallery.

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

// Firestore documents → the { photos } document parseGallery reads, in "order".
export function galleryFromDocs(docs) {
  const order = (d) => (Number.isFinite(d.order) ? d.order : 0);
  return { photos: [...docs].sort((a, b) => order(a) - order(b)) };
}

async function loadFromFirestore() {
  const [{ collection, getDocs }, { db }] = await Promise.all([import("firebase/firestore/lite"), import("../firebase")]);
  const result = await getDocs(collection(db, "Gallery"));
  return result.docs.map((doc) => doc.data());
}

export async function getGallery(load = loadFromFirestore) {
  return parseGallery(galleryFromDocs(await load()));
}
