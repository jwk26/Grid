-- Task 336: the Undo of an archive (SCHEMA Hook 11, "The Undo of an archive", Result envelope, Locks; real-use
-- DECISION "Visual stage bundle 8"; user, 2026-12-31 and 2027-01-01).
--
--   * public.undo_archive_node() brings a Node back with every archived Node above it, each with the members of its
--     own window. unarchive_node() leaves an archived Node above one that was archived on its own where it is, and
--     sends the lower one to Home.
--   * internal.top_in_state() and internal.lock_restore() get one argument more, p_through: the walk up goes
--     through Nodes archived on their own too. Without it both keep their rule.
--   * internal.restore_tree() tells which Node went to Home, and whether the full Grid of a `grid_full` is Home.
--     unarchive_node() and undo_archive_node() hand the second on as `rejection.home`.
--
-- The changed bodies were generated from the live definitions (pg_get_functiondef) after a reset. No public
-- function gets another name or argument, and the added key changes nothing for the code that is deployed.
--
-- SQL function checklist (PLANNING_STANDARD §6, S38): (1) the client function in `public`, the helpers in
-- `internal`; (2) owned by griddo_writer, the client functions `security definer`; (3) empty search_path;
-- (4) EXECUTE for authenticated alone on the client functions, for griddo_writer alone on the helpers;
-- (5) the locks of a restore of the topmost Node that comes back, in internal.lock_restore(): the Grids of its tree
-- in key order, Home's among them, then its Nodes with those above by id, then its Bits, before the checks;
-- (6) `changes` holds every row written; (7) nothing is created; (8) tests in supabase/tests/: undo-archive,
-- restores-races and archive-stays (the made-up trees).

grant create on schema internal to griddo_writer;
grant create on schema public to griddo_writer;

-- ---------------------------------------------------------------------------------------------
-- How far up a restore of p_node goes (Hooks 5 and 11): p_node itself, or the topmost Node that comes back with
-- it. The walk goes on only from a Node that is itself in the state. From Trash it goes on to a parent in Trash,
-- from the Archive to a parent that is not in Trash, and never above one archived on its own. With p_through,
-- for the Undo of an archive, it goes on to every archived parent that is not in Trash.
drop function internal.top_in_state(uuid, uuid, boolean);
create function internal.top_in_state(p_user uuid, p_node uuid, p_deleted boolean, p_through boolean default false)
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
              or (case when p_through then v_up.archived_at is null
                       else internal.archived_on_its_own(v_n.archived_at, v_up.archived_at) end);
    v_n := v_up;
  end loop;
  return coalesce(v_n.id, p_node);
end
$function$;

-- Locks what a restore of p_node writes: the tree of the topmost Node that comes back (its subtree, its
-- ancestors, the Grids and the Bits). For a Bit (p_bit), p_node is null and the Bit's own project is taken.
-- Returns the Node that the locks were taken for, null when the Bit is gone. p_through as above.
--
-- A try is settled when that Node and that project are the same under the locks and the rows that the lock
-- statement returned hold the whole set (internal.lock_tree() has the reason). Otherwise the block is rolled
-- back by a private SQLSTATE, which lets its locks go before the next try. All of it in one block: a call
-- that waits already for a row of a block inside, once that block has ended well, waits for the whole
-- transaction, also when the block around it is rolled back.
drop function internal.lock_restore(uuid, uuid, boolean, uuid);
create function internal.lock_restore(p_user uuid, p_node uuid, p_deleted boolean, p_bit uuid default null, p_through boolean default false)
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
      v_top := internal.top_in_state(p_user, v_node, p_deleted, p_through);
      v_set := internal.subtree_ids(p_user, v_top) || internal.ancestor_ids(p_user, v_top);
      perform internal.lock_grids_of(p_user, v_set);
      select coalesce(array_agg(id), '{}') into v_locked from (
        select n.id from app.nodes n where n.user_id = p_user and n.id = any (v_set) order by n.id for update
      ) locked;
      v_settled := internal.top_in_state(p_user, v_node, p_deleted, p_through) = v_top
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

