'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Chronotype, ShiftPattern, ShiftType } from '@/types';

// All shift and sleep-log mutations live here as server actions, per the
// project conventions. Claude and wearable calls go through API routes instead.

async function requireUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  return { supabase, user };
}

// ── Onboarding ───────────────────────────────────────────────────────────────

export async function saveJobStep(formData: FormData) {
  const { supabase, user } = await requireUser();

  const display_name = String(formData.get('display_name') || '').trim();
  const job_type = String(formData.get('job_type') || '').trim() || null;
  const shift_pattern = String(formData.get('shift_pattern') || 'rotating') as ShiftPattern;
  const timezone = String(formData.get('timezone') || 'Asia/Singapore');

  await supabase.from('profiles').upsert({
    id: user.id,
    display_name: display_name || 'Shift worker',
    job_type,
    shift_pattern,
    timezone,
  });

  redirect('/onboarding/steps/schedule');
}

export async function saveBaselineStep(formData: FormData) {
  const { supabase, user } = await requireUser();

  const chronotype = (String(formData.get('chronotype') || 'intermediate') || null) as Chronotype | null;

  await supabase.from('profiles').update({ chronotype }).eq('id', user.id);

  // Optional self-reported baseline sleep last night.
  const start = String(formData.get('baseline_sleep_start') || '');
  const end = String(formData.get('baseline_sleep_end') || '');
  const quality = formData.get('baseline_quality');
  if (start && end) {
    await supabase.from('sleep_logs').insert({
      user_id: user.id,
      sleep_start: new Date(start).toISOString(),
      sleep_end: new Date(end).toISOString(),
      quality_score: quality ? Number(quality) : null,
      source: 'manual',
    });
  }

  redirect('/onboarding/steps/wearable');
}

export async function finishWearableStep(formData: FormData) {
  const { supabase, user } = await requireUser();
  const wearable = String(formData.get('wearable_type') || 'none');
  await supabase
    .from('profiles')
    .update({
      wearable_type: wearable,
      has_wearable: wearable !== 'none',
    })
    .eq('id', user.id);

  redirect('/dashboard');
}

// ── Shifts ───────────────────────────────────────────────────────────────────

export async function addShift(formData: FormData) {
  const { supabase, user } = await requireUser();

  const shift_type = String(formData.get('shift_type') || 'day') as ShiftType;
  const start_time = String(formData.get('start_time'));
  const end_time = String(formData.get('end_time'));
  const location = String(formData.get('location') || '').trim() || null;
  const notes = String(formData.get('notes') || '').trim() || null;

  if (!start_time || !end_time) return;

  await supabase.from('shifts').insert({
    user_id: user.id,
    shift_type,
    start_time: new Date(start_time).toISOString(),
    end_time: new Date(end_time).toISOString(),
    location,
    notes,
  });

  revalidatePath('/schedule');
  revalidatePath('/dashboard');
}

export interface BulkShiftInput {
  shift_type: ShiftType;
  start_time: string;
  end_time: string;
}

export async function addShiftsBulk(shifts: BulkShiftInput[]) {
  const { supabase, user } = await requireUser();
  if (!shifts.length) return;

  await supabase.from('shifts').insert(
    shifts
      .filter((s) => s.start_time && s.end_time && s.shift_type !== 'off')
      .map((s) => ({
        user_id: user.id,
        shift_type: s.shift_type,
        start_time: new Date(s.start_time).toISOString(),
        end_time: new Date(s.end_time).toISOString(),
      })),
  );

  revalidatePath('/schedule');
  revalidatePath('/dashboard');
}

export async function deleteShift(id: string) {
  const { supabase } = await requireUser();
  await supabase.from('shifts').delete().eq('id', id);
  revalidatePath('/schedule');
  revalidatePath('/dashboard');
}

// ── Sleep logs ────────────────────────────────────────────────────────────────

export async function logSleep(formData: FormData) {
  const { supabase, user } = await requireUser();

  const sleep_start = String(formData.get('sleep_start'));
  const sleep_end = String(formData.get('sleep_end'));
  const quality = formData.get('quality_score');

  if (!sleep_start || !sleep_end) return;

  await supabase.from('sleep_logs').insert({
    user_id: user.id,
    sleep_start: new Date(sleep_start).toISOString(),
    sleep_end: new Date(sleep_end).toISOString(),
    quality_score: quality ? Number(quality) : null,
    source: 'manual',
  });

  revalidatePath('/dashboard');
  revalidatePath('/wearable');
}

export async function deleteSleepLog(id: string) {
  const { supabase } = await requireUser();
  await supabase.from('sleep_logs').delete().eq('id', id);
  revalidatePath('/dashboard');
  revalidatePath('/wearable');
}

// ── Preferences ──────────────────────────────────────────────────────────────

export async function updateSmsPrefs(formData: FormData) {
  const { supabase, user } = await requireUser();
  const phone = String(formData.get('phone') || '').trim() || null;
  const sms_reminders = formData.get('sms_reminders') === 'on';
  await supabase.from('profiles').update({ phone, sms_reminders }).eq('id', user.id);
  revalidatePath('/dashboard');
}

export async function signOut() {
  const { supabase } = await requireUser();
  await supabase.auth.signOut();
  redirect('/');
}
