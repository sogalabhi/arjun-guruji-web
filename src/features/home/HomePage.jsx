import { Link } from "react-router-dom";
import Page from "../../layout/Page";
import Icon from "../../components/ui/Icon";
import TodayCard from "./TodayCard";
import IosInstallHint from "./IosInstallHint";
import Equalizer from "../audio/Equalizer";
import { usePlayer } from "../../audio/context";
import NoticePopup from "../notices/NoticePopup";
import { useNotices } from "../notices/useNotices";

const tiles = [
  { title: "Books", icon: "book", to: "/books" },
  { title: "Audiobooks", icon: "headphones", to: "/audiobooks" },
  { title: "Astottara", icon: "prayer", to: "/astottara" },
  { title: "Audio", icon: "music", to: "/audio" },
  { title: "Lyrics", icon: "lyrics", to: "/lyrics" },
  { title: "Events", icon: "calendar", to: "/events" },
  { title: "Panchang", icon: "sunrise", to: "/panchang" },
  { title: "Gallery", icon: "camera", to: "/gallery" },
  { title: "Contact", icon: "phone", to: "/contact" },
];

export default function HomePage() {
  const { status, track } = usePlayer();
  const playingTile = track?.kind === "audiobook" ? "/audiobooks" : "/audio";
  const { notices, seen, now, unread } = useNotices();
  const link = "inline-flex min-h-tap items-center gap-1.5 rounded-lg px-2 text-[16px] active:bg-white/15 max-[439px]:px-1.5";
  // Below 440 px the icons give way so the title and both labelled links fit.
  const icon = "max-[439px]:hidden";
  const actions = (
    <>
      <Link to="/notices" className={link}>
        <Icon name="bell" size={20} className={icon} /><span>Notices</span>
        {unread > 0 && <><span className="min-w-[22px] rounded-full bg-tile px-1.5 text-center text-[14px] font-semibold leading-[22px] text-navy" aria-hidden="true">{unread > 9 ? "9+" : unread}</span><span className="sr-only">, {unread} new</span></>}
      </Link>
      <Link to="/settings" className={link}><Icon name="settings" size={20} className={icon} /><span>Settings</span></Link>
    </>
  );
  return (
    <Page title="Arjun Guruji" back={false} actions={actions} variant="gradient" maxWidth="max-w-2xl">
      <div className="mb-4 flex items-center gap-4 py-2 sm:gap-6">
        <img src="/images/guruji.webp" alt="Sri Arjuna Avadhoota Guruji" width="112" height="112" className="h-20 w-20 shrink-0 rounded-full border-2 border-white/30 object-cover sm:h-28 sm:w-28" />
        <div>
          <h2 className="text-xl font-semibold leading-snug sm:text-2xl">Sri Arjuna<br />Avadhoota Guruji</h2>
          <p className="mt-2 text-[16px] text-white/80">SNSDS Trust · Mysuru</p>
        </div>
      </div>
      <TodayCard />
      <IosInstallHint />
      <Link to="/search" className="mt-5 flex min-h-[48px] items-center gap-2.5 rounded-xl border border-white/25 px-3 text-[17px] text-white/70 active:bg-white/15">
        <Icon name="search" size={20} />
        <span>Search books, audio, lyrics…</span>
      </Link>
      <nav aria-label="Explore" className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-4">
        {tiles.map((tile) => (
          <Link key={tile.to} to={tile.to} className="flex min-h-[96px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl bg-tile px-1.5 py-3 text-center text-navy transition-transform active:scale-[0.98] motion-reduce:transform-none">
            <Icon name={tile.icon} size={28} />
            <span className="max-w-full break-words text-[16px] font-semibold leading-tight sm:text-[18px]">{tile.title}</span>
            {tile.to === playingTile && status === "playing" && (
              <span className="flex items-center gap-1 text-[14px] font-semibold sm:text-[16px]"><Equalizer />Now playing</span>
            )}
          </Link>
        ))}
      </nav>
      <NoticePopup notices={notices} seen={seen} now={now} />
    </Page>
  );
}
