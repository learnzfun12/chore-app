import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user: caller },
    } = await callerClient.auth.getUser();

    if (!caller) {
      return json({ ok: false, error: 'Not signed in' }, 401);
    }

    const { data: callerMember, error: callerError } = await supabaseAdmin
      .from('members')
      .select('id, household_id, role')
      .eq('id', caller.id)
      .single();

    if (callerError || !callerMember || callerMember.role !== 'admin') {
      return json({ ok: false, error: 'Only an admin can add family members' }, 403);
    }

    const { name, avatar, role, pin } = await req.json();
    if (!name || !avatar || !role || !/^\d{4,6}$/.test(pin ?? '')) {
      return json({ ok: false, error: 'Missing or invalid name/avatar/role/pin' }, 400);
    }
    if (role !== 'admin' && role !== 'member') {
      return json({ ok: false, error: 'Role must be admin or member' }, 400);
    }

    const newMemberId = crypto.randomUUID();
    const internalEmail = `member-${newMemberId}@internal.questboard.local`;

    const { error: createUserError } = await supabaseAdmin.auth.admin.createUser({
      id: newMemberId,
      email: internalEmail,
      email_confirm: true,
      password: crypto.randomUUID(),
    });
    if (createUserError) {
      return json({ ok: false, error: createUserError.message }, 500);
    }

    const { error: insertMemberError } = await supabaseAdmin.from('members').insert({
      id: newMemberId,
      household_id: callerMember.household_id,
      name,
      avatar,
      role,
    });
    if (insertMemberError) {
      await supabaseAdmin.auth.admin.deleteUser(newMemberId);
      return json({ ok: false, error: insertMemberError.message }, 500);
    }

    const { data: pinHash, error: hashError } = await supabaseAdmin.rpc('hash_pin', { pin });
    if (hashError || !pinHash) {
      return json({ ok: false, error: 'Could not secure PIN' }, 500);
    }

    const { error: secretsError } = await supabaseAdmin.from('member_secrets').insert({
      member_id: newMemberId,
      internal_email: internalEmail,
      pin_hash: pinHash,
    });
    if (secretsError) {
      return json({ ok: false, error: secretsError.message }, 500);
    }

    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: err instanceof Error ? err.message : 'Unexpected error' }, 500);
  }
});