-- ---------------------------------------------------------------------------------------------
-- The body is that of Task 335, but for the walk and the Bits of an archive that is undone (p_moved_at with
-- p_deleted false, as the Undo of a move to Trash gives it with true) and the two added keys.
create or replace function internal.restore_tree(p_user uuid, p_root uuid, p_deleted boolean, p_reserved jsonb, p_now bigint, p_bit uuid DEFAULT NULL::uuid, p_moved_at bigint DEFAULT NULL::bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  -- An archive is undone: a time of it is given, and the state is the Archive.
  v_undo_archive boolean := not p_deleted and p_moved_at is not null;
  v_full_home boolean := false;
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
    from unnest(v_up[1 : array_position(v_up, internal.top_in_state(p_user, p_root, p_deleted, v_undo_archive))]) with ordinality u(id, ord)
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
            v_full_home := v_to_home or v_rec.parent_id is null;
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
           -- None may stay in the Archive under a live Node when an archive is undone (Hook 11).
           and (case when v_undo_archive then b.archived_at is not null
                     else (case when p_deleted then b.deleted_at else b.archived_at end) between v_from and v_to end)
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

    -- Of an archive that is undone every Node that something comes back into is there already.
    if p_moved_at is not null and not v_undo_archive then
      v_touch := v_touch || array(
        select above.id from app.nodes above
         where above.user_id = p_user and above.id <> all (v_nodes || v_touch)
           and (exists (select 1 from app.nodes n where n.user_id = p_user and n.parent_id = above.id and n.id = any (v_nodes))
                or exists (select 1 from app.bits b where b.user_id = p_user and b.parent_id = above.id and b.id = any (v_bits))));
    end if;
    update app.nodes set mtime = p_now where user_id = p_user and id = any (v_touch);
  exception when sqlstate 'GR001' then
    return jsonb_build_object('rejection', 'grid_full', 'home', v_full_home);
  end;

  return jsonb_build_object('nodes', to_jsonb(v_nodes || v_touch), 'bits', to_jsonb(v_bits), 'went_home', case when v_home then v_list[1] end,
    'undo', jsonb_build_object('state', case when p_deleted then 'trash' else 'archive' end,
                               'id', case when p_deleted then coalesce(p_bit, p_root) else v_list[1] end,
                               'nodes', to_jsonb(v_was_nodes), 'bits', v_was_bits));
end
$function$;

-- The rejection of a restore from the Archive: with `grid_full`, `home` when the full Grid is Home.
create function internal.restore_rejection(p_out jsonb) returns jsonb
  language sql immutable security invoker set search_path = ''
  as $$
    select jsonb_build_object('code', p_out ->> 'rejection')
           || case when p_out -> 'home' = 'true'::jsonb then jsonb_build_object('home', true) else '{}'::jsonb end
  $$;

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
                             internal.restore_rejection(v_out));
  end if;
  return internal.envelope('applied', jsonb_build_object('id', p_id, 'undo', v_out -> 'undo'),
    internal.changes(
      internal.node_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'nodes'))),
      internal.bit_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'bits')))));
end
$function$;

-- ---------------------------------------------------------------------------------------------
-- undo_archive_node(p_id, p_archived_at): p_archived_at is the `archived_at` that the archive gave the Node. One
-- that is live, or was archived again later, is `applied` with no write.
create function public.undo_archive_node(p_id uuid, p_archived_at bigint) returns jsonb
  language plpgsql volatile security definer set search_path = ''
  as $$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_node app.nodes;
  v_out jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_archived_at is null or p_archived_at < 0 then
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

  perform internal.lock_restore(v_user, p_id, false, p_through => true);
  select * into v_node from app.nodes where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_node.deleted_at is not null then
    return internal.envelope('rejected', null, internal.changes(internal.node_rows(v_user, array[p_id])),
                             jsonb_build_object('code', 'invalid_target'));
  end if;
  if v_node.archived_at is null or v_node.archived_at not between p_archived_at - 5000 and p_archived_at then
    return internal.envelope('applied', jsonb_build_object('id', p_id, 'went_home', null),
                             internal.changes(internal.node_rows(v_user, array[p_id])));
  end if;

  v_out := internal.restore_tree(v_user, p_id, false, '[]', v_now, null, p_archived_at);
  if v_out ? 'rejection' then
    return internal.envelope('rejected', null, internal.changes(internal.node_rows(v_user, array[p_id])),
                             internal.restore_rejection(v_out));
  end if;
  return internal.envelope('applied', jsonb_build_object('id', p_id, 'went_home', v_out -> 'went_home'),
    internal.changes(
      internal.node_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'nodes'))),
      internal.bit_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'bits')))));
end
$$;

alter function internal.top_in_state(uuid, uuid, boolean, boolean) owner to griddo_writer;
alter function internal.lock_restore(uuid, uuid, boolean, uuid, boolean) owner to griddo_writer;
alter function internal.restore_rejection(jsonb) owner to griddo_writer;
alter function public.undo_archive_node(uuid, bigint) owner to griddo_writer;
revoke all on function internal.top_in_state(uuid, uuid, boolean, boolean) from public;
revoke all on function internal.lock_restore(uuid, uuid, boolean, uuid, boolean) from public;
revoke all on function internal.restore_rejection(jsonb) from public;
revoke all on function public.undo_archive_node(uuid, bigint) from public, anon, service_role;
grant execute on function internal.top_in_state(uuid, uuid, boolean, boolean) to griddo_writer;
grant execute on function internal.lock_restore(uuid, uuid, boolean, uuid, boolean) to griddo_writer;
grant execute on function internal.restore_rejection(jsonb) to griddo_writer;
grant execute on function public.undo_archive_node(uuid, bigint) to authenticated;

revoke create on schema internal from griddo_writer;
revoke create on schema public from griddo_writer;
