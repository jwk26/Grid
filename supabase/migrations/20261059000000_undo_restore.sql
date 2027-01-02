-- Task 335: the Undo of a restore, with the dates that were (SCHEMA Hook 5, "The Undo of a restore", Hooks 10
-- to 12, Locks; real-use DECISION "Visual stage bundle 8"; user, 2026-12-29).
--
--   * restore_node(), restore_bit() and unarchive_node() answer one key more in `result`, `undo`: how every row
--     that came back stood before. internal.restore_tree() notes it before each write. undo_trash_node() and
--     unarchive_bit() answer as before, and a call that writes nothing has no such key.
--   * public.undo_restore() takes that value back and puts the rows where they were, with their former times.
--     A new move to Trash could not do that: it gives today's time, and the 5-second window of a later restore
--     would then take the item apart from the rest.
--   * internal.drop_candidates() is the one statement that takes a Scratch's staged candidates away, for
--     trash_scratch() and for undo_restore().
--   * The cleanup leaves a project in Trash as long as a task directly in it has not had its own 30 days (Hook 6).
--
-- The changed bodies were generated from the live definitions (pg_get_functiondef) after a reset. No function
-- gets another name or argument, and the added key changes nothing for the code that is deployed.
--
-- SQL function checklist (PLANNING_STANDARD §6, S38): (1) the client functions in `public`, the helpers in
-- `internal`; (2) owned by griddo_writer, the client functions `security definer`; (3) empty search_path;
-- (4) EXECUTE for authenticated alone on the client functions, for griddo_writer alone on the helpers;
-- (5) undo_restore() takes no cell, so no Grid lock: the Nodes by id, then the Bits by id, then the rows of the
-- Scratch by id, in internal.lock_undo() and internal.drop_candidates(), before the checks; (6) `changes` holds
-- every row written; (7) nothing is created; (8) tests in supabase/tests/: undo-restore, undo-restore-races and
-- archive-stays (the made-up trees).

grant create on schema internal to griddo_writer;
grant create on schema public to griddo_writer;

