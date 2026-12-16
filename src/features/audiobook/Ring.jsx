// Chapter number inside a ring that fills as the chapter is heard.
export default function Ring({ fraction, label, current = false, track = "rgba(255,255,255,0.22)", fill = "#FFD146", currentColor = "#FFD146" }) {
  const r = 17;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center" aria-hidden="true">
      <svg width="40" height="40" viewBox="0 0 40 40" className="ab-ring absolute inset-0">
        <circle cx="20" cy="20" r={r} fill="none" stroke={track} strokeWidth="2.5" />
        {fraction > 0 && (
          <circle cx="20" cy="20" r={r} fill="none" stroke={fill} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(fraction, 1))} />
        )}
      </svg>
      <span className="font-sans text-[14px] tabular-nums" style={current ? { fontWeight: 700, color: currentColor } : undefined}>
        {label}
      </span>
    </span>
  );
}
