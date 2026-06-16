import { formatTimeInZone } from '@/lib/datetime';
import type { NextAction, ActionKind } from '@/lib/nextAction';

// The loudest element on the dashboard: one clear instruction for right now.
// Colour shifts with the kind of action so it reads at a glance, even half
// asleep.
const STYLES: Record<ActionKind, { ring: string; glow: string; emoji: string }> = {
  sleep: { ring: 'border-indigo-500/40', glow: 'from-indigo-500/20', emoji: '🌙' },
  light: { ring: 'border-amber-500/40', glow: 'from-amber-500/20', emoji: '☀️' },
  avoid_light: { ring: 'border-blue-500/40', glow: 'from-blue-500/15', emoji: '🕶️' },
  prep_shift: { ring: 'border-emerald-500/40', glow: 'from-emerald-500/15', emoji: '🍽️' },
  on_shift: { ring: 'border-white/20', glow: 'from-white/10', emoji: '💼' },
  free: { ring: 'border-white/15', glow: 'from-white/5', emoji: '✨' },
};

export function NextActionBanner({ action, timezone }: { action: NextAction; timezone: string }) {
  const s = STYLES[action.kind];
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border ${s.ring} bg-gradient-to-br ${s.glow} to-transparent p-6`}
    >
      <div className="flex items-start gap-4">
        <span className="text-3xl leading-none">{s.emoji}</span>
        <div className="flex-1">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-neutral-400">
            Right now
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white">{action.now}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-300">{action.detail}</p>
          {action.next && (
            <p className="mt-4 text-sm text-neutral-400">
              Next:{' '}
              <span className="text-neutral-200">{action.next.label}</span> at{' '}
              <span className="font-medium text-white">
                {formatTimeInZone(action.next.at, timezone)}
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
