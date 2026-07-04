import { useQuery } from '@tanstack/react-query';
import { supabase } from '../supabase';

export interface LabeledLedgerEntry {
  id: string;
  user_id: string;
  source_type: 'chore' | 'redemption' | 'adjustment';
  amount: number;
  label: string;
  created_at: string;
}

export function useBalance(memberId: string | undefined) {
  return useQuery({
    queryKey: ['balances', memberId],
    enabled: !!memberId,
    queryFn: async (): Promise<number> => {
      const { data, error } = await supabase
        .from('member_balances')
        .select('balance')
        .eq('user_id', memberId as string)
        .maybeSingle();
      if (error) throw error;
      return data?.balance ?? 0;
    },
  });
}

export function useLedgerHistory(memberId: string | undefined, opts: { household?: boolean } = {}) {
  return useQuery({
    queryKey: ['ledger', memberId, opts.household ?? false],
    enabled: opts.household ? true : !!memberId,
    queryFn: async (): Promise<LabeledLedgerEntry[]> => {
      let query = supabase
        .from('ledger_entries_labeled')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      if (!opts.household) {
        query = query.eq('user_id', memberId as string);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data as LabeledLedgerEntry[];
    },
  });
}
