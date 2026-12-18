import { useRef, useState } from "react";
import Icon from "../../components/ui/Icon";
import { useCities } from "./usePanchang";
import { normalizeCity } from "../../data/panchangCities";
import { useLang } from "../../i18n/lang";

export default function CityPicker({ city, onChange }) {
  const { t } = useLang();
  const { data: cities, error, reload } = useCities();
  const [query, setQuery] = useState("");
  const details = useRef(null);
  const input = useRef(null);
  const matches = (cities ?? []).filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()) || (query.trim() && normalizeCity(query) === name));
  const choose = (name) => { onChange(name); setQuery(""); details.current.open = false; details.current.querySelector("summary").focus(); };
  return (
    <details ref={details} className="rounded-xl border border-white/30" onToggle={(event) => { if (event.currentTarget.open) input.current?.focus(); }}>
      <summary className="flex min-h-tap cursor-pointer list-none items-center gap-2 px-3 py-2 text-[16px]"><Icon name="pin" size={20} /><span className="min-w-0 flex-1">{t("panchang.city", { city })}</span><span aria-hidden="true">⌄</span></summary>
      <div className="border-t border-white/20 p-3">
        <label className="block text-[16px]" htmlFor="city-search">{t("panchang.searchCity")}</label>
        <input ref={input} id="city-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("panchang.cityPlaceholder")} className="mt-2 min-h-tap w-full rounded-lg bg-white px-3 text-[16px] text-ink" />
        {error ? <div className="mt-3" role="alert"><p className="text-[16px]">{t("panchang.citiesError")}</p><button type="button" onClick={reload} className="mt-2 min-h-tap rounded-lg border px-3">{t("common.tryAgain")}</button></div> : !cities ? <p className="py-3" role="status">{t("panchang.citiesLoading")}</p> : (
          <ul className="mt-2 max-h-64 overflow-auto" aria-label={t("panchang.cities")}>
            {matches.map((name) => <li key={name}><button type="button" onClick={() => choose(name)} className={`flex min-h-tap w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[16px] ${name === city ? "bg-tile text-navy" : "active:bg-white/10"}`}>{name}{name === city && <span aria-label={t("panchang.selected")}>✓</span>}</button></li>)}
            {!matches.length && <li className="py-3 text-[16px]">{t("panchang.noCities")}</li>}
          </ul>
        )}
      </div>
    </details>
  );
}
