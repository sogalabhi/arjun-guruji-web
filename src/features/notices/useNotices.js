import { getNotices } from "../../data/notices";
import { unreadCount } from "../../data/noticeRules";
import { useAsync } from "../../hooks/useAsync";
import { useNow } from "../../hooks/useNow";
import { useSeen } from "./seen";

// Notices for Home: failures are quiet there (no badge, no banner).
export function useNotices() {
  const now = useNow();
  const seen = useSeen();
  const { data } = useAsync(getNotices, []);
  const notices = data ?? [];
  return { notices, seen, now, unread: unreadCount(notices, seen, now) };
}
