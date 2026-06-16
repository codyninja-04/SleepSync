import { formatInTimeZone, toZonedTime } from 'date-fns-tz';

// Display helpers. All timestamps live in the DB as UTC; we only convert to the
// user's timezone at the moment of display.

export function formatTimeInZone(iso: string | Date, timezone: string): string {
  return formatInTimeZone(typeof iso === 'string' ? new Date(iso) : iso, timezone, 'HH:mm');
}

export function formatDayInZone(iso: string | Date, timezone: string): string {
  return formatInTimeZone(typeof iso === 'string' ? new Date(iso) : iso, timezone, 'EEE d MMM');
}

export function formatRangeInZone(
  startIso: string | Date,
  endIso: string | Date,
  timezone: string,
): string {
  return `${formatTimeInZone(startIso, timezone)} – ${formatTimeInZone(endIso, timezone)}`;
}

/** Minutes since local midnight for a given instant, for timeline positioning. */
export function minutesIntoLocalDay(iso: string | Date, timezone: string): number {
  const zoned = toZonedTime(typeof iso === 'string' ? new Date(iso) : iso, timezone);
  return zoned.getHours() * 60 + zoned.getMinutes();
}

/** Parse "HH:MM" into minutes since midnight. */
export function hhmmToMinutes(hhmm: string | null): number | null {
  if (!hhmm) return null;
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

/** Monday-anchored start of the week containing `date`, as YYYY-MM-DD. */
export function weekStart(date: Date): string {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7; // 0 = Monday
  d.setDate(d.getDate() - day);
  return d.toISOString().slice(0, 10);
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
