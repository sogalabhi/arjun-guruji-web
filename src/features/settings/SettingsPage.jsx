import { Link } from "react-router-dom";
import Page from "../../layout/Page";
import UsageChoice from "../../usage/UsageChoice";
import { FONT_STEPS, stepIndex, useReaderSettings } from "../../reader/settings";
import { useLang } from "../../i18n/lang";
import "../../reader/reader.css";

// Reader settings, same options as the app's Settings → Appearance.
const THEME_OPTIONS = [
  { value: "light", label: "settings.theme.light" },
  { value: "sepia", label: "settings.theme.sepia" },
  { value: "dark", label: "settings.theme.dark" },
];
const FONT_OPTIONS = [
  { value: "sans-serif", label: "settings.font.modern" },
  { value: "serif", label: "settings.font.classic" },
];
const LANGUAGE_OPTIONS = [
  { value: "en", label: "lang.name.en" },
  { value: "kn", label: "lang.name.kn" },
];

export default function SettingsPage() {
  const { settings, update } = useReaderSettings();
  const { lang, setLang, t } = useLang();
  const k = stepIndex(settings.fontSize);

  return (
    <Page title={t("nav.settings")}>
      <section className="rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold">{t("lang.setting")}</h2>
        <Choice options={LANGUAGE_OPTIONS} value={lang} onChange={setLang} t={t} label={t("lang.setting")} />
      </section>

      <section className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold">{t("settings.reading")}</h2>

        <p className="mt-4 text-[15px] text-muted">{t("settings.background")}</p>
        <Choice options={THEME_OPTIONS} value={settings.theme} onChange={(theme) => update({ theme })} t={t} />

        <p className="mt-5 text-[15px] text-muted">{t("settings.font")}</p>
        <Choice options={FONT_OPTIONS} value={settings.fontStyle} onChange={(fontStyle) => update({ fontStyle })} t={t} />

        <div className="mt-5 flex items-center justify-between">
          <p className="text-[15px] text-muted">{t("settings.textSize")}</p>
          <p className="text-[15px]">
            {t("settings.sizeOf", { n: k + 1, m: FONT_STEPS.length })}
          </p>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <SizeButton label={t("settings.smaller")} disabled={k === 0} onClick={() => update({ fontSize: FONT_STEPS[k - 1] })}>
            A−
          </SizeButton>
          <input
            type="range"
            min={0}
            max={FONT_STEPS.length - 1}
            step={1}
            value={k}
            onChange={(e) => update({ fontSize: FONT_STEPS[Number(e.target.value)] })}
            aria-label={t("settings.textSize")}
            className="h-11 flex-1 accent-accent"
          />
          <SizeButton label={t("settings.larger")} disabled={k === FONT_STEPS.length - 1} onClick={() => update({ fontSize: FONT_STEPS[k + 1] })}>
            A+
          </SizeButton>
        </div>

        <div className="reader mt-5 min-h-0 rounded-xl border border-line p-4" data-theme={settings.theme}>
          <p
            className="text-center"
            style={{
              fontSize: settings.fontSize,
              lineHeight: 1.6,
              fontFamily: settings.fontStyle === "serif" ? "'Noto Serif Kannada', serif" : "'Noto Sans Kannada', sans-serif",
            }}
          >
            ಶ್ರೀ ಗುರುಭ್ಯೋ ನಮಃ
            <br />
            <span className="font-sans text-[0.8em]">{t("settings.preview")}</span>
          </p>
        </div>
      </section>

      <section className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold">{t("settings.usage")}</h2>
        <p className="mt-2 text-[15px] text-muted">
          {t("settings.usageText")}{" "}
          <Link to="/privacy" className="font-semibold text-navy underline">{t("nav.privacy")}</Link>
        </p>
        <UsageChoice />
      </section>
    </Page>
  );
}

function Choice({ options, value, onChange, t, label }) {
  return (
    <div className="mt-2 grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }} role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o.value)}
            className={`min-h-[48px] rounded-xl border text-[16px] ${selected ? "border-navy bg-navy text-white" : "border-line bg-paper"}`}
          >
            {t(o.label)}
          </button>
        );
      })}
    </div>
  );
}

function SizeButton({ label, disabled, onClick, children }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="min-h-tap min-w-tap rounded-xl border border-line text-[17px] disabled:opacity-35">
      {children}
    </button>
  );
}
