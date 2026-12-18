import { useState } from "react";
import Page from "../../layout/Page";
import { EmptyState, ErrorState, Skeleton } from "../../components/ui/States";
import { useAsync } from "../../hooks/useAsync";
import { getGallery } from "../../data/gallery";
import PhotoViewer from "../events/PhotoViewer";
import { useLang } from "../../i18n/lang";

function GallerySkeleton() {
  const { t } = useLang();
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" role="status" aria-label={t("gallery.loading")}>
      {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="aspect-square" />)}
    </div>
  );
}

export default function GalleryPage() {
  const { t } = useLang();
  const { data, error, reload } = useAsync(getGallery, []);
  const [photo, setPhoto] = useState(null);
  return (
    <Page title={t("nav.gallery")} variant="gradient" maxWidth="max-w-3xl">
      {error ? <ErrorState message={t("gallery.error")} onRetry={reload} /> : !data ? <GallerySkeleton /> : data.length === 0 ? (
        <EmptyState title={t("gallery.emptyTitle")} message={t("gallery.emptyMessage")} />
      ) : (
        <>
          <ul className="columns-3 gap-2 sm:columns-4">
            {data.map((item, index) => (
              <li key={item.full} className="mb-2 break-inside-avoid">
                <button type="button" onClick={(click) => setPhoto({ index, trigger: click.currentTarget })} aria-label={item.caption ? t("gallery.openCaption", { i: index + 1, n: data.length, caption: item.caption }) : t("gallery.open", { i: index + 1, n: data.length })} className="block min-h-tap w-full overflow-hidden rounded-xl bg-white/10">
                  <img src={item.thumb} alt={item.caption || t("gallery.alt", { n: index + 1 })} width={item.width || undefined} height={item.height || undefined} loading="lazy" decoding="async" className="block h-auto w-full" />
                </button>
              </li>
            ))}
          </ul>
          {photo && <PhotoViewer photos={data.map((item) => item.full)} initial={photo.index} title={t("gallery.viewerTitle")} restoreFocus={photo.trigger} onClose={() => setPhoto(null)} />}
        </>
      )}
    </Page>
  );
}
