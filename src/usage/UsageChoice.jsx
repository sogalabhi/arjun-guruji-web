import { setConsent } from "./usage";
import { useConsent } from "./useConsent";
import { useLang } from "../i18n/lang";

// Lets the visitor change their analytics choice later (Settings and Privacy).
export default function UsageChoice() {
  const consent = useConsent();
  const { t } = useLang();
  const options = [
    { value: "granted", label: t("common.allow") },
    { value: "denied", label: t("usage.dontAllow") },
  ];
  return (
    <div className="mt-3">
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("settings.usage")}>
        {options.map((o) => {
          const selected = consent === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setConsent(o.value)}
              className={`min-h-tap rounded-xl border px-3 text-[16px] font-semibold ${selected ? "border-navy bg-navy text-white" : "border-black/25 bg-white text-ink active:bg-black/5"}`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-[15px] text-muted">
        {consent === "granted" ? t("usage.counted") : consent === "denied" ? t("usage.notCounted") : t("usage.notChosen")}
      </p>
    </div>
  );
}
