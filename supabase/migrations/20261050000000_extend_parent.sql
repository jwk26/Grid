-- Task 298: a create, and the edit of a Node, can move the parent Node's deadline in the same call
-- (SCHEMA Hook 2, "From Phase 63"; real-use DECISION, "Visual stage bundle 4").
--
-- Each function gets `p_extend_parent` as its last argument, with a default. The old signature is
-- dropped first, in this same migration: with both, a call by the old arguments would match two
-- functions. The deployed client, open tabs and a rollback call by argument name without the new
-- one and find the new function through its default, with the same answers as before.
-- The bodies were generated from the live definitions (pg_get_functiondef) after a reset. Owner,
-- revokes and grants are written again, since a dropped function takes its own with it.

grant create on schema public to griddo_writer;

drop function public.create_node(uuid, jsonb);
drop function public.create_bit(uuid, jsonb);

-- ---------------------------------------------------------------------------------------------
-- create_node() and create_bit(): `p_extend_parent boolean default false` (null counts as false).
-- Without it, a deadline later than the parent Node's is `rejected` with deadline_exceeds_parent,
-- as before. With true the item is created and the one write that Hook 1 makes to the parent also
-- gives it the item's deadline and all-day flag, and one version. A deadline that fits leaves the
-- parent alone but for Hook 1. Only the direct parent is extended; its own parent is not read.
-- Every check that follows still refuses, with nothing written. Locks are unchanged: the parent
-- was already locked `for update` before the checks.
CREATE FUNCTION public.create_node(p_id uuid, p_values jsonb, p_extend_parent boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_allowed constant text[] := array['title', 'color', 'icon', 'deadline', 'deadline_all_day', 'parent_id', 'x', 'y'];
  v_required constant text[] := array['title', 'color', 'icon', 'x', 'y'];
  v_key text;
  v_extend boolean := coalesce(p_extend_parent, false);
  v_extended boolean := false;
  v_rec app.nodes;
  v_parent app.nodes;
  v_limit integer;
  v_new jsonb;
  v_par jsonb;
  v_rows jsonb := '[]';
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_id is null then
    raise exception 'create_node needs an id' using errcode = '22023';
  end if;
  if p_values is null or jsonb_typeof(p_values) <> 'object' then
    raise exception 'p_values must be a JSON object' using errcode = '22023';
  end if;
  for v_key in select jsonb_object_keys(p_values) loop
    if v_key <> all (v_allowed) then
      raise exception 'create_node does not accept the key %', v_key using errcode = '22023';
    end if;
  end loop;
  foreach v_key in array v_required loop
    if not (p_values ? v_key) then
      raise exception 'create_node needs the key %', v_key using errcode = '22023';
    end if;
  end loop;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

  v_rec := jsonb_populate_record(null::app.nodes, p_values);
  perform internal.lock_grid(v_user, v_rec.parent_id);

  if v_rec.parent_id is not null then
    select * into v_parent from app.nodes where id = v_rec.parent_id and user_id = v_user for update;
    if not found then
      return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
    end if;
    v_rows := jsonb_build_array(to_jsonb(v_parent));
    if v_parent.system_role is not null or v_parent.level >= 2 then
      return internal.envelope('rejected', null, internal.changes(v_rows), jsonb_build_object('code', 'invalid_target'));
    end if;
    if v_parent.deleted_at is not null or v_parent.archived_at is not null then
      return internal.envelope('rejected', null, internal.changes(v_rows), jsonb_build_object('code', 'parent_inactive'));
    end if;
  end if;

  v_limit := internal.limit_reached(v_user, 'nodes');
  if v_limit is not null then
    return internal.envelope('rejected', null, internal.changes(v_rows),
                             jsonb_build_object('code', 'account_limit', 'table', 'nodes', 'limit', v_limit));
  end if;

  if v_rec.deadline is not null and v_parent.deadline is not null
     and internal.deadline_after(v_rec.deadline, coalesce(v_rec.deadline_all_day, false), v_parent.deadline, v_parent.deadline_all_day) then
    if not v_extend then
      return internal.envelope('rejected', null, internal.changes(v_rows),
                               jsonb_build_object('code', 'deadline_exceeds_parent', 'table', 'nodes'));
    end if;
    v_extended := true;
  end if;

  if internal.cell_taken(v_user, v_rec.parent_id, v_rec.x, v_rec.y) then
    return internal.envelope('rejected', null, internal.changes(v_rows), jsonb_build_object('code', 'cell_taken'));
  end if;

  insert into app.nodes (id, user_id, title, color, icon, deadline, deadline_all_day, mtime, created_at, version,
                         parent_id, level, x, y, hidden_from_grid, past_deadline_dismissed)
  values (p_id, v_user, v_rec.title, v_rec.color, v_rec.icon, v_rec.deadline, coalesce(v_rec.deadline_all_day, false),
          v_now, v_now, 1, v_rec.parent_id, case when v_parent.id is null then 0 else v_parent.level + 1 end,
          v_rec.x, v_rec.y, false, false)
  returning to_jsonb(app.nodes.*) into v_new;
  v_rows := jsonb_build_array(v_new);

  -- Hook 1: adding a child touches the parent (mtime only; its version stays). Hook 2: an
  -- extension is a change of the parent itself, so it adds one version.
  if v_parent.id is not null then
    update app.nodes
       set mtime = v_now,
           deadline = case when v_extended then v_rec.deadline else deadline end,
           deadline_all_day = case when v_extended then coalesce(v_rec.deadline_all_day, false) else deadline_all_day end,
           version = case when v_extended then version + 1 else version end
     where id = v_parent.id and user_id = v_user
    returning to_jsonb(app.nodes.*) into v_par;
    v_rows := v_rows || jsonb_build_array(v_par);
  end if;

  return internal.envelope('applied', jsonb_build_object('id', p_id), internal.changes(v_rows));
end
$function$;

CREATE FUNCTION public.create_bit(p_id uuid, p_values jsonb, p_extend_parent boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_allowed constant text[] := array['title', 'description', 'icon', 'deadline', 'deadline_all_day', 'priority', 'parent_id', 'x', 'y'];
  v_required constant text[] := array['title', 'icon', 'parent_id', 'x', 'y'];
  v_key text;
  v_extend boolean := coalesce(p_extend_parent, false);
  v_extended boolean := false;
  v_rec app.bits;
  v_parent app.nodes;
  v_limit integer;
  v_new jsonb;
  v_par jsonb;
  v_rows jsonb := '[]';
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_id is null then
    raise exception 'create_bit needs an id' using errcode = '22023';
  end if;
  if p_values is null or jsonb_typeof(p_values) <> 'object' then
    raise exception 'p_values must be a JSON object' using errcode = '22023';
  end if;
  for v_key in select jsonb_object_keys(p_values) loop
    if v_key <> all (v_allowed) then
      raise exception 'create_bit does not accept the key %', v_key using errcode = '22023';
    end if;
  end loop;
  foreach v_key in array v_required loop
    if not (p_values ? v_key) then
      raise exception 'create_bit needs the key %', v_key using errcode = '22023';
    end if;
  end loop;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

  v_rec := jsonb_populate_record(null::app.bits, p_values);
  if v_rec.parent_id is null then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'invalid_target'));
  end if;
  perform internal.lock_grid(v_user, v_rec.parent_id);

  select * into v_parent from app.nodes where id = v_rec.parent_id and user_id = v_user for update;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  v_rows := jsonb_build_array(to_jsonb(v_parent));
  if v_parent.system_role = 'archive_view' then
    return internal.envelope('rejected', null, internal.changes(v_rows), jsonb_build_object('code', 'invalid_target'));
  end if;
  if v_parent.deleted_at is not null or v_parent.archived_at is not null then
    return internal.envelope('rejected', null, internal.changes(v_rows), jsonb_build_object('code', 'parent_inactive'));
  end if;

  v_limit := internal.limit_reached(v_user, 'bits');
  if v_limit is not null then
    return internal.envelope('rejected', null, internal.changes(v_rows),
                             jsonb_build_object('code', 'account_limit', 'table', 'bits', 'limit', v_limit));
  end if;

  if v_rec.deadline is not null and v_parent.deadline is not null
     and internal.deadline_after(v_rec.deadline, coalesce(v_rec.deadline_all_day, false), v_parent.deadline, v_parent.deadline_all_day) then
    if not v_extend then
      return internal.envelope('rejected', null, internal.changes(v_rows),
                               jsonb_build_object('code', 'deadline_exceeds_parent', 'table', 'nodes'));
    end if;
    v_extended := true;
  end if;

  if not (coalesce(v_parent.system_role, '') = 'inbox' and v_rec.x = 0 and v_rec.y = 0)
     and internal.cell_taken(v_user, v_rec.parent_id, v_rec.x, v_rec.y) then
    return internal.envelope('rejected', null, internal.changes(v_rows), jsonb_build_object('code', 'cell_taken'));
  end if;

  insert into app.bits (id, user_id, title, description, icon, deadline, deadline_all_day, priority, status,
                        mtime, created_at, version, parent_id, x, y, past_deadline_dismissed)
  values (p_id, v_user, v_rec.title, coalesce(v_rec.description, ''), v_rec.icon, v_rec.deadline,
          coalesce(v_rec.deadline_all_day, false), v_rec.priority, 'active', v_now, v_now, 1,
          v_rec.parent_id, v_rec.x, v_rec.y, false)
  returning to_jsonb(app.bits.*) into v_new;

  -- Hook 1: adding a child touches the parent Node (mtime only; its version stays). Hook 2: an
  -- extension is a change of the parent itself, so it adds one version.
  update app.nodes
     set mtime = v_now,
         deadline = case when v_extended then v_rec.deadline else deadline end,
         deadline_all_day = case when v_extended then coalesce(v_rec.deadline_all_day, false) else deadline_all_day end,
         version = case when v_extended then version + 1 else version end
   where id = v_parent.id and user_id = v_user
  returning to_jsonb(app.nodes.*) into v_par;

  return internal.envelope('applied', jsonb_build_object('id', p_id),
                           internal.changes(jsonb_build_array(v_par), jsonb_build_array(v_new)));