-- ---------------------------------------------------------------------------------------------
-- What a restore answers. Beside the ids, internal.restore_tree() returns {"undo": {state, id, nodes, bits}}:
-- `id` is the item that was asked for, from the Archive the topmost Node that came back.
create or replace function internal.restore_tree(p_user uuid, p_root uuid, p_deleted boolean, p_reserved jsonb, p_now bigint, p_bit uuid DEFAULT NULL::uuid, p_moved_at bigint DEFAULT NULL::bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_up uuid[] := p_root || internal.ancestor_ids(p_user, p_root);
  v_list uuid[];
  v_times bigint[];
  v_from bigint;
  v_to bigint;
  v_home boolean;
  v_to_home boolean;
  v_alone boolean;
  v_a app.nodes;
  v_ok uuid[];
  v_rec record;
  v_cx integer;
  v_cy integer;
  v_nodes uuid[] := '{}';
  v_bits uuid[] := '{}';
  v_touch uuid[] := '{}';
  v_was_nodes jsonb[] := '{}';
  v_was_bits jsonb;
begin
  -- The Nodes that come back, top first, and their times. None when the Bit's project is not in the state.
  select coalesce(array_agg(n.id order by u.ord desc), '{}'), array_agg(n.state order by u.ord desc)
    into v_list, v_times
    from unnest(v_up[1 : array_position(v_up, internal.top_in_state(p_user, p_root, p_deleted))]) with ordinality u(id, ord)
    join (select id, case when p_deleted then deleted_at else archived_at end as state from app.nodes where user_id = p_user) n
      on n.id = u.id
   where n.state is not null;
  if p_moved_at is not null and cardinality(v_list) = 0 then
    v_list := array[p_root];
    v_times := array[p_moved_at];
  end if;

  v_home := not p_deleted and exists (
    select 1 from app.nodes n join app.nodes above on above.id = n.parent_id and above.user_id = p_user
     where n.id = v_list[1] and n.user_id = p_user
       and (above.deleted_at is not null or above.archived_at is not null));

  if exists (
    select 1 from (
      select n.parent_id, case when p_deleted then n.archived_at else n.deleted_at end as other from app.nodes n
       where n.user_id = p_user and n.id = any (v_list) and not (v_home and n.id = v_list[1])
      union all
      select b.parent_id, case when p_deleted then b.archived_at else b.deleted_at end from app.bits b
       where b.user_id = p_user and b.id = p_bit
    ) item join app.nodes above on above.id = item.parent_id and above.user_id = p_user
     where item.other is null and (case when p_deleted then above.archived_at else above.deleted_at end) is not null
  ) then
    return jsonb_build_object('rejection', 'parent_inactive');
  end if;

  begin
    for v_i in 1 .. cardinality(v_list) loop
      v_alone := p_deleted and (p_bit is not null or v_list[v_i] <> p_root);
      select * into v_a from app.nodes where id = v_list[v_i] and user_id = p_user;
      v_ok := '{}';
      if p_moved_at is not null and v_list[v_i] = p_root then
        v_from := p_moved_at - 5000;
        v_to := p_moved_at;
      else
        v_from := v_times[v_i] - 5000;
        v_to := v_times[v_i] + 5000;
      end if;
      -- The Node and what is below it from the top down, siblings by row then column.
      for v_rec in
        with recursive sub as (
          select n.id, n.parent_id, n.x, n.y, case when p_deleted then n.deleted_at else n.archived_at end as state,
                 case when p_deleted then n.archived_at else n.deleted_at end as other, null::bigint as above_other,
                 array[lpad(n.y::text, 2, '0') || lpad(n.x::text, 2, '0') || n.id::text] as ord
            from app.nodes n where n.id = v_a.id and n.user_id = p_user
          union all
          select c.id, c.parent_id, c.x, c.y, case when p_deleted then c.deleted_at else c.archived_at end,
                 case when p_deleted then c.archived_at else c.deleted_at end, sub.other,
                 sub.ord || (lpad(c.y::text, 2, '0') || lpad(c.x::text, 2, '0') || c.id::text)
            from app.nodes c join sub on c.parent_id = sub.id where c.user_id = p_user and not v_alone
        )
        select * from sub order by ord
      loop
        continue when v_rec.id <> v_a.id and v_rec.parent_id <> all (v_ok);
        if v_rec.state is null then
          v_ok := v_ok || v_rec.id;
        elsif v_rec.state between v_from and v_to and (v_rec.other is not null or v_rec.above_other is null) then
          v_to_home := v_home and v_rec.id = v_list[1];
          v_cx := v_rec.x;
          v_cy := v_rec.y;
          if v_to_home then
            select f.x, f.y into v_cx, v_cy from internal.pick_node_cell(p_user, null, p_reserved, null, null) f;
          elsif v_rec.other is null and p_deleted then
            select f.x, f.y into v_cx, v_cy from internal.pick_free_cell(p_user, v_rec.parent_id, p_reserved, v_rec.x, v_rec.y) f;
          elsif v_rec.other is null then
            select f.x, f.y into v_cx, v_cy from internal.pick_node_cell(p_user, v_rec.parent_id, p_reserved, v_rec.x, v_rec.y) f;
          end if;
          if v_cx is null then
            raise exception 'grid_full' using errcode = 'GR001';
          end if;
          v_was_nodes := array_append(v_was_nodes, jsonb_build_object(
            'id', v_rec.id, 'parent_id', v_rec.parent_id, 'x', v_rec.x, 'y', v_rec.y,
            'deleted_at', case when p_deleted then v_rec.state else v_rec.other end,
            'archived_at', case when p_deleted then v_rec.other else v_rec.state end));
          update app.nodes
             set deleted_at = case when p_deleted then null else deleted_at end,
                 archived_at = case when p_deleted then archived_at else null end,
                 parent_id = case when v_to_home then null else parent_id end,
                 -- v_list[1] is on level 0, each next one of the list a level lower.
                 level = case when v_home then v_i + cardinality(v_rec.ord) - 2 else level end,
                 x = v_cx, y = v_cy, version = version + 1
           where id = v_rec.id and user_id = p_user;
          v_ok := v_ok || v_rec.id;
          v_nodes := v_nodes || v_rec.id;
        end if;
      end loop;
      -- The Bits of those Nodes. They are placed below, when every Node has its cell.
      v_bits := v_bits || array(
        select b.id from app.bits b join app.nodes n on n.id = b.parent_id and n.user_id = b.user_id
         where b.user_id = p_user and b.parent_id = any (v_ok) and not v_alone
           and (case when p_deleted then b.deleted_at else b.archived_at end) between v_from and v_to
           and ((case when p_deleted then b.archived_at else b.deleted_at end) is not null
                or (case when p_deleted then n.archived_at else n.deleted_at end) is null));
      -- A Node that came back with the one above it was not brought back by itself.
      if v_a.parent_id is not null and not (v_home and v_i = 1)
         and (case when p_deleted then v_a.deleted_at else v_a.archived_at end) is not null then
        v_touch := v_touch || v_a.parent_id;
      end if;
    end loop;

    -- The Bit that was asked for, when no Node brought it back.
    if p_bit is not null and p_bit <> all (v_bits) then
      v_bits := v_bits || p_bit;
      v_touch := v_touch || p_root;
    end if;
    select coalesce(jsonb_agg(jsonb_build_object('id', b.id, 'parent_id', b.parent_id, 'x', b.x, 'y', b.y,
                                                 'deleted_at', b.deleted_at, 'archived_at', b.archived_at) order by b.id), '[]')
      into v_was_bits from app.bits b where b.user_id = p_user and b.id = any (v_bits);
    for v_rec in select id from app.bits where user_id = p_user and id = any (v_bits) order by y, x, id loop
      perform internal.restore_one_bit(p_user, v_rec.id, p_deleted, p_reserved);
    end loop;

    -- On Home: the levels of the Nodes below that stay in the Archive.
    if v_home then
      with recursive sub as (
        select id, 0 as level from app.nodes where id = v_list[1] and user_id = p_user
        union all
        select c.id, sub.level + 1 from app.nodes c join sub on c.parent_id = sub.id where c.user_id = p_user
      ), written as (
        update app.nodes n set level = sub.level, version = n.version + 1
          from sub where n.id = sub.id and n.user_id = p_user and n.id <> all (v_nodes)
        returning n.id
      ) select v_nodes || coalesce(array_agg(id), '{}') into v_nodes from written;
    end if;

    if p_moved_at is not null then
      v_touch := v_touch || array(
        select above.id from app.nodes above
         where above.user_id = p_user and above.id <> all (v_nodes || v_touch)
           and (exists (select 1 from app.nodes n where n.user_id = p_user and n.parent_id = above.id and n.id = any (v_nodes))
                or exists (select 1 from app.bits b where b.user_id = p_user and b.parent_id = above.id and b.id = any (v_bits))));
    end if;
    update app.nodes set mtime = p_now where user_id = p_user and id = any (v_touch);
  exception when sqlstate 'GR001' then
    return jsonb_build_object('rejection', 'grid_full');
  end;

  return jsonb_build_object('nodes', to_jsonb(v_nodes || v_touch), 'bits', to_jsonb(v_bits),
    'undo', jsonb_build_object('state', case when p_deleted then 'trash' else 'archive' end,
                               'id', case when p_deleted then coalesce(p_bit, p_root) else v_list[1] end,
                               'nodes', to_jsonb(v_was_nodes), 'bits', v_was_bits));
end
$function$;

create or replace function public.restore_node(p_id uuid, p_reserved_cells jsonb DEFAULT '[]'::jsonb)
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
  if not internal.valid_reserved_cells(p_reserved_cells) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'invalid_input'));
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

  perform internal.lock_restore(v_user, p_id, true);
  select * into v_node from app.nodes where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_node.deleted_at is null then
    return internal.envelope('applied', jsonb_build_object('id', p_id),
                             internal.changes(internal.node_rows(v_user, array[p_id])));
  end if;

  v_out := internal.restore_tree(v_user, p_id, true, p_reserved_cells, v_now);
  if v_out ? 'rejection' then
    return internal.envelope('rejected', null, internal.changes(internal.node_rows(v_user, array[p_id])),
                             jsonb_build_object('code', v_out ->> 'rejection'));
  end if;
  return internal.envelope('applied', jsonb_build_object('id', p_id, 'undo', v_out -> 'undo'),
    internal.changes(
      internal.node_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'nodes'))),
      internal.bit_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'bits')))));
