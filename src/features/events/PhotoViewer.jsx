import { useEffect, useRef, useState } from "react";
import { useLang } from "../../i18n/lang";

export default function PhotoViewer({ photos, initial, title, onClose, restoreFocus }) {
  const { t } = useLang();
  const [index, setIndex] = useState(initial);
  const dialog = useRef(null);
  const touchX = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { node.close(); document.body.style.overflow = oldOverflow; restoreFocus?.focus(); };
  }, [restoreFocus]);
  return (
    <dialog ref={dialog} onCancel={(event) => { event.preventDefault(); onClose(); }} onKeyDown={(event) => { if (event.key === "ArrowRight") setIndex((i) => (i + 1) % photos.length); if (event.key === "ArrowLeft") setIndex((i) => (i - 1 + photos.length) % photos.length); }} aria-label={t("viewer.label", { title })} className="fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none bg-navy p-[max(16px,env(safe-area-inset-top))] text-white backdrop:bg-black/90">
      <div className="flex h-full flex-col"><div className="flex shrink-0 items-center justify-between gap-3"><p aria-live="polite" className="text-[17px]">{t("viewer.count", { i: index + 1, n: photos.length })}</p><button autoFocus type="button" onClick={onClose} className="min-h-tap rounded-xl bg-white/15 px-5 text-[17px]">{t("common.close")}</button></div><div className="my-4 flex min-h-0 flex-1 items-center justify-center" onTouchStart={(event) => { touchX.current = event.touches[0].clientX; }} onTouchEnd={(event) => { const start = touchX.current; touchX.current = null; if (start == null || photos.length < 2) return; const dx = event.changedTouches[0].clientX - start; if (Math.abs(dx) > 50) setIndex((i) => (i + (dx < 0 ? 1 : -1) + photos.length) % photos.length); }}><img src={photos[index]} alt={t("events.photoAlt", { title, n: index + 1 })} className="max-h-full max-w-full object-contain" /></div>{photos.length > 1 && <div className="flex shrink-0 justify-center gap-4 pb-[env(safe-area-inset-bottom)]"><button onClick={() => setIndex((i) => (i - 1 + photos.length) % photos.length)} className="min-h-tap rounded-xl bg-white/15 px-5 text-[17px]">{t("common.previous")}</button><button onClick={() => setIndex((i) => (i + 1) % photos.length)} className="min-h-tap rounded-xl bg-white/15 px-5 text-[17px]">{t("common.next")}</button></div>}</div>
    </dialog>
  );
}
