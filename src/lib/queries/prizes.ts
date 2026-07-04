import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../supabase';
import type { FulfillmentType, Prize } from '../../types/domain';

export function usePrizes() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('prizes-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'prizes' }, () => {
        queryClient.invalidateQueries({ queryKey: ['prizes'] });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  return useQuery({
    queryKey: ['prizes'],
    queryFn: async (): Promise<Prize[]> => {
      const { data, error } = await supabase
        .from('prizes')
        .select('*')
        .eq('is_active', true)
        .order('point_cost', { ascending: true });
      if (error) throw error;
      return data as Prize[];
    },
  });
}

export interface PrizeInput {
  title: string;
  description: string | null;
  point_cost: number;
  stock_limit: number | null;
  fulfillment_type: FulfillmentType;
  image: string;
  created_by: string;
  household_id: string;
}

export function useCreatePrize() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: PrizeInput) => {
      const { error } = await supabase.from('prizes').insert(input);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['prizes'] }),
  });
}

export function useUpdatePrize() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...input }: Partial<PrizeInput> & { id: string }) => {
      const { error } = await supabase.from('prizes').update(input).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['prizes'] }),
  });
}

export function useRedeemPrize() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (prizeId: string) => {
      const { error } = await supabase.rpc('redeem_prize', { prize_id: prizeId });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['balances'] });
      queryClient.invalidateQueries({ queryKey: ['ledger'] });
      queryClient.invalidateQueries({ queryKey: ['redemptions'] });
      queryClient.invalidateQueries({ queryKey: ['prizes'] });
    },
  });
}