end
$function$;

create or replace function public.restore_bit(p_id uuid, p_reserved_cells jsonb DEFAULT '[]'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_bit app.bits;
  v_parent uuid;
  v_out jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not internal.valid_reserved_cells(p_reserved_cells) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'invalid_input'));
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

  v_parent := internal.lock_restore(v_user, null, true, p_id);
  select * into v_bit from app.bits where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_bit.deleted_at is null then
    return internal.envelope('applied', jsonb_build_object('id', p_id),
                             internal.changes('[]', internal.bit_rows(v_user, array[p_id])));
  end if;

  v_out := internal.restore_tree(v_user, v_parent, true, p_reserved_cells, v_now, p_id);
  if v_out ? 'rejection' then
    return internal.envelope('rejected', null, internal.changes('[]', internal.bit_rows(v_user, array[p_id])),
                             jsonb_build_object('code', v_out ->> 'rejection'));
  end if;
  return internal.envelope('applied', jsonb_build_object('id', p_id, 'undo', v_out -> 'undo'),
    internal.changes(
      internal.node_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'nodes'))),
      internal.bit_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'bits')))));
end
$function$;

create or replace function public.unarchive_node(p_id uuid, p_reserved_cells jsonb DEFAULT '[]'::jsonb)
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
  if not internal.valid_reserved_cells(p_reserved_cells) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'invalid_input'));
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

  perform internal.lock_restore(v_user, p_id, false);
  select * into v_node from app.nodes where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_node.deleted_at is not null then
    return internal.envelope('rejected', null, internal.changes(internal.node_rows(v_user, array[p_id])),
                             jsonb_build_object('code', 'invalid_target'));
  end if;
  if v_node.archived_at is null then
    return internal.envelope('applied', jsonb_build_object('id', p_id),
                             internal.changes(internal.node_rows(v_user, array[p_id])));
  end if;

  v_out := internal.restore_tree(v_user, p_id, false, p_reserved_cells, v_now);
  if v_out ? 'rejection' then
    return internal.envelope('rejected', null, internal.changes(internal.node_rows(v_user, array[p_id])),
                             jsonb_build_object('code', v_out ->> 'rejection'));
  end if;
  return internal.envelope('applied', jsonb_build_object('id', p_id, 'undo', v_out -> 'undo'),
    internal.changes(
      internal.node_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'nodes'))),
      internal.bit_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'bits')))));
end
$function$;

-- ---------------------------------------------------------------------------------------------
-- Takes the staged candidates of a Scratch away; their rows stay, each with version + 1. The caller holds
-- the Scratch. Returns {"candidates": [ids], "breakdowns": [ids]}.
create function internal.drop_candidates(p_user uuid, p_scratch uuid) returns jsonb
  language plpgsql volatile security invoker set search_path = ''
  as $$
declare
  v_candidates uuid[];
  v_rows uuid[];
begin
  perform 1 from (
    select r.id from app.scratch_breakdowns r
     where r.user_id = p_user
       and r.id in (select c.source_breakdown_id from app.staged_candidates c where c.user_id = p_user and c.scratch_bit_id = p_scratch)
     order by r.id for update
  ) locked;
  with gone as (
    delete from app.staged_candidates where user_id = p_user and scratch_bit_id = p_scratch returning id, source_breakdown_id
  ) select coalesce(array_agg(id), '{}'), coalesce(array_agg(source_breakdown_id), '{}') into v_candidates, v_rows from gone;
  update app.scratch_breakdowns set version = version + 1 where user_id = p_user and id = any (v_rows);
  return jsonb_build_object('candidates', to_jsonb(v_candidates), 'breakdowns', to_jsonb(v_rows));
end
$$;

