-- Local dev bootstrap: one household, one parent (PIN 1234), one kid (PIN 1111),
-- plus starter quests/rewards mirroring the original clickable prototype.
-- Self-serve household creation isn't built in v1 (see handoff.md) — a real deployment
-- seeds its first household/admin the same way, by hand, once.

do $$
declare
  v_household_id uuid := gen_random_uuid();
  v_parent_id uuid := gen_random_uuid();
  v_kid_id uuid := gen_random_uuid();
  v_instance_id uuid := '00000000-0000-0000-0000-000000000000';
begin
  insert into households (id, name) values (v_household_id, 'Our Family');

  -- auth.users rows: these accounts are never signed into with a password directly —
  -- login goes PIN -> verify-pin Edge Function -> magic-link verifyOtp (see src/auth/session.tsx).
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    raw_app_meta_data, raw_user_meta_data
  ) values
    (v_instance_id, v_parent_id, 'authenticated', 'authenticated', 'member-' || v_parent_id || '@internal.questboard.local',
     crypt(gen_random_uuid()::text, gen_salt('bf')), now(), now(), now(), '', '', '', '',
     '{"provider":"email","providers":["email"]}', '{}'),
    (v_instance_id, v_kid_id, 'authenticated', 'authenticated', 'member-' || v_kid_id || '@internal.questboard.local',
     crypt(gen_random_uuid()::text, gen_salt('bf')), now(), now(), now(), '', '', '', '',
     '{"provider":"email","providers":["email"]}', '{}');

  insert into members (id, household_id, name, avatar, role) values
    (v_parent_id, v_household_id, 'Parent', '🧑', 'admin'),
    (v_kid_id, v_household_id, 'Maya', '🙂', 'member');

  insert into member_secrets (member_id, internal_email, pin_hash) values
    (v_parent_id, 'member-' || v_parent_id || '@internal.questboard.local', crypt('1234', gen_salt('bf'))),
    (v_kid_id, 'member-' || v_kid_id || '@internal.questboard.local', crypt('1111', gen_salt('bf')));

  insert into chores (household_id, title, description, points_value, assigned_to, recurrence, due_date, status, created_by) values
    (v_household_id, 'Make your bed', 'Bedroom', 10, v_kid_id, 'daily', current_date, 'open', v_parent_id),
    (v_household_id, 'Feed the dog', 'Kitchen', 10, v_kid_id, 'daily', current_date, 'open', v_parent_id),
    (v_household_id, 'Unload dishwasher', 'Kitchen', 15, v_kid_id, 'daily', current_date, 'pending', v_parent_id),
    (v_household_id, 'Take out recycling', 'Garage', 20, v_kid_id, 'weekly', current_date, 'open', v_parent_id),
    (v_household_id, 'Vacuum living room', 'Living room', 25, v_kid_id, 'weekly', current_date, 'approved', v_parent_id);

  insert into prizes (household_id, title, point_cost, fulfillment_type, image, created_by) values
    (v_household_id, 'Movie night pick', 30, 'auto', '🍿', v_parent_id),
    (v_household_id, '30 min extra screen time', 40, 'auto', '📱', v_parent_id),
    (v_household_id, 'Ice cream trip', 60, 'manual', '🍦', v_parent_id),
    (v_household_id, 'New video game', 150, 'manual', '🎮', v_parent_id);

  insert into points_ledger (household_id, user_id, source_type, source_id, amount, note) values
    (v_household_id, v_kid_id, 'adjustment', null, 65, 'Welcome bonus');
end $$;
