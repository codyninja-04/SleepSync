import { createClient } from '@/lib/supabase/server';
import type { Prescription, Profile, Shift, SleepLog } from '@/types';

// Server-side read helpers shared by the dashboard, schedule, and prescription
// pages. Everything here runs under the user's session, so RLS guarantees we
// only ever see their own rows.

export async function getProfile(): Promise<Profile | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  return (data as Profile | null) ?? null;
}

/** Shifts overlapping a window. Defaults to a 3-day look-back + 7-day look-ahead,
 *  which is what the circadian estimate and the weekly plan both need. */
export async function getShifts(fromIso?: string, toIso?: string): Promise<Shift[]> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const from = fromIso ?? new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
  const to = toIso ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data } = await supabase
    .from('shifts')
    .select('*')
    .eq('user_id', user.id)
    .gte('start_time', from)
    .lte('start_time', to)
    .order('start_time', { ascending: true });

  return (data as Shift[] | null) ?? [];
}

export async function getRecentSleepLogs(limit = 14): Promise<SleepLog[]> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from('sleep_logs')
    .select('*')
    .eq('user_id', user.id)
    .order('sleep_end', { ascending: false })
    .limit(limit);

  return (data as SleepLog[] | null) ?? [];
}

export async function getPrescriptionByWeek(weekStart: string): Promise<Prescription | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('prescriptions')
    .select('*')
    .eq('user_id', user.id)
    .eq('week_start', weekStart)
    .maybeSingle();

  return (data as Prescription | null) ?? null;
}

export async function getLatestPrescription(): Promise<Prescription | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('prescriptions')
    .select('*')
    .eq('user_id', user.id)
    .order('week_start', { ascending: false })
    .limit(1)
    .maybeSingle();

  return (data as Prescription | null) ?? null;
}

/** Find the shift covering `at`, and the next shift starting after it. */
export function splitCurrentNextShift(shifts: Shift[], at: Date) {
  const current =
    shifts.find(
      (s) => new Date(s.start_time).getTime() <= at.getTime() && new Date(s.end_time).getTime() >= at.getTime(),
    ) ?? null;
  const next = shifts.find((s) => new Date(s.start_time).getTime() > at.getTime()) ?? null;
  return { current, next };
}

export function todayShift(shifts: Shift[], at: Date): Shift | null {
  const dayStr = at.toISOString().slice(0, 10);
  return shifts.find((s) => s.start_time.slice(0, 10) === dayStr) ?? null;
}
