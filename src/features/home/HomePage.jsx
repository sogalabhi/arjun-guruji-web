import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Page from "../../layout/Page";
import Icon from "../../components/ui/Icon";
import TodayCard from "./TodayCard";
import IosInstallHint from "./IosInstallHint";
import Equalizer from "../audio/Equalizer";
import { usePlayer } from "../../audio/context";
import NoticePopup from "../notices/NoticePopup";
import { useNotices } from "../notices/useNotices";
import { useLang } from "../../i18n/lang";
import LangButton from "../../i18n/LangButton";

const tiles = [
  { title: "nav.books", icon: "book", to: "/books" },
  { title: "nav.audiobooks", icon: "headphones", to: "/audiobooks" },
  { title: "nav.astottara", icon: "prayer", to: "/astottara" },
  { title: "nav.audio", icon: "music", to: "/audio" },
  { title: "nav.lyrics", icon: "lyrics", to: "/lyrics" },
  { title: "nav.events", icon: "calendar", to: "/events" },
  { title: "nav.panchang", icon: "sunrise", to: "/panchang" },
  { title: "nav.gallery", icon: "camera", to: "/gallery" },
  { title: "nav.contact", icon: "phone", to: "/contact" },
];

export default function HomePage() {
  const { status, track } = usePlayer();
  const { t } = useLang();
  const playingTile = track?.kind === "audiobook" ? "/audiobooks" : "/audio";
  const { notices, seen, now, unread } = useNotices();
  const link = "inline-flex min-h-tap items-center gap-1.5 rounded-lg px-2 text-[16px] active:bg-white/15 max-[439px]:px-1 max-[439px]:text-[15px] max-[339px]:px-0.5 max-[339px]:text-[14px]";
  // Below 440 px the icons give way so the title and both labelled links fit.
  const icon = "max-[439px]:hidden";
  const actions = (
    <>
      <Link to="/notices" className={link}>
        <Icon name="bell" size={20} className={icon} /><span>{t("nav.notices")}</span>
        {unread > 0 && <><span className="min-w-[22px] rounded-full bg-tile px-1.5 text-center text-[14px] font-semibold leading-[22px] text-navy" aria-hidden="true">{unread > 9 ? "9+" : unread}</span><span className="sr-only">{t("home.newCount", { n: unread })}</span></>}
      </Link>
      <Link to="/settings" className={link}><Icon name="settings" size={20} className={icon} /><span>{t("nav.settings")}</span></Link>
      <LangButton className={link} />
    </>
  );
  return (
    <Page title="Arjun Guruji" back={false} actions={actions} variant="gradient" maxWidth="max-w-2xl" className="flex flex-col">
      <GurujiPhoto />
      <TodayCard />
      <IosInstallHint />
      <Link to="/search" className="mt-5 flex min-h-[48px] items-center gap-2.5 rounded-xl border border-white/25 px-3 text-[17px] text-white/70 active:bg-white/15">
        <Icon name="search" size={20} />
        <span>{t("home.search")}</span>
      </Link>
      <nav aria-label={t("home.explore")} className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-4">
        {tiles.map((tile) => (
          <Link key={tile.to} to={tile.to} className="flex min-h-[96px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl bg-tile px-1.5 py-3 text-center text-navy transition-transform active:scale-[0.98] motion-reduce:transform-none">
            <Icon name={tile.icon} size={28} />
            <span className="max-w-full break-words text-[16px] font-semibold leading-tight sm:text-[18px]">{t(tile.title)}</span>
            {tile.to === playingTile && status === "playing" && (
              <span className="flex items-center gap-1 text-[14px] font-semibold sm:text-[16px]"><Equalizer />{t("home.nowPlaying")}</span>
            )}
          </Link>
        ))}
      </nav>
      <NoticePopup notices={notices} seen={seen} now={now} />
    </Page>
  );
}

// The photo takes the height the rest of Home leaves (up to a third of the
// screen), so the page fills the screen. Small, it has his name beside it;
// with room for a big photo, it stands alone. The box's height comes only from
// the page layout (its content sits absolutely inside), and is measured.
function GurujiPhoto() {
  const { t } = useLang();
  const box = useRef(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const big = height >= 140;
  return (
    <div ref={box} className="relative mb-4 min-h-[88px] flex-1">
      <div className="absolute inset-0 flex items-center justify-center gap-4">
        <img src="/images/guruji.webp" alt={t("home.photoAlt")} width="594" height="588" className="h-full max-h-[33dvh] w-auto object-contain" />
        {!big && (
          <div className="min-w-0">
            <h2 className="text-xl font-semibold leading-snug">{t("home.nameLine1")}<br />{t("home.nameLine2")}</h2>
            <p className="mt-1 text-[16px] text-white/80">{t("home.trust")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