create or replace function public.trash_scratch(p_scratch_id uuid, p_expected_version integer, p_candidates jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_scratch app.bits;
  v_inbox uuid;
  v_inbox_active boolean;
  v_items jsonb;
  v_cids uuid[];
  v_sids uuid[];
  v_cands integer;
  v_post boolean;
  v_pre boolean;
  v_srcs jsonb;
  v_new_scratch jsonb;
  v_new_inbox jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_scratch_id is null or p_expected_version is null or p_candidates is null
     or jsonb_typeof(p_candidates) <> 'array' then
    raise exception 'trash_scratch needs every argument and an array of candidates' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_candidates) e
     where jsonb_typeof(e) <> 'object'
        or not (e ?& array['candidate_id', 'candidate_expected_version', 'source_breakdown_id', 'source_expected_version'])
        or jsonb_typeof(e -> 'candidate_id') <> 'string' or jsonb_typeof(e -> 'source_breakdown_id') <> 'string'
        or (e ->> 'candidate_id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        or (e ->> 'source_breakdown_id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        or jsonb_typeof(e -> 'candidate_expected_version') <> 'number' or jsonb_typeof(e -> 'source_expected_version') <> 'number'
        or (e ->> 'candidate_expected_version') !~ '^[1-9][0-9]{0,8}$' or (e ->> 'source_expected_version') !~ '^[1-9][0-9]{0,8}$'
  ) then
    raise exception 'trash_scratch candidates are malformed' using errcode = '22023';
  end if;
  select coalesce(array_agg((e ->> 'candidate_id')::uuid), '{}'), coalesce(array_agg((e ->> 'source_breakdown_id')::uuid), '{}')
    into v_cids, v_sids from jsonb_array_elements(p_candidates) e;
  if (select count(distinct x) from unnest(v_cids) x) <> cardinality(v_cids)
     or (select count(distinct x) from unnest(v_sids) x) <> cardinality(v_sids) then
    raise exception 'trash_scratch candidates must be a set' using errcode = '22023';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'cid', (e ->> 'candidate_id')::uuid, 'cv', (e ->> 'candidate_expected_version')::integer,
           'sid', (e ->> 'source_breakdown_id')::uuid, 'sv', (e ->> 'source_expected_version')::integer)), '[]'::jsonb)
    into v_items from jsonb_array_elements(p_candidates) e;

  v_scratch := internal.lock_bit_and_node(v_user, p_scratch_id);
  select id into v_inbox from app.nodes where user_id = v_user and system_role = 'inbox';
  if v_scratch.id is not null and (v_inbox is null or v_scratch.parent_id <> v_inbox) then
    -- Not a child of the Inbox Node: nothing else is locked, and the postcondition cannot hold.
    return internal.envelope('rejected', null, internal.trash_view(v_user, p_scratch_id, v_sids),
                             jsonb_build_object('code', 'invalid_target'));
  end if;

  -- Source rows of this Scratch that are named or staged, by id (SCHEMA §Locks); the Scratch lock
  -- already keeps every other command on this Scratch out.
  perform 1 from app.scratch_breakdowns r
   where r.user_id = v_user and r.scratch_bit_id = p_scratch_id
     and (r.id = any (v_sids) or r.id in (select c.source_breakdown_id from app.staged_candidates c
                                           where c.user_id = v_user and c.scratch_bit_id = p_scratch_id))
   order by r.id for update;

  select count(*) into v_cands from app.staged_candidates where user_id = v_user and scratch_bit_id = p_scratch_id;
  select coalesce(v_inbox is not null and exists (select 1 from app.nodes n where n.user_id = v_user and n.id = v_inbox
                    and n.deleted_at is null and n.archived_at is null), false) into v_inbox_active;

  v_post := v_scratch.id is not null and v_scratch.deleted_at is not null and v_scratch.archived_at is null
    and v_scratch.version = p_expected_version + 1
    and not exists (
      select 1 from jsonb_to_recordset(v_items) as i(cid uuid, cv integer, sid uuid, sv integer)
       where exists (select 1 from app.staged_candidates c where c.user_id = v_user and c.scratch_bit_id = p_scratch_id and c.id = i.cid)
          or not exists (select 1 from app.scratch_breakdowns r where r.user_id = v_user and r.id = i.sid
                          and r.scratch_bit_id = p_scratch_id and r.consumed_at is null and r.version = i.sv + 1)
    );
  if v_post then
    return internal.envelope('already_applied', jsonb_build_object('id', p_scratch_id),
                             internal.trash_view(v_user, p_scratch_id, v_sids));
  end if;

  v_pre := v_scratch.id is not null and v_inbox_active and v_scratch.deleted_at is null and v_scratch.archived_at is null
    and v_scratch.version = p_expected_version and v_cands = cardinality(v_cids)
    and not exists (
      select 1 from jsonb_to_recordset(v_items) as i(cid uuid, cv integer, sid uuid, sv integer)
       where not exists (
         select 1 from app.staged_candidates c join app.scratch_breakdowns r on r.user_id = c.user_id and r.id = i.sid
          where c.user_id = v_user and c.scratch_bit_id = p_scratch_id and c.id = i.cid and c.version = i.cv
            and c.source_breakdown_id = i.sid and r.scratch_bit_id = p_scratch_id and r.consumed_at is null and r.version = i.sv)
    );
  if not v_pre then
    return internal.envelope('conflict', null, internal.trash_view(v_user, p_scratch_id, v_sids));
  end if;

  -- The confirmed set is the whole set of this Scratch (v_pre).
  perform internal.drop_candidates(v_user, p_scratch_id);
  select coalesce(jsonb_agg(to_jsonb(r) order by r.id), '[]'::jsonb) into v_srcs
    from app.scratch_breakdowns r where r.user_id = v_user and r.id = any (v_sids);
  update app.bits set deleted_at = v_now, mtime = v_now, version = version + 1
   where id = p_scratch_id and user_id = v_user returning to_jsonb(app.bits.*) into v_new_scratch;
  update app.nodes set mtime = v_now where id = v_inbox and user_id = v_user returning to_jsonb(app.nodes.*) into v_new_inbox;

  return internal.envelope('applied', jsonb_build_object('id', p_scratch_id),
                           internal.inbox_changes(p_bits => jsonb_build_array(v_new_scratch), p_breakdowns => v_srcs,
                                                  p_deleted_candidates => v_cids, p_nodes => jsonb_build_array(v_new_inbox)));
end
$function$;

-- The shape of the value that a restore answered: a state, an id with an entry of its own (a Node for the
-- Archive), and in every entry real times, none in the future, the named state's always there, a cell of the
-- Grid and the parent. No id twice. Keys that it does not know are left alone.
create function internal.valid_undo(p_undo jsonb, p_now bigint) returns boolean
  language plpgsql immutable security invoker set search_path = ''
  as $$
