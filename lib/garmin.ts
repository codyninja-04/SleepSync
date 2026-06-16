import crypto from 'crypto';
import OAuth from 'oauth-1.0a';
import type { SleepLog } from '@/types';

// Garmin Connect / Health API wrapper. Garmin uses OAuth 1.0a, so every request
// must be signed. Tokens do not expire, so there is no refresh flow — once we
// have the user's access token + secret we keep using them.

const GARMIN_API_BASE = 'https://apis.garmin.com';

function oauthClient() {
  return new OAuth({
    consumer: {
      key: process.env.GARMIN_CONSUMER_KEY!,
      secret: process.env.GARMIN_CONSUMER_SECRET!,
    },
    signature_method: 'HMAC-SHA1',
    hash_function(baseString, key) {
      return crypto.createHmac('sha1', key).update(baseString).digest('base64');
    },
  });
}

interface GarminToken {
  accessToken: string;
  tokenSecret: string;
}

/**
 * Fetch raw daily wellness summaries for a date range. The dailies endpoint
 * carries sleep duration and timing among other metrics.
 */
export async function fetchGarminDailies(
  token: GarminToken,
  startEpochSeconds: number,
  endEpochSeconds: number,
): Promise<unknown[]> {
  const oauth = oauthClient();
  const url = `${GARMIN_API_BASE}/wellness-api/rest/dailies?uploadStartTimeInSeconds=${startEpochSeconds}&uploadEndTimeInSeconds=${endEpochSeconds}`;

  const requestData = { url, method: 'GET' };
  const authHeader = oauth.toHeader(
    oauth.authorize(requestData, { key: token.accessToken, secret: token.tokenSecret }),
  );

  const res = await fetch(url, {
    method: 'GET',
    headers: { ...authHeader, Accept: 'application/json' },
  });

  if (!res.ok) {
    throw new Error(`Garmin dailies request failed: ${res.status} ${await res.text()}`);
  }
  return (await res.json()) as unknown[];
}

interface GarminDaily {
  calendarDate?: string;
  sleepTimeInSeconds?: number;
  sleepStartTimeInSeconds?: number;
  startTimeOffsetInSeconds?: number;
}

/**
 * Map Garmin dailies into our sleep_logs insert shape. Garmin reports sleep as
 * a start epoch + duration; we derive the end from those.
 */
export function garminDailiesToSleepLogs(
  userId: string,
  dailies: unknown[],
): Omit<SleepLog, 'id' | 'logged_at'>[] {
  return (dailies as GarminDaily[])
    .filter((d) => d.sleepStartTimeInSeconds && d.sleepTimeInSeconds)
    .map((d) => {
      const startMs = (d.sleepStartTimeInSeconds! + (d.startTimeOffsetInSeconds ?? 0)) * 1000;
      const endMs = startMs + d.sleepTimeInSeconds! * 1000;
      return {
        user_id: userId,
        sleep_start: new Date(startMs).toISOString(),
        sleep_end: new Date(endMs).toISOString(),
        quality_score: null,
        source: 'garmin' as const,
        raw_data: d as Record<string, unknown>,
      };
    });
}
