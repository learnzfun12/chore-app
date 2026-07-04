-- Explicit table-level grants. This Postgres template does not auto-grant
-- SELECT/INSERT/UPDATE/DELETE on new tables to anon/authenticated, so RLS policies
-- alone are not reachable without these — RLS narrows rows, grants allow the verb at all.
-- member_secrets/points_ledger/redemptions intentionally get no write grants here (see 0002).

grant select on households to authenticated;

grant select on members to anon, authenticated;
grant update on members to authenticated;

grant select, insert, update, delete on chores to authenticated;
grant select, insert, update, delete on prizes to authenticated;

grant select on redemptions to authenticated;
grant select on points_ledger to authenticated;