declare
  c_uuid constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
  v_time text;
  v_kind text;
  v_key text;
  v_entry jsonb;
  v_number numeric;
  v_ids uuid[] := '{}';
  v_nodes integer;
begin
  if p_undo is null or jsonb_typeof(p_undo) <> 'object'
     or jsonb_typeof(p_undo -> 'state') is distinct from 'string' or p_undo ->> 'state' not in ('trash', 'archive')
     or jsonb_typeof(p_undo -> 'id') is distinct from 'string' or (p_undo ->> 'id') !~* c_uuid
     or jsonb_typeof(p_undo -> 'nodes') is distinct from 'array' or jsonb_typeof(p_undo -> 'bits') is distinct from 'array' then
    return false;
  end if;
  v_time := case p_undo ->> 'state' when 'trash' then 'deleted_at' else 'archived_at' end;
  foreach v_kind in array array['nodes', 'bits'] loop
    for v_entry in select value from jsonb_array_elements(p_undo -> v_kind) loop
      if jsonb_typeof(v_entry) <> 'object'
         or jsonb_typeof(v_entry -> 'id') is distinct from 'string' or (v_entry ->> 'id') !~* c_uuid
         or jsonb_typeof(v_entry -> v_time) is distinct from 'number' then
        return false;
      end if;
      if jsonb_typeof(v_entry -> 'parent_id') is distinct from 'string' then
        if v_kind = 'bits' or jsonb_typeof(v_entry -> 'parent_id') is distinct from 'null' then
          return false;
        end if;
      elsif (v_entry ->> 'parent_id') !~* c_uuid then
        return false;
      end if;
      foreach v_key in array array['deleted_at', 'archived_at', 'x', 'y'] loop
        if jsonb_typeof(v_entry -> v_key) is distinct from 'number' then
          if v_key in ('x', 'y') or jsonb_typeof(v_entry -> v_key) is distinct from 'null' then
            return false;
          end if;
        else
          v_number := (v_entry ->> v_key)::numeric;
          if v_number <> trunc(v_number)
             or not (case v_key when 'x' then v_number between 0 and 17 when 'y' then v_number between 0 and 8
                                else v_number between 1 and p_now end) then
            return false;
          end if;
        end if;
      end loop;
      v_ids := array_append(v_ids, (v_entry ->> 'id')::uuid);
    end loop;
    if v_kind = 'nodes' then
      v_nodes := cardinality(v_ids);
    end if;
  end loop;
  return (select count(distinct i) from unnest(v_ids) i) = cardinality(v_ids)
    and (p_undo ->> 'id')::uuid = any (case p_undo ->> 'state' when 'archive' then v_ids[1 : v_nodes] else v_ids end);
end
$$;

-- The entries as rows.
create function internal.undo_entries(p_undo jsonb)
  returns table (is_node boolean, id uuid, deleted_at bigint, archived_at bigint, x integer, y integer, parent_id uuid)
  language sql immutable security invoker set search_path = ''
  as $$
    select k.is_node, (e.value ->> 'id')::uuid, (e.value ->> 'deleted_at')::numeric::bigint, (e.value ->> 'archived_at')::numeric::bigint,
           (e.value ->> 'x')::numeric::integer, (e.value ->> 'y')::numeric::integer, (e.value ->> 'parent_id')::uuid
      from (values ('nodes', true), ('bits', false)) as k(kind, is_node)
     cross join lateral jsonb_array_elements(p_undo -> k.kind) as e(value)
  $$;

-- The Nodes that undo_restore() locks: everything inside p_trees, p_others by themselves, and the Nodes above
-- each of them.
create function internal.undo_nodes(p_user uuid, p_trees uuid[], p_others uuid[]) returns uuid[]
  language sql stable security invoker set search_path = ''
  as $$
    with recursive up as (
      select n.id, n.parent_id from app.nodes n where n.user_id = p_user and n.id = any (p_trees || p_others)
      union
      select n.id, n.parent_id from app.nodes n join up on n.id = up.parent_id where n.user_id = p_user
    )
    select internal.closure_ids(p_user, p_trees) || coalesce(array_agg(up.id), '{}') from up
  $$;

-- Locks what the Undo of a restore reads and writes: in one statement by id the subtree of the item and of every
-- Node that the value names (p_nodes, the item among them when it is one) with the Nodes above each, the Node
-- that holds a Bit (p_bit) and the former parent, each with those above; then the Bits by id.
--
-- A try is settled when the rows that the statements returned hold the whole set as it is under the locks and
-- the Bit is still in the same Node. Otherwise the block is rolled back by a private SQLSTATE, which lets its
-- locks go; all of it in one block, for the reason that internal.lock_restore() gives.
create function internal.lock_undo(p_user uuid, p_nodes uuid[], p_bit uuid, p_former uuid) returns void
  language plpgsql volatile security invoker set search_path = ''
  as $$
declare
  v_holder uuid;
  v_set uuid[];
  v_trees uuid[];
  v_nodes uuid[];
  v_bits uuid[];
  v_settled boolean := false;
  v_attempt integer;
