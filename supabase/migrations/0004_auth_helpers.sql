-- Small crypto helpers used only by the service-role Edge Functions (verify-pin, create-member).
-- Never exposed to anon/authenticated — PIN hashing/verification must not be callable from the client.

create or replace function hash_pin(pin text)
returns text
language sql
as $$
  select crypt(pin, gen_salt('bf'));
$$;

create or replace function verify_pin_hash(hash text, pin text)
returns boolean
language sql
stable
as $$
  select hash = crypt(pin, hash);
$$;

revoke all on function hash_pin(text) from public;
revoke all on function verify_pin_hash(text, text) from public;
grant execute on function hash_pin(text) to service_role;
grant execute on function verify_pin_hash(text, text) to service_role;
