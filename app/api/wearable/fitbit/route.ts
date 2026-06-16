import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getValidFitbitToken, fetchFitbitSleep, fitbitSleepToLogs } from '@/lib/fitbit';
import type { Database } from '@/lib/supabase/types';

type SleepLogInsert = Database['public']['Tables']['sleep_logs']['Insert'];

// GET /api/wearable/fitbit
// Manual sync: pull the last 7 days of Fitbit sleep into sleep_logs. The token
// helper refreshes the 8-hour access token first if needed.
export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  try {
    const accessToken = await getValidFitbitToken(supabase, user.id);

    const inserts: Awaited<ReturnType<typeof fitbitSleepToLogs>> = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const date = d.toISOString().slice(0, 10);
      const payload = await fetchFitbitSleep(accessToken, date);
      inserts.push(...fitbitSleepToLogs(user.id, payload));
    }

    if (inserts.length) {
      await supabase.from('sleep_logs').insert(inserts as unknown as SleepLogInsert[]);
    }

    return NextResponse.json({ synced: inserts.length });
  } catch (err) {
    console.error('Fitbit sync failed:', err);
    return NextResponse.json({ error: 'Fitbit sync failed' }, { status: 502 });
  }
}
