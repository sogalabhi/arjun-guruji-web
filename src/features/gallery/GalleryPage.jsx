import { useState } from "react";
import Page from "../../layout/Page";
import { EmptyState, ErrorState, Skeleton } from "../../components/ui/States";
import { useAsync } from "../../hooks/useAsync";
import { getGallery } from "../../data/gallery";
import PhotoViewer from "../events/PhotoViewer";

function GallerySkeleton() {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" role="status" aria-label="Loading photos">
      {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="aspect-square" />)}
    </div>
  );
}

export default function GalleryPage() {
  const { data, error, reload } = useAsync(getGallery, []);
  const [photo, setPhoto] = useState(null);
  return (
    <Page title="Gallery" variant="gradient" maxWidth="max-w-3xl">
      {error ? <ErrorState message="Could not load the photos. Please check your internet connection." onRetry={reload} /> : !data ? <GallerySkeleton /> : data.length === 0 ? (
        <EmptyState title="No photos yet" message="Photos will appear here soon." />
      ) : (
        <>
          <ul className="columns-3 gap-2 sm:columns-4">
            {data.map((item, index) => (
              <li key={item.full} className="mb-2 break-inside-avoid">
                <button type="button" onClick={(click) => setPhoto({ index, trigger: click.currentTarget })} aria-label={`Open photo ${index + 1} of ${data.length}${item.caption ? `: ${item.caption}` : ""}`} className="block min-h-tap w-full overflow-hidden rounded-xl bg-white/10">
                  <img src={item.thumb} alt={item.caption || `Guruji, photo ${index + 1}`} width={item.width || undefined} height={item.height || undefined} loading="lazy" decoding="async" className="block h-auto w-full" />
                </button>
              </li>
            ))}
          </ul>
          {photo && <PhotoViewer photos={data.map((item) => item.full)} initial={photo.index} title="Guruji" restoreFocus={photo.trigger} onClose={() => setPhoto(null)} />}
        </>
      )}
    </Page>
  );
}
