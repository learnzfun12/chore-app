-- Quest Board schema: households, members, chores, prizes, redemptions, points_ledger.
-- points_ledger is append-only (source of truth); balances are always derived (see member_balances view).

create extension if not exists pgcrypto;

create table households (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Our Family',
  created_at timestamptz not null default now()
);

create type member_role as enum ('admin', 'member');

create table members (
  id uuid primary key default gen_random_uuid(), -- becomes auth.users.id once provisioned via create-member
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  avatar text not null default '🙂',
  role member_role not null default 'member',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table member_secrets (
  member_id uuid primary key references members(id) on delete cascade,
  internal_email text not null unique, -- member-<uuid>@internal.questboard.local
  pin_hash text not null, -- crypt(pin, gen_salt('bf'))
  failed_attempts int not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

create type chore_recurrence as enum ('daily', 'weekly', 'once');
create type chore_status as enum ('open', 'pending', 'approved', 'rejected');

create table chores (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  title text not null,
  description text,
  points_value int not null check (points_value > 0),
  assigned_to uuid references members(id) on delete set null,
  recurrence chore_recurrence not null default 'once',
  due_date date,
  status chore_status not null default 'open',
  photo_proof_url text, -- schema field only, no upload UI in v1
  created_by uuid not null references members(id),
  last_reset_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create type fulfillment_type as enum ('auto', 'manual');

create table prizes (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  title text not null,
  description text,
  point_cost int not null check (point_cost > 0),
  stock_limit int, -- null = unlimited
  fulfillment_type fulfillment_type not null default 'manual',
  image text not null default '🎁',
  is_active boolean not null default true,
  created_by uuid not null references members(id),
  created_at timestamptz not null default now()
);

create type redemption_status as enum ('requested', 'fulfilled');

create table redemptions (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  user_id uuid not null references members(id),
  prize_id uuid not null references prizes(id),
  points_spent int not null,
  status redemption_status not null default 'requested',
  created_at timestamptz not null default now(),
  fulfilled_at timestamptz
);

create type ledger_source as enum ('chore', 'redemption', 'adjustment');

create table points_ledger (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  user_id uuid not null references members(id),
  source_type ledger_source not null,
  source_id uuid,
  amount int not null,
  note text,
  created_at timestamptz not null default now()
);

create index chores_household_idx on chores(household_id);
create index chores_assigned_to_idx on chores(assigned_to);
create index prizes_household_idx on prizes(household_id);
create index redemptions_household_idx on redemptions(household_id);
create index points_ledger_user_idx on points_ledger(user_id);
create index points_ledger_household_idx on points_ledger(household_id);

create view member_balances with (security_invoker = true) as
  select user_id, coalesce(sum(amount), 0) as balance
  from points_ledger
  group by user_id;