begin
  for v_attempt in 1 .. 3 loop
    begin
      v_holder := (select parent_id from app.bits where id = p_bit and user_id = p_user);
      v_set := internal.undo_nodes(p_user, p_nodes, array[v_holder, p_former]);
      select coalesce(array_agg(id), '{}') into v_nodes from (
        select n.id from app.nodes n where n.user_id = p_user and n.id = any (v_set) order by n.id for update
      ) locked;
      v_set := internal.undo_nodes(p_user, p_nodes, array[v_holder, p_former]);
      v_trees := internal.closure_ids(p_user, p_nodes);
      select coalesce(array_agg(id), '{}') into v_bits from (
        select b.id from app.bits b
         where b.user_id = p_user and (b.id = p_bit or b.parent_id = any (v_trees))
         order by b.id for update
      ) locked;
      v_settled := v_set <@ v_nodes
        and v_holder is not distinct from (select parent_id from app.bits where id = p_bit and user_id = p_user)
        and not exists (select 1 from app.bits b
                         where b.user_id = p_user and (b.id = p_bit or b.parent_id = any (v_trees)) and b.id <> all (v_bits));
      if not v_settled then
        raise exception 'the lock set is not settled' using errcode = 'GDSET';
      end if;
    exception when sqlstate 'GDSET' then
      null;
    end;
    exit when v_settled;
  end loop;
  if not v_settled then
    raise exception 'could not settle the lock set of the Undo' using errcode = '40001';
  end if;
end
$$;

