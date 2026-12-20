-- ════════════════════════════════════════════════════════════════════
--  A World Made for My Love — initial schema
--
--  Security model
--  • RLS is enabled on EVERY table.
--  • The anonymous role can read only: approved wishes, public gallery
--    rows and site settings flagged public. It cannot write anything.
--  • Every private table has NO policies, so anon/authenticated roles
--    are denied completely. The Next.js server reads them with the
--    service-role key only after checking the private/admin session.
--  • Public wishes are inserted by a server action (service role) that
--    validates and rate-limits input; there is no anon insert policy.
-- ════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- ───────────── helpers ─────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ════════════════════════ PUBLIC TABLES ════════════════════════

-- 1. public_wishes
create table public.public_wishes (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 2 and 60),
  relationship text check (relationship is null or char_length(relationship) <= 60),
  message      text not null check (char_length(message) between 3 and 600),
  avatar_url   text check (avatar_url is null or char_length(avatar_url) <= 300),
  location     text check (location is null or char_length(location) <= 60),
  status       text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  is_featured  boolean not null default false,
  hearts       integer not null default 0 check (hearts >= 0),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint featured_wishes_are_approved check (not is_featured or status = 'approved')
);

create index public_wishes_wall_idx
  on public.public_wishes (status, is_featured desc, created_at desc);
create index public_wishes_name_trgm_idx
  on public.public_wishes using gin (name gin_trgm_ops);

create trigger public_wishes_updated_at
  before update on public.public_wishes
  for each row execute function public.set_updated_at();

