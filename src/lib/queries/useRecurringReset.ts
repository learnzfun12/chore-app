import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../supabase';

/** Belt-and-suspenders fallback for the gap before the daily pg_cron job runs. */
export function useRecurringReset(enabled: boolean) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return;
    supabase.rpc('reset_due_chores').then(({ error }) => {
      if (!error) queryClient.invalidateQueries({ queryKey: ['chores'] });
    });
  }, [enabled, queryClient]);
}
