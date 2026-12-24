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
alter function public.create_node(uuid, jsonb, boolean) owner to griddo_writer;
alter function public.create_bit(uuid, jsonb, boolean) owner to griddo_writer;
revoke all on function public.create_node(uuid, jsonb, boolean) from public, anon, authenticated, service_role;
revoke all on function public.create_bit(uuid, jsonb, boolean) from public, anon, authenticated, service_role;
grant execute on function public.create_node(uuid, jsonb, boolean) to authenticated;
grant execute on function public.create_bit(uuid, jsonb, boolean) to authenticated;
revoke create on schema public from griddo_writer;
