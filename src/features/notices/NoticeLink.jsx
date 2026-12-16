import { Link } from "react-router-dom";
import Icon from "../../components/ui/Icon";

// "Open" for a notice's link: pages of this site open inside it, anything else in a new tab.
export default function NoticeLink({ link, label = "Open", className = "" }) {
  if (!link) return null;
  const common = `inline-flex min-h-tap items-center gap-1.5 rounded-xl px-4 text-[17px] font-semibold ${className}`;
  if (link.internal) return <Link to={link.to} className={common}>{label}<Icon name="arrow" size={18} /></Link>;
  return <a href={link.href} target="_blank" rel="noopener noreferrer" className={common}>{label}<Icon name="external" size={18} /></a>;
}
