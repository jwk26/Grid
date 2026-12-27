-- Task 319: a project archived on its own stays in the Archive when the one above it goes to Trash or
-- is deleted for good (SCHEMA Hooks 4, 6, 7 and 10, Favorites, Locks; real-use DECISION "Trash and
-- Archive, a DB phase of its own", user, 2026-12-26).
--
-- All of it in one file: with the first part alone, the cleanup would delete what the Archive still
-- shows.
--   * soft_delete_node() does not send a Node that was archived on its own, nor what is below it.
--   * hard_delete_node(), empty_trash() and cleanup_expired_trash() do not delete a Node that is
--     archived and not in Trash, nor what is below it; it loses its parent instead. The cleanup does the
--     same with a Node in Trash whose own 30 days are not over, and leaves it in Trash.
--   * soft_delete_node() and archive_node() take what they send out of the Favorites.
--   * archive_node() and archive_bit() refuse an item in Trash.
--   * internal.lock_tree() and internal.lock_purge() go by the rows that they really locked, and let
--     their first locks go before another try (Phase 63 mi-1).
--
-- The bodies were generated from the live definitions (pg_get_functiondef) after a reset. No public
-- function gets another name, argument or result shape, so deployed code calls as before.
-- internal.purge() gets one argument more; its old form is dropped, so that no caller goes on by the
-- old rule.
--
-- SQL function checklist (PLANNING_STANDARD §6, S38): (1) the seven client functions in `public`, the
-- helpers in `internal`; (2) the client functions `security definer`, all of them owned by
-- griddo_writer; (3) empty search_path; (4) EXECUTE for authenticated alone on the client functions,
-- unchanged by `create or replace`, and for griddo_writer alone on the helpers; (5) the Nodes of the
-- whole subtree by id, what stays included, then the Bits, taken before the checks; (6) `changes` holds
-- every row written, those that lose their parent included; (7) nothing is created; (8) tests in
-- supabase/tests/: trash-writes, archive-writes, hard-delete-writes, favorites, archive-stays and
-- archive-stays-races.

grant create on schema internal to griddo_writer;

-- ---------------------------------------------------------------------------------------------
-- "Archived on its own" (Hook 10): the item is archived, and its parent is not, or there is none (null
-- for both), or it was archived more than 5 seconds before or after it. Never null: a caller may negate it.
create function internal.archived_on_its_own(p_archived_at bigint, p_parent_archived_at bigint) returns boolean
  language sql immutable security invoker set search_path = ''
  as $$
    select p_archived_at is not null
           and (p_parent_archived_at is null or abs(p_archived_at - p_parent_archived_at) > 5000)
  $$;

-- The Nodes that a move of p_root to Trash takes along, p_root always included (Hook 4): the walk stops
-- at a Node archived on its own and goes on through one that is in Trash already.
create function internal.trash_ids(p_user uuid, p_root uuid) returns uuid[]
  language sql stable security invoker set search_path = ''
  as $$
    with recursive sub as (
      select id, archived_at from app.nodes where id = p_root and user_id = p_user
      union all
      select n.id, n.archived_at from app.nodes n join sub on n.parent_id = sub.id
       where n.user_id = p_user and not internal.archived_on_its_own(n.archived_at, sub.archived_at)
    )
    select coalesce(array_agg(id), '{}') from sub
  $$;

-- The Nodes that a permanent delete of these roots deletes, the roots included (Hook 6): the walk stops
-- at a Node that is archived and not in Trash, and, for the cleanup, at one in Trash whose own time is
-- not before p_cutoff. internal.closure_ids() stays the whole subtree, for the locks.
create function internal.purge_closure(p_user uuid, p_roots uuid[], p_cutoff bigint) returns uuid[]
  language sql stable security invoker set search_path = ''
  as $$
    with recursive sub as (
      select id from app.nodes where user_id = p_user and id = any (p_roots)
      union
      select n.id from app.nodes n join sub on n.parent_id = sub.id
       where n.user_id = p_user
         and not (n.archived_at is not null and n.deleted_at is null)
         and not (p_cutoff is not null and n.deleted_at is not null and n.deleted_at >= p_cutoff)
    )
    select coalesce(array_agg(id), '{}') from sub
  $$;

alter function internal.archived_on_its_own(bigint, bigint) owner to griddo_writer;
alter function internal.trash_ids(uuid, uuid) owner to griddo_writer;
alter function internal.purge_closure(uuid, uuid[], bigint) owner to griddo_writer;
revoke all on function internal.archived_on_its_own(bigint, bigint) from public;
revoke all on function internal.trash_ids(uuid, uuid) from public;
revoke all on function internal.purge_closure(uuid, uuid[], bigint) from public;
grant execute on function internal.archived_on_its_own(bigint, bigint) to griddo_writer;
grant execute on function internal.trash_ids(uuid, uuid) to griddo_writer;
grant execute on function internal.purge_closure(uuid, uuid[], bigint) to griddo_writer;

-- ---------------------------------------------------------------------------------------------
-- The locks. A try is settled only when the set as it is now lies within the ids that the lock statement
-- returned: a row that was deleted and inserted again while the call waited (restore_account) is not
-- locked by the wait, and a new one was not asked for. Otherwise the block is rolled back by a private
-- SQLSTATE, which lets its locks go, the Grid ones too, before the next try.
create or replace function internal.lock_tree(p_user uuid, p_root uuid, p_grids boolean)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_set uuid[];
  v_locked uuid[];
  v_settled boolean := false;
  v_attempt integer;
begin
  for v_attempt in 1 .. 3 loop
    begin
      v_set := internal.subtree_ids(p_user, p_root) || internal.ancestor_ids(p_user, p_root);
      if p_grids then
        perform internal.lock_grids_of(p_user, v_set);
      end if;
      select coalesce(array_agg(id), '{}') into v_locked from (
        select n.id from app.nodes n where n.user_id = p_user and n.id = any (v_set) order by n.id for update
      ) locked;
      v_settled := (internal.subtree_ids(p_user, p_root) || internal.ancestor_ids(p_user, p_root)) <@ v_locked;
      if not v_settled then
        raise exception 'the lock set is not settled' using errcode = 'GDSET';
      end if;
    exception when sqlstate 'GDSET' then
      null;
    end;
    exit when v_settled;
  end loop;
  if not v_settled then
    raise exception 'could not settle the lock set of Node %', p_root using errcode = '40001';
  end if;
  perform 1 from (
    select b.id from app.bits b
     where b.user_id = p_user and b.parent_id = any (internal.subtree_ids(p_user, p_root))
     order by b.id for update
  ) locked;
end
$function$;

create or replace function internal.lock_purge(p_user uuid, p_cutoff bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_nodes uuid[];
  v_bits uuid[];
  v_set uuid[];
  v_locked uuid[];
  v_settled boolean := false;
  v_attempt integer;
begin
  for v_attempt in 1 .. 3 loop
    begin
      v_nodes := internal.trash_node_roots(p_user, p_cutoff);
      v_bits := internal.trash_bit_roots(p_user, p_cutoff);
      v_set := internal.purge_nodes(p_user, v_nodes, v_bits);
      select coalesce(array_agg(id), '{}') into v_locked from (
        select n.id from app.nodes n where n.user_id = p_user and n.id = any (v_set) order by n.id for update
      ) locked;
      -- The roots as they are under the locks are the ones that are deleted.
      v_nodes := internal.trash_node_roots(p_user, p_cutoff);
      v_bits := internal.trash_bit_roots(p_user, p_cutoff);
      v_settled := internal.purge_nodes(p_user, v_nodes, v_bits) <@ v_locked;
      if not v_settled then
        raise exception 'the lock set is not settled' using errcode = 'GDSET';
      end if;
    exception when sqlstate 'GDSET' then
      null;
    end;
    exit when v_settled;
  end loop;
  if not v_settled then
    raise exception 'could not settle the purge lock set' using errcode = '40001';
  end if;
  perform 1 from (
    select b.id from app.bits b
     where b.user_id = p_user
       and (b.id = any (v_bits) or b.parent_id = any (internal.closure_ids(p_user, v_nodes)))
     order by b.id for update
  ) locked;
  return jsonb_build_object('nodes', to_jsonb(v_nodes), 'bits', to_jsonb(v_bits));
end
$function$;

-- ---------------------------------------------------------------------------------------------
-- Deletes the aggregate of these roots by internal.purge_closure() and writes the Nodes that survive:
-- what stays without its parent, and the parents of the roots (mtime). The caller holds the locks.
-- p_cutoff is the cleanup's date, null for a delete that the user asked for; it has no default, so that
-- every caller says which. Returns {"deleted": {table: [ids]}, "touched": [Node ids]}.
drop function internal.purge(uuid, uuid[], uuid[], bigint);
create function internal.purge(p_user uuid, p_node_roots uuid[], p_bit_roots uuid[], p_now bigint, p_cutoff bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_closure uuid[] := internal.purge_closure(p_user, p_node_roots, p_cutoff);
  v_parents uuid[];
  v_kept uuid[];
  v_bits uuid[];
  v_candidates uuid[];
  v_breakdowns uuid[];
  v_chunks uuid[];
  v_nodes uuid[];
begin
  select coalesce(array_agg(id), '{}') into v_bits from app.bits
   where user_id = p_user and (id = any (p_bit_roots) or parent_id = any (v_closure));
  select coalesce(array_agg(distinct pid), '{}') into v_parents from (
    select n.parent_id as pid from app.nodes n where n.user_id = p_user and n.id = any (p_node_roots)
    union
    select b.parent_id from app.bits b where b.user_id = p_user and b.id = any (p_bit_roots)
  ) s where pid is not null and pid <> all (v_closure);

  -- What stays although the Node above it goes: it loses its parent, and the Nodes below it that are
  -- not deleted either follow on their new levels. One update for each row, `mtime` included: a second
  -- one in the same transaction would check the row's keys again and take locks for it.
  with recursive kept as (
    select n.id, 0 as level from app.nodes n
     where n.user_id = p_user and n.parent_id = any (v_closure) and n.id <> all (v_closure)
    union all
    select n.id, k.level + 1 from app.nodes n join kept k on n.parent_id = k.id
     where n.user_id = p_user and n.id <> all (v_closure)
  ), written as (
    update app.nodes n
       set parent_id = case when k.level = 0 then null else n.parent_id end,
           level = k.level,
           x = case when k.level = 0 then 0 else n.x end,
           y = case when k.level = 0 then 0 else n.y end,
           mtime = case when n.id = any (v_parents) then p_now else n.mtime end,
           version = n.version + 1
      from kept k
     where n.id = k.id and n.user_id = p_user
    returning n.id
  ) select coalesce(array_agg(id), '{}') into v_kept from written;

  with gone as (
    delete from app.staged_candidates where user_id = p_user and scratch_bit_id = any (v_bits) returning id
  ) select coalesce(array_agg(id), '{}') into v_candidates from gone;
  with gone as (
    delete from app.scratch_breakdowns where user_id = p_user and scratch_bit_id = any (v_bits) returning id
  ) select coalesce(array_agg(id), '{}') into v_breakdowns from gone;
  with gone as (
    delete from app.chunks where user_id = p_user and parent_id = any (v_bits) returning id
  ) select coalesce(array_agg(id), '{}') into v_chunks from gone;
  delete from app.bits where user_id = p_user and id = any (v_bits);
  with gone as (
    delete from app.nodes where user_id = p_user and id = any (v_closure) returning id
  ) select coalesce(array_agg(id), '{}') into v_nodes from gone;
  update app.nodes set mtime = p_now where user_id = p_user and id = any (v_parents) and id <> all (v_kept);

  return jsonb_build_object(
    'deleted', jsonb_build_object(
      'nodes', to_jsonb(v_nodes), 'bits', to_jsonb(v_bits), 'chunks', to_jsonb(v_chunks),
      'scratch_breakdowns', to_jsonb(v_breakdowns), 'staged_candidates', to_jsonb(v_candidates)),
    'touched', to_jsonb(v_parents || v_kept));
end
$function$;
alter function internal.purge(uuid, uuid[], uuid[], bigint, bigint) owner to griddo_writer;
revoke all on function internal.purge(uuid, uuid[], uuid[], bigint, bigint) from public;
grant execute on function internal.purge(uuid, uuid[], uuid[], bigint, bigint) to griddo_writer;

-- ---------------------------------------------------------------------------------------------
-- The client functions.
create or replace function public.soft_delete_node(p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_node app.nodes;
  v_sent uuid[];
  v_nodes uuid[];
  v_bits uuid[];
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;
  select * into v_node from app.nodes where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_node.system_role is not null then
    return internal.envelope('rejected', null, internal.changes(internal.node_rows(v_user, array[p_id])),
                             jsonb_build_object('code', 'invalid_target'));
  end if;

  perform internal.lock_tree(v_user, p_id, false);
  select * into v_node from app.nodes where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_node.deleted_at is not null then
    return internal.envelope('applied', jsonb_build_object('id', p_id),
                             internal.changes(internal.node_rows(v_user, array[p_id])));
  end if;

  v_sent := internal.trash_ids(v_user, p_id);
  with changed as (
    update app.nodes set deleted_at = v_now, favorite_order = null, version = version + 1
     where user_id = v_user and id = any (v_sent) and deleted_at is null
    returning id
  ) select coalesce(array_agg(id), '{}') into v_nodes from changed;
  with changed as (
    update app.bits set deleted_at = v_now, version = version + 1
     where user_id = v_user and parent_id = any (v_sent) and deleted_at is null
    returning id
  ) select coalesce(array_agg(id), '{}') into v_bits from changed;
  if v_node.parent_id is not null then
    update app.nodes set mtime = v_now where id = v_node.parent_id and user_id = v_user;
    v_nodes := v_nodes || v_node.parent_id;
  end if;

  return internal.envelope('applied', jsonb_build_object('id', p_id),
                           internal.changes(internal.node_rows(v_user, v_nodes), internal.bit_rows(v_user, v_bits)));
end
$function$;

create or replace function public.archive_node(p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_node app.nodes;
  v_subtree uuid[];
  v_nodes uuid[];
  v_bits uuid[];
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;
  select * into v_node from app.nodes where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_node.system_role is not null then
    return internal.envelope('rejected', null, internal.changes(internal.node_rows(v_user, array[p_id])),
                             jsonb_build_object('code', 'invalid_target'));
  end if;

  perform internal.lock_tree(v_user, p_id, false);
  select * into v_node from app.nodes where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_node.deleted_at is not null then
    return internal.envelope('rejected', null, internal.changes(internal.node_rows(v_user, array[p_id])),
                             jsonb_build_object('code', 'invalid_target'));
  end if;
  if v_node.archived_at is not null then
    return internal.envelope('applied', jsonb_build_object('id', p_id),
                             internal.changes(internal.node_rows(v_user, array[p_id])));
  end if;

  v_subtree := internal.subtree_ids(v_user, p_id);
  with changed as (
    update app.nodes set archived_at = v_now, favorite_order = null, version = version + 1
     where user_id = v_user and id = any (v_subtree) and archived_at is null
    returning id
  ) select coalesce(array_agg(id), '{}') into v_nodes from changed;
  with changed as (
    update app.bits set archived_at = v_now, version = version + 1
     where user_id = v_user and parent_id = any (v_subtree) and archived_at is null
    returning id
  ) select coalesce(array_agg(id), '{}') into v_bits from changed;
  if v_node.parent_id is not null then
    update app.nodes set mtime = v_now where id = v_node.parent_id and user_id = v_user;
    v_nodes := v_nodes || v_node.parent_id;
  end if;

  return internal.envelope('applied', jsonb_build_object('id', p_id),
                           internal.changes(internal.node_rows(v_user, v_nodes), internal.bit_rows(v_user, v_bits)));
end
$function$;

create or replace function public.archive_bit(p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_bit app.bits;
  v_parent app.nodes;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;
  v_bit := internal.lock_bit_and_node(v_user, p_id);
  if v_bit.id is null then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  select * into v_parent from app.nodes where id = v_bit.parent_id and user_id = v_user;
  if v_parent.system_role = 'inbox' then
    return internal.envelope('rejected', null, internal.changes(internal.node_rows(v_user, array[v_parent.id]),
                             internal.bit_rows(v_user, array[p_id])), jsonb_build_object('code', 'invalid_target'));
  end if;
  if v_bit.deleted_at is not null then
    return internal.envelope('rejected', null, internal.changes('[]', internal.bit_rows(v_user, array[p_id])),
                             jsonb_build_object('code', 'invalid_target'));
  end if;
  if v_bit.archived_at is not null then
    return internal.envelope('applied', jsonb_build_object('id', p_id),
                             internal.changes('[]', internal.bit_rows(v_user, array[p_id])));
  end if;

  update app.bits set archived_at = v_now, version = version + 1 where id = p_id and user_id = v_user;
  update app.nodes set mtime = v_now where id = v_parent.id and user_id = v_user;
  return internal.envelope('applied', jsonb_build_object('id', p_id),
                           internal.changes(internal.node_rows(v_user, array[v_parent.id]),
                                            internal.bit_rows(v_user, array[p_id])));
end
$function$;

create or replace function public.hard_delete_node(p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_node app.nodes;
  v_out jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;
  select * into v_node from app.nodes where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;

  perform internal.lock_tree(v_user, p_id, false);
  select * into v_node from app.nodes where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_node.system_role is not null or v_node.deleted_at is null then
    return internal.envelope('rejected', null, internal.changes(internal.node_rows(v_user, array[p_id])),
                             jsonb_build_object('code', 'invalid_target'));
  end if;

  v_out := internal.purge(v_user, array[p_id], '{}', v_now, null);
  return internal.envelope('applied', jsonb_build_object('id', p_id), internal.purge_changes(v_user, v_out));
end
$function$;

create or replace function public.hard_delete_bit(p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_bit app.bits;
  v_out jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;
  v_bit := internal.lock_bit_and_node(v_user, p_id);
  if v_bit.id is null then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_bit.deleted_at is null then
    return internal.envelope('rejected', null, internal.changes('[]', internal.bit_rows(v_user, array[p_id])),
                             jsonb_build_object('code', 'invalid_target'));
  end if;

  v_out := internal.purge(v_user, '{}', array[p_id], v_now, null);
  return internal.envelope('applied', jsonb_build_object('id', p_id), internal.purge_changes(v_user, v_out));
end
$function$;

create or replace function public.empty_trash()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_roots jsonb;
  v_out jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;
  v_roots := internal.lock_purge(v_user, null);
  v_out := internal.purge(
    v_user,
    array(select value::uuid from jsonb_array_elements_text(v_roots -> 'nodes')),
    array(select value::uuid from jsonb_array_elements_text(v_roots -> 'bits')),
    v_now,
    null);
  return internal.envelope('applied',
    jsonb_build_object('nodes', jsonb_array_length(v_out -> 'deleted' -> 'nodes'),
                       'bits', jsonb_array_length(v_out -> 'deleted' -> 'bits')),
    internal.purge_changes(v_user, v_out));
end
$function$;

create or replace function public.cleanup_expired_trash()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_cutoff bigint := v_now - 30 * 86400000::bigint;
  v_roots jsonb;
  v_out jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;
  update app.accounts set last_visit_at = v_now where user_id = v_user;
  v_roots := internal.lock_purge(v_user, v_cutoff);
  v_out := internal.purge(
    v_user,
    array(select value::uuid from jsonb_array_elements_text(v_roots -> 'nodes')),
    array(select value::uuid from jsonb_array_elements_text(v_roots -> 'bits')),
    v_now,
    v_cutoff);
  return internal.envelope('applied',
    jsonb_build_object('nodes', jsonb_array_length(v_out -> 'deleted' -> 'nodes'),
                       'bits', jsonb_array_length(v_out -> 'deleted' -> 'bits')),
    internal.purge_changes(v_user, v_out));
end
$function$;

revoke create on schema internal from griddo_writer;
