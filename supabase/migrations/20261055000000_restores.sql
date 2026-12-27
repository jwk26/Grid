-- Task 320: what a restore brings back, and where it lands (SCHEMA Hooks 5 and 11, Internal functions
-- (Cell picking), Locks; real-use DECISION "Trash and Archive, a DB phase of its own" and T-3; mockup
-- DECISION "Archive, R18").
--
--   * A restore from Trash brings the trashed Nodes above the item back alone; what else they hold stays
--     in Trash. It goes up only as far as needed: not above a Node archived on its own.
--   * A restore from the Archive goes up to the first Node archived on its own and leaves what is above
--     it. When that is in the Archive or in Trash, the Node goes to Home.
--   * What goes back to the Archive takes no cell. A Node that comes back from the Archive takes its own
--     cell, else the first free one of the left half, then of the right half.
--   * unarchive_node() and unarchive_bit() refuse an item in Trash.
--   * internal.lock_restore() lets its first locks go before another try, as internal.lock_tree() does
--     (Phase 63 mi-1), and finds the project of a Bit itself, so restore_bit() and unarchive_bit() do too.
--
-- The public bodies were generated from the live definitions (pg_get_functiondef) after a reset. No public
-- function gets another name, argument or result shape, so deployed code calls as before. The old form of
-- internal.lock_restore(), which gets one argument more, is dropped.
--
-- SQL function checklist (PLANNING_STANDARD §6, S38): (1) the client functions in `public`, the helpers
-- in `internal`; (2) the client functions `security definer`, all of them owned by griddo_writer;
-- (3) empty search_path; (4) EXECUTE for authenticated alone on the client functions, unchanged by
-- `create or replace`, and for griddo_writer alone on the helpers; (5) the Grids of the tree in key
-- order, Home's always among them, then its Nodes with the ancestors by id, then its Bits, taken before
-- the checks; (6) `changes` holds every row written, those whose level alone changed included;
-- (7) nothing is created; (8) tests in supabase/tests/: trash-writes, archive-writes, demo-seed,
-- archive-stays (the made-up trees), restores and restores-races.

grant create on schema internal to griddo_writer;

-- ---------------------------------------------------------------------------------------------
-- The cell of a Node that comes back from the Archive: its own when that is free (no own cell is given
-- for a Node that goes to another Grid), otherwise the first free one of the left half in reading order,
-- then of the right half, as src/lib/utils/create-placement.ts places a new Node. No free cell: no row.
-- internal.pick_free_cell() says what is taken; here the right half is handed to it as reserved.
create function internal.pick_node_cell(
  p_user uuid, p_parent uuid, p_reserved jsonb, p_own_x integer, p_own_y integer
) returns table (x integer, y integer)
  language plpgsql stable security invoker set search_path = ''
  as $$
begin
  if p_own_x is not null then
    select f.x, f.y into x, y from internal.pick_free_cell(p_user, p_parent, p_reserved, p_own_x, p_own_y) f;
    if x = p_own_x and y = p_own_y then
      return next;
      return;
    end if;
  end if;
  select f.x, f.y into x, y from internal.pick_free_cell(p_user, p_parent, p_reserved || (
    select jsonb_agg(jsonb_build_object('x', gx, 'y', gy)) from generate_series(9, 17) gx, generate_series(0, 8) gy
  )) f;
  if not found then
    select f.x, f.y into x, y from internal.pick_free_cell(p_user, p_parent, p_reserved) f;
  end if;
  if found then
    return next;
  end if;
end
$$;
alter function internal.pick_node_cell(uuid, uuid, jsonb, integer, integer) owner to griddo_writer;
revoke all on function internal.pick_node_cell(uuid, uuid, jsonb, integer, integer) from public;
grant execute on function internal.pick_node_cell(uuid, uuid, jsonb, integer, integer) to griddo_writer;

-- ---------------------------------------------------------------------------------------------
-- How far up a restore of p_node goes (Hooks 5 and 11): p_node itself, or the topmost Node that comes back
-- with it. The walk goes on only from a Node that is itself in the state, and never above one archived on
-- its own. From Trash it goes on to a parent in Trash; from the Archive to a parent that is not in Trash.
create or replace function internal.top_in_state(p_user uuid, p_node uuid, p_deleted boolean)
 RETURNS uuid
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare
  v_n app.nodes;
  v_up app.nodes;
begin
  select * into v_n from app.nodes where id = p_node and user_id = p_user;
  loop
    exit when v_n.parent_id is null or (case when p_deleted then v_n.deleted_at else v_n.archived_at end) is null;
    select * into v_up from app.nodes where id = v_n.parent_id and user_id = p_user;
    exit when (v_up.deleted_at is not null) <> p_deleted
              or internal.archived_on_its_own(v_n.archived_at, v_up.archived_at);
    v_n := v_up;
  end loop;
  return coalesce(v_n.id, p_node);
