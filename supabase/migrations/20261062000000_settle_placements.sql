-- Task 340: the three placement functions check what they locked (SCHEMA Locks, Order; Phase 71 mi-2).
--
-- place_direct_breakdown(), place_staged_candidate() and internal.undo_placement() locked once and did not look
-- at which rows they got. One that waited while restore_account() deleted the account's rows and inserted them
-- again went on without its Node locks: it could leave a live item in a project that was trashed at that moment, or
-- meet an Undo into the same project in a deadlock (40P01). They now settle as the other functions do since Task
-- 331: one block for each try, rolled back by a private SQLSTATE when a row that is there was not locked; three
-- tries, then 40001. What follows the locks is unchanged but for a comment.
--
-- A target whose create commits while the call waits is now placed into; it was `invalid_target`.
--
-- The bodies were generated from the live definitions (pg_get_functiondef) after a reset. No name, argument or
-- result shape changes, so deployed code calls as before; `create or replace` keeps the owners and the grants.
--
-- SQL function checklist (PLANNING_STANDARD §6, S38): (1) the client functions in `public`, the helper in
-- `internal`; (2) owned by griddo_writer, the client functions `security definer`; (3) empty search_path;
-- (4) EXECUTE unchanged; (5) the target's Grid (an Undo takes none), then the Nodes by id, then the Bits by id,
-- then the source row, taken before the checks; (6) and (7) as before; (8) tests in
-- supabase/tests/lock-settling.db.test.ts, beside the placement suites.

