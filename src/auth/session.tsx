import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { Member } from '../types/domain';

interface VerifyPinResponse {
  ok: boolean;
  token_hash?: string;
  verification_type?: 'magiclink';
  error?: string;
}

interface SessionContextValue {
  member: Member | null;
  loading: boolean;
  login: (memberId: string, pin: string) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMemberForSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        setMember(null);
        setLoading(false);
        return;
      }
      const { data, error } = await supabase.from('members').select('*').eq('id', session.user.id).single();
      setMember(error ? null : (data as Member));
      setLoading(false);
    }

    loadMemberForSession();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      loadMemberForSession();
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function login(memberId: string, pin: string): Promise<{ error?: string }> {
    const { data, error } = await supabase.functions.invoke<VerifyPinResponse>('verify-pin', {
      body: { member_id: memberId, pin },
    });
    if (error || !data?.ok || !data.token_hash || !data.verification_type) {
      return { error: data?.error ?? error?.message ?? 'Could not verify PIN' };
    }
    const { error: otpError } = await supabase.auth.verifyOtp({
      token_hash: data.token_hash,
      type: data.verification_type,
    });
    if (otpError) return { error: otpError.message };
    return {};
  }

  async function logout() {
    await supabase.auth.signOut();
    setMember(null);
  }

  return <SessionContext.Provider value={{ member, loading, login, logout }}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within a SessionProvider');
  return ctx;
}
