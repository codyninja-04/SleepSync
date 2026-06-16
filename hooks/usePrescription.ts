'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { weekStart } from '@/lib/datetime';
import type { Prescription } from '@/types';

// Fetches the current week's prescription on the client and exposes a generate()
// that hits the API route and refetches. Useful for client-driven views; the
// dashboard itself reads server-side.
export function usePrescription() {
  const [prescription, setPrescription] = useState<Prescription | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const refetch = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setPrescription(null);
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from('prescriptions')
      .select('*')
      .eq('user_id', user.id)
      .eq('week_start', weekStart(new Date()))
      .maybeSingle();

    setPrescription((data as unknown as Prescription) ?? null);
    setLoading(false);
  }, []);

  const generate = useCallback(async () => {
    setGenerating(true);
    try {
      await fetch('/api/prescription', { method: 'POST' });
      await refetch();
    } finally {
      setGenerating(false);
    }
  }, [refetch]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { prescription, loading, generating, generate, refetch };
}
