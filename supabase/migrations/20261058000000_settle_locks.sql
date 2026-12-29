-- Task 331: the last functions that settle their locks again let the first ones go before they do (SCHEMA
-- Locks, Order; Phase 56 mi-1, Phase 63 mi-1; real-use DECISION "Visual stage bundle 6").
--
--   * internal.lock_bit_and_node(), which every Chunk write but the reorder, a Bit's trash, archive and
--     permanent delete and most Inbox commands lock with, and promote_bit_to_node() kept the locks of a try
--     that did not settle, so the next one took its rows out of the id order and could meet another call in a
--     deadlock. Each try is now one block that is rolled back by a private SQLSTATE; after three, 40001.
--   * A move by update_node() did the same, and read the project that the Node leaves once, before it waited, so
--     it could write one that it had not locked. It now settles in the loop that a call with p_pull has. A
--     plain field edit locks its row once more when a restore has replaced it (Phase 71 mi-2).
--   * internal.pull_node_set(), which a move now reads its Nodes with, worked its lists out again for every Node
--     of the account (47 ms at 500 Nodes). It reads them once; its answer is the same.
--   * They take the ids that their lock statements return: a row that restore_account() deleted and inserted
--     again while the call waited is not locked by the wait, and gives another try.
--
-- The bodies were generated from the live definitions (pg_get_functiondef) after a reset. No name, argument or
-- result shape changes, so deployed code calls as before; `create or replace` keeps the owners and the grants.
--
-- SQL function checklist (PLANNING_STANDARD §6, S38): (1) the client functions in `public`, the helper in
-- `internal`; (2) owned by griddo_writer, the client functions `security definer`; (3) empty search_path;
-- (4) EXECUTE unchanged; (5) the Grid, then the Nodes by id, then the Bits (and for a
-- pull the Chunks) by id, taken before the checks; (6) and
-- (7) as before; (8) tests in supabase/tests/lock-settling.db.test.ts, beside the present suites of each caller.

create or replace function internal.lock_bit_and_node(p_user uuid, p_bit uuid)
 RETURNS app.bits
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_node uuid;
  v_locked uuid;
  v_bit app.bits;
  v_settled boolean := false;
  v_attempt integer;
begin
  for v_attempt in 1 .. 3 loop
    begin
      select parent_id into v_node from app.bits where id = p_bit and user_id = p_user;
      if not found then
        return null;
      end if;
      select id into v_locked from app.nodes where id = v_node and user_id = p_user for update;
      if found then
        select * into v_bit from app.bits where id = p_bit and user_id = p_user for update;
        if not found then
          return null;
        end if;
        v_settled := v_bit.parent_id = v_locked;
      end if;
      if not v_settled then
        raise exception 'the lock set is not settled' using errcode = 'GDSET';
      end if;
    exception when sqlstate 'GDSET' then
      null;
    end;
    exit when v_settled;
  end loop;
  if not v_settled then
    raise exception 'could not settle the lock set of Bit %', p_bit using errcode = '40001';
  end if;
  return v_bit;
end
$function$;

