# Gallery

The Gallery (website `/gallery`, and the app) reads the Firestore collection `Gallery`: one document per photo, `{ full, thumb, width, height, caption, order }`, shown in `order`. The images are in Storage under `Gallery/`. The source of truth is `tools/content/gallery/`.

## Add a photo

1. Make two WebP files (ImageMagick) in `tools/content/gallery/`, named with the next number `N`:
   - `magick in.jpg -auto-orient -resize '1600x1600>' -quality 80 -strip tools/content/gallery/N.webp`
   - `magick in.jpg -auto-orient -resize '480x480>' -quality 78 -strip tools/content/gallery/N-thumb.webp`
2. Add one entry to `photos` in `tools/content/gallery/gallery.json` (`magick identify -format '%w %h' tools/content/gallery/N.webp` gives width and height). Order in the file is the order shown:

   ```json
   { "file": "N.webp", "thumb": "N-thumb.webp", "width": 1200, "height": 800, "caption": "" }
   ```

3. Publish (a dry run first, then `--write`):

   ```sh
   cd tools/content
   GOOGLE_APPLICATION_CREDENTIALS=<key.json> node media.mjs gallery           # dry run
   GOOGLE_APPLICATION_CREDENTIALS=<key.json> node media.mjs gallery --write   # replaces the Gallery collection
   ```

No deploy or app update is needed: the website and the app show the new list the next time the Gallery opens. `caption` is optional text read out for screen readers. To remove a photo, delete its entry and publish again.

`public/gallery.json` and `public/gallery/` are kept only for app 2.4.0 and 2.4.1, which read the list from the website. Delete them once 2.4.2 or later is in production.
