import { useLang } from "./lang";

// Switches between English and Kannada at once. It shows the name of the language you
// would switch to, in that language ("ಕನ್ನಡ" while in English, "English" while in Kannada).
export default function LangButton({ className = "" }) {
  const { lang, setLang, t } = useLang();
  const other = lang === "kn" ? "en" : "kn";
  const name = t(`lang.name.${other}`);
  return (
    <button type="button" onClick={() => setLang(other)} lang={other} aria-label={t("lang.switchTo", { name })} className={`${className} ${other === "kn" ? "font-kannada" : ""}`}>
      {name}
    </button>
  );
}
