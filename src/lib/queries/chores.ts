import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../supabase';
import type { Chore, ChoreRecurrence } from '../../types/domain';

export function useChores() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('chores-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chores' }, () => {
        queryClient.invalidateQueries({ queryKey: ['chores'] });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  return useQuery({
    queryKey: ['chores'],
    queryFn: async (): Promise<Chore[]> => {
      const { data, error } = await supabase.from('chores').select('*').order('created_at', { ascending: true });
      if (error) throw error;
      return data as Chore[];
    },
  });
}

function useChoreRpcMutation(rpcName: 'mark_chore_complete' | 'approve_chore' | 'reject_chore') {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (choreId: string) => {
      const { error } = await supabase.rpc(rpcName, { chore_id: choreId });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chores'] });
      queryClient.invalidateQueries({ queryKey: ['balances'] });
      queryClient.invalidateQueries({ queryKey: ['ledger'] });
    },
  });
}

export const useCompleteChore = () => useChoreRpcMutation('mark_chore_complete');
export const useApproveChore = () => useChoreRpcMutation('approve_chore');
export const useRejectChore = () => useChoreRpcMutation('reject_chore');

export interface ChoreInput {
  title: string;
  description: string | null;
  points_value: number;
  assigned_to: string;
  recurrence: ChoreRecurrence;
  due_date: string | null;
  created_by: string;
  household_id: string;
}

export function useCreateChore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ChoreInput) => {
      const { error } = await supabase.from('chores').insert(input);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['chores'] }),
  });
}

export function useUpdateChore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...input }: Partial<ChoreInput> & { id: string }) => {
      const { error } = await supabase.from('chores').update(input).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['chores'] }),
  });
}
