'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { WearableProvider } from '@/types';

// Wearable connection state and manual-sync trigger for client views.
export function useWearable() {
  const [connected, setConnected] = useState<WearableProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const refetch = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setConnected([]);
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from('wearable_tokens')
      .select('provider')
      .eq('user_id', user.id);

    setConnected(((data ?? []).map((d) => d.provider) as WearableProvider[]) ?? []);
    setLoading(false);
  }, []);

  const sync = useCallback(
    async (provider: WearableProvider) => {
      setSyncing(true);
      try {
        const res = await fetch(`/api/wearable/${provider}`);
        return (await res.json().catch(() => ({}))) as { synced?: number; error?: string };
      } finally {
        setSyncing(false);
      }
    },
    [],
  );

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { connected, loading, syncing, sync, refetch };
}