create or replace function public.place_direct_breakdown(p_result_id uuid, p_scratch_id uuid, p_source_id uuid, p_source_expected_version integer, p_result_type text, p_title text, p_target_parent_id uuid, p_expected_ancestor_ids uuid[], p_x integer, p_y integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_inbox uuid;
  v_tgt app.nodes;
  v_lock_grid boolean;
  v_attempt integer;
  v_locked uuid[];
  v_settled boolean := false;
  v_scratch app.bits;
  v_src app.scratch_breakdowns;
  v_bysrc app.staged_candidates;
  v_rn app.nodes;
  v_rb app.bits;
  v_created bigint;
  v_limit integer;
  v_max integer;
  v_new jsonb;
  v_par jsonb;
  v_srcnew jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_result_id is null or p_scratch_id is null or p_source_id is null or p_source_expected_version is null
     or p_result_type is null or p_result_type not in ('node', 'bit') or p_title is null
     or p_expected_ancestor_ids is null or p_x is null or p_y is null
     then
    raise exception 'place_direct_breakdown needs every argument (a null target parent is Home) and a node or bit result type'
      using errcode = '22023';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

  -- The Grid lock first, then the Inbox and the target by id, then the Scratch, all in one block. Settled when
  -- each of the two that is there now is among the ids that the lock statement returned: a row deleted and
  -- inserted again (restore_account) is not locked by the wait, and the restore can bring another Inbox. Else the
  -- block is rolled back by a private SQLSTATE, which lets its locks go, before the next try.
  for v_attempt in 1 .. 3 loop
    begin
      select id into v_inbox from app.nodes where user_id = v_user and system_role = 'inbox';
      if v_inbox is null then
        return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
      end if;
      -- A target that is missing or a system Node is rejected later, without its Grid lock.
      v_lock_grid := p_target_parent_id is null or exists (
        select 1 from app.nodes where id = p_target_parent_id and user_id = v_user and system_role is null);
      if v_lock_grid then
        perform internal.lock_grid(v_user, p_target_parent_id);
      end if;
      select coalesce(array_agg(l.id), '{}') into v_locked from (
        select n.id from app.nodes n
         where n.user_id = v_user and n.id in (v_inbox, case when v_lock_grid then p_target_parent_id end)
         order by n.id for update
      ) l;
      v_settled := not exists (
        select 1 from app.nodes n
         where n.user_id = v_user and n.id <> all (v_locked)
           and (n.system_role = 'inbox' or (n.id = p_target_parent_id and n.system_role is null)));
      if v_settled then
        select * into v_scratch from app.bits where id = p_scratch_id and user_id = v_user;
        if v_scratch.id is null then
          return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
        end if;
        if v_scratch.parent_id <> v_inbox then
          return internal.envelope('rejected', null, internal.inbox_changes(jsonb_build_array(to_jsonb(v_scratch))),
                                   jsonb_build_object('code', 'invalid_target'));
        end if;
        select * into v_scratch from app.bits where id = p_scratch_id and user_id = v_user for update;
        v_settled := v_scratch.id is not null and v_scratch.parent_id = v_inbox;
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
    raise exception 'could not settle the lock set of Bit %', p_scratch_id using errcode = '40001';
  end if;

  select * into v_src from app.scratch_breakdowns where id = p_source_id and user_id = v_user for update;
  select * into v_bysrc from app.staged_candidates where source_breakdown_id = p_source_id and user_id = v_user;
  select * into v_rn from app.nodes where id = p_result_id and user_id = v_user;
  select * into v_rb from app.bits where id = p_result_id and user_id = v_user;
  select * into v_tgt from app.nodes where id = p_target_parent_id and user_id = v_user;

  -- The complete postcondition: the exact result, the source consumed at its created_at at expected + 1,
  -- the candidate absent by id and by source.
  if p_result_type = 'node' then
    if v_rn.id is not null and v_rb.id is null and v_rn.title = p_title and v_rn.parent_id is not distinct from p_target_parent_id
       and v_rn.x = p_x and v_rn.y = p_y and v_rn.version = 1 and not v_rn.past_deadline_dismissed
       and v_rn.deleted_at is null and v_rn.archived_at is null and v_rn.system_role is null and not v_rn.hidden_from_grid
       and v_rn.deadline is null and not v_rn.deadline_all_day and v_rn.color = 'hsl(210, 80%, 55%)' and v_rn.icon = 'Folder'
       and v_rn.created_at = v_rn.mtime and v_rn.level = cardinality(p_expected_ancestor_ids) then
      v_created := v_rn.created_at;
    end if;
  elsif v_rb.id is not null and v_rn.id is null and p_target_parent_id is not null and v_rb.title = p_title
        and v_rb.parent_id = p_target_parent_id and v_rb.x = p_x and v_rb.y = p_y and v_rb.version = 1
        and not v_rb.past_deadline_dismissed and v_rb.deleted_at is null and v_rb.archived_at is null
        and v_rb.description = '' and v_rb.icon = 'ListTodo' and v_rb.deadline is null and not v_rb.deadline_all_day
        and v_rb.priority is null and v_rb.status = 'active' and v_rb.created_at = v_rb.mtime then
    v_created := v_rb.created_at;
  end if;
  if v_created is not null and v_src.id is not null and v_src.scratch_bit_id = p_scratch_id
     and v_src.version = p_source_expected_version + 1 and v_src.consumed_at = v_created
     and v_bysrc.id is null then
    return internal.envelope('already_applied', jsonb_build_object('id', p_result_id),
                             internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, null));
  end if;

  if v_rn.id is not null or v_rb.id is not null then
    return internal.envelope('conflict', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, null));
  end if;
  if v_src.id is null then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, null),
                             jsonb_build_object('code', 'not_found'));
  end if;
  if not internal.active_inbox_scratch(v_user, v_scratch) or v_src.scratch_bit_id <> p_scratch_id or v_src.consumed_at is not null then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, null),
                             jsonb_build_object('code', 'invalid_target'));
  end if;
  if v_src.version <> p_source_expected_version then
    return internal.envelope('conflict', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, null));
  end if;
  if v_bysrc.id is not null then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, null),
                             jsonb_build_object('code', 'invalid_target'));
  end if;
  if p_title <> v_src.content then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, null),
                             jsonb_build_object('code', 'invalid_input'));
  end if;

  -- Title length in UTF-16 units, as the column check and the client count it.
  v_max := case p_result_type when 'node' then 100 else 200 end;
  if (char_length(p_title) + char_length(regexp_replace(p_title, '[^\U00010000-\U0010FFFF]', '', 'g'))) < 1 or (char_length(p_title) + char_length(regexp_replace(p_title, '[^\U00010000-\U0010FFFF]', '', 'g'))) > v_max then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, null),
                             jsonb_build_object('code', 'invalid_input'));
  end if;
  -- A target that the settled try did not find stays invalid: its Grid lock was not taken.
  if not v_lock_grid or not internal.placement_target_ok(v_user, p_target_parent_id, p_expected_ancestor_ids, p_result_type) then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, null),
                             jsonb_build_object('code', 'invalid_target'));
  end if;
  if p_x < 0 or p_x > 17 or p_y < 0 or p_y > 8 then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, null),
                             jsonb_build_object('code', 'invalid_input'));
  end if;
  if internal.cell_taken(v_user, p_target_parent_id, p_x, p_y) then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, null),
                             jsonb_build_object('code', 'cell_taken'));
  end if;
  v_limit := internal.limit_reached(v_user, case p_result_type when 'node' then 'nodes' else 'bits' end);
  if v_limit is not null then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, null),
                             jsonb_build_object('code', 'account_limit', 'table', case p_result_type when 'node' then 'nodes' else 'bits' end, 'limit', v_limit));
  end if;

  if p_result_type = 'node' then
    insert into app.nodes (id, user_id, title, color, icon, deadline, deadline_all_day, mtime, created_at, version,
                           parent_id, level, x, y, past_deadline_dismissed)
    values (p_result_id, v_user, p_title, 'hsl(210, 80%, 55%)', 'Folder', null, false, v_now, v_now, 1,
            p_target_parent_id, coalesce(v_tgt.level + 1, 0), p_x, p_y, false)
    returning to_jsonb(app.nodes.*) into v_new;
  else
    insert into app.bits (id, user_id, title, description, icon, deadline, deadline_all_day, priority, status,
                          mtime, created_at, version, parent_id, x, y, past_deadline_dismissed)
    values (p_result_id, v_user, p_title, '', 'ListTodo', null, false, null, 'active',
            v_now, v_now, 1, p_target_parent_id, p_x, p_y, false)
    returning to_jsonb(app.bits.*) into v_new;
  end if;
  if p_target_parent_id is not null then
    update app.nodes set mtime = v_now where id = p_target_parent_id and user_id = v_user
    returning to_jsonb(app.nodes.*) into v_par;
  end if;
  update app.scratch_breakdowns set consumed_at = v_now, version = version + 1 where id = p_source_id and user_id = v_user
  returning to_jsonb(app.scratch_breakdowns.*) into v_srcnew;

  return internal.envelope('applied', jsonb_build_object('id', p_result_id),
    internal.inbox_changes(
      p_bits => case when p_result_type = 'bit' then jsonb_build_array(v_new) else '[]'::jsonb end,
      p_breakdowns => jsonb_build_array(v_srcnew),
      p_nodes => (case when p_result_type = 'node' then jsonb_build_array(v_new) else '[]'::jsonb end)
                 || (case when v_par is null then '[]'::jsonb else jsonb_build_array(v_par) end)));
