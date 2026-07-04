-- RLS policies + SECURITY DEFINER RPCs for the core loop.
-- Core-loop transitions (complete/approve/reject/redeem) are RPCs, not direct table writes,
-- because they require atomic multi-table writes (status change + ledger insert) that a
-- single-table RLS policy can't express safely. points_ledger/redemptions/member_secrets get
-- no direct client grants at all — only these RPCs (and the service-role Edge Functions) touch them.

create or replace function current_household()
returns uuid
language sql
stable
as $$
  select household_id from members where id = auth.uid();
$$;

create or replace function is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from members m
    where m.id = auth.uid() and m.role = 'admin' and m.is_active
  );
$$;

-- ---------- households ----------
alter table households enable row level security;

create policy households_select on households
  for select using (id = current_household());

-- ---------- members ----------
alter table members enable row level security;

create policy members_select_active on members
  for select using (is_active);

create policy members_admin_update on members
  for update
  using (is_admin() and household_id = current_household())
  with check (is_admin() and household_id = current_household());

-- ---------- member_secrets: no client access at all, service_role (Edge Functions) only ----------
alter table member_secrets enable row level security;
revoke all on member_secrets from anon, authenticated;

-- ---------- chores ----------
alter table chores enable row level security;

create policy chores_select on chores
  for select using (household_id = current_household());

create policy chores_admin_insert on chores
  for insert
  with check (is_admin() and household_id = current_household() and created_by = auth.uid());

create policy chores_admin_update on chores
  for update
  using (is_admin() and household_id = current_household())
  with check (is_admin() and household_id = current_household());

create policy chores_admin_delete on chores
  for delete using (is_admin() and household_id = current_household());

-- ---------- prizes ----------
alter table prizes enable row level security;

create policy prizes_select on prizes
  for select using (household_id = current_household());

create policy prizes_admin_insert on prizes
  for insert
  with check (is_admin() and household_id = current_household() and created_by = auth.uid());

create policy prizes_admin_update on prizes
  for update
  using (is_admin() and household_id = current_household())
  with check (is_admin() and household_id = current_household());

create policy prizes_admin_delete on prizes
  for delete using (is_admin() and household_id = current_household());

-- ---------- redemptions: read-only for clients, written only by redeem_prize() ----------
alter table redemptions enable row level security;
revoke insert, update, delete on redemptions from anon, authenticated;

create policy redemptions_select on redemptions
  for select using (household_id = current_household() and (user_id = auth.uid() or is_admin()));

-- ---------- points_ledger: append-only, read-only for clients, written only by RPCs ----------
alter table points_ledger enable row level security;
revoke insert, update, delete on points_ledger from anon, authenticated;

create policy ledger_select on points_ledger
  for select using (household_id = current_household() and (user_id = auth.uid() or is_admin()));

-- ---------- labeled ledger view for the history screen ----------
create view ledger_entries_labeled with (security_invoker = true) as
  select
    pl.id,
    pl.household_id,
    pl.user_id,
    pl.source_type,
    pl.amount,
    pl.created_at,
    coalesce(c.title, pz.title, pl.note, initcap(pl.source_type::text)) as label
  from points_ledger pl
  left join chores c on pl.source_type = 'chore' and c.id = pl.source_id
  left join redemptions r on pl.source_type = 'redemption' and r.id = pl.source_id
  left join prizes pz on r.prize_id = pz.id;

grant select on ledger_entries_labeled to authenticated;
grant select on member_balances to authenticated;

-- ---------- core-loop RPCs ----------

create or replace function mark_chore_complete(chore_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update chores
  set status = 'pending', updated_at = now()
  where id = chore_id
    and assigned_to = auth.uid()
    and status = 'open';

  if not found then
    raise exception 'Chore not found, not assigned to you, or not open';
  end if;
end;
$$;

revoke all on function mark_chore_complete(uuid) from public;
grant execute on function mark_chore_complete(uuid) to authenticated;

create or replace function approve_chore(chore_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_chore chores%rowtype;
begin
  if not is_admin() then
    raise exception 'Only an admin can approve chores';
  end if;

  select * into v_chore from chores where id = chore_id and status = 'pending' for update;
  if not found then
    raise exception 'Chore not found or not pending approval';
  end if;

  update chores set status = 'approved', updated_at = now() where id = chore_id;

  insert into points_ledger (household_id, user_id, source_type, source_id, amount, note)
  values (v_chore.household_id, v_chore.assigned_to, 'chore', v_chore.id, v_chore.points_value, v_chore.title);
end;
$$;

revoke all on function approve_chore(uuid) from public;
grant execute on function approve_chore(uuid) to authenticated;

create or replace function reject_chore(chore_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not is_admin() then
    raise exception 'Only an admin can reject chores';
  end if;

  update chores
  set status = 'open', updated_at = now()
  where id = chore_id and status = 'pending';

  if not found then
    raise exception 'Chore not found or not pending approval';
  end if;
end;
$$;

revoke all on function reject_chore(uuid) from public;
grant execute on function reject_chore(uuid) to authenticated;

create or replace function redeem_prize(prize_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prize prizes%rowtype;
  v_balance int;
  v_redeemed_count int;
  v_redemption_id uuid;
begin
  select * into v_prize from prizes where id = prize_id and is_active for update;
  if not found then
    raise exception 'Reward not found';
  end if;

  select coalesce(sum(amount), 0) into v_balance from points_ledger where user_id = auth.uid();
  if v_balance < v_prize.point_cost then
    raise exception 'Not enough sparks';
  end if;

  if v_prize.stock_limit is not null then
    select count(*) into v_redeemed_count from redemptions where prize_id = v_prize.id;
    if v_redeemed_count >= v_prize.stock_limit then
      raise exception 'This reward is out of stock';
    end if;
  end if;

  insert into redemptions (household_id, user_id, prize_id, points_spent, status)
  values (
    v_prize.household_id,
    auth.uid(),
    v_prize.id,
    v_prize.point_cost,
    case when v_prize.fulfillment_type = 'auto' then 'fulfilled' else 'requested' end
  )
  returning id into v_redemption_id;

  insert into points_ledger (household_id, user_id, source_type, source_id, amount, note)
  values (v_prize.household_id, auth.uid(), 'redemption', v_redemption_id, -v_prize.point_cost, v_prize.title);
end;
$$;

revoke all on function redeem_prize(uuid) from public;
grant execute on function redeem_prize(uuid) to authenticated;
