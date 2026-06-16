// A 24-hour clock face that shows, at a glance, where the body clock sits
// relative to where it should be: the estimated temperature nadir, the current
// time, and the recommended sleep window drawn as an arc. Midnight is at the
// top, noon at the bottom.
//
// All inputs are minutes-since-local-midnight, computed server-side so this stays
// a pure presentational component (no timezone math in the browser).

const SIZE = 220;
const CENTER = SIZE / 2;
const RADIUS = 92;

function pointAt(minutes: number, radius: number) {
  // 0 min (midnight) points straight up; clockwise through the day.
  const angle = (minutes / 1440) * 2 * Math.PI - Math.PI / 2;
  return {
    x: CENTER + radius * Math.cos(angle),
    y: CENTER + radius * Math.sin(angle),
  };
}

function arcPath(startMin: number, endMin: number, radius: number) {
  const start = pointAt(startMin, radius);
  const end = pointAt(endMin, radius);
  const sweep = endMin - startMin;
  const largeArc = sweep > 720 ? 1 : 0; // > 12h spans the long way round
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

export function CircadianClock({
  nowMinutes,
  nadirMinutes,
  sleepStartMinutes,
  sleepEndMinutes,
}: {
  nowMinutes: number;
  nadirMinutes: number;
  sleepStartMinutes: number;
  sleepEndMinutes: number; // may exceed 1440 if the window crosses midnight
}) {
  const now = pointAt(nowMinutes, RADIUS);
  const nadir = pointAt(nadirMinutes, RADIUS);

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <h3 className="mb-4 text-sm font-medium uppercase tracking-[0.18em] text-neutral-400">
        Your body clock
      </h3>

      <div className="flex flex-col items-center">
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          {/* face */}
          <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth={1.5} />

          {/* hour ticks */}
          {Array.from({ length: 24 }).map((_, h) => {
            const outer = pointAt(h * 60, RADIUS);
            const inner = pointAt(h * 60, RADIUS - (h % 6 === 0 ? 10 : 5));
            return (
              <line
                key={h}
                x1={outer.x}
                y1={outer.y}
                x2={inner.x}
                y2={inner.y}
                stroke="rgba(255,255,255,0.18)"
                strokeWidth={h % 6 === 0 ? 1.6 : 0.8}
              />
            );
          })}

          {/* sleep window arc */}
          <path
            d={arcPath(sleepStartMinutes, sleepEndMinutes, RADIUS)}
            fill="none"
            stroke="#6366f1"
            strokeWidth={8}
            strokeLinecap="round"
            opacity={0.85}
          />

          {/* nadir marker */}
          <circle cx={nadir.x} cy={nadir.y} r={5} fill="#f59e0b" />

          {/* now hand */}
          <line
            x1={CENTER}
            y1={CENTER}
            x2={now.x}
            y2={now.y}
            stroke="#ffffff"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <circle cx={CENTER} cy={CENTER} r={3} fill="#ffffff" />

          {/* labels */}
          <text x={CENTER} y={20} textAnchor="middle" className="fill-neutral-500" fontSize={10}>
            12am
          </text>
          <text x={CENTER} y={SIZE - 10} textAnchor="middle" className="fill-neutral-500" fontSize={10}>
            12pm
          </text>
        </svg>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-neutral-400">
          <Legend color="#6366f1" label="Sleep window" />
          <Legend color="#f59e0b" label="Clock low point" />
          <Legend color="#ffffff" label="Now" />
        </div>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
