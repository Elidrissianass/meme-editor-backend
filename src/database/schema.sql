create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists login_codes (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  failed_attempts int not null default 0,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists login_codes_email_created_idx
  on login_codes (email, created_at desc);

create table if not exists memes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  storage_key text not null,
  mime_type text not null,
  width int not null,
  height int not null,
  created_at timestamptz not null default now()
);
create index if not exists memes_created_idx
  on memes (created_at desc, id desc);

alter table memes drop column if exists image;
alter table memes add column if not exists storage_key text;
alter table memes alter column storage_key set not null;