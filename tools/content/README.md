# Publishing events and announcements

`publish.mjs` adds or changes events in Firestore from a JSON file in `entries/`, uploads a poster to Storage, and can post a matching announcement (`Notifications`). It replaces typing into the Firebase console. The website and the app read the same data.

## One-time setup

1. Google Cloud console → project `arjun-guruji-app` → IAM & Admin → **Service accounts** → **Create**:
   - name `content-publisher`
   - roles **Cloud Datastore User** and **Storage Object Admin**. These are enough for this script and much less than the old admin key.
2. Open the new account → **Keys** → Add key → JSON. Save it **outside any repo**:
   ```sh
   mkdir -p ~/.config/arjun-guruji && mv ~/Downloads/arjun-guruji-app-*.json ~/.config/arjun-guruji/content-publisher.json && chmod 600 ~/.config/arjun-guruji/content-publisher.json
   ```
3. Run `cd tools/content && npm install`.

## Each time

```sh
cd tools/content
node publish.mjs entries/<file>.json                     # dry run: prints exactly what would be written
GOOGLE_APPLICATION_CREDENTIALS=~/.config/arjun-guruji/content-publisher.json \
  node publish.mjs entries/<file>.json --write             # publishes
```

The website shows changes within about 5 minutes; the app on its next refresh.

## Entry format

One entry, or a list of them:

```json
{
  "id": "datta-jayanti-2026",
  "poster": "../posters/dattajayanti2026.jpg",
  "fields": {
    "title": "ದತ್ತ ಜಯಂತಿ",
    "startDate": "2026-12-23",
    "endDate": "2026-12-23",
    "venue": "…", "place": "…", "city": "…",
    "mapUrl": "https://maps.app.goo.gl/…",
    "series": "ನವರಾತ್ರಿ 2026",
    "description": "…"
  },
  "notice": { "title": "…", "description": "…" }
}
```

- **`id`**: use lowercase words and the year.
- **`slug`** (optional field): a fixed link name, so the link is `https://arjunguruji.vercel.app/events/<slug>` whatever the title. Without it, the link is made from the title and date.
- **Dates:** a date like `"2026-12-23"` means midnight in India. Use a full time with a zone for anything else, e.g. `"2026-10-11T18:00:00+05:30"`.
- **Defaults:** a new event (`"mode": "create"`, the default) gets the fields every app version needs: eventType Simple, status Upcoming, isFeatured false, interestedCount 0 and empty texts and list.
- **Never overwrites:** creating an event whose id already exists fails.
- **Changing an event:** `"mode": "update"` changes only the fields you list (e.g. `{ "id": "recurringEvent2", "mode": "update", "fields": { "endDate": "2030-12-31" } }`).
- **Posters:** a `poster` is uploaded to `events/<id>.jpg` and becomes the event's `imageUrl`.
- **Announcements:** a `notice` posts `Notifications/event-<id>` with the poster as its image, linking to the event. Running the file again never posts it twice. Once the Cloud Function is deployed, posting it also sends the phone notification.

# Gallery and audiobooks (`media.mjs`)

The website and the app read the Gallery and the audiobook list from Firestore (`Gallery`, `Audiobooks`), with files in Storage (`Gallery/`, `Audiobooks/<id>/`). Dry run by default; add `--write` to publish:

```sh
node media.mjs gallery                 # tools/content/gallery/gallery.json → Gallery (see docs/gallery.md)
node media.mjs audiobook <id>          # timing files → Storage Audiobooks/<id>/, the book → Firestore Audiobooks/<id>
```

For an audiobook, upload its MP3s to Storage `Audiobooks/<id>/` first and add the book to `src/features/audiobook/books.json` (title, subtitle, cover, `writtenBook`, chapter numbering). A new document in `Audiobooks` appears in the app with no app update; set `visible: false` to hide one, `order` to sort.

`cleanup-2026-12-18.mjs` was a one-off tidy of the Events and Books documents (already run); it is kept as a record.
