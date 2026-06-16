import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { estimateCircadianState } from '@/lib/circadian';
import { generateWeeklyPrescription } from '@/lib/claude';
import { weekStart, addDays } from '@/lib/datetime';
import type { Chronotype, Profile, Shift, SleepLog } from '@/types';
import type { Json } from '@/lib/supabase/types';

// POST /api/prescription
// Builds the circadian estimate from recent shifts + sleep, asks Claude for a
// 7-day plan, persists it, and explodes it into per-day rows for easy querying.
export async function POST() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { data: profileData } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!profileData) {
    return NextResponse.json({ error: 'Complete onboarding first' }, { status: 400 });
  }
  const profile = profileData as Profile;

  const now = new Date();
  const lookBack = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString();
  const lookAhead = new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000).toISOString();

  const { data: shiftData } = await supabase
    .from('shifts')
    .select('*')
    .eq('user_id', user.id)
    .gte('start_time', lookBack)
    .lte('start_time', lookAhead)
    .order('start_time', { ascending: true });
  const shifts = (shiftData as Shift[] | null) ?? [];

  const { data: sleepData } = await supabase
    .from('sleep_logs')
    .select('*')
    .eq('user_id', user.id)
    .order('sleep_end', { ascending: false })
    .limit(14);
  const sleepLogs = (sleepData as SleepLog[] | null) ?? [];

  const circadianState = estimateCircadianState(
    shifts,
    sleepLogs,
    now,
    (profile.chronotype ?? 'intermediate') as Chronotype,
    profile.timezone,
  );

  // generateWeeklyPrescription has its own try/catch + deterministic fallback,
  // so we always get a usable plan back here.
  const prescription = await generateWeeklyPrescription(shifts, circadianState, profile, sleepLogs);

  const ws = weekStart(now);
  const we = addDays(ws, 6);

  const { data: saved, error: saveError } = await supabase
    .from('prescriptions')
    .upsert(
      {
        user_id: user.id,
        week_start: ws,
        week_end: we,
        prescription: prescription as unknown as Json,
        generated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,week_start' },
    )
    .select()
    .single();

  if (saveError || !saved) {
    return NextResponse.json({ error: 'Could not save prescription' }, { status: 500 });
  }

  // Derive daily_plans rows. Best-effort: a failure here doesn't block the user
  // from seeing the prescription, which is the source of truth.
  try {
    const rows = prescription.days.map((d) => ({
      prescription_id: saved.id,
      user_id: user.id,
      plan_date: d.date,
      sleep_start: d.sleep_window.start ? `${d.date}T${d.sleep_window.start}:00` : null,
      sleep_end: d.sleep_window.end ? `${d.date}T${d.sleep_window.end}:00` : null,
      nap_start: d.nap.start ? `${d.date}T${d.nap.start}:00` : null,
      nap_end: d.nap.end ? `${d.date}T${d.nap.end}:00` : null,
      light_exposure_times: d.light_exposure as unknown as Json,
      meal_times: d.meal_timing as unknown as Json,
      notes: d.key_tip,
    }));
    for (const row of rows) {
      await supabase.from('daily_plans').upsert(row, { onConflict: 'user_id,plan_date' });
    }
  } catch (err) {
    console.error('daily_plans derivation failed (non-fatal):', err);
  }

  return NextResponse.json({ weekId: ws, prescription });
}
