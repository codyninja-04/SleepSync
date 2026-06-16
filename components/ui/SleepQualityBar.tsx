// Visual 1–10 sleep quality indicator. Green at the top, amber mid, red low —
// readable at a glance without reading the number.
export function SleepQualityBar({ score }: { score: number | null }) {
  if (score == null) {
    return <span className="text-xs text-neutral-500">not rated</span>;
  }
  const pct = Math.max(0, Math.min(100, (score / 10) * 100));
  const color = score >= 7 ? 'bg-green-500' : score >= 4 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs tabular-nums text-neutral-400">{score}/10</span>
    </div>
  );
}
