// The week-at-a-glance lead. Sets the strategy before the day-by-day detail.
export function PrescriptionSummary({
  summary,
  weekStart,
  weekEnd,
}: {
  summary: string;
  weekStart: string;
  weekEnd: string;
}) {
  const range = `${new Date(weekStart).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  })} – ${new Date(weekEnd).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`;

  return (
    <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-500/15 to-transparent p-6">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-indigo-300/80">
        Your week · {range}
      </p>
      <p className="mt-3 text-lg leading-relaxed text-neutral-100">{summary}</p>
    </div>
  );
}
