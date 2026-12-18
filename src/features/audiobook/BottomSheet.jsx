import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "../../reader/icons";
import { useLang } from "../../i18n/lang";

// A sheet that rises from the bottom. Drag the top bar down (or flick it) to close; let go
// early and it springs back. Uses the reader palette, so it follows the light/sepia/dark theme.
export default function BottomSheet({ open, onClose, title, subtitle, children }) {
  const { t } = useLang();
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);
  const panel = useRef(null);
  const drag = useRef(null);
  const returnFocus = useRef(null);

  useEffect(() => {
    if (!open) {
      setShown(false);
      return undefined;
    }
    returnFocus.current = document.activeElement;
    setMounted(true);
    let inner = 0;
    // Two frames: paint it below the screen first, so the rise animates.
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        setShown(true);
        panel.current?.focus({ preventScroll: true });
      });
    });
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // The page behind does not scroll while the sheet is up.
  useEffect(() => {
    if (!mounted) return undefined;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [mounted]);

  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, dy: 0, samples: [{ y: e.clientY, t: e.timeStamp }] };
    panel.current.style.transition = "none";
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const raw = e.clientY - d.y;
    // Pulling up meets resistance; pulling down follows the finger.
    d.dy = raw < 0 ? raw / 5 : raw;
    d.samples = [...d.samples.slice(-4), { y: e.clientY, t: e.timeStamp }];
    panel.current.style.transform = `translateY(${d.dy}px)`;
  };
  const onPointerUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const first = d.samples[0];
    const last = d.samples[d.samples.length - 1];
    const velocity = (last.y - first.y) / Math.max(last.t - first.t, 1); // px per ms
    // Hand back to the CSS transition: from where the finger left it to open or closed.
    panel.current.style.transition = "";
    panel.current.style.transform = "";
    if (d.dy > 120 || velocity > 0.6) onClose();
  };

  if (!mounted) return null;

  return (
    <div className={`ra-sheet-root ${shown ? "is-open" : ""}`}>
      <div className="ra-scrim" onClick={onClose} aria-hidden="true" />
      <section
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="ra-sheet"
        onTransitionEnd={(e) => {
          if (e.target !== e.currentTarget || e.propertyName !== "transform" || shown) return;
          setMounted(false);
          returnFocus.current?.focus?.({ preventScroll: true });
        }}
      >
        <div className="ra-sheet-grab" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
          <span className="ra-sheet-handle" aria-hidden="true" />
          <div className="flex items-center gap-2 px-5 pb-3 pt-1">
            <div className="min-w-0 flex-1">
              <h2 className="text-[20px] font-semibold leading-tight">{title}</h2>
              {subtitle && (
                <p className="truncate font-kannada text-[14px]" style={{ color: "var(--muted)" }}>
                  {subtitle}
                </p>
              )}
            </div>
            <button type="button" onClick={onClose} aria-label={t("common.close")} className="flex min-h-tap min-w-tap items-center justify-center rounded-full active:bg-black/10">
              <CloseIcon />
            </button>
          </div>
        </div>
        <div className="ra-sheet-body">{children}</div>
      </section>
    </div>
  );
}
