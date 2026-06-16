import { SHIFT_CLASSES, SHIFT_LABELS } from '@/lib/shiftColors';
import type { ShiftType } from '@/types';

// Consistent shift-type chip used on calendars, day cards, and lists. The
// colour language is fixed app-wide: day amber, evening blue, night indigo,
// rest green, off gray.
export function ShiftTypeBadge({ type, className = '' }: { type: ShiftType; className?: string }) {
  const c = SHIFT_CLASSES[type];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${c.bg} ${c.text} ${c.border} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {SHIFT_LABELS[type]}
    </span>
  );
}