-- ---------------------------------------------------------------------------------------------
-- undo_restore(p_undo): the value that a restore answered, as it was given. Below, the state is `deleted_at`
-- for Trash and `archived_at` for the Archive, and an entry is a row as it stood before the restore.
create function public.undo_restore(p_undo jsonb) returns jsonb
  language plpgsql volatile security definer set search_path = ''
  as $$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_trash boolean;
  v_id uuid;
  v_item record;
  v_now_row record;
  -- The entries, column by column: a list read from jsonb in each statement would be joined row by row.
  e_node boolean[];
  e_id uuid[];
  e_deleted bigint[];
  e_archived bigint[];
  e_x integer[];
  e_y integer[];
  e_parent uuid[];
  v_system uuid[];
  v_inside uuid[] := '{}';
  v_walk uuid[] := '{}';
  v_lone uuid[] := '{}';
  v_left_home boolean := false;
  v_returns boolean := false;
  v_shift integer := 0;
  v_at bigint[];
  v_nodes uuid[] := '{}';
  v_gone uuid[] := '{}';
  v_bits uuid[] := '{}';
  v_leaves uuid[] := '{}';
  v_dropped jsonb := '{"candidates": [], "breakdowns": []}';
  v_above record;
  v_seen uuid[] := '{}';
  v_holds uuid[];
  v_n app.nodes;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not internal.valid_undo(p_undo, v_now) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'invalid_input'));
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

  v_trash := p_undo ->> 'state' = 'trash';
  v_id := (p_undo ->> 'id')::uuid;
  select array_agg(e.is_node), array_agg(e.id), array_agg(e.deleted_at), array_agg(e.archived_at), array_agg(e.x), array_agg(e.y), array_agg(e.parent_id)
    into e_node, e_id, e_deleted, e_archived, e_x, e_y, e_parent
    from internal.undo_entries(p_undo) e;
  select * into v_item from internal.undo_entries(p_undo) e where e.id = v_id;

  v_system := array(select id from app.nodes where user_id = v_user and system_role is not null and id = any (e_id));
  if cardinality(v_system) > 0 then
    return internal.envelope('rejected', null, internal.changes(internal.node_rows(v_user, v_system)),
                             jsonb_build_object('code', 'invalid_target'));
  end if;

  perform internal.lock_undo(v_user, array(select u.id from unnest(e_node, e_id) u(is_node, id) where u.is_node),
                             case when v_item.is_node then null else v_id end, v_item.parent_id);
  if v_item.is_node then
    select n.parent_id, n.deleted_at, n.archived_at into v_now_row from app.nodes n where n.id = v_id and n.user_id = v_user;
  else
    select b.parent_id, b.deleted_at, b.archived_at into v_now_row from app.bits b where b.id = v_id and b.user_id = v_user;
  end if;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  -- Not as the restore left it any more: nothing to do.
  if v_now_row.deleted_at is not null
     or v_now_row.archived_at is distinct from (case when v_trash then v_item.archived_at end) then
    return internal.envelope('applied', jsonb_build_object('id', v_id),
      case when v_item.is_node then internal.changes(internal.node_rows(v_user, array[v_id]))
           else internal.changes('[]', internal.bit_rows(v_user, array[v_id])) end);
  end if;

  -- What goes back with the item. To the Archive everything inside it (Hook 10). To Trash what a move takes
  -- along (Hook 4), and beside it the entries that a move would leave, since they were archived on their own
  -- or under such a Node before the restore already: in the Archive with the time of their entry, and no entry
  -- on the way up to the item that was archived meanwhile.
  if v_item.is_node then
    v_inside := internal.subtree_ids(v_user, v_id);
    v_walk := case when v_trash then internal.trash_ids(v_user, v_id) else v_inside end;
    if v_trash then
      with recursive sub as (
        select n.id, false as held from app.nodes n where n.id = v_id and n.user_id = v_user
        union all
        select c.id, sub.held or (c.archived_at is not null and e.id is not null and c.archived_at is distinct from e.archived_at)
          from app.nodes c join sub on c.parent_id = sub.id left join unnest(e_id, e_archived) e(id, archived_at) on e.id = c.id
         where c.user_id = v_user
      ), free as (
        select id from sub where not held
      ), taken as (
        select t.id from app.nodes n join free on free.id = n.id
          join unnest(e_id, e_archived) e(id, archived_at) on e.id = n.id and e.archived_at = n.archived_at
         cross join lateral unnest(internal.trash_ids(v_user, n.id)) t(id)
         where n.user_id = v_user and n.id <> all (v_walk)
      )
      select v_walk || coalesce((select array_agg(distinct id) from taken where id <> all (v_walk)), '{}'),
             coalesce((select array_agg(b.id) from app.bits b join free on free.id = b.parent_id
                         join unnest(e_id, e_archived) e(id, archived_at) on e.id = b.id and e.archived_at = b.archived_at
                        where b.user_id = v_user), '{}')
        into v_walk, v_lone;
    end if;
  else
    v_lone := array[v_id];
  end if;

  -- From the Archive to Home, and back: under the former parent when that is still there, not inside the Node
  -- and leaves room for its levels, otherwise on Home without a place of its own, as in Hook 6.
  if not v_trash and v_now_row.parent_id is null and v_item.parent_id is not null then
    v_left_home := true;
    select p.level + 1 into v_shift from app.nodes p
     where p.id = v_item.parent_id and p.user_id = v_user and p.system_role is null and p.id <> all (v_inside)
       and p.level + 1 + (select max(n.level) from app.nodes n where n.user_id = v_user and n.id = any (v_inside)) <= 2;
    v_returns := found;
    v_shift := coalesce(v_shift, 0);
  end if;

  -- The Nodes, each row once. `at` is the entry's own time, otherwise that of the nearest one above that goes back.
  if v_item.is_node then
    with recursive sub as (
      select n.id, case when v_trash then v_item.deleted_at else v_item.archived_at end as at
        from app.nodes n where n.id = v_id and n.user_id = v_user
      union all
      select c.id, case when e.id is not null and c.id = any (v_walk) and (case when v_trash then c.deleted_at else c.archived_at end) is null
                        then e.at else sub.at end
        from app.nodes c join sub on c.parent_id = sub.id
        left join unnest(e_id, case when v_trash then e_deleted else e_archived end) e(id, at) on e.id = c.id
       where c.user_id = v_user
    ) select array_agg(id), array_agg(at) into v_inside, v_at from sub;

    with written as (
      update app.nodes n
         set deleted_at = case when v_trash then w.at else n.deleted_at end,
             archived_at = case when v_trash then n.archived_at else coalesce(n.archived_at, w.at) end,
             favorite_order = null,
             parent_id = case when v_returns and n.id = v_id then v_item.parent_id else n.parent_id end,
             level = n.level + v_shift,
             x = case when not w.goes then n.x when v_left_home and n.id = v_id and not v_returns then 0
                      when w.own_cell or n.id = v_id and v_returns then w.x else n.x end,
             y = case when not w.goes then n.y when v_left_home and n.id = v_id and not v_returns then 0
                      when w.own_cell or n.id = v_id and v_returns then w.y else n.y end,
             version = n.version + 1
        from (
          select c.id, i.at, e.x, e.y, coalesce(e.id is not null and e.parent_id is not distinct from c.parent_id, false) as own_cell,
                 c.id = any (v_walk) and (case when v_trash then c.deleted_at else c.archived_at end) is null as goes
            from app.nodes c join unnest(v_inside, v_at) i(id, at) on i.id = c.id
            left join unnest(e_id, e_x, e_y, e_parent) e(id, x, y, parent_id) on e.id = c.id
           where c.user_id = v_user
        ) w
       where n.id = w.id and n.user_id = v_user and (w.goes or v_shift <> 0)
      returning n.id, w.goes
    ) select coalesce(array_agg(id), '{}'), coalesce(array_agg(id) filter (where goes), '{}') into v_nodes, v_gone from written;
  end if;

  -- The Bits. In the Archive none may stand there on its own (Hook 10): one keeps a time within 5 seconds of its
  -- Node's, its entry's or the one that it has, and gets the Node's otherwise.
  with written as (
    update app.bits b
       set deleted_at = case when v_trash then w.at else b.deleted_at end,
           archived_at = case when v_trash then b.archived_at else w.at end,
           x = case when w.own_cell then w.x else b.x end,
           y = case when w.own_cell then w.y else b.y end,
           version = b.version + 1
      from (
        select c.id, e.x, e.y, coalesce(e.id is not null and e.parent_id = c.parent_id, false) as own_cell,
               case when v_trash then coalesce(e.deleted_at, i.at)
                    when c.archived_at is null and abs(e.archived_at - n.archived_at) <= 5000 then e.archived_at
                    else n.archived_at end as at
          from app.bits c join app.nodes n on n.user_id = c.user_id and n.id = c.parent_id
          left join unnest(v_inside, v_at) i(id, at) on i.id = c.parent_id
          left join unnest(e_id, e_deleted, e_archived, e_x, e_y, e_parent) e(id, deleted_at, archived_at, x, y, parent_id) on e.id = c.id
         where c.user_id = v_user
           and case when v_trash then c.deleted_at is null and (c.parent_id = any (v_walk) or c.id = any (v_lone))
                    else c.parent_id = any (v_walk)
                         and (c.archived_at is null or (c.parent_id = any (v_gone) and internal.archived_on_its_own(c.archived_at, n.archived_at)))
               end
      ) w
     where b.id = w.id and b.user_id = v_user
    returning b.id
  ) select coalesce(array_agg(id), '{}') into v_bits from written;
  if not v_item.is_node then
    v_dropped := internal.drop_candidates(v_user, v_id);
  end if;
  if not v_returns then
    v_leaves := array[v_now_row.parent_id];
  end if;

  -- The Nodes above that came back with the item, from the lowest up, each only when nothing in it would be
  -- taken along that is not in Trash yet.
  if v_trash then
    select * into v_above from unnest(e_node, e_id, e_deleted, e_archived, e_x, e_y, e_parent) e(is_node, id, deleted_at, archived_at, x, y, parent_id)
     where e.is_node and e.id = v_item.parent_id;
    while found and v_above.id <> all (v_seen) loop
      v_seen := v_seen || v_above.id;
      select * into v_n from app.nodes where id = v_above.id and user_id = v_user;
      if found and v_n.deleted_at is null and (v_n.archived_at is null or v_n.archived_at is not distinct from v_above.archived_at) then
        v_holds := internal.trash_ids(v_user, v_n.id);
        if not exists (select 1 from app.nodes where user_id = v_user and id = any (v_holds) and id <> v_n.id and deleted_at is null)
           and not exists (select 1 from app.bits where user_id = v_user and parent_id = any (v_holds) and deleted_at is null) then
          update app.nodes
             set deleted_at = v_above.deleted_at, favorite_order = null,
                 x = case when parent_id is not distinct from v_above.parent_id then v_above.x else x end,
                 y = case when parent_id is not distinct from v_above.parent_id then v_above.y else y end,
                 version = version + 1
           where id = v_n.id and user_id = v_user;
          v_nodes := v_nodes || v_n.id;
          v_leaves := v_leaves || v_n.parent_id;
        end if;
      end if;
      select * into v_above from unnest(e_node, e_id, e_deleted, e_archived, e_x, e_y, e_parent) e(is_node, id, deleted_at, archived_at, x, y, parent_id)
       where e.is_node and e.id = v_above.parent_id;
    end loop;
  end if;

  with touched as (
    update app.nodes set mtime = v_now
     where user_id = v_user and id = any (v_leaves) and deleted_at is null and archived_at is null
    returning id
  ) select v_nodes || coalesce(array_agg(id), '{}') into v_nodes from touched;

  return internal.envelope('applied', jsonb_build_object('id', v_id), internal.inbox_changes(
    p_nodes => internal.node_rows(v_user, v_nodes),
    p_bits => internal.bit_rows(v_user, v_bits),
    p_breakdowns => (select coalesce(jsonb_agg(to_jsonb(r) order by r.id), '[]'::jsonb) from app.scratch_breakdowns r
                      where r.user_id = v_user and r.id in (select value::uuid from jsonb_array_elements_text(v_dropped -> 'breakdowns'))),
    p_deleted_candidates => array(select value::uuid from jsonb_array_elements_text(v_dropped -> 'candidates'))));
