create extension if not exists "pgcrypto";
create extension if not exists "citext";

create table if not exists teams (
  id uuid primary key default gen_random_uuid(),
  team_code text unique not null,
  team_name text null,
  venue text null,
  notes text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table teams add column if not exists venue text null;

create table if not exists admin_users (
  id uuid primary key default gen_random_uuid(),
  email citext unique not null,
  display_name text null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists participants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email citext unique not null,
  phone text null,
  college text null,
  team_id uuid null references teams(id) on delete set null,
  is_team_leader boolean not null default false,
  status text not null default 'active' check (status in ('active', 'disabled', 'review')),
  entry_status text not null default 'pending' check (entry_status in ('pending', 'checked_in')),
  checked_in_at timestamptz null,
  checked_in_by uuid null,
  qr_token_hash text unique not null,
  qr_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists checkin_events (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references participants(id) on delete cascade,
  event_type text not null check (event_type in ('checked_in', 'duplicate_scan', 'manual_check_in', 'check_in_reversed', 'qr_regenerated')),
  occurred_at timestamptz not null default now(),
  admin_id uuid null,
  source text not null,
  metadata jsonb not null default '{}'::jsonb
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_type text not null check (actor_type in ('admin', 'system')),
  actor_id uuid null,
  action text not null,
  entity_type text not null,
  entity_id uuid null,
  before_data jsonb null,
  after_data jsonb null,
  created_at timestamptz not null default now()
);

create index if not exists participants_entry_status_idx on participants (entry_status, status);
create index if not exists participants_team_id_idx on participants (team_id);
create index if not exists checkin_events_occurred_at_idx on checkin_events (occurred_at desc);

alter table teams enable row level security;
alter table participants enable row level security;
alter table checkin_events enable row level security;
alter table admin_users enable row level security;
alter table audit_logs enable row level security;
