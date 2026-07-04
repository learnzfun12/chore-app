import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../supabase';
import type { Member, MemberRole } from '../../types/domain';

export function useMembers() {
  return useQuery({
    queryKey: ['members'],
    queryFn: async (): Promise<Member[]> => {
      const { data, error } = await supabase
        .from('members')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as Member[];
    },
  });
}

export interface CreateMemberInput {
  name: string;
  avatar: string;
  role: MemberRole;
  pin: string;
}

interface CreateMemberResponse {
  ok: boolean;
  error?: string;
}

export function useCreateMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateMemberInput) => {
      const { data, error } = await supabase.functions.invoke<CreateMemberResponse>('create-member', {
        body: input,
      });
      if (error || !data?.ok) {
        throw new Error(data?.error ?? error?.message ?? 'Could not create member');
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members'] }),
  });
}
