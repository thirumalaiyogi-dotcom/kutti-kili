-- Phase 5 checks: friend codes, requests, nests, and what each person can see.
\set ON_ERROR_STOP 1
begin;
insert into auth.users values
  ('00000000-0000-0000-0000-0000000000a1'), ('00000000-0000-0000-0000-0000000000b1'),
  ('00000000-0000-0000-0000-0000000000c1'), ('00000000-0000-0000-0000-0000000000d1');
insert into public.companions (user_id) select id from auth.users where id::text like '%1';
set local request.jwt.claim.role = 'service_role';
update public.profiles set friend_code = 'AAAAAA', display_name = 'A' where id = '00000000-0000-0000-0000-0000000000a1';
update public.profiles set friend_code = 'BBBBBB', display_name = 'B' where id = '00000000-0000-0000-0000-0000000000b1';
update public.profiles set friend_code = 'CCCCCC', display_name = 'C' where id = '00000000-0000-0000-0000-0000000000c1';
insert into public.daily_marks values
  ('00000000-0000-0000-0000-0000000000b1', (now() at time zone 'Asia/Kolkata')::date, 3),
  ('00000000-0000-0000-0000-0000000000c1', (now() at time zone 'Asia/Kolkata')::date, 2);

set local request.jwt.claim.role = 'authenticated';
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';
do $$
declare r text; n int;
begin
  if public.add_friend('zzzzzz') <> 'not_found' then raise exception 'bad code found someone'; end if;
  if public.add_friend('aaaaaa') <> 'self' then raise exception 'self add'; end if;
  r := public.add_friend(' bbbbbb '); if r <> 'sent' then raise exception 'send: %', r; end if;
  r := public.add_friend('BBBBBB'); if r <> 'pending' then raise exception 'resend: %', r; end if;
  -- the requester cannot accept their own request
  update public.friends set status = 'accepted';
  select count(*) into n from public.friends where status = 'accepted'; if n <> 0 then raise exception 'self-accept worked'; end if;
  -- pending: no Kili details, no marks
  select count(*) into n from public.my_friends() where stage is not null; if n <> 0 then raise exception 'pending card leak'; end if;
  select count(*) into n from public.daily_marks; if n <> 0 then raise exception 'marks leak: %', n; end if;
end $$;

set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b1';
do $$
declare n int;
begin
  select count(*) into n from public.my_friends() where incoming; if n <> 1 then raise exception 'incoming: %', n; end if;
  if public.add_friend('AAAAAA') <> 'accepted' then raise exception 'accept by code'; end if;
end $$;

set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';
do $$
declare n int; nest uuid; code text;
begin
  select count(*) into n from public.my_friends() where status = 'accepted' and here_today; if n <> 1 then raise exception 'here today: %', n; end if;
  -- friends do not read daily goal counts
  select count(*) into n from public.daily_marks; if n <> 0 then raise exception 'friend reads marks: %', n; end if;
  -- a vibe to a stranger (C) is refused
  begin
    insert into public.vibes (sender, receiver, vibe_key) values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'proud');
    raise exception 'vibe to stranger';
  exception when insufficient_privilege then null; end;
  nest := public.create_nest('Veedu');
  select n2.code into code from public.nests n2 where n2.id = nest;
  perform set_config('kili.code', code, true);
  -- nobody can create a nest row directly
  begin
    insert into public.nests (name, created_by) values ('x', '00000000-0000-0000-0000-0000000000a1');
    raise exception 'direct nest insert';
  exception when insufficient_privilege then null; end;
end $$;

set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c1';
do $$
declare n int;
begin
  select count(*) into n from public.nests; if n <> 0 then raise exception 'outsider sees nest'; end if;
  if public.join_nest('nope00') <> 'not_found' then raise exception 'bad nest code'; end if;
  if public.join_nest(current_setting('kili.code')) <> 'joined' then raise exception 'join'; end if;
  select count(*) into n from public.nest_members; if n <> 2 then raise exception 'members: %', n; end if;
  insert into public.vibes (sender, receiver, vibe_key) values ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'with_you');
end $$;

set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';
do $$
declare n int;
begin
  -- nest member C's goal count is visible, friend B's is not; moods never are
  select count(*) into n from public.daily_marks; if n <> 1 then raise exception 'nest marks: %', n; end if;
  select count(*) into n from public.companions; if n <> 3 then raise exception 'companions: %', n; end if;
  select count(*) into n from public.checkins; if n <> 0 then raise exception 'checkins leak'; end if;
end $$;

set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000d1';
do $$
declare n int;
begin
  select count(*) into n from public.companions; if n <> 1 then raise exception 'stranger companions: %', n; end if;
  select count(*) into n from public.daily_marks; if n <> 0 then raise exception 'stranger marks'; end if;
  raise notice 'ALL FRIEND AND NEST CHECKS PASSED';
end $$;
rollback;
