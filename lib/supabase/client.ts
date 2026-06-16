'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { Database } from './types';

// Browser Supabase client. Safe to use in client components — it only ever
// touches the public anon key and the user's own session.
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
