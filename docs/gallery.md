# Gallery

The Gallery (website `/gallery`, and the app) reads one list: `public/gallery.json`.

## Add a photo

1. Make two WebP files (ImageMagick) and put them in `public/gallery/`, named with the next number `N`:
   - `magick in.jpg -auto-orient -resize '1600x1600>' -quality 80 -strip public/gallery/N.webp`
   - `magick in.jpg -auto-orient -resize '480x480>' -quality 78 -strip public/gallery/N-thumb.webp`
2. Add one entry to the end of `photos` in `public/gallery.json` (`magick identify -format '%w %h' public/gallery/N.webp` gives width and height):

   ```json
   { "full": "/gallery/N.webp", "thumb": "/gallery/N-thumb.webp", "width": 1200, "height": 800, "caption": "" }
   ```

3. Run `npm test` (it checks that every listed file exists) and push. The app picks the new photo up the next time it opens the Gallery.

Paths starting with `/` are relative to the site (`https://arjunguruji.vercel.app`); full URLs also work. `caption` is optional text read out for screen readers. To remove a photo, delete its entry (and files). Order in the file is the order shown.