create or replace function public.promote_bit_to_node(p_id uuid, p_reserved_cells jsonb DEFAULT '[]'::jsonb)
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
  v_parent_id uuid;
  v_locked uuid;
  v_settled boolean := false;
  v_attempt integer;
  v_chunks integer;
  v_limit integer;
  v_node_id uuid := gen_random_uuid();
  v_chunk record;
  v_cx integer;
  v_cy integer;
  v_new_node jsonb;
  v_new_bits jsonb := '[]';
  v_chunk_ids uuid[];
  v_par jsonb;
  v_changes jsonb;
  v_b jsonb;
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

  -- The Grid lock first, then the parent Node and the Bit, all in one block, which is rolled back when the
  -- Bit moved meanwhile or its Node was replaced (restore_account). Not internal.lock_bit_and_node(): a call
  -- that waits for a row of its block, which has ended well, would go on waiting for the whole transaction.
  for v_attempt in 1 .. 3 loop
    begin
      select parent_id into v_parent_id from app.bits where id = p_id and user_id = v_user;
      if not found then
        return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
      end if;
      perform internal.lock_grid(v_user, v_parent_id);
      select id into v_locked from app.nodes where id = v_parent_id and user_id = v_user for update;
      if found then
        select * into v_bit from app.bits where id = p_id and user_id = v_user for update;
        if not found then
          return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
        end if;
        v_settled := v_bit.parent_id = v_locked;
      end if;
      if not v_settled then
        raise exception 'the lock set is not settled' using errcode = 'GDSET';
      end if;
    exception when sqlstate 'GDSET' then
      null;
    end;
    exit when v_settled;
  end loop;
  if not v_settled then
    raise exception 'could not settle the lock set of Bit %', p_id using errcode = '40001';
  end if;
  select * into v_parent from app.nodes where id = v_bit.parent_id and user_id = v_user;
  v_b := internal.changes('[]', internal.bit_rows(v_user, array[p_id]));

  -- A Scratch Bit (parent: the Inbox) is never promoted, whatever it holds.
  if v_parent.system_role = 'inbox' or v_parent.system_role = 'archive_view'
     or v_bit.deleted_at is not null or v_bit.archived_at is not null
     or v_parent.level + 1 > 2 then
    return internal.envelope('rejected', null, v_b, jsonb_build_object('code', 'invalid_target'));
  end if;
  if v_parent.deleted_at is not null or v_parent.archived_at is not null then
    return internal.envelope('rejected', null, v_b, jsonb_build_object('code', 'parent_inactive'));
  end if;

  select count(*) into v_chunks from app.chunks where user_id = v_user and parent_id = p_id;
  v_limit := internal.limit_reached(v_user, 'nodes', 1);
  if v_limit is not null then
    return internal.envelope('rejected', null, v_b,
                             jsonb_build_object('code', 'account_limit', 'table', 'nodes', 'limit', v_limit));
  end if;
  v_limit := internal.limit_reached(v_user, 'bits', v_chunks - 1);
  if v_limit is not null then
    return internal.envelope('rejected', null, v_b,
                             jsonb_build_object('code', 'account_limit', 'table', 'bits', 'limit', v_limit));
  end if;

  begin
    insert into app.nodes (id, user_id, title, color, icon, deadline, deadline_all_day, mtime, created_at, version,
                           parent_id, level, x, y, past_deadline_dismissed)
    values (v_node_id, v_user, v_bit.title, 'hsl(221, 83%, 53%)', 'Cells', v_bit.deadline, v_bit.deadline_all_day,
            v_now, v_now, 1, v_bit.parent_id, v_parent.level + 1, v_bit.x, v_bit.y, false)
    returning to_jsonb(app.nodes.*) into v_new_node;

    for v_chunk in
      select c.* from app.chunks c where c.user_id = v_user and c.parent_id = p_id order by c."order", c.id for update
    loop
      select f.x, f.y into v_cx, v_cy from internal.pick_free_cell(v_user, v_node_id, p_reserved_cells) f;
      if not found then
        raise exception 'grid_full' using errcode = 'GR001';
      end if;
      insert into app.bits (id, user_id, title, description, icon, deadline, deadline_all_day, priority, status,
                            mtime, created_at, version, parent_id, x, y, past_deadline_dismissed)
      values (gen_random_uuid(), v_user, v_chunk.title, v_chunk.description, v_bit.icon, v_chunk.time,
              v_chunk.time_all_day, null, case when v_chunk.status = 'complete' then 'complete' else 'active' end,
              v_now, v_now, 1, v_node_id, v_cx, v_cy, false);
      v_chunk_ids := coalesce(v_chunk_ids, '{}') || v_chunk.id;
    end loop;
  exception when sqlstate 'GR001' then
    return internal.envelope('rejected', null, v_b, jsonb_build_object('code', 'grid_full'));
  end;

  select coalesce(jsonb_agg(to_jsonb(b) order by b.id), '[]'::jsonb) into v_new_bits
    from app.bits b where b.user_id = v_user and b.parent_id = v_node_id;
  delete from app.chunks where user_id = v_user and parent_id = p_id;
  delete from app.bits where id = p_id and user_id = v_user;
  update app.nodes set mtime = v_now where id = v_parent.id and user_id = v_user
  returning to_jsonb(app.nodes.*) into v_par;

  v_changes := internal.changes(jsonb_build_array(v_new_node, v_par), v_new_bits);
  v_changes := jsonb_set(v_changes, '{bits}',
    coalesce(v_changes -> 'bits', jsonb_build_object('upserted', '[]'::jsonb))
      || jsonb_build_object('deleted', jsonb_build_array(p_id)));
  if coalesce(array_length(v_chunk_ids, 1), 0) > 0 then
    v_changes := jsonb_set(v_changes, '{chunks}',
      jsonb_build_object('upserted', '[]'::jsonb, 'deleted', to_jsonb(v_chunk_ids)));
  end if;
  return internal.envelope('applied', jsonb_build_object('id', v_node_id), v_changes);
