-- Recurring chore reset: one idempotent function, invoked by pg_cron (reliable, daily)
-- and by a client on-load hook (belt-and-suspenders for the gap before cron runs).

create or replace function reset_due_chores()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update chores
  set status = 'open', due_date = current_date, last_reset_at = now()
  where status = 'approved'
    and recurrence = 'daily'
    and (last_reset_at is null or last_reset_at::date < current_date);

  update chores
  set status = 'open', due_date = current_date, last_reset_at = now()
  where status = 'approved'
    and recurrence = 'weekly'
    and (last_reset_at is null or last_reset_at < now() - interval '7 days');
end;
$$;

revoke all on function reset_due_chores() from public;
grant execute on function reset_due_chores() to authenticated;

do $$
begin
  create extension if not exists pg_cron with schema extensions;
  perform cron.schedule('reset-due-chores-daily', '0 6 * * *', $cron$select reset_due_chores();$cron$);
exception
  when others then
    raise notice 'pg_cron not available in this environment — relying on the client on-load hook only. %', sqlerrm;
end $$;
