import { collection, getDocs } from "firebase/firestore/lite";
import { db } from "../firebase";
import { mapNotice, sortNotices } from "./noticeRules";

// Same freshness rule as events: revalidate after five minutes.
let snapshot;
let expires = 0;
let pending;

export function getNotices() {
  if (snapshot && Date.now() < expires) return Promise.resolve(snapshot);
  if (pending) return pending;
  pending = getDocs(collection(db, "Notifications"))
    .then((result) => {
      snapshot = sortNotices(result.docs.map((doc) => mapNotice(doc.id, doc.data())).filter(Boolean));
      expires = Date.now() + 5 * 60 * 1000;
      return snapshot;
    })
    .finally(() => { pending = undefined; });
  return pending;
}

export const invalidateNotices = () => { expires = 0; };