end
$function$;

-- ---------------------------------------------------------------------------------------------
-- update_node(): `p_extend_parent boolean default null`. Null is today's behaviour: the parent's
-- deadline is not looked at (the breadcrumb's date, a move by drag). Given, when the call changes
-- the deadline or the parent and the Node's deadline is later than its parent Node's (the new
-- parent of a move): false is `rejected` with deadline_exceeds_parent, with the Node and the parent
-- in `changes`; true gives the parent the Node's deadline and all-day flag. Checked after the cell,
-- as in update_bit(). A trashed or archived parent of a Node that stays in it is extended too.
-- Locks: a position call locks what it did before, the target parent's chain included, and now
-- checks that it really holds each of those rows, since it may write the parent's deadline. A field
-- edit with the argument and a deadline key locks the Node and its parent; any other field edit
-- still locks its own row only.
drop function public.update_node(uuid, jsonb, jsonb);

CREATE FUNCTION public.update_node(p_id uuid, p_changes jsonb, p_reserved_cells jsonb DEFAULT '[]'::jsonb, p_extend_parent boolean DEFAULT NULL::boolean)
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
  v_ids_after uuid[];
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
  if not internal.valid_reserved_cells(p_reserved_cells) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'invalid_input'));
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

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
  -- Row locks of a position call, in one statement ordered by id: the moved subtree, the target
  -- parent's ancestor chain and the old parent. The set is computed again once the locks are
  -- held, and locked again while one of its rows is not locked: the set grew meanwhile, or a row
  -- was deleted and inserted again (restore_account), which the wait does not lock.
  -- A field edit with p_extend_parent and a deadline key also locks the parent, whose deadline it
  -- judges and may write: both rows in one statement ordered by id. The Node may have moved while the call
  -- waited, and a row deleted and inserted again (restore_account) is not locked by the wait, so
  -- the set is settled only when every row was locked and the parent is still the same. Otherwise
  -- the block is rolled back by a private SQLSTATE, which lets its row locks go, before the next
  -- try: taking the new parent while holding the Node would leave the id order.
  if not v_position and p_extend_parent is not null and p_changes ?| array['deadline', 'deadline_all_day'] then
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
  elsif not v_position then
    perform 1 from app.nodes where id = p_id and user_id = v_user for update;
  end if;
  for v_attempt in 1 .. case when v_position then 3 else 0 end loop
    with recursive sub as (
      select id from app.nodes where id = p_id and user_id = v_user
      union all
      select n.id from app.nodes n join sub on n.parent_id = sub.id where n.user_id = v_user
    ), chain as (
      select id, parent_id from app.nodes where id = v_target and user_id = v_user
      union all
      select n.id, n.parent_id from app.nodes n join chain c on n.id = c.parent_id where n.user_id = v_user
    )
    select coalesce(array_agg(id order by id), '{}') into v_ids from (
      select id from sub union select id from chain union select v_old.parent_id where v_old.parent_id is not null
    ) s;
    select coalesce(array_agg(id), '{}') into v_ids_locked from (
      select n.id from app.nodes n where n.user_id = v_user and n.id = any (v_ids) order by n.id for update
    ) locked;
    with recursive sub as (
      select id from app.nodes where id = p_id and user_id = v_user
      union all
      select n.id from app.nodes n join sub on n.parent_id = sub.id where n.user_id = v_user
    ), chain as (
      select id, parent_id from app.nodes where id = v_target and user_id = v_user
      union all
      select n.id, n.parent_id from app.nodes n join chain c on n.id = c.parent_id where n.user_id = v_user
    )
    select coalesce(array_agg(id order by id), '{}') into v_ids_after from (
      select id from sub union select id from chain union select v_old.parent_id where v_old.parent_id is not null
    ) s;
    exit when not exists (
      select 1 from app.nodes n where n.user_id = v_user and n.id = any (v_ids_after) and n.id <> all (v_ids_locked)
    );
    if v_attempt = 3 then
      raise exception 'update_node could not settle its lock set' using errcode = '40001';
    end if;
  end loop;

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

  if v_new.title is not distinct from v_old.title and v_new.color is not distinct from v_old.color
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
  v_touches := v_new.title is distinct from v_old.title or v_new.color is distinct from v_old.color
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
    if v_delta <> 0 then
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

  return internal.envelope(
    'applied', null,
    jsonb_build_object('nodes', jsonb_build_object('upserted', v_rows, 'deleted', '[]'::jsonb))
  );
end
$function$;

-- ---------------------------------------------------------------------------------------------
alter function public.create_node(uuid, jsonb, boolean) owner to griddo_writer;
alter function public.create_bit(uuid, jsonb, boolean) owner to griddo_writer;
alter function public.update_node(uuid, jsonb, jsonb, boolean) owner to griddo_writer;
revoke all on function public.create_node(uuid, jsonb, boolean) from public, anon, authenticated, service_role;
revoke all on function public.create_bit(uuid, jsonb, boolean) from public, anon, authenticated, service_role;
revoke all on function public.update_node(uuid, jsonb, jsonb, boolean) from public, anon, authenticated, service_role;
grant execute on function public.create_node(uuid, jsonb, boolean) to authenticated;
grant execute on function public.create_bit(uuid, jsonb, boolean) to authenticated;
grant execute on function public.update_node(uuid, jsonb, jsonb, boolean) to authenticated;
revoke create on schema public from griddo_writer;
