import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { fetchGarminDailies, garminDailiesToSleepLogs } from '@/lib/garmin';
import type { Database } from '@/lib/supabase/types';

type SleepLogInsert = Database['public']['Tables']['sleep_logs']['Insert'];

// GET /api/wearable/garmin
// Manual sync: pull the last 7 days of Garmin sleep and store it in sleep_logs.
// Garmin tokens don't expire, so there's no refresh dance here.
export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { data: token } = await supabase
    .from('wearable_tokens')
    .select('access_token, refresh_token')
    .eq('user_id', user.id)
    .eq('provider', 'garmin')
    .maybeSingle();

  if (!token) {
    return NextResponse.json({ error: 'Garmin not connected' }, { status: 400 });
  }

  const end = Math.floor(Date.now() / 1000);
  const start = end - 7 * 24 * 60 * 60;

  try {
    // Garmin OAuth 1.0a stores the access token + token secret; we keep the
    // secret in refresh_token to reuse the existing column.
    const dailies = await fetchGarminDailies(
      { accessToken: token.access_token, tokenSecret: token.refresh_token ?? '' },
      start,
      end,
    );
    const logs = garminDailiesToSleepLogs(user.id, dailies);

    if (logs.length) {
      await supabase.from('sleep_logs').insert(logs as unknown as SleepLogInsert[]);
    }

    return NextResponse.json({ synced: logs.length });
  } catch (err) {
    console.error('Garmin sync failed:', err);
    return NextResponse.json({ error: 'Garmin sync failed' }, { status: 502 });
  }
}