end
$function$;

create or replace function public.place_staged_candidate(p_result_id uuid, p_scratch_id uuid, p_source_id uuid, p_source_expected_version integer, p_result_type text, p_title text, p_target_parent_id uuid, p_expected_ancestor_ids uuid[], p_x integer, p_y integer, p_candidate_id uuid, p_candidate_expected_version integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_inbox uuid;
  v_tgt app.nodes;
  v_lock_grid boolean;
  v_attempt integer;
  v_locked uuid[];
  v_settled boolean := false;
  v_scratch app.bits;
  v_src app.scratch_breakdowns;
  v_cand app.staged_candidates;
  v_bysrc app.staged_candidates;
  v_rn app.nodes;
  v_rb app.bits;
  v_created bigint;
  v_limit integer;
  v_max integer;
  v_new jsonb;
  v_par jsonb;
  v_srcnew jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_result_id is null or p_scratch_id is null or p_source_id is null or p_source_expected_version is null
     or p_result_type is null or p_result_type not in ('node', 'bit') or p_title is null
     or p_expected_ancestor_ids is null or p_x is null or p_y is null
     or p_candidate_id is null or p_candidate_expected_version is null then
    raise exception 'place_staged_candidate needs every argument (a null target parent is Home) and a node or bit result type'
      using errcode = '22023';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

  -- The Grid lock first, then the Inbox and the target by id, then the Scratch, all in one block. Settled when
  -- each of the two that is there now is among the ids that the lock statement returned: a row deleted and
  -- inserted again (restore_account) is not locked by the wait, and the restore can bring another Inbox. Else the
  -- block is rolled back by a private SQLSTATE, which lets its locks go, before the next try.
  for v_attempt in 1 .. 3 loop
    begin
      select id into v_inbox from app.nodes where user_id = v_user and system_role = 'inbox';
      if v_inbox is null then
        return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
      end if;
      -- A target that is missing or a system Node is rejected later, without its Grid lock.
      v_lock_grid := p_target_parent_id is null or exists (
        select 1 from app.nodes where id = p_target_parent_id and user_id = v_user and system_role is null);
      if v_lock_grid then
        perform internal.lock_grid(v_user, p_target_parent_id);
      end if;
      select coalesce(array_agg(l.id), '{}') into v_locked from (
        select n.id from app.nodes n
         where n.user_id = v_user and n.id in (v_inbox, case when v_lock_grid then p_target_parent_id end)
         order by n.id for update
      ) l;
      v_settled := not exists (
        select 1 from app.nodes n
         where n.user_id = v_user and n.id <> all (v_locked)
           and (n.system_role = 'inbox' or (n.id = p_target_parent_id and n.system_role is null)));
      if v_settled then
        select * into v_scratch from app.bits where id = p_scratch_id and user_id = v_user;
        if v_scratch.id is null then
          return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
        end if;
        if v_scratch.parent_id <> v_inbox then
          return internal.envelope('rejected', null, internal.inbox_changes(jsonb_build_array(to_jsonb(v_scratch))),
                                   jsonb_build_object('code', 'invalid_target'));
        end if;
        select * into v_scratch from app.bits where id = p_scratch_id and user_id = v_user for update;
        v_settled := v_scratch.id is not null and v_scratch.parent_id = v_inbox;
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
    raise exception 'could not settle the lock set of Bit %', p_scratch_id using errcode = '40001';
  end if;

  select * into v_src from app.scratch_breakdowns where id = p_source_id and user_id = v_user for update;
  select * into v_cand from app.staged_candidates where id = p_candidate_id and user_id = v_user;
  select * into v_bysrc from app.staged_candidates where source_breakdown_id = p_source_id and user_id = v_user;
  select * into v_rn from app.nodes where id = p_result_id and user_id = v_user;
  select * into v_rb from app.bits where id = p_result_id and user_id = v_user;
  select * into v_tgt from app.nodes where id = p_target_parent_id and user_id = v_user;

  -- The complete postcondition: the exact result, the source consumed at its created_at at expected + 1,
  -- the candidate absent by id and by source.
  if p_result_type = 'node' then
    if v_rn.id is not null and v_rb.id is null and v_rn.title = p_title and v_rn.parent_id is not distinct from p_target_parent_id
       and v_rn.x = p_x and v_rn.y = p_y and v_rn.version = 1 and not v_rn.past_deadline_dismissed
       and v_rn.deleted_at is null and v_rn.archived_at is null and v_rn.system_role is null and not v_rn.hidden_from_grid
       and v_rn.deadline is null and not v_rn.deadline_all_day and v_rn.color = 'hsl(210, 80%, 55%)' and v_rn.icon = 'Folder'
       and v_rn.created_at = v_rn.mtime and v_rn.level = cardinality(p_expected_ancestor_ids) then
      v_created := v_rn.created_at;
    end if;
  elsif v_rb.id is not null and v_rn.id is null and p_target_parent_id is not null and v_rb.title = p_title
        and v_rb.parent_id = p_target_parent_id and v_rb.x = p_x and v_rb.y = p_y and v_rb.version = 1
        and not v_rb.past_deadline_dismissed and v_rb.deleted_at is null and v_rb.archived_at is null
        and v_rb.description = '' and v_rb.icon = 'ListTodo' and v_rb.deadline is null and not v_rb.deadline_all_day
        and v_rb.priority is null and v_rb.status = 'active' and v_rb.created_at = v_rb.mtime then
    v_created := v_rb.created_at;
  end if;
  if v_created is not null and v_src.id is not null and v_src.scratch_bit_id = p_scratch_id
     and v_src.version = p_source_expected_version + 1 and v_src.consumed_at = v_created
     and v_cand.id is null and v_bysrc.id is null then
    return internal.envelope('already_applied', jsonb_build_object('id', p_result_id),
                             internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, p_candidate_id));
  end if;

  if v_rn.id is not null or v_rb.id is not null then
    return internal.envelope('conflict', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, p_candidate_id));
  end if;
  if v_src.id is null then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, p_candidate_id),
                             jsonb_build_object('code', 'not_found'));
  end if;
  if not internal.active_inbox_scratch(v_user, v_scratch) or v_src.scratch_bit_id <> p_scratch_id or v_src.consumed_at is not null then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, p_candidate_id),
                             jsonb_build_object('code', 'invalid_target'));
  end if;
  if v_src.version <> p_source_expected_version then
    return internal.envelope('conflict', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, p_candidate_id));
  end if;
  if v_cand.id is null or v_bysrc.id is distinct from v_cand.id or v_cand.source_breakdown_id <> p_source_id
     or v_cand.scratch_bit_id <> p_scratch_id or v_cand.lifecycle <> 'staged' or v_cand.result_type <> p_result_type
     or v_cand.version <> p_candidate_expected_version then
    return internal.envelope('conflict', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, p_candidate_id));
  end if;

  -- Title length in UTF-16 units, as the column check and the client count it.
  v_max := case p_result_type when 'node' then 100 else 200 end;
  if (char_length(p_title) + char_length(regexp_replace(p_title, '[^\U00010000-\U0010FFFF]', '', 'g'))) < 1 or (char_length(p_title) + char_length(regexp_replace(p_title, '[^\U00010000-\U0010FFFF]', '', 'g'))) > v_max then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, p_candidate_id),
                             jsonb_build_object('code', 'invalid_input'));
  end if;
  -- A target that the settled try did not find stays invalid: its Grid lock was not taken.
  if not v_lock_grid or not internal.placement_target_ok(v_user, p_target_parent_id, p_expected_ancestor_ids, p_result_type) then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, p_candidate_id),
                             jsonb_build_object('code', 'invalid_target'));
  end if;
  if p_x < 0 or p_x > 17 or p_y < 0 or p_y > 8 then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, p_candidate_id),
                             jsonb_build_object('code', 'invalid_input'));
  end if;
  if internal.cell_taken(v_user, p_target_parent_id, p_x, p_y) then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, p_candidate_id),
                             jsonb_build_object('code', 'cell_taken'));
  end if;
  v_limit := internal.limit_reached(v_user, case p_result_type when 'node' then 'nodes' else 'bits' end);
  if v_limit is not null then
    return internal.envelope('rejected', null, internal.placement_view(v_user, p_scratch_id, p_result_id, p_source_id, p_candidate_id),
                             jsonb_build_object('code', 'account_limit', 'table', case p_result_type when 'node' then 'nodes' else 'bits' end, 'limit', v_limit));
  end if;

  if p_result_type = 'node' then
    insert into app.nodes (id, user_id, title, color, icon, deadline, deadline_all_day, mtime, created_at, version,
                           parent_id, level, x, y, past_deadline_dismissed)
    values (p_result_id, v_user, p_title, 'hsl(210, 80%, 55%)', 'Folder', null, false, v_now, v_now, 1,
            p_target_parent_id, coalesce(v_tgt.level + 1, 0), p_x, p_y, false)
    returning to_jsonb(app.nodes.*) into v_new;
  else
    insert into app.bits (id, user_id, title, description, icon, deadline, deadline_all_day, priority, status,
                          mtime, created_at, version, parent_id, x, y, past_deadline_dismissed)
    values (p_result_id, v_user, p_title, '', 'ListTodo', null, false, null, 'active',
            v_now, v_now, 1, p_target_parent_id, p_x, p_y, false)
    returning to_jsonb(app.bits.*) into v_new;
  end if;
  if p_target_parent_id is not null then
    update app.nodes set mtime = v_now where id = p_target_parent_id and user_id = v_user
    returning to_jsonb(app.nodes.*) into v_par;
  end if;
  update app.scratch_breakdowns set consumed_at = v_now, version = version + 1 where id = p_source_id and user_id = v_user
  returning to_jsonb(app.scratch_breakdowns.*) into v_srcnew;
  delete from app.staged_candidates where id = p_candidate_id and user_id = v_user;

  return internal.envelope('applied', jsonb_build_object('id', p_result_id),
    internal.inbox_changes(
      p_bits => case when p_result_type = 'bit' then jsonb_build_array(v_new) else '[]'::jsonb end,
      p_breakdowns => jsonb_build_array(v_srcnew),
      p_deleted_candidates => array[p_candidate_id],
      p_nodes => (case when p_result_type = 'node' then jsonb_build_array(v_new) else '[]'::jsonb end)
                 || (case when v_par is null then '[]'::jsonb else jsonb_build_array(v_par) end)));
