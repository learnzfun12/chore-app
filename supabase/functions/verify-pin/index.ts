import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

const MAX_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

function json(body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  try {
    const { member_id, pin } = await req.json();
    if (!member_id || !pin) {
      return json({ ok: false, error: 'Missing member_id or pin' });
    }

    const { data: secret, error: secretError } = await supabaseAdmin
      .from('member_secrets')
      .select('member_id, internal_email, pin_hash, failed_attempts, locked_until')
      .eq('member_id', member_id)
      .single();

    if (secretError || !secret) {
      return json({ ok: false, error: 'Profile not found' });
    }

    if (secret.locked_until && new Date(secret.locked_until) > new Date()) {
      return json({ ok: false, error: 'Too many attempts — try again in a few minutes' });
    }

    const { data: isValid } = await supabaseAdmin.rpc('verify_pin_hash', {
      hash: secret.pin_hash,
      pin,
    });

    if (!isValid) {
      const nextAttempts = secret.failed_attempts + 1;
      const lockedOut = nextAttempts >= MAX_ATTEMPTS;
      await supabaseAdmin
        .from('member_secrets')
        .update({
          failed_attempts: lockedOut ? 0 : nextAttempts,
          locked_until: lockedOut ? new Date(Date.now() + LOCKOUT_MINUTES * 60_000).toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq('member_id', member_id);

      return json({
        ok: false,
        error: lockedOut ? `Too many attempts — try again in ${LOCKOUT_MINUTES} minutes` : 'Incorrect PIN',
      });
    }

    await supabaseAdmin
      .from('member_secrets')
      .update({ failed_attempts: 0, locked_until: null, updated_at: new Date().toISOString() })
      .eq('member_id', member_id);

    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'magiclink',
      email: secret.internal_email,
    });

    if (linkError || !linkData?.properties?.hashed_token) {
      return json({ ok: false, error: 'Could not start session' });
    }

    return json({ ok: true, token_hash: linkData.properties.hashed_token, verification_type: 'magiclink' });
  } catch (err) {
    return json({ ok: false, error: err instanceof Error ? err.message : 'Unexpected error' });
  }
});
