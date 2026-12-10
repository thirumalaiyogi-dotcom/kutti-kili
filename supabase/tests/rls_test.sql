-- RLS smoke test. Runs against a local Postgres with a small auth shim
-- (see README "Testing the database"). Every check raises on failure.
\set ON_ERROR_STOP 1
begin;

insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
insert into public.companions (user_id) values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
insert into public.goals (user_id, title) values ('00000000-0000-0000-0000-00000000000b', 'B secret goal');

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';

do $$
declare n int;
begin
  -- 1. A sees only their own profile and none of B's goals
  select count(*) into n from public.profiles;           if n <> 1 then raise exception 'profiles leak: %', n; end if;
  select count(*) into n from public.goals;              if n <> 0 then raise exception 'goals leak: %', n; end if;

  -- 2. A can add their own goal but not one for B
  insert into public.goals (user_id, title) values ('00000000-0000-0000-0000-00000000000a', 'Drink water');
  begin
    insert into public.goals (user_id, title) values ('00000000-0000-0000-0000-00000000000b', 'evil');
    raise exception 'inserted goal for another user';
  exception when insufficient_privilege then null; end;

  -- 3. A cannot give themselves the paid unlock
  update public.profiles set is_lifetime = true where id = '00000000-0000-0000-0000-00000000000a';
  select count(*) into n from public.profiles where is_lifetime; if n <> 0 then raise exception 'self-unlock worked'; end if;

  -- 4. A cannot mint grains through the ledger
  begin
    insert into public.ledger (user_id, delta, reason) values ('00000000-0000-0000-0000-00000000000a', 9999, 'gift');
    raise exception 'ledger insert allowed';
  exception when insufficient_privilege then null; end;

  -- 5. A cannot send a vibe to a stranger, and B's companion is hidden
  begin
    insert into public.vibes (sender, receiver, vibe_key) values ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b', 'kalakku');
    raise exception 'vibe to stranger allowed';
  exception when insufficient_privilege then null; end;
  select count(*) into n from public.companions;         if n <> 1 then raise exception 'companion leak: %', n; end if;

  -- 6. After B accepts, A can see B's companion and send a preset vibe
  insert into public.friends (requester, addressee) values ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b');
end $$;

set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
update public.friends set status = 'accepted';
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';

do $$
declare n int;
begin
  select count(*) into n from public.companions;         if n <> 2 then raise exception 'friend companion hidden: %', n; end if;
  insert into public.vibes (sender, receiver, vibe_key) values ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b', 'saapitiya');
  select count(*) into n from public.goals;              if n <> 1 then raise exception 'friend goals leak: %', n; end if;
  select count(*) into n from public.friend_cards;       if n <> 2 then raise exception 'friend cards: %', n; end if;
  raise notice 'ALL RLS CHECKS PASSED';
end $$;

rollback;
