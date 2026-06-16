// A 24-hour horizontal bar with the sleep window highlighted. Used on day cards
// and the week overview so the shape of someone's sleep is visible without
// reading any numbers. Inputs are minutes since midnight; an end past 1440 wraps
// into the next day and renders as two segments.

export function SleepTimeline({
  startMinutes,
  endMinutes,
  label,
}: {
  startMinutes: number;
  endMinutes: number;
  label?: string;
}) {
  const segments: { left: number; width: number }[] = [];
  const clampedEnd = Math.min(endMinutes, startMinutes + 1440);

  if (clampedEnd <= 1440) {
    segments.push({ left: (startMinutes / 1440) * 100, width: ((clampedEnd - startMinutes) / 1440) * 100 });
  } else {
    segments.push({ left: (startMinutes / 1440) * 100, width: ((1440 - startMinutes) / 1440) * 100 });
    segments.push({ left: 0, width: ((clampedEnd - 1440) / 1440) * 100 });
  }

  return (
    <div>
      {label && <p className="mb-1 text-xs text-neutral-500">{label}</p>}
      <div className="relative h-3 w-full overflow-hidden rounded-full bg-white/[0.06]">
        {/* noon marker */}
        <span className="absolute left-1/2 top-0 h-full w-px bg-white/15" />
        {segments.map((s, i) => (
          <span
            key={i}
            className="absolute top-0 h-full rounded-full bg-indigo-500/80"
            style={{ left: `${s.left}%`, width: `${s.width}%` }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-neutral-600">
        <span>12am</span>
        <span>12pm</span>
        <span>12am</span>
      </div>
    </div>
  );
}
