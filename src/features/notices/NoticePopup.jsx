import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { popupNotice } from "../../data/noticeRules";
import { useConsent } from "../../usage/useConsent";
import { getShownId, markPopupShown } from "./seen";
import { useLang } from "../../i18n/lang";

// A dismissible card at the bottom of Home for the latest notice. Not a dialog: the page
// behind it stays usable. Offered once per notice, only while it is recent and unread,
// and only after the cookie question is answered (that banner sits in the same place).
export default function NoticePopup({ notices, seen, now }) {
  const { t } = useLang();
  const consent = useConsent();
  const [active, setActive] = useState(null);
  const [closed, setClosed] = useState(false);
  const candidate = consent && !closed && !active ? popupNotice(notices, { seen, shownId: getShownId(), now }) : null;

  useEffect(() => {
    if (!candidate) return;
    markPopupShown(candidate.id);
    setActive(candidate);
  }, [candidate]);

  if (!active || closed) return null;
  const short = active.description.replace(/\s+/g, " ");
  return (
    <aside
      aria-label={t("notices.popupLabel")}
      className="notice-pop fixed inset-x-0 z-40 pl-[max(12px,env(safe-area-inset-left))] pr-[max(12px,env(safe-area-inset-right))]"
      style={{ bottom: "calc(12px + max(var(--mini-player-h, 0px), env(safe-area-inset-bottom)))" }}
    >
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-3 text-ink shadow-2xl ring-1 ring-black/10">
        <p className="mb-1.5 text-[16px] font-semibold uppercase tracking-wide text-navy">{t("notices.popupLabel")}</p>
        {active.imageUrl && <img src={active.imageUrl} alt="" className="mb-2 max-h-[45vh] w-full rounded-xl bg-black/5 object-contain" />}
        <div className="flex gap-3">
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 break-words font-kannada text-[17px] font-semibold leading-snug">{active.title}</p>
            {short && <p className="mt-0.5 line-clamp-2 break-words font-kannada text-[16px] leading-snug text-muted">{short}</p>}
          </div>
        </div>
        <div className="mt-2 flex gap-3">
          <Link to="/notices" className="flex min-h-tap flex-1 items-center justify-center rounded-xl bg-navy px-4 text-[17px] font-semibold text-white active:opacity-80">{t("notices.view")}</Link>
          <button type="button" onClick={() => setClosed(true)} className="min-h-tap flex-1 rounded-xl border border-black/25 px-4 text-[17px] font-semibold active:bg-black/5">{t("common.close")}</button>
        </div>
      </div>
    </aside>
  );
}