-- 2. public_gallery
create table public.public_gallery (
  id          uuid primary key default gen_random_uuid(),
  image_path  text not null unique check (char_length(image_path) <= 300),
  alt_text    text not null check (char_length(alt_text) between 1 and 200),
  caption     text check (caption is null or char_length(caption) <= 300),
  width       integer check (width is null or width > 0),
  height      integer check (height is null or height > 0),
  is_public   boolean not null default false,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index public_gallery_visible_idx on public.public_gallery (is_public, sort_order, created_at desc);

create trigger public_gallery_updated_at
  before update on public.public_gallery
  for each row execute function public.set_updated_at();

-- site_settings: editable copy such as the public dedication (public)
-- and the final birthday message (private, is_public = false).
create table public.site_settings (
  key         text primary key check (key ~ '^[a-z0-9_]{2,64}$'),
  value       jsonb not null,
  is_public   boolean not null default false,
  updated_at  timestamptz not null default now()
);

create trigger site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ════════════════════════ PRIVATE TABLES ════════════════════════

-- 3. private_memories
create table public.private_memories (
  id              uuid primary key default gen_random_uuid(),
  title           text not null check (char_length(title) between 1 and 160),
  description     text check (description is null or char_length(description) <= 4000),
  image_path      text check (image_path is null or char_length(image_path) <= 300),
  memory_date     date,
  is_milestone    boolean not null default false,
  is_placeholder  boolean not null default false,
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index private_memories_timeline_idx on public.private_memories (memory_date, sort_order);

create trigger private_memories_updated_at
  before update on public.private_memories
  for each row execute function public.set_updated_at();

-- 4. private_letter (one row per section of the letter)
create table public.private_letter (
  id              uuid primary key default gen_random_uuid(),
  section_key     text not null unique check (section_key ~ '^[a-z0-9_]{2,64}$'),
  heading         text check (heading is null or char_length(heading) <= 200),
  body            text not null check (char_length(body) <= 10000),
  sort_order      integer not null default 0,
  is_placeholder  boolean not null default true,
  updated_at      timestamptz not null default now()
);

create index private_letter_order_idx on public.private_letter (sort_order);

create trigger private_letter_updated_at
  before update on public.private_letter
  for each row execute function public.set_updated_at();

-- 5. love_reasons (exactly 365, numbered 1–365)
create table public.love_reasons (
  id              uuid primary key default gen_random_uuid(),
  number          smallint not null unique check (number between 1 and 365),
  category        text not null check (category in (
                    'her_smile', 'her_personality', 'her_kindness', 'our_memories',
                    'her_little_habits', 'things_i_admire', 'our_future', 'cannot_explain')),
  reason          text not null check (char_length(reason) between 1 and 1000),
  is_placeholder  boolean not null default true,
  is_favorite     boolean not null default false,
  updated_at      timestamptz not null default now()
);

create index love_reasons_category_idx on public.love_reasons (category, number);
create index love_reasons_favorite_idx on public.love_reasons (is_favorite) where is_favorite;

create trigger love_reasons_updated_at
  before update on public.love_reasons
  for each row execute function public.set_updated_at();

-- 6. music_tracks
create table public.music_tracks (
  id                uuid primary key default gen_random_uuid(),
  title             text not null check (char_length(title) between 1 and 200),
  artist            text check (artist is null or char_length(artist) <= 200),
  audio_path        text check (audio_path is null or char_length(audio_path) <= 300),
  artwork_path      text check (artwork_path is null or char_length(artwork_path) <= 300),
  personal_message  text check (personal_message is null or char_length(personal_message) <= 2000),
  duration_seconds  integer check (duration_seconds is null or duration_seconds > 0),
  is_placeholder    boolean not null default false,
  sort_order        integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index music_tracks_order_idx on public.music_tracks (sort_order);

create trigger music_tracks_updated_at
  before update on public.music_tracks
  for each row execute function public.set_updated_at();

-- 7. treasure_stages
--    answer_hash = SHA-256 hex of the normalised answer (see src/lib/treasure.ts).
--    Set answers from the admin dashboard, which hashes them for you.
--    Answers are compared on the server only and never sent to the browser.
create table public.treasure_stages (
  id                uuid primary key default gen_random_uuid(),
  stage_number      smallint not null unique check (stage_number between 1 and 20),
  title             text not null check (char_length(title) between 1 and 200),
  clue              text not null check (char_length(clue) between 1 and 4000),
  hint              text check (hint is null or char_length(hint) <= 1000),
  answer_hash       text check (answer_hash is null or answer_hash ~ '^[a-f0-9]{64}$'),
  reward_message    text check (reward_message is null or char_length(reward_message) <= 4000),
  reward_memory_id  uuid references public.private_memories (id) on delete set null,
  is_placeholder    boolean not null default true,
  updated_at        timestamptz not null default now()
);

create index treasure_stages_reward_memory_idx on public.treasure_stages (reward_memory_id);

create trigger treasure_stages_updated_at
  before update on public.treasure_stages
  for each row execute function public.set_updated_at();

-- 8. mystery_gifts
create table public.mystery_gifts (
  id                  uuid primary key default gen_random_uuid(),
  gift_number         smallint not null unique check (gift_number between 1 and 12),
  title               text not null check (char_length(title) between 1 and 200),
  teaser              text check (teaser is null or char_length(teaser) <= 300),
  message             text not null check (char_length(message) between 1 and 6000),
  image_path          text check (image_path is null or char_length(image_path) <= 300),
  unlock_requirement  text not null default 'none' check (unlock_requirement in ('none', 'treasure_complete')),
  is_placeholder      boolean not null default true,
  updated_at          timestamptz not null default now()
);

create trigger mystery_gifts_updated_at
  before update on public.mystery_gifts
  for each row execute function public.set_updated_at();

-- private_progress: her treasure hunt progress (single-row key/value)
create table public.private_progress (
  key         text primary key check (key ~ '^[a-z0-9_]{2,64}$'),
  value       jsonb not null,
  updated_at  timestamptz not null default now()
);

create trigger private_progress_updated_at
  before update on public.private_progress
  for each row execute function public.set_updated_at();

-- ════════════════════════ ADMIN TABLES ════════════════════════

-- 9. admin_users (for multi-admin support; Phase 1 signs in with ADMIN_PASSWORD_HASH)
create table public.admin_users (
  id             uuid primary key default gen_random_uuid(),
  email          text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  display_name   text check (display_name is null or char_length(display_name) <= 100),
  password_hash  text,
  role           text not null default 'owner' check (role in ('owner', 'editor')),
  is_active      boolean not null default true,
  created_at     timestamptz not null default now(),
  last_login_at  timestamptz
);

-- 10. admin_audit_logs
create table public.admin_audit_logs (
  id             uuid primary key default gen_random_uuid(),
  admin_user_id  uuid references public.admin_users (id) on delete set null,
  action         text not null check (char_length(action) <= 100),
  target_type    text not null check (char_length(target_type) <= 60),
  target_id      text check (target_id is null or char_length(target_id) <= 100),
  details        jsonb not null default '{}'::jsonb,
  user_agent     text,
  created_at     timestamptz not null default now()
);

create index admin_audit_logs_created_idx on public.admin_audit_logs (created_at desc);
create index admin_audit_logs_admin_idx on public.admin_audit_logs (admin_user_id);

-- ════════════════════════ RATE LIMITING ════════════════════════

create table public.rate_limits (
  key           text not null,
  window_start  timestamptz not null,
  hits          integer not null default 0,
  primary key (key, window_start)
);

create index rate_limits_window_idx on public.rate_limits (window_start);

-- Fixed-window limiter, atomic under concurrency. Returns true if allowed.
create or replace function public.check_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits integer;
begin
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, v_window, 1)
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning hits into v_hits;

  -- Opportunistic cleanup of old windows.
  if random() < 0.02 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  return v_hits <= p_limit;
end;
$$;

revoke all on function public.check_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;

-- Heart reactions on the public wish wall. Increments atomically and only for
-- approved wishes; returns the new count, or null when the wish isn't visible.
create or replace function public.add_wish_heart(p_wish_id uuid)
returns integer
language sql
security definer
set search_path = public
as $$
  update public.public_wishes
     set hearts = hearts + 1
   where id = p_wish_id and status = 'approved'
  returning hearts;
$$;

revoke all on function public.add_wish_heart(uuid) from public, anon, authenticated;
grant execute on function public.add_wish_heart(uuid) to service_role;

-- ════════════════════════ ROW LEVEL SECURITY ════════════════════════

alter table public.public_wishes     enable row level security;
alter table public.public_gallery    enable row level security;
alter table public.site_settings     enable row level security;
alter table public.private_memories  enable row level security;
alter table public.private_letter    enable row level security;
alter table public.love_reasons      enable row level security;
alter table public.music_tracks      enable row level security;
alter table public.treasure_stages   enable row level security;
alter table public.mystery_gifts     enable row level security;
alter table public.private_progress  enable row level security;
alter table public.admin_users       enable row level security;
alter table public.admin_audit_logs  enable row level security;
alter table public.rate_limits       enable row level security;

-- Public read access: approved wishes only.
create policy "Anyone can read approved wishes"
  on public.public_wishes for select
  to anon, authenticated
  using (status = 'approved');

-- Public read access: gallery rows explicitly marked public.
create policy "Anyone can read public gallery images"
  on public.public_gallery for select
  to anon, authenticated
  using (is_public = true);

-- Public read access: settings explicitly marked public.
create policy "Anyone can read public settings"
  on public.site_settings for select
  to anon, authenticated
  using (is_public = true);

-- No other policies exist: private and admin tables are unreachable with
-- the anon key. Belt and braces: remove direct table privileges as well.
revoke all on public.private_memories, public.private_letter, public.love_reasons,
  public.music_tracks, public.treasure_stages, public.mystery_gifts, public.private_progress,
  public.admin_users, public.admin_audit_logs, public.rate_limits
  from anon, authenticated;
revoke insert, update, delete on public.public_wishes, public.public_gallery, public.site_settings
  from anon, authenticated;

-- ════════════════════════ STORAGE ════════════════════════

-- Private bucket: memories, music, finale video. Not public; files are
-- served only via short-lived signed URLs from /api/private/media/*.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'private-media', 'private-media', false, 104857600,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'audio/mpeg', 'audio/mp4', 'audio/aac', 'audio/ogg', 'video/mp4', 'video/webm']
)
on conflict (id) do update set public = false;

-- Public bucket: only images the admin explicitly publishes to the gallery.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'public-gallery', 'public-gallery', true, 10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

-- No storage.objects policies are created for anon/authenticated:
-- uploads happen on the server with the service role after an admin check.