end
$function$;

-- Locks what a restore of p_node writes: the tree of the topmost Node that comes back (its subtree, its
-- ancestors, the Grids and the Bits). For a Bit (p_bit), p_node is null and the Bit's own project is taken.
-- Returns the Node that the locks were taken for, null when the Bit is gone.
--
-- A try is settled when that Node and that project are the same under the locks and the rows that the lock
-- statement returned hold the whole set (internal.lock_tree() has the reason). Otherwise the block is rolled
-- back by a private SQLSTATE, which lets its locks go before the next try. All of it in one block: a call
-- that waits already for a row of a block inside, once that block has ended well, waits for the whole
-- transaction, also when the block around it is rolled back.
drop function internal.lock_restore(uuid, uuid, boolean);
create function internal.lock_restore(p_user uuid, p_node uuid, p_deleted boolean, p_bit uuid default null)
 RETURNS uuid
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_node uuid := p_node;
  v_top uuid;
  v_set uuid[];
  v_locked uuid[];
  v_settled boolean := false;
  v_attempt integer;
begin
  for v_attempt in 1 .. 3 loop
    begin
      if p_bit is not null then
        select parent_id into v_node from app.bits where id = p_bit and user_id = p_user;
        if not found then
          return null;
        end if;
      end if;
      v_top := internal.top_in_state(p_user, v_node, p_deleted);
      v_set := internal.subtree_ids(p_user, v_top) || internal.ancestor_ids(p_user, v_top);
      perform internal.lock_grids_of(p_user, v_set);
      select coalesce(array_agg(id), '{}') into v_locked from (
        select n.id from app.nodes n where n.user_id = p_user and n.id = any (v_set) order by n.id for update
      ) locked;
      v_settled := internal.top_in_state(p_user, v_node, p_deleted) = v_top
        and (internal.subtree_ids(p_user, v_top) || internal.ancestor_ids(p_user, v_top)) <@ v_locked
        and not exists (select 1 from app.bits where id = p_bit and user_id = p_user and parent_id <> v_node);
      if not v_settled then
        raise exception 'the lock set is not settled' using errcode = 'GDSET';
      end if;
    exception when sqlstate 'GDSET' then
      null;
    end;
    exit when v_settled;
  end loop;
  if not v_settled then
    raise exception 'could not settle the restore lock set of %', coalesce(p_bit, p_node) using errcode = '40001';
  end if;
  perform 1 from (
    select b.id from app.bits b
     where b.user_id = p_user and b.parent_id = any (internal.subtree_ids(p_user, v_top))
     order by b.id for update
  ) locked;
  return v_node;
end
$function$;
alter function internal.lock_restore(uuid, uuid, boolean, uuid) owner to griddo_writer;
revoke all on function internal.lock_restore(uuid, uuid, boolean, uuid) from public;
grant execute on function internal.lock_restore(uuid, uuid, boolean, uuid) to griddo_writer;

-- ---------------------------------------------------------------------------------------------
-- One Bit of a restore: a live one takes its own cell or the nearest free one; one that is in the other
-- state too, and a Scratch under the Inbox, keep theirs. Raises GR001 when the Grid is full.
create function internal.restore_one_bit(p_user uuid, p_id uuid, p_deleted boolean, p_reserved jsonb) returns void
  language plpgsql volatile security invoker set search_path = ''
  as $$
declare
  v_bit app.bits;
  v_cx integer;
  v_cy integer;
begin
  select * into v_bit from app.bits where id = p_id and user_id = p_user;
  v_cx := v_bit.x;
  v_cy := v_bit.y;
  if (case when p_deleted then v_bit.archived_at else v_bit.deleted_at end) is null
     and not exists (select 1 from app.nodes where id = v_bit.parent_id and user_id = p_user and system_role = 'inbox') then
    select f.x, f.y into v_cx, v_cy from internal.pick_free_cell(p_user, v_bit.parent_id, p_reserved, v_bit.x, v_bit.y) f;
    if not found then
      raise exception 'grid_full' using errcode = 'GR001';
    end if;
  end if;
  update app.bits
     set deleted_at = case when p_deleted then null else deleted_at end,
         archived_at = case when p_deleted then archived_at else null end,
         x = v_cx, y = v_cy, version = version + 1
   where id = p_id and user_id = p_user;