end
$function$;

create or replace function internal.undo_placement(p_result jsonb, p_source jsonb, p_candidate jsonb, p_staged boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_isnode boolean;
  v_rid uuid;
  v_sid uuid;
  v_scid uuid;
  v_cid uuid;
  v_parent uuid;
  v_inbox uuid;
  v_attempt integer;
  v_locked uuid[];
  v_settled boolean := false;
  v_scratch app.bits;
  v_src app.scratch_breakdowns;
  v_cand app.staged_candidates;
  v_bysrc app.staged_candidates;
  v_rn app.nodes;
  v_rb app.bits;
  v_kids boolean;
  v_valid boolean;
  v_post boolean;
  v_par jsonb;
  v_srcnew jsonb;
  v_candnew jsonb;
  v_view jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if jsonb_typeof(p_result) is distinct from 'object' or jsonb_typeof(p_source) is distinct from 'object'
     or (p_staged and jsonb_typeof(p_candidate) is distinct from 'object') then
    raise exception 'an Undo needs the result, source and (staged) candidate rows' using errcode = '22023';
  end if;
  v_isnode := jsonb_exists(p_result, 'level');
  v_rid := (p_result ->> 'id')::uuid;
  v_sid := (p_source ->> 'id')::uuid;
  v_scid := (p_source ->> 'scratch_bit_id')::uuid;
  v_cid := case when p_staged then (p_candidate ->> 'id')::uuid end;
  v_parent := (p_result ->> 'parent_id')::uuid;
  if v_rid is null or v_sid is null or v_scid is null or (p_staged and v_cid is null) then
    raise exception 'an Undo needs the ids of the result, source, Scratch and candidate' using errcode = '22023';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

  -- The Inbox, the project and a result Node by id, then the Scratch and a result Bit by id, all in one block,
  -- settled as a placement's: each of them that is there now is among the ids that the lock statements
  -- returned. A result that is gone is settled: the Undo may have been made already.
  for v_attempt in 1 .. 3 loop
    begin
      select id into v_inbox from app.nodes where user_id = v_user and system_role = 'inbox';
      if v_inbox is null then
        return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
      end if;
      select coalesce(array_agg(l.id), '{}') into v_locked from (
        select n.id from app.nodes n
         where n.user_id = v_user and n.id in (v_inbox, v_parent, case when v_isnode then v_rid end)
         order by n.id for update
      ) l;
      v_settled := not exists (
        select 1 from app.nodes n
         where n.user_id = v_user and n.id <> all (v_locked)
           and (n.system_role = 'inbox' or n.id = v_parent or (v_isnode and n.id = v_rid)));
      if v_settled then
        select * into v_scratch from app.bits where id = v_scid and user_id = v_user;
        if v_scratch.id is null then
          return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
        end if;
        if v_scratch.parent_id <> v_inbox then
          return internal.envelope('rejected', null, internal.inbox_changes(jsonb_build_array(to_jsonb(v_scratch))),
                                   jsonb_build_object('code', 'invalid_target'));
        end if;
        select coalesce(array_agg(l.id), '{}') into v_locked from (
          select b.id from app.bits b
           where b.user_id = v_user and b.id in (v_scid, case when not v_isnode then v_rid end)
           order by b.id for update
        ) l;
        select * into v_scratch from app.bits where id = v_scid and user_id = v_user;
        v_settled := v_scratch.id is not null and v_scratch.parent_id = v_inbox and not exists (
          select 1 from app.bits b
           where b.user_id = v_user and b.id <> all (v_locked) and (b.id = v_scid or (not v_isnode and b.id = v_rid)));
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
    raise exception 'could not settle the lock set of Bit %', v_scid using errcode = '40001';
  end if;
  select * into v_src from app.scratch_breakdowns where id = v_sid and user_id = v_user for update;
  select * into v_cand from app.staged_candidates where id = v_cid and user_id = v_user;
  select * into v_bysrc from app.staged_candidates where source_breakdown_id = v_sid and user_id = v_user;
  select * into v_rn from app.nodes where id = v_rid and user_id = v_user;
  select * into v_rb from app.bits where id = v_rid and user_id = v_user;
  v_kids := exists (select 1 from app.nodes where user_id = v_user and parent_id = v_rid)
         or exists (select 1 from app.bits where user_id = v_user and parent_id = v_rid)
         or exists (select 1 from app.chunks where user_id = v_user and parent_id = v_rid);
  v_view := internal.placement_view(v_user, v_scid, v_rid, v_sid, v_cid);

  v_post := coalesce(
    v_rn.id is null and v_rb.id is null and not v_kids and v_src.id is not null
    and (to_jsonb(v_src) - 'user_id') = ((p_source - 'user_id')
         || jsonb_build_object('consumed_at', null, 'version', (p_source ->> 'version')::integer + 1))
    and case when p_staged then
          v_cand.id is not null and v_bysrc.id = v_cand.id and v_cand.updated_at >= v_cand.created_at
          and (to_jsonb(v_cand) - 'user_id' - 'updated_at') = ((p_candidate - 'user_id' - 'updated_at')
               || jsonb_build_object('version', (p_candidate ->> 'version')::integer + 1))
        else v_bysrc.id is null end, false);
  if v_post then
    return internal.envelope('already_applied', null, v_view);
  end if;
  if not internal.active_inbox_scratch(v_user, v_scratch) then
    return internal.envelope('rejected', null, v_view, jsonb_build_object('code', 'invalid_target'));
  end if;

  v_valid := coalesce(
    (p_result ->> 'version')::integer = 1 and (p_result -> 'created_at') = (p_result -> 'mtime')
    and (p_result ->> 'deleted_at') is null and (p_result ->> 'archived_at') is null
    and (not v_isnode or ((p_result ->> 'system_role') is null and (p_result ->> 'hidden_from_grid')::boolean = false))
    and (p_source -> 'consumed_at') = (p_result -> 'created_at')
    and (not p_staged or ((p_candidate ->> 'scratch_bit_id') = (p_source ->> 'scratch_bit_id')
         and (p_candidate ->> 'source_breakdown_id') = (p_source ->> 'id')
         and (p_candidate ->> 'result_type') = case when v_isnode then 'node' else 'bit' end
         and (p_candidate ->> 'lifecycle') = 'staged')), false);
  if not coalesce(
       v_valid and not v_kids and v_src.id is not null
       and (to_jsonb(v_src) - 'user_id') = (p_source - 'user_id')
       and case when v_isnode then v_rn.id is not null and v_rb.id is null and (to_jsonb(v_rn) - 'user_id' - 'favorite_order') = (p_result - 'user_id' - 'favorite_order')
                else v_rb.id is not null and v_rn.id is null and (to_jsonb(v_rb) - 'user_id') = (p_result - 'user_id') end
       and (v_parent is null or exists (select 1 from app.nodes where user_id = v_user and id = v_parent))
       and case when p_staged then v_cand.id is null and v_bysrc.id is null else v_bysrc.id is null end, false) then
    return internal.envelope('conflict', null, v_view);
  end if;

  if v_isnode then
    delete from app.nodes where id = v_rid and user_id = v_user;
  else
    delete from app.bits where id = v_rid and user_id = v_user;
  end if;
  if v_parent is not null then
    update app.nodes set mtime = v_now where id = v_parent and user_id = v_user
    returning to_jsonb(app.nodes.*) into v_par;
  end if;
  update app.scratch_breakdowns set consumed_at = null, version = version + 1 where id = v_sid and user_id = v_user
  returning to_jsonb(app.scratch_breakdowns.*) into v_srcnew;
  if p_staged then
    insert into app.staged_candidates (id, user_id, scratch_bit_id, source_breakdown_id, result_type, lifecycle,
                                       created_at, updated_at, version)
    values (v_cid, v_user, v_scid, v_sid, p_candidate ->> 'result_type', 'staged',
            (p_candidate ->> 'created_at')::bigint, v_now, (p_candidate ->> 'version')::integer + 1)
    returning to_jsonb(app.staged_candidates.*) into v_candnew;
  end if;

  return internal.envelope('applied', null, internal.inbox_changes(
    p_breakdowns => jsonb_build_array(v_srcnew),
    p_candidates => case when p_staged then jsonb_build_array(v_candnew) else '[]'::jsonb end,
    p_nodes => case when v_par is null then '[]'::jsonb else jsonb_build_array(v_par) end,
    p_deleted_nodes => case when v_isnode then array[v_rid] else '{}'::uuid[] end,
    p_deleted_bits => case when v_isnode then '{}'::uuid[] else array[v_rid] end));
end
$function$;
