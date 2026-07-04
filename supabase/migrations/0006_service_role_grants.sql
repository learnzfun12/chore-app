-- service_role's bypassrls attribute only skips RLS *policy* evaluation — it still needs the
-- base table GRANT to touch a table at all. This template doesn't grant that by default for
-- new tables, so the Edge Functions (which use the service-role key) had zero data access
-- until now. Full CRUD is appropriate here: service_role is only ever used server-side
-- (verify-pin, create-member), never exposed to the browser.

grant all on households, members, member_secrets, chores, prizes, redemptions, points_ledger
  to service_role;

grant select on member_balances, ledger_entries_labeled to service_role;
