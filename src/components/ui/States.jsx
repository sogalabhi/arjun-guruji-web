// Loading, empty and error states shared by every list, so no screen is ever blank.
import { useLang } from "../../i18n/lang";

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-xl bg-current opacity-15 ${className}`} aria-hidden="true" />;
}

export function SkeletonList({ rows = 6 }) {
  const { t } = useLang();
  return (
    <div className="space-y-3" role="status" aria-label={t("common.loading")}>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-16" />
      ))}
    </div>
  );
}

// Placeholders shaped like a notice: picture, title, text and time.
export function NoticeSkeleton({ rows = 3 }) {
  const { t } = useLang();
  return (
    <div role="status" aria-label={t("common.loading")} className="divide-y divide-white/10">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="py-4">
          {i === 0 && <Skeleton className="mb-3 h-56 w-full" />}
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="mt-2 h-5 w-1/2" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-2/3" />
          <Skeleton className="mt-3 h-4 w-24" />
        </div>
      ))}
    </div>
  );
}

// Placeholder shaped like an event page: picture, title, date, place, buttons and text.
export function EventSkeleton() {
  const { t } = useLang();
  return (
    <div role="status" aria-label={t("common.loading")}>
      <Skeleton className="mb-4 h-72 w-full rounded-2xl" />
      <Skeleton className="h-7 w-4/5" />
      <Skeleton className="mt-4 h-5 w-2/3" />
      <Skeleton className="mt-2 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-3/4" />
      <div className="mt-4 flex gap-3">
        <Skeleton className="h-12 flex-1" />
        <Skeleton className="h-12 flex-1" />
      </div>
      <Skeleton className="mt-6 h-4 w-20" />
      {["w-full", "w-full", "w-5/6", "w-full", "w-2/3"].map((width, i) => <Skeleton key={i} className={`mt-3 h-4 ${width}`} />)}
    </div>
  );
}

export function EmptyState({ title, message }) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {message && <p className="mt-2 opacity-75">{message}</p>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-md py-16 text-center" role="alert">
      <p className="text-lg font-semibold">{t("common.somethingWrong")}</p>
      <p className="mt-2 opacity-75">{message ?? t("common.loadError")}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 min-h-tap rounded-xl bg-tile px-6 text-ink active:opacity-80"
        >
          {t("common.tryAgain")}
        </button>
      )}
    </div>
  );
}
