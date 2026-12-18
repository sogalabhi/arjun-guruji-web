import { useEffect, useState } from "react";
import Page from "../../layout/Page";
import { getNotices, invalidateNotices } from "../../data/notices";
import { groupNotices, isUnread, relativeTime } from "../../data/noticeRules";
import { useAsync } from "../../hooks/useAsync";
import { useNow } from "../../hooks/useNow";
import { EmptyState, ErrorState, NoticeSkeleton } from "../../components/ui/States";
import { RowList, SectionTitle } from "../events/EventRow";
import PhotoViewer from "../events/PhotoViewer";
import NoticeLink from "./NoticeLink";
import { getSeen, markSeen } from "./seen";
import { useLang } from "../../i18n/lang";

// /notices — announcements from the trust, newest first, grouped by Today / This week / Earlier.
// Opening the page marks everything as read; the dots stay for this visit.
export default function NoticesPage() {
  const { t } = useLang();
  const now = useNow();
  const [seenOnArrival] = useState(getSeen);
  const [photo, setPhoto] = useState(null);
  const { data, error, reload } = useAsync(getNotices, []);
  const retry = () => { invalidateNotices(); reload(); };
  useEffect(() => { if (data) markSeen(Date.now()); }, [data]);

  return (
    <Page title={t("nav.notices")} variant="gradient" maxWidth="max-w-2xl">
      {error ? <ErrorState message={t("notices.error")} onRetry={retry} />
        : !data ? <NoticeSkeleton />
        : data.length === 0 ? <EmptyState title={t("notices.emptyTitle")} message={t("notices.emptyMessage")} />
        : groupNotices(data, now, t).map((group) => (
          <section key={group.key} aria-labelledby={`notices-${group.key}`}>
            <SectionTitle id={`notices-${group.key}`}>{group.label}</SectionTitle>
            <RowList label={group.label}>
              {group.items.map((notice) => (
                <NoticeItem key={notice.id} notice={notice} now={now} unread={isUnread(notice, seenOnArrival, now)} onPhoto={(trigger) => setPhoto({ notice, trigger })} />
              ))}
            </RowList>
          </section>
        ))}
      {photo && <PhotoViewer photos={[photo.notice.imageUrl]} initial={0} title={photo.notice.title} restoreFocus={photo.trigger} onClose={() => setPhoto(null)} />}
    </Page>
  );
}

function NoticeItem({ notice, now, unread, onPhoto }) {
  const { t } = useLang();
  return (
    <li className="py-4">
      {notice.imageUrl && (
        <button type="button" onClick={(click) => onPhoto(click.currentTarget)} aria-label={t("notices.viewPicture", { title: notice.title })} className="mb-3 block w-full overflow-hidden rounded-xl bg-white/10 active:opacity-80">
          <img src={notice.imageUrl} alt="" loading="lazy" className="h-auto w-full" />
        </button>
      )}
      <div className="min-w-0">
        <h3 className="break-words font-kannada text-[18px] font-semibold leading-snug">
          {unread && <><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-tile align-middle" aria-hidden="true" /><span className="sr-only">{t("notices.newSr")} </span></>}
          {notice.title}
        </h3>
        {notice.description && <p className="mt-1 whitespace-pre-line break-words font-kannada text-[17px] leading-relaxed text-white/90">{notice.description}</p>}
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3">
          <p className="text-[16px] text-white/75">{relativeTime(notice.time, now, t)}</p>
          <NoticeLink link={notice.link} className="-mr-2 text-tile active:bg-white/10" />
        </div>
      </div>
    </li>
  );
}