end
$$;

-- ---------------------------------------------------------------------------------------------
-- The cleanup goes by a task's own date too (Hook 6; user, 2027-01-01). The Undo of a restore is the first
-- function that puts an older time on a project above a task that went to Trash later, and a project that
-- expires takes every Bit in it along. So it waits: true while a Bit directly in it is in Trash and not older
-- than p_cutoff. No p_cutoff, no cleanup: a delete that the user asked for waits for nothing.
create function internal.waits_for_task(p_user uuid, p_node uuid, p_cutoff bigint) returns boolean
  language sql stable security invoker set search_path = ''
  as $$
    select p_cutoff is not null and exists (
      select 1 from app.bits b where b.user_id = p_user and b.parent_id = p_node and b.deleted_at >= p_cutoff)
  $$;

-- The roots of a cleanup, and the walk down from them, which takes such a project out as it does one whose own
-- time is not over.
create or replace function internal.trash_node_roots(p_user uuid, p_cutoff bigint)
 RETURNS uuid[]
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
    select coalesce(array_agg(n.id), '{}') from app.nodes n
     where n.user_id = p_user and n.deleted_at is not null and n.system_role is null
       and (p_cutoff is null or n.deleted_at < p_cutoff)
       and not internal.waits_for_task(p_user, n.id, p_cutoff)
  $function$;

create or replace function internal.purge_closure(p_user uuid, p_roots uuid[], p_cutoff bigint)
 RETURNS uuid[]
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
    with recursive sub as (
      select id from app.nodes where user_id = p_user and id = any (p_roots)
      union
      select n.id from app.nodes n join sub on n.parent_id = sub.id
       where n.user_id = p_user
         and not (n.archived_at is not null and n.deleted_at is null)
         and not (p_cutoff is not null and n.deleted_at is not null and n.deleted_at >= p_cutoff)
         and not internal.waits_for_task(p_user, n.id, p_cutoff)
    )
    select coalesce(array_agg(id), '{}') from sub
  $function$;

alter function internal.waits_for_task(uuid, uuid, bigint) owner to griddo_writer;
alter function internal.drop_candidates(uuid, uuid) owner to griddo_writer;
alter function internal.valid_undo(jsonb, bigint) owner to griddo_writer;
alter function internal.undo_entries(jsonb) owner to griddo_writer;
alter function internal.undo_nodes(uuid, uuid[], uuid[]) owner to griddo_writer;
alter function internal.lock_undo(uuid, uuid[], uuid, uuid) owner to griddo_writer;
alter function public.undo_restore(jsonb) owner to griddo_writer;
revoke all on function internal.waits_for_task(uuid, uuid, bigint) from public;
revoke all on function internal.drop_candidates(uuid, uuid) from public;
revoke all on function internal.valid_undo(jsonb, bigint) from public;
revoke all on function internal.undo_entries(jsonb) from public;
revoke all on function internal.undo_nodes(uuid, uuid[], uuid[]) from public;
revoke all on function internal.lock_undo(uuid, uuid[], uuid, uuid) from public;
revoke all on function public.undo_restore(jsonb) from public, anon, service_role;
grant execute on function internal.waits_for_task(uuid, uuid, bigint) to griddo_writer;
grant execute on function internal.drop_candidates(uuid, uuid) to griddo_writer;
grant execute on function internal.valid_undo(jsonb, bigint) to griddo_writer;
grant execute on function internal.undo_entries(jsonb) to griddo_writer;
grant execute on function internal.undo_nodes(uuid, uuid[], uuid[]) to griddo_writer;
grant execute on function internal.lock_undo(uuid, uuid[], uuid, uuid) to griddo_writer;
grant execute on function public.undo_restore(jsonb) to authenticated;

revoke create on schema internal from griddo_writer;
revoke create on schema public from griddo_writer;
