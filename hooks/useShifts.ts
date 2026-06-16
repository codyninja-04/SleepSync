'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Shift } from '@/types';

// Client-side access to the current user's shifts. Server components read shifts
// directly via lib/data; this hook is for interactive client views that need to
// refetch without a full navigation.
export function useShifts() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setShifts([]);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('shifts')
      .select('*')
      .eq('user_id', user.id)
      .order('start_time', { ascending: true });

    if (error) setError(error.message);
    else setShifts((data as Shift[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { shifts, loading, error, refetch };
}
