-- Kutti Kili: Phase 1 foundations
-- Every user table has Row Level Security turned on. A user can only read and
-- write their own rows. Friends see a narrow, read-only public profile view.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('student', 'working', 'business', 'home');
create type public.app_lang as enum ('ta', 'en');
create type public.kili_stage as enum ('egg', 'chick', 'young', 'grown', 'wise');
create type public.time_of_day as enum ('morning', 'afternoon', 'evening', 'any');
create type public.journey_status as enum ('flying', 'returned', 'seen');
create type public.friend_status as enum ('pending', 'accepted', 'blocked');
create type public.ledger_reason as enum ('goal', 'checkin', 'reflection', 'journey', 'purchase', 'festival', 'gift');

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 40),
  role public.user_role,
  lang public.app_lang not null default 'ta',
  timezone text not null default 'Asia/Kolkata',
  morning_reminder time default '07:30',
  evening_reminder time default '21:00',
  reminders_on boolean not null default true,
  friend_code text unique default upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 6)),
  is_lifetime boolean not null default false, -- set only by the payment webhook (service role)
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- companion: the user's Kili (one per user)
-- ---------------------------------------------------------------------------
create table public.companions (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  name text not null default 'குட்டி கிளி' check (char_length(name) between 1 and 24),
  stage public.kili_stage not null default 'chick',
  grains int not null default 0 check (grains >= 0),       -- current bowl
  bowl_size int not null default 10 check (bowl_size > 0),
  days_shown_up int not null default 0,                     -- stage grows on this, never on streaks
  outfit jsonb not null default '{}'::jsonb,                -- e.g. {"neck":"jasmine"}
  place text not null default 'courtyard',
  hatched_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- goals and logs
-- ---------------------------------------------------------------------------
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  template_key text,                 -- e.g. 'water' when picked from suggestions
  title text not null check (char_length(title) between 1 and 80),
  emoji text check (char_length(emoji) <= 8),
  times_per_day smallint not null default 1 check (times_per_day between 1 and 12),
  days_of_week smallint[] not null default '{0,1,2,3,4,5,6}',
  time_of_day public.time_of_day not null default 'any',
  remind_at time,
  sort_order smallint not null default 0,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);
create index goals_user_idx on public.goals (user_id) where not archived;

create table public.goal_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  goal_id uuid not null references public.goals (id) on delete cascade,
  log_date date not null,
  count smallint not null default 1 check (count between 1 and 12),
  created_at timestamptz not null default now(),
  unique (goal_id, log_date)
);
create index goal_logs_user_date_idx on public.goal_logs (user_id, log_date);

-- ---------------------------------------------------------------------------
-- morning check-in and night reflection
-- ---------------------------------------------------------------------------
create table public.checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  checkin_date date not null,
  mood smallint not null check (mood between 1 and 5),
  feelings text[] not null default '{}',
  note text check (char_length(note) <= 140),
  created_at timestamptz not null default now(),
  unique (user_id, checkin_date)
);

create table public.reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  reflection_date date not null,
  prompt_key text not null,
  answer text check (char_length(answer) <= 280),
  created_at timestamptz not null default now(),
  unique (user_id, reflection_date)
);

-- ---------------------------------------------------------------------------
-- journeys: Kili flies to a Tamil Nadu place and brings back a story
-- ---------------------------------------------------------------------------
create table public.journeys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  place_key text not null,           -- 'marina', 'madurai', 'thanjavur', ...
  story_key text not null,
  status public.journey_status not null default 'flying',
  left_at timestamptz not null default now(),
  returns_at timestamptz not null,
  reflection_answer text check (char_length(reflection_answer) <= 280),
  created_at timestamptz not null default now()
);
create index journeys_user_idx on public.journeys (user_id, left_at desc);

-- ---------------------------------------------------------------------------
-- inventory and ledger (soft currency = grains spent in the shop)
-- ---------------------------------------------------------------------------
create table public.inventory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  item_key text not null,
  kind text not null check (kind in ('outfit', 'courtyard', 'postcard', 'theme')),
  equipped boolean not null default false,
  acquired_at timestamptz not null default now(),
  unique (user_id, item_key)
);

