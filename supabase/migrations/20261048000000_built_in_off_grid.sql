-- Task 296: the built-in Nodes leave the Grid (SCHEMA §Account preparation step 2, "From Phase 62";
-- user, 2026-11-22).
--
-- Replaces the body of public.ensure_account() from 20261046000000_favorites.sql. Only the system
-- Node step changes: a missing Inbox or Archive is created hidden at 0,0; an existing one that is
-- trashed, archived or on the Grid becomes active and hidden in one write (version + 1; mtime only
-- when it returns to active); nothing else is written. No cell is picked, so a full L0 Grid no
-- longer skips a system Node. Runs at every entry, so it also reaches an account just replaced by
-- restore_account() from an older file. No data migration.
--
-- Expand: clients before this phase already leave a hidden system Node off the Grid.
--
-- SQL function checklist (PLANNING_STANDARD §6, S38): (1) schema `public`, a client function;
-- (2) `security definer`, owned by griddo_writer; (3) empty search_path; (4) EXECUTE for
-- authenticated alone; all unchanged by `create or replace`. (5) the same locks in the same
-- order: the L0 Grid lock, the accounts row, the Inbox row, the Archive row, then the Inbox Grid
-- lock of the seed step. A system Node row is locked by its update alone, which checks the row
-- again after a wait; a visible one is now locked too (SCHEMA §Locks, Account). (6) the write
-- envelope with every written row. (7) no account limit applies to the two system Nodes.
-- (8) tests in supabase/tests/: ensure-account.db.test.ts and, for the change set,
-- change-set.db.test.ts.

create or replace function public.ensure_account(p_reserved_cells jsonb DEFAULT '[]'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_role text;
  v_written jsonb := '[]'::jsonb;
  v_row jsonb;
  v_inbox uuid;
  v_seeded jsonb := null;
  v_requested bigint;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not internal.valid_reserved_cells(p_reserved_cells) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'invalid_input'));
  end if;

  -- Lock order: the L0 Grid lock, then the account row, then the system Node rows.
  perform internal.lock_grid(v_user, null);

  -- Unlocked read under the L0 lock: a cancel serializes on the same lock, so the value returned
  -- here is consistent with it. The rejection carries the request time and the server's time (S42).
  select a.deletion_requested_at into v_requested from app.accounts a where a.user_id = v_user;
  if v_requested is not null then
    return internal.envelope('rejected', null, '{}', jsonb_build_object(
      'code', 'account_deleting', 'deletion_requested_at', v_requested, 'server_now', v_now));
  end if;

  begin
    insert into app.accounts (user_id, created_at, last_visit_at)
    values (v_user, v_now, v_now)
    on conflict (user_id) do update
      set last_visit_at = greatest(app.accounts.last_visit_at, excluded.last_visit_at);
  exception when foreign_key_violation then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end;

  -- System Nodes are never on a Grid (Phase 62). One that is trashed, archived or shown becomes
  -- active and hidden in one write, keeping its x and y, which mean nothing while it is hidden.
  foreach v_role in array array['inbox', 'archive_view'] loop
    update app.nodes
       set deleted_at = null, archived_at = null, hidden_from_grid = true,
           mtime = case when deleted_at is null and archived_at is null then mtime else v_now end,
           version = version + 1
     where user_id = v_user and system_role = v_role
       and (deleted_at is not null or archived_at is not null or not hidden_from_grid)
    returning to_jsonb(app.nodes.*) into v_row;
    if found then
      v_written := v_written || jsonb_build_array(v_row);
    end if;
  end loop;

  foreach v_role in array array['inbox', 'archive_view'] loop
    insert into app.nodes (id, user_id, title, color, icon, mtime, created_at, level, x, y, system_role, hidden_from_grid)
    select gen_random_uuid(), v_user,
           case v_role when 'inbox' then 'Inbox' else 'Archive' end,
           case v_role when 'inbox' then 'hsl(221, 83%, 53%)' else 'hsl(240, 4%, 46%)' end,
           case v_role when 'inbox' then 'inbox' else 'layers' end,
           v_now, v_now, 0, 0, 0, v_role, true
     where not exists (select 1 from app.nodes where user_id = v_user and system_role = v_role)
    on conflict (user_id, system_role) where system_role is not null do nothing
    returning to_jsonb(app.nodes.*) into v_row;
    if found then
      v_written := v_written || jsonb_build_array(v_row);
    end if;
  end loop;

  -- Step 3 (Task 237): the demo seed, for a guest that has not been seeded and holds no row
  -- besides its system Nodes. The L0 Grid lock and the account row are held; the Inbox Grid lock
  -- comes next, and only for a guest that looks empty, so no Scratch exists whose command could
  -- hold the Inbox lock and wait for the L0 lock (SCHEMA §Locks, Order). The emptiness is
  -- checked again once the Inbox lock is held.
  if internal.is_guest()
     and exists (select 1 from app.accounts where user_id = v_user and seeded_at is null)
     and not exists (select 1 from app.nodes where user_id = v_user and system_role is null)
     and not exists (select 1 from app.bits where user_id = v_user) then
    select id into v_inbox from app.nodes
     where user_id = v_user and system_role = 'inbox' and deleted_at is null and archived_at is null;
    if v_inbox is not null then
      perform internal.lock_grid(v_user, v_inbox);
    end if;
    if not exists (select 1 from app.bits where user_id = v_user) then
      v_seeded := internal.copy_demo_seed(v_user, v_now, v_inbox, p_reserved_cells);
      update app.accounts set seeded_at = v_now where user_id = v_user;
      -- Hook 1: the Inbox is not older than its Scratches. An Inbox made by this call already
      -- carries v_now; one that an earlier call made is touched here and returned in the changes.
      if v_inbox is not null then
        update app.nodes set mtime = v_now where id = v_inbox and user_id = v_user and mtime < v_now
        returning to_jsonb(app.nodes.*) into v_row;
        if v_row is not null then
          v_written := v_written || jsonb_build_array(v_row);
        end if;
      end if;
    end if;
  end if;

  return internal.envelope(
    'applied', null,
    case when jsonb_array_length(v_written) = 0 and v_seeded is null then '{}'::jsonb
         else jsonb_build_object('nodes', jsonb_build_object(
                'upserted', v_written || coalesce(v_seeded -> 'nodes', '[]'::jsonb), 'deleted', '[]'::jsonb))
           || case when v_seeded is null then '{}'::jsonb else jsonb_build_object(
                'bits', jsonb_build_object('upserted', v_seeded -> 'bits', 'deleted', '[]'::jsonb),
                'chunks', jsonb_build_object('upserted', v_seeded -> 'chunks', 'deleted', '[]'::jsonb),
                'scratch_breakdowns', jsonb_build_object('upserted', v_seeded -> 'scratch_breakdowns', 'deleted', '[]'::jsonb),
                'staged_candidates', jsonb_build_object('upserted', v_seeded -> 'staged_candidates', 'deleted', '[]'::jsonb)) end
    end
  );
end
$function$;
