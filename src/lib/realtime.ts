import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from './supabase';

/**
 * One Realtime subscription for the whole app, mounted once in AppLayout.
 * Query hooks (useChores/usePrizes) stay plain useQuery — subscribing per-call
 * would open one channel per mounted consumer under the same fixed topic name,
 * and supabase-js throws if you add postgres_changes listeners to an
 * already-subscribed channel.
 */
export function useRealtimeSync(enabled: boolean) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return;

    const channel = supabase
      .channel('household-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chores' }, () => {
        queryClient.invalidateQueries({ queryKey: ['chores'] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'prizes' }, () => {
        queryClient.invalidateQueries({ queryKey: ['prizes'] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [enabled, queryClient]);
}