end
$$;
alter function internal.restore_one_bit(uuid, uuid, boolean, jsonb) owner to griddo_writer;
revoke all on function internal.restore_one_bit(uuid, uuid, boolean, jsonb) from public;
grant execute on function internal.restore_one_bit(uuid, uuid, boolean, jsonb) to griddo_writer;

-- The restore both lifecycle states share (Hooks 5 and 11). p_deleted is true for the trash
-- (`deleted_at`), false for the archive (`archived_at`): below, `state` is the one that is restored and
-- `other` the other one. The caller holds the locks of internal.lock_restore().
--
-- p_root is the Node whose restore is asked for, or the parent of the Bit whose restore is asked for
-- (p_bit). The Nodes from internal.top_in_state() down to p_root come back, top first; each brings what
-- is inside it within 5 seconds of its own time, but from Trash only the Node that was asked for does.
-- An item inside comes back only through Nodes that come back or are not in the state. Nothing comes back
-- live under a Node in the other state: an item inside that would stays as it is, and one of the Nodes
-- above or the item itself is refused.
--
-- From the Archive the topmost Node goes to Home when its parent is in the Archive or in Trash; every Node
-- below it then gets its new level. Each written row gets version + 1 once. An item that is in the other
-- state too keeps its cell, and so does a Scratch under the Inbox; the others are placed one after another,
-- Nodes before Bits, from the top down, by row then column. The parent of each Node that was brought back
-- by itself, and of the Bit, gets mtime, but not the one that a Node left for Home.
--
-- Returns {"nodes": [ids], "bits": [ids]} of the rows written or touched, or {"rejection": code} with
-- nothing written: parent_inactive or grid_full.
create or replace function internal.restore_tree(p_user uuid, p_root uuid, p_deleted boolean, p_reserved jsonb, p_now bigint, p_bit uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_up uuid[] := p_root || internal.ancestor_ids(p_user, p_root);
  v_list uuid[];
  v_times bigint[];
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
begin
  -- The Nodes that come back, top first, and their times. None when the Bit's project is not in the state.
  select coalesce(array_agg(n.id order by u.ord desc), '{}'), array_agg(n.state order by u.ord desc)
    into v_list, v_times
    from unnest(v_up[1 : array_position(v_up, internal.top_in_state(p_user, p_root, p_deleted))]) with ordinality u(id, ord)
    join (select id, case when p_deleted then deleted_at else archived_at end as state from app.nodes where user_id = p_user) n
      on n.id = u.id
   where n.state is not null;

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
        elsif abs(v_rec.state - v_times[v_i]) <= 5000 and (v_rec.other is not null or v_rec.above_other is null) then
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
           and abs((case when p_deleted then b.deleted_at else b.archived_at end) - v_times[v_i]) <= 5000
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

    update app.nodes set mtime = p_now where user_id = p_user and id = any (v_touch);
  exception when sqlstate 'GR001' then
    return jsonb_build_object('rejection', 'grid_full');
  end;

  return jsonb_build_object('nodes', to_jsonb(v_nodes || v_touch), 'bits', to_jsonb(v_bits));
end
$function$;

-- ---------------------------------------------------------------------------------------------
-- The client functions. restore_node() stays as it is.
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
  return internal.envelope('applied', jsonb_build_object('id', p_id),
    internal.changes(
      internal.node_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'nodes'))),
      internal.bit_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'bits')))));
end
$function$;

create or replace function public.unarchive_bit(p_id uuid, p_reserved_cells jsonb DEFAULT '[]'::jsonb)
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

  v_parent := internal.lock_restore(v_user, null, false, p_id);
  select * into v_bit from app.bits where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_bit.deleted_at is not null then
    return internal.envelope('rejected', null, internal.changes('[]', internal.bit_rows(v_user, array[p_id])),
                             jsonb_build_object('code', 'invalid_target'));
  end if;
  if v_bit.archived_at is null then
    return internal.envelope('applied', jsonb_build_object('id', p_id),
                             internal.changes('[]', internal.bit_rows(v_user, array[p_id])));
  end if;

  v_out := internal.restore_tree(v_user, v_parent, false, p_reserved_cells, v_now, p_id);
  if v_out ? 'rejection' then
    return internal.envelope('rejected', null, internal.changes('[]', internal.bit_rows(v_user, array[p_id])),
                             jsonb_build_object('code', v_out ->> 'rejection'));
  end if;
  return internal.envelope('applied', jsonb_build_object('id', p_id),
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
  return internal.envelope('applied', jsonb_build_object('id', p_id),
    internal.changes(
      internal.node_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'nodes'))),
      internal.bit_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'bits')))));
end
$function$;

revoke create on schema internal from griddo_writer;