create table public.ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  delta int not null,
  reason public.ledger_reason not null,
  ref_id uuid,
  created_at timestamptz not null default now()
);
create index ledger_user_idx on public.ledger (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- friends and vibes (preset kind messages only, no free text)
-- ---------------------------------------------------------------------------
create table public.friends (
  id uuid primary key default gen_random_uuid(),
  requester uuid not null references public.profiles (id) on delete cascade,
  addressee uuid not null references public.profiles (id) on delete cascade,
  status public.friend_status not null default 'pending',
  created_at timestamptz not null default now(),
  check (requester <> addressee),
  unique (requester, addressee)
);

create table public.vibes (
  id uuid primary key default gen_random_uuid(),
  sender uuid not null references public.profiles (id) on delete cascade,
  receiver uuid not null references public.profiles (id) on delete cascade,
  vibe_key text not null check (vibe_key in ('kalakku', 'saapitiya', 'proud', 'rest', 'with_you', 'well_done')),
  seen boolean not null default false,
  created_at timestamptz not null default now(),
  check (sender <> receiver)
);
create index vibes_receiver_idx on public.vibes (receiver, created_at desc);

-- ---------------------------------------------------------------------------
-- festivals: shared, read-only reference data (edited by admins only)
-- ---------------------------------------------------------------------------
create table public.festivals (
  key text primary key,
  name_ta text not null,
  name_en text not null,
  starts_on date not null,
  ends_on date not null,
  special_goal_ta text,
  special_goal_en text,
  theme jsonb not null default '{}'::jsonb
);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger companions_touch before update on public.companions
  for each row execute function public.touch_updated_at();

-- Create the profile automatically when someone signs up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Users must not be able to give themselves the paid unlock or a new friend code.
create or replace function public.protect_profile_fields() returns trigger
language plpgsql as $$
begin
  if auth.role() <> 'service_role' then
    new.is_lifetime := old.is_lifetime;
    new.friend_code := old.friend_code;
  end if;
  return new;
end $$;

create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_profile_fields();

create or replace function public.are_friends(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.friends f
    where f.status = 'accepted'
      and ((f.requester = a and f.addressee = b) or (f.requester = b and f.addressee = a))
  );
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles    enable row level security;
alter table public.companions  enable row level security;
alter table public.goals       enable row level security;
alter table public.goal_logs   enable row level security;
alter table public.checkins    enable row level security;
alter table public.reflections enable row level security;
alter table public.journeys    enable row level security;
alter table public.inventory   enable row level security;
alter table public.ledger      enable row level security;
alter table public.friends     enable row level security;
alter table public.vibes       enable row level security;
alter table public.festivals   enable row level security;

-- profiles
create policy "own profile: read"   on public.profiles for select using (id = (select auth.uid()));
create policy "own profile: update" on public.profiles for update using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- companion: own row; friends may read it (name, stage, outfit, place)
create policy "own companion: all" on public.companions for all
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "friend companion: read" on public.companions for select
  using (public.are_friends((select auth.uid()), user_id));

-- simple "own rows only" tables
create policy "own goals"       on public.goals       for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own goal_logs"   on public.goal_logs   for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own checkins"    on public.checkins    for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own reflections" on public.reflections for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own journeys"    on public.journeys    for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- inventory and ledger: read only from the client. Writes go through
-- Edge Functions with the service role so nobody can mint grains or items.
create policy "own inventory: read" on public.inventory for select using (user_id = (select auth.uid()));
create policy "own inventory: equip" on public.inventory for update
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own ledger: read" on public.ledger for select using (user_id = (select auth.uid()));

-- friends
create policy "friends: read mine" on public.friends for select
  using ((select auth.uid()) in (requester, addressee));
create policy "friends: request" on public.friends for insert
  with check (requester = (select auth.uid()) and status = 'pending');
create policy "friends: respond" on public.friends for update
  using ((select auth.uid()) in (requester, addressee))
  with check ((select auth.uid()) in (requester, addressee));
create policy "friends: remove" on public.friends for delete
  using ((select auth.uid()) in (requester, addressee));

-- vibes: send only to accepted friends, read the ones sent to or by me
create policy "vibes: read mine" on public.vibes for select
  using ((select auth.uid()) in (sender, receiver));
create policy "vibes: send to friend" on public.vibes for insert
  with check (sender = (select auth.uid()) and public.are_friends(sender, receiver));
create policy "vibes: mark seen" on public.vibes for update
  using (receiver = (select auth.uid())) with check (receiver = (select auth.uid()));

-- festivals: everyone signed in can read, nobody can write from the client
create policy "festivals: read" on public.festivals for select to authenticated using (true);

-- Friends see only a narrow public card, never the full profile.
create or replace view public.friend_cards with (security_invoker = false) as
  select p.id, p.display_name, c.name as kili_name, c.stage, c.outfit
  from public.profiles p
  join public.companions c on c.user_id = p.id
  where p.id = (select auth.uid()) or public.are_friends((select auth.uid()), p.id);

revoke all on public.friend_cards from anon;
grant select on public.friend_cards to authenticated;
