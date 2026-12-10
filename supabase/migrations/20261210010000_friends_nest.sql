-- Phase 5: friends by code, preset vibes, and the family nest (குடும்ப கூடு).
-- Privacy rules:
--   * Friends see only a Kili card (name, Kili, stage, outfit) and whether you showed up today.
--   * Nest members also see how many goals you finished each day. Nobody ever sees moods, notes or thanks.
--   * Messages are preset vibes only. There is no free text anywhere between users.

-- ---------------------------------------------------------------------------
-- Fix: only the person who was asked can accept a friend request.
-- ---------------------------------------------------------------------------
drop policy "friends: respond" on public.friends;
create policy "friends: respond" on public.friends for update
  using (addressee = (select auth.uid()))
  with check (addressee = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Daily marks: the only per-day data that leaves the phone.
-- ---------------------------------------------------------------------------
create table public.daily_marks (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  goals_done int not null default 0 check (goals_done between 0 and 50),
  primary key (user_id, day)
);
alter table public.daily_marks enable row level security;

-- ---------------------------------------------------------------------------
-- Nests: a small family group (up to 8) joined by a 6-letter code.
-- ---------------------------------------------------------------------------
create table public.nests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 30),
  code text not null unique default upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 6)),
  weekly_goal int not null default 30 check (weekly_goal between 5 and 400),
  created_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.nest_members (
  nest_id uuid not null references public.nests (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (nest_id, user_id)
);
create index nest_members_user_idx on public.nest_members (user_id);
alter table public.nests enable row level security;
alter table public.nest_members enable row level security;

create or replace function public.share_nest(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.nest_members x join public.nest_members y on x.nest_id = y.nest_id
    where x.user_id = a and y.user_id = b
  );
$$;

create or replace function public.in_nest(n uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.nest_members where nest_id = n and user_id = (select auth.uid()));
$$;

-- daily_marks: write your own; friends may read only today's row; nest members read the week
create policy "marks: own" on public.daily_marks for all
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "marks: nest reads" on public.daily_marks for select
  using (public.share_nest((select auth.uid()), user_id));

-- nests: members read; nobody writes directly (use the functions below)
create policy "nests: members read" on public.nests for select using (public.in_nest(id));
create policy "nest_members: members read" on public.nest_members for select using (public.in_nest(nest_id));
create policy "nest_members: leave" on public.nest_members for delete using (user_id = (select auth.uid()));

-- Kili cards: nest members can see each other's companions too
create policy "nest companion: read" on public.companions for select
  using (public.share_nest((select auth.uid()), user_id));

-- vibes: allowed between accepted friends or nest members
drop policy "vibes: send to friend" on public.vibes;
create policy "vibes: send to friend" on public.vibes for insert
  with check (
    sender = (select auth.uid())
    and (public.are_friends(sender, receiver) or public.share_nest(sender, receiver))
  );

-- ---------------------------------------------------------------------------
-- Functions the app calls (security definer, so codes can be looked up
-- without letting anyone list profiles).
-- ---------------------------------------------------------------------------

-- Add a friend by their code. If they already asked you, this accepts it.
create or replace function public.add_friend(code text) returns text
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); them uuid; existing public.friends;
begin
  if me is null then return 'signed_out'; end if;
  select id into them from public.profiles where friend_code = upper(trim(code));
  if them is null then return 'not_found'; end if;
  if them = me then return 'self'; end if;
  select * into existing from public.friends
    where (requester = me and addressee = them) or (requester = them and addressee = me);
  if found then
    if existing.status = 'accepted' then return 'already'; end if;
    if existing.status = 'blocked' then return 'not_found'; end if;
    if existing.addressee = me then
      update public.friends set status = 'accepted' where id = existing.id;
      return 'accepted';
    end if;
    return 'pending';
  end if;
  if (select count(*) from public.friends where requester = me and status = 'pending') >= 20 then
    return 'too_many';
  end if;
  insert into public.friends (requester, addressee) values (me, them);
  return 'sent';
end $$;

-- Friend list with a small card for each, plus incoming and outgoing requests.
create or replace function public.my_friends() returns table (
  link_id uuid, user_id uuid, status text, incoming boolean,
  display_name text, kili_name text, stage public.kili_stage, outfit jsonb, here_today boolean
)
language sql stable security definer set search_path = public as $$
  select f.id,
         other.id,
         f.status::text,
         f.addressee = auth.uid() and f.status = 'pending',
         p.display_name,
         case when f.status = 'accepted' or f.addressee = auth.uid() then c.name end,
         case when f.status = 'accepted' then c.stage end,
         case when f.status = 'accepted' then c.outfit end,
         case when f.status = 'accepted' then exists (
           select 1 from public.daily_marks m
           where m.user_id = other.id and m.day = (now() at time zone 'Asia/Kolkata')::date
         ) end
  from public.friends f
  cross join lateral (select case when f.requester = auth.uid() then f.addressee else f.requester end as id) other
  join public.profiles p on p.id = other.id
  left join public.companions c on c.user_id = other.id
  where auth.uid() in (f.requester, f.addressee) and f.status <> 'blocked'
  order by f.status, p.display_name;
$$;

create or replace function public.create_nest(nest_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); n uuid;
begin
  if me is null then raise exception 'signed out'; end if;
  if (select count(*) from public.nest_members where user_id = me) >= 3 then raise exception 'too many nests'; end if;
  insert into public.nests (name, created_by) values (left(trim(nest_name), 30), me) returning id into n;
  insert into public.nest_members (nest_id, user_id) values (n, me);
  return n;
end $$;

create or replace function public.join_nest(nest_code text) returns text
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); n uuid;
begin
  if me is null then return 'signed_out'; end if;
  select id into n from public.nests where code = upper(trim(nest_code));
  if n is null then return 'not_found'; end if;
  if exists (select 1 from public.nest_members where nest_id = n and user_id = me) then return 'already'; end if;
  if (select count(*) from public.nest_members where nest_id = n) >= 8 then return 'full'; end if;
  if (select count(*) from public.nest_members where user_id = me) >= 3 then return 'too_many'; end if;
  insert into public.nest_members (nest_id, user_id) values (n, me);
  return 'joined';
end $$;

revoke all on function public.add_friend(text), public.my_friends(), public.create_nest(text), public.join_nest(text) from public, anon;
grant execute on function public.add_friend(text), public.my_friends(), public.create_nest(text), public.join_nest(text) to authenticated;
revoke all on public.daily_marks, public.nests, public.nest_members from anon;
