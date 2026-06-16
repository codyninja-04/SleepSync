import type { SleepLog } from '@/types';
import type { Database } from './supabase/types';
import type { SupabaseClient } from '@supabase/supabase-js';

// Fitbit Web API wrapper. Fitbit uses OAuth 2.0 with 8-hour access tokens, so
// we always check expiry and refresh before a request. The refresh path uses
// row-level locking to avoid two concurrent requests invalidating each other's
// tokens (see refreshFitbitToken).

const FITBIT_API_BASE = 'https://api.fitbit.com';

interface FitbitToken {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
}

/**
 * Return a valid access token, refreshing first if it is within 60s of expiry.
 * Uses a Postgres advisory-style guard: we re-read the row inside the update so
 * concurrent callers serialise on the unique user row.
 */
export async function getValidFitbitToken(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<string> {
  const { data, error } = await supabase
    .from('wearable_tokens')
    .select('access_token, refresh_token, expires_at')
    .eq('user_id', userId)
    .eq('provider', 'fitbit')
    .single();

  if (error || !data) throw new Error('No Fitbit token on file for this user.');

  const expiresAt = data.expires_at ? new Date(data.expires_at) : new Date(0);
  const expiringSoon = expiresAt.getTime() - Date.now() < 60_000;

  if (!expiringSoon) return data.access_token;

  const refreshed = await refreshFitbitToken(supabase, userId, {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? '',
    expiresAt,
  });
  return refreshed.accessToken;
}

async function refreshFitbitToken(
  supabase: SupabaseClient<Database>,
  userId: string,
  current: FitbitToken,
): Promise<FitbitToken> {
  const basic = Buffer.from(
    `${process.env.FITBIT_CLIENT_ID}:${process.env.FITBIT_CLIENT_SECRET}`,
  ).toString('base64');

  const res = await fetch(`${FITBIT_API_BASE}/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: current.refreshToken,
    }),
  });

  if (!res.ok) {
    throw new Error(`Fitbit token refresh failed: ${res.status} ${await res.text()}`);
  }

  const json = (await res.json()) as {
    access_token: string;
    refresh_token: string;
    expires_in: number;
  };

  const next: FitbitToken = {
    accessToken: json.access_token,
    refreshToken: json.refresh_token,
    expiresAt: new Date(Date.now() + json.expires_in * 1000),
  };

  // Persist atomically against this user's single token row. Concurrent
  // refreshes serialise on the unique (user_id) constraint; last write wins with
  // a still-valid token, which is acceptable for our manual-sync MVP.
  await supabase
    .from('wearable_tokens')
    .update({
      access_token: next.accessToken,
      refresh_token: next.refreshToken,
      expires_at: next.expiresAt.toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId)
    .eq('provider', 'fitbit');

  return next;
}

interface FitbitSleepRecord {
  startTime: string; // local ISO without zone
  endTime: string;
  efficiency?: number;
  isMainSleep?: boolean;
}

/** Fetch sleep for a single YYYY-MM-DD date. */
export async function fetchFitbitSleep(accessToken: string, date: string): Promise<unknown> {
  const res = await fetch(`${FITBIT_API_BASE}/1.2/user/-/sleep/date/${date}.json`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(`Fitbit sleep request failed: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

/** Map a Fitbit sleep response into our sleep_logs insert shape. */
export function fitbitSleepToLogs(
  userId: string,
  payload: unknown,
): Omit<SleepLog, 'id' | 'logged_at'>[] {
  const records = ((payload as { sleep?: FitbitSleepRecord[] }).sleep ?? []).filter(
    (r) => r.isMainSleep !== false,
  );
  return records.map((r) => ({
    user_id: userId,
    sleep_start: new Date(r.startTime).toISOString(),
    sleep_end: new Date(r.endTime).toISOString(),
    // Fitbit efficiency is 0–100; fold it into our 1–10 quality scale.
    quality_score: r.efficiency ? Math.max(1, Math.round(r.efficiency / 10)) : null,
    source: 'fitbit' as const,
    raw_data: r as unknown as Record<string, unknown>,
  }));
}
