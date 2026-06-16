import { NextResponse, type NextRequest } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { sendSleepWindowReminder, sendLightExposureReminder } from '@/lib/twilio';
import { hhmmToMinutes } from '@/lib/datetime';
import { toZonedTime } from 'date-fns-tz';

// POST /api/sms — Vercel cron, every 30 minutes.
// Finds opted-in users whose next reminder falls inside the next half hour and
// sends the relevant SMS. Two reminder types:
//   • Sleep window: 30 min before the recommended sleep start.
//   • Light exposure: at the start of the recommended light-exposure window.
//
// Runs with the service-role client because it acts across all users; it is not
// a per-user authenticated request. Guarded by CRON_SECRET when set.
export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = request.headers.get('authorization');
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const supabase = createServiceClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, phone, timezone, sms_reminders')
    .eq('sms_reminders', true)
    .not('phone', 'is', null);

  if (!profiles || profiles.length === 0) {
    return NextResponse.json({ sent: 0 });
  }

  let sent = 0;

  for (const profile of profiles) {
    const { data: plan } = await supabase
      .from('daily_plans')
      .select('sleep_start, light_exposure_times')
      .eq('user_id', profile.id)
      .eq('plan_date', today)
      .maybeSingle();
    if (!plan) continue;

    // Where is "now" in the user's local clock, in minutes since midnight?
    const localNow = toZonedTime(new Date(), profile.timezone);
    const nowMin = localNow.getHours() * 60 + localNow.getMinutes();

    // Sleep reminder fires 30 min ahead of the window opening.
    if (plan.sleep_start) {
      const sleepMin = localTimeToMinutes(plan.sleep_start, profile.timezone);
      if (sleepMin != null && due(nowMin, sleepMin - 30)) {
        try {
          await sendSleepWindowReminder(profile.phone!);
          sent++;
        } catch (err) {
          console.error('Sleep reminder failed:', err);
        }
      }
    }

    // Light reminder fires at the start of the exposure window.
    const seekAt = (plan.light_exposure_times as { seek_light_at?: string } | null)?.seek_light_at;
    const lightMin = hhmmToMinutes(seekAt ?? null);
    if (lightMin != null && due(nowMin, lightMin)) {
      try {
        await sendLightExposureReminder(profile.phone!);
        sent++;
      } catch (err) {
        console.error('Light reminder failed:', err);
      }
    }
  }

  return NextResponse.json({ sent });
}

// True when `target` (minutes since midnight) lands in the upcoming 30-min slot
// this cron tick is responsible for.
function due(nowMin: number, target: number): boolean {
  return target >= nowMin && target < nowMin + 30;
}

function localTimeToMinutes(iso: string, timezone: string): number | null {
  try {
    const zoned = toZonedTime(new Date(iso), timezone);
    return zoned.getHours() * 60 + zoned.getMinutes();
  } catch {
    return null;
  }
}