end
$function$;

-- The inner select is read once; without it the lists are worked out for every Node of the account.
create or replace function internal.pull_node_set(p_user uuid, p_node uuid, p_with_parent boolean, p_position boolean, p_target uuid)
 RETURNS uuid[]
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
    select coalesce(array_agg(n.id), '{}') from app.nodes n
     where n.user_id = p_user and n.id = any ((select
       internal.subtree_ids(p_user, p_node)
       || case when p_with_parent or p_position
            then array(select i.parent_id from app.nodes i where i.id = p_node and i.user_id = p_user) else '{}'::uuid[] end
       || case when p_position then internal.ancestor_ids(p_user, p_target) || p_target else '{}'::uuid[] end
     )::uuid[])
$function$;

create or replace function public.update_node(p_id uuid, p_changes jsonb, p_reserved_cells jsonb DEFAULT '[]'::jsonb, p_extend_parent boolean DEFAULT NULL::boolean, p_pull jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_allowed constant text[] := array[
    'title', 'color', 'icon', 'deadline', 'deadline_all_day', 'parent_id', 'x', 'y',
    'hidden_from_grid', 'past_deadline_dismissed'
  ];
  v_key text;
  v_old app.nodes;
  v_new app.nodes;
  v_rec app.nodes;
  v_parent app.nodes;
  v_locked_parent uuid;
  v_target uuid;
  v_ids uuid[];
  v_ids_locked uuid[];
  v_attempt integer;
  v_cur uuid;
  v_wanted integer;
  v_locked integer;
  v_settled boolean := false;
  v_position boolean;
  v_extended boolean := false;
  v_touch_ids uuid[];
  v_touches boolean;
  v_showing boolean;
  v_depth integer;
  v_in_subtree boolean;
  v_level integer;
  v_delta integer;
  v_rows jsonb;
  v_part jsonb;
  v_pulls boolean;
  v_with_parent boolean;
  v_written record;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_changes is null or jsonb_typeof(p_changes) <> 'object' then
    raise exception 'p_changes must be a JSON object' using errcode = '22023';
  end if;
  for v_key in select jsonb_object_keys(p_changes) loop
    if v_key <> all (v_allowed) then
      raise exception 'update_node does not accept the key %', v_key using errcode = '22023';
    end if;
  end loop;
  if not internal.valid_reserved_cells(p_reserved_cells)
     or not internal.valid_pull(p_pull, array['nodes', 'bits', 'chunks']) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'invalid_input'));
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

  v_pulls := exists (select 1 from internal.pull_entries(p_pull));

  select * into v_old from app.nodes where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;

  -- The Grid the Node ends up in: the Grid advisory lock first, then the row locks (S30).
  v_target := case when p_changes ? 'parent_id' then (p_changes ->> 'parent_id')::uuid else v_old.parent_id end;
  v_locked_parent := v_target;
  v_position := p_changes ?| array['parent_id', 'x', 'y', 'hidden_from_grid'];
  if v_position then
    perform internal.lock_grid(v_user, v_target);
  end if;

  -- A call without a position key (a field edit) locks only its own row; it never depends on the
  -- Node's place in the tree, so it waits for a concurrent move and then applies on top of it.
  -- A position call locks, in one statement ordered by id: the Node with every Node inside, the project
  -- it is in, and the target with every Node above it. A call that pulls locks everything it may write:
  -- the Node with every Node inside (and what a position needs, when it has one too, or the parent with
  -- p_extend_parent and a deadline key) in the same way, then
  -- the Bits, then the Chunks. The Nodes are read at each try, the Node's present project among them, and the
  -- set is settled only when, read again under the locks, it is within the ids that the statement returned:
  -- it may have grown meanwhile, and a row deleted and inserted again (restore_account) is not locked by the
  -- wait. Otherwise the block is rolled back by a private SQLSTATE, which lets its row locks go, before the
  -- next try: taking a new row while holding the first ones would leave the id order.
  -- A field edit with p_extend_parent and a deadline key also locks the parent, whose deadline it
  -- judges and may write: both rows in one statement ordered by id, settled in the same way.
  if v_pulls or v_position then
    v_with_parent := p_extend_parent is not null and p_changes ?| array['deadline', 'deadline_all_day'];
    for v_attempt in 1 .. 3 loop
      begin
        -- A cell belongs to the Grid that is locked: once the Node has left it, there is nothing to wait for.
        if v_position and not (p_changes ? 'parent_id') and exists (
          select 1 from app.nodes where id = p_id and user_id = v_user and parent_id is distinct from v_locked_parent
        ) then
          raise exception 'update_node: the Node moved while the call waited' using errcode = '40001';
        end if;
        v_ids := internal.pull_node_set(v_user, p_id, v_with_parent, v_position, v_target);
        select coalesce(array_agg(id), '{}') into v_ids_locked from (
          select n.id from app.nodes n where n.user_id = v_user and n.id = any (v_ids) order by n.id for update
        ) locked;
        if not exists (select 1 from app.nodes where id = p_id and user_id = v_user) then
          return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
        end if;
        v_settled := internal.pull_node_set(v_user, p_id, v_with_parent, v_position, v_target) <@ v_ids_locked
                     and (not v_pulls or internal.lock_pulled(v_user, p_id, null, p_pull));
        if not v_settled then
          raise exception 'the lock set is not settled' using errcode = 'GDSET';
        end if;
      exception when sqlstate 'GDSET' then
        null;
      end;
      exit when v_settled;
    end loop;
    if not v_settled then
      raise exception 'update_node could not settle its lock set' using errcode = '40001';
    end if;
  elsif p_extend_parent is not null and p_changes ?| array['deadline', 'deadline_all_day'] then
    for v_attempt in 1 .. 3 loop
      begin
        v_cur := v_old.parent_id;
        v_wanted := case when v_cur is null then 1 else 2 end;
        select count(*) into v_locked from (
          select n.id from app.nodes n where n.user_id = v_user and n.id in (p_id, v_cur) order by n.id for update
        ) locked;
        select * into v_old from app.nodes where id = p_id and user_id = v_user;
        if not found then
          return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
        end if;
        v_settled := v_locked = v_wanted and v_old.parent_id is not distinct from v_cur;
        if not v_settled then
          raise exception 'the lock set is not settled' using errcode = 'GDSET';
        end if;
      exception when sqlstate 'GDSET' then
        null;
      end;
      exit when v_settled;
    end loop;
    if not v_settled then
      raise exception 'update_node could not settle its lock set' using errcode = '40001';
    end if;
  else
    -- Twice when the first finds no row: restore_account() can have replaced it, and then nothing is held yet.
    perform 1 from app.nodes where id = p_id and user_id = v_user for update;
    if not found then
      perform 1 from app.nodes where id = p_id and user_id = v_user for update;
    end if;
  end if;

  -- Everything below reads the locked rows.
  select * into v_old from app.nodes where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_position and not (p_changes ? 'parent_id') and v_old.parent_id is distinct from v_locked_parent then
    raise exception 'update_node: the Node moved while the call waited' using errcode = '40001';
  end if;

  v_rec := jsonb_populate_record(null::app.nodes, p_changes);
  v_new := v_old;
  if p_changes ? 'title' then v_new.title := v_rec.title; end if;
  if p_changes ? 'color' then v_new.color := v_rec.color; end if;
  if p_changes ? 'icon' then v_new.icon := v_rec.icon; end if;
  if p_changes ? 'deadline' then v_new.deadline := v_rec.deadline; end if;
  if p_changes ? 'deadline_all_day' then v_new.deadline_all_day := v_rec.deadline_all_day; end if;
  if p_changes ? 'parent_id' then v_new.parent_id := v_rec.parent_id; end if;
  if p_changes ? 'x' then v_new.x := v_rec.x; end if;
  if p_changes ? 'y' then v_new.y := v_rec.y; end if;
  if p_changes ? 'hidden_from_grid' then v_new.hidden_from_grid := v_rec.hidden_from_grid; end if;
  if p_changes ? 'past_deadline_dismissed' then v_new.past_deadline_dismissed := v_rec.past_deadline_dismissed; end if;

  -- Showing a hidden system Node ignores x and y and picks the first free L0 cell.
  v_showing := v_old.system_role is not null and v_old.hidden_from_grid
               and p_changes ? 'hidden_from_grid' and v_new.hidden_from_grid is false;
  if v_showing then
    v_new.x := v_old.x;
    v_new.y := v_old.y;
  end if;

  if internal.pull_misfits(p_pull, v_new.deadline, v_new.deadline_all_day) then
    return internal.envelope('rejected', null, internal.changes(jsonb_build_array(to_jsonb(v_old))),
                             jsonb_build_object('code', 'invalid_input'));
  end if;

  -- A call that pulls always writes the Node itself, also when another tab already gave it this
  -- deadline (SCHEMA Hook 2, "What is written").
  if not v_pulls and v_new.title is not distinct from v_old.title and v_new.color is not distinct from v_old.color
     and v_new.icon is not distinct from v_old.icon and v_new.deadline is not distinct from v_old.deadline
     and v_new.deadline_all_day is not distinct from v_old.deadline_all_day
     and v_new.parent_id is not distinct from v_old.parent_id
     and v_new.x is not distinct from v_old.x and v_new.y is not distinct from v_old.y
     and v_new.hidden_from_grid is not distinct from v_old.hidden_from_grid
     and v_new.past_deadline_dismissed is not distinct from v_old.past_deadline_dismissed then
    return internal.envelope('applied');
  end if;

  v_rows := jsonb_build_array(to_jsonb(v_old));

  if v_new.hidden_from_grid and v_old.system_role is null then
    return internal.envelope('rejected', null, jsonb_build_object('nodes', jsonb_build_object('upserted', v_rows, 'deleted', '[]'::jsonb)),
                             jsonb_build_object('code', 'invalid_target'));
  end if;

  v_level := v_old.level;
  if v_new.parent_id is distinct from v_old.parent_id then
    if v_new.parent_id is not null then
      select * into v_parent from app.nodes where id = v_new.parent_id and user_id = v_user;
      if not found then
        return internal.envelope('rejected', null, jsonb_build_object('nodes', jsonb_build_object('upserted', v_rows, 'deleted', '[]'::jsonb)),
                                 jsonb_build_object('code', 'not_found'));
      end if;
      if v_parent.id <> v_old.id then
        v_rows := v_rows || jsonb_build_array(to_jsonb(v_parent));
      end if;
    end if;
    with recursive sub(id, depth) as (
      select id, 0 from app.nodes where id = p_id and user_id = v_user
      union all
      select n.id, sub.depth + 1 from app.nodes n join sub on n.parent_id = sub.id where n.user_id = v_user
    )
    select max(depth), coalesce(bool_or(id = v_new.parent_id), false) into v_depth, v_in_subtree from sub;
    v_level := case when v_new.parent_id is null then 0 else v_parent.level + 1 end;
    if v_old.system_role is not null or v_in_subtree or v_parent.system_role is not null or v_level + v_depth > 2 then
      return internal.envelope('rejected', null, jsonb_build_object('nodes', jsonb_build_object('upserted', v_rows, 'deleted', '[]'::jsonb)),
                               jsonb_build_object('code', 'invalid_target'));
    end if;
    if v_parent.id is not null and (v_parent.deleted_at is not null or v_parent.archived_at is not null) then
      return internal.envelope('rejected', null, jsonb_build_object('nodes', jsonb_build_object('upserted', v_rows, 'deleted', '[]'::jsonb)),
                               jsonb_build_object('code', 'parent_inactive'));
    end if;
  end if;

  if v_showing then
    select f.x, f.y into v_new.x, v_new.y from internal.pick_free_cell(v_user, null, p_reserved_cells) f;
    if not found then
      return internal.envelope('rejected', null, jsonb_build_object('nodes', jsonb_build_object('upserted', v_rows, 'deleted', '[]'::jsonb)),
                               jsonb_build_object('code', 'grid_full'));
    end if;
  elsif (v_new.parent_id is distinct from v_old.parent_id or v_new.x <> v_old.x or v_new.y <> v_old.y)
        and not (v_new.parent_id is null and v_new.hidden_from_grid) then
    if exists (
         select 1 from app.nodes n
          where n.user_id = v_user and n.id <> v_old.id and n.parent_id is not distinct from v_new.parent_id
            and n.x = v_new.x and n.y = v_new.y and n.deleted_at is null and n.archived_at is null
            and (v_new.parent_id is not null or not n.hidden_from_grid)
       ) or (v_new.parent_id is not null and exists (
         select 1 from app.bits b
          where b.user_id = v_user and b.parent_id = v_new.parent_id
            and b.x = v_new.x and b.y = v_new.y and b.deleted_at is null and b.archived_at is null
       )) then
      return internal.envelope('rejected', null, jsonb_build_object('nodes', jsonb_build_object('upserted', v_rows, 'deleted', '[]'::jsonb)),
                               jsonb_build_object('code', 'cell_taken'));
    end if;
  end if;

  -- Hook 2, only when the caller asks (null: the parent's deadline is not looked at). Values are
  -- compared, not keys, so a Node already past its parent can still be edited.
  if p_extend_parent is not null and v_new.parent_id is not null and v_new.deadline is not null
     and (v_new.deadline is distinct from v_old.deadline or v_new.deadline_all_day is distinct from v_old.deadline_all_day
          or v_new.parent_id is distinct from v_old.parent_id) then
    select * into v_parent from app.nodes where id = v_new.parent_id and user_id = v_user;
    if v_parent.deadline is not null
       and internal.deadline_after(v_new.deadline, v_new.deadline_all_day, v_parent.deadline, v_parent.deadline_all_day) then
      if not p_extend_parent then
        return internal.envelope('rejected', null,
                                 internal.changes(jsonb_build_array(to_jsonb(v_old), to_jsonb(v_parent))),
                                 jsonb_build_object('code', 'deadline_exceeds_parent', 'table', 'nodes'));
      end if;
      v_extended := true;
    end if;
  end if;

  -- Hook 1: mtime unless only the position or parent changed. Hook 12: one version per call.
  v_touches := v_pulls or v_new.title is distinct from v_old.title or v_new.color is distinct from v_old.color
               or v_new.icon is distinct from v_old.icon or v_new.deadline is distinct from v_old.deadline
               or v_new.deadline_all_day is distinct from v_old.deadline_all_day
               or v_new.hidden_from_grid is distinct from v_old.hidden_from_grid
               or v_new.past_deadline_dismissed is distinct from v_old.past_deadline_dismissed;

  update app.nodes
     set title = v_new.title, color = v_new.color, icon = v_new.icon, deadline = v_new.deadline,
         deadline_all_day = v_new.deadline_all_day, parent_id = v_new.parent_id, level = v_level,
         x = v_new.x, y = v_new.y, hidden_from_grid = v_new.hidden_from_grid,
         past_deadline_dismissed = v_new.past_deadline_dismissed,
         mtime = case when v_touches then v_now else mtime end,
         version = version + 1
   where id = v_old.id and user_id = v_user
  returning to_jsonb(app.nodes.*) into v_part;
  v_rows := jsonb_build_array(v_part);

  if v_new.parent_id is distinct from v_old.parent_id then
    v_delta := v_level - v_old.level;
    if v_delta <> 0 and not v_pulls then
      with recursive sub as (
        select id from app.nodes where parent_id = p_id and user_id = v_user
        union all
        select n.id from app.nodes n join sub on n.parent_id = sub.id where n.user_id = v_user
      ), upd as (
        update app.nodes n set level = n.level + v_delta, version = n.version + 1
          from sub where n.id = sub.id and n.user_id = v_user
        returning to_jsonb(n.*) as j
      )
      select coalesce(jsonb_agg(j), '[]'::jsonb) into v_part from upd;
      v_rows := v_rows || v_part;
    end if;
  end if;

  -- A move touches the old and the new parent (Hook 1); their version stays. An extension changes
  -- the Node's parent itself, the new one of a move: its deadline, its mtime and one version.
  v_touch_ids := case
    when v_new.parent_id is distinct from v_old.parent_id then array[v_old.parent_id, v_new.parent_id]
    when v_extended then array[v_new.parent_id]
    else '{}'::uuid[]
  end;
  with upd as (
    update app.nodes n
       set mtime = v_now,
           deadline = case when v_extended and n.id = v_new.parent_id then v_new.deadline else n.deadline end,
           deadline_all_day = case when v_extended and n.id = v_new.parent_id then v_new.deadline_all_day else n.deadline_all_day end,
           version = case when v_extended and n.id = v_new.parent_id then n.version + 1 else n.version end
     where n.user_id = v_user and n.id = any (v_touch_ids)
    returning to_jsonb(n.*) as j
  )
  select coalesce(jsonb_agg(j), '[]'::jsonb) into v_part from upd;
  v_rows := v_rows || v_part;

  if v_pulls then
    select * into v_written from internal.write_pulled(v_user, v_now, p_id, null, v_new.deadline, v_new.deadline_all_day,
                                                       p_pull, v_level - v_old.level);
    return internal.envelope('applied', null, internal.changes(
      internal.node_rows(v_user, p_id || v_touch_ids || v_written.node_ids),
      internal.bit_rows(v_user, v_written.bit_ids), internal.chunk_rows(v_user, v_written.chunk_ids)));
  end if;

  return internal.envelope(
    'applied', null,
    jsonb_build_object('nodes', jsonb_build_object('upserted', v_rows, 'deleted', '[]'::jsonb))
  );
end
$function$;
