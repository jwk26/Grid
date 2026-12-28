-- Task 320: the Undo of a project's move to Trash (SCHEMA Hook 5, "The Undo of a move"; SPEC Move to Trash
-- and Undo; user, 2026-12-27).
--
-- A restore of something inside a project brings that project back alone (20261055000000), and
-- restore_node() of a live project writes nothing, so the project's own Undo would leave the rest of its
-- move in Trash. public.undo_trash_node() is called with the project and the time of the move, and brings
-- back what is left of it, or nothing when a Grid is full. The restore itself stays in one place:
-- internal.restore_tree() gets one argument more. Its old form is dropped; its callers pass the arguments
-- that they passed before, and the default keeps their rule.
--
-- SQL function checklist (PLANNING_STANDARD §6, S38): (1) the client function in `public`, the helper in
-- `internal`; (2) the client function `security definer`, both owned by griddo_writer; (3) empty
-- search_path; (4) EXECUTE for authenticated alone on the client function, for griddo_writer alone on the
-- helper; (5) internal.lock_restore() before the checks, as restore_node(): Home's Grid is among its locks;
-- (6) `changes` holds every row written, and the project's row also when nothing is; (7) nothing is created;
-- (8) tests in supabase/tests/: undo-trash.db.test.ts, archive-stays (the made-up trees), restores-races.

grant create on schema internal to griddo_writer;
grant create on schema public to griddo_writer;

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
-- p_moved_at is given for the Undo of a move to Trash alone (public.undo_trash_node): the time of that
-- move. p_root then brings back what went to Trash at that time or within the 5 seconds before it, also when
-- it is not in Trash itself any more, and every Node that gets something back and did not come back itself
-- gets mtime.
--
-- Returns {"nodes": [ids], "bits": [ids]} of the rows written or touched, or {"rejection": code} with
-- nothing written: parent_inactive or grid_full.
drop function internal.restore_tree(uuid, uuid, boolean, jsonb, bigint, uuid);
create function internal.restore_tree(p_user uuid, p_root uuid, p_deleted boolean, p_reserved jsonb, p_now bigint, p_bit uuid DEFAULT NULL::uuid, p_moved_at bigint DEFAULT NULL::bigint)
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

  return jsonb_build_object('nodes', to_jsonb(v_nodes || v_touch), 'bits', to_jsonb(v_bits));
end
$function$;
alter function internal.restore_tree(uuid, uuid, boolean, jsonb, bigint, uuid, bigint) owner to griddo_writer;
revoke all on function internal.restore_tree(uuid, uuid, boolean, jsonb, bigint, uuid, bigint) from public;
grant execute on function internal.restore_tree(uuid, uuid, boolean, jsonb, bigint, uuid, bigint) to griddo_writer;

-- ---------------------------------------------------------------------------------------------
-- undo_trash_node(p_id, p_deleted_at): p_deleted_at is the `deleted_at` that the move gave the project.
-- A project that was sent to Trash again later stays there, and is `applied` with no write.
create function public.undo_trash_node(p_id uuid, p_deleted_at bigint) returns jsonb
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
  if p_deleted_at is null or p_deleted_at < 0 then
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
  if v_node.system_role is not null then
    return internal.envelope('rejected', null, internal.changes(internal.node_rows(v_user, array[p_id])),
                             jsonb_build_object('code', 'invalid_target'));
  end if;

  perform internal.lock_restore(v_user, p_id, true);
  select * into v_node from app.nodes where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_node.deleted_at is not null and v_node.deleted_at not between p_deleted_at - 5000 and p_deleted_at then
    return internal.envelope('applied', jsonb_build_object('id', p_id),
                             internal.changes(internal.node_rows(v_user, array[p_id])));
  end if;

  v_out := internal.restore_tree(v_user, p_id, true, '[]', v_now, null, p_deleted_at);
  if v_out ? 'rejection' then
    return internal.envelope('rejected', null, internal.changes(internal.node_rows(v_user, array[p_id])),
                             jsonb_build_object('code', v_out ->> 'rejection'));
  end if;
  return internal.envelope('applied', jsonb_build_object('id', p_id),
    internal.changes(
      internal.node_rows(v_user, p_id || array(select value::uuid from jsonb_array_elements_text(v_out -> 'nodes'))),
      internal.bit_rows(v_user, array(select value::uuid from jsonb_array_elements_text(v_out -> 'bits')))));
end
$$;
alter function public.undo_trash_node(uuid, bigint) owner to griddo_writer;
revoke all on function public.undo_trash_node(uuid, bigint) from public, anon, service_role;
grant execute on function public.undo_trash_node(uuid, bigint) to authenticated;

revoke create on schema internal from griddo_writer;
revoke create on schema public from griddo_writer;
