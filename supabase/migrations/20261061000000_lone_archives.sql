-- Task 337: no Bit stays archived on its own (SCHEMA Hook 10, "No Bit archived on its own", Hook 8, Account backup;
-- real-use DECISION "Visual stage bundle 8"; user, 2026-12-29 and 2027-01-01).
--
--   * internal.settle_lone_archives() deletes every Bit that is in the Archive without its Node, and corrects the
--     ones of them that are in Trash. It runs here once for every account.
--   * restore_account() calls it for the caller, so that an old backup brings none back.
--   * update_bit() refuses to move a Bit that is in the Archive to another project, which made such a Bit.
--
-- This deletes rows for good. The close counts first with supabase/tests/fixtures/lone-archives-count.sql, whose
-- condition is the one below, word for word. The first DB-lane phase after Phase 73 runs the function once more.
--
-- The changed bodies were generated from the live definitions (pg_get_functiondef) after a reset; names, arguments
-- and grants stay.
--
-- SQL function checklist (PLANNING_STANDARD §6, S38): (1) the helper in `internal`; (2) owned by griddo_writer,
-- the helper `security invoker`: in a restore RLS holds it to the caller, here it runs as postgres, which is a member
-- of griddo_writer; (3) empty search_path; (4) EXECUTE for griddo_writer alone on the helper; (5) the callers hold the
-- locks: both tables here, every Node and Bit of the account in a restore; (6) no `changes`, since a restore
-- answers without them; (7) nothing is created; (8) tests in supabase/tests/: lone-archives, restore-account and
-- archive-stays (the made-up trees).

grant create on schema internal to griddo_writer;
grant create on schema public to griddo_writer;

-- p_user null: every account. Delete order as in Hook 6. No Node is written and no mtime.
create function internal.settle_lone_archives(p_user uuid) returns void
  language plpgsql volatile security invoker set search_path = ''
  as $$
declare
  v_gone uuid[];
begin
  with lone as (
    select b.id, b.deleted_at, n.archived_at as node_archived_at
      from app.bits b join app.nodes n on n.user_id = b.user_id and n.id = b.parent_id
     where internal.archived_on_its_own(b.archived_at, n.archived_at)
       and (p_user is null or b.user_id = p_user)
  ), corrected as (
    update app.bits b set archived_at = l.node_archived_at, version = b.version + 1
      from lone l where b.id = l.id and l.deleted_at is not null
  )
  select coalesce(array_agg(id), '{}') into v_gone from lone where deleted_at is null;

  delete from app.staged_candidates where scratch_bit_id = any (v_gone);
  delete from app.scratch_breakdowns where scratch_bit_id = any (v_gone);
  delete from app.chunks where parent_id = any (v_gone);
  delete from app.bits where id = any (v_gone);
end
$$;
alter function internal.settle_lone_archives(uuid) owner to griddo_writer;
revoke all on function internal.settle_lone_archives(uuid) from public;
grant execute on function internal.settle_lone_archives(uuid) to griddo_writer;

CREATE OR REPLACE FUNCTION public.restore_account(p_restore_id uuid, p_expected_fingerprint text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
 SET statement_timeout TO '30s'
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_deleting boolean;
  v_stage app.restore_staging;
  v_payload jsonb;
  v_old_nodes jsonb;
  v_old_bits jsonb;
  v_old_scratch jsonb;
  v_old_staged jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_restore_id is null then
    return jsonb_build_object('status', 'rejected', 'result', null,
                              'rejection', jsonb_build_object('code', 'invalid_input'));
  end if;

  perform internal.lock_grid(v_user, null);

  -- Read after the L0 lock, never locked: delete_my_account() takes L0 first, so a request that
  -- committed before this point is seen and none can commit while this holds L0 (expert review).
  select a.deletion_requested_at is not null into v_deleting
    from app.accounts a where a.user_id = v_user;
  if not found then
    return jsonb_build_object('status', 'rejected', 'result', null,
                              'rejection', jsonb_build_object('code', 'account_missing'));
  end if;
  if v_deleting then
    return jsonb_build_object('status', 'rejected', 'result', null,
                              'rejection', jsonb_build_object('code', 'account_deleting'));
  end if;

  select * into v_stage from app.restore_staging s where s.id = p_restore_id and s.user_id = v_user for update;
  if not found then
    return jsonb_build_object('status', 'not_applied', 'result', null);
  end if;
  if v_stage.result is not null then
    return jsonb_build_object('status', case when v_stage.result = 'applied' then 'already_applied' else 'not_applied' end,
                              'result', null);
  end if;
  -- Too late: the verdict reads `not_applied` 180 s after the start, so a call at 140 s or more
  -- (transaction time) writes `not_applied` and changes nothing; any `applied` then commits before
  -- 180 s (140 s, the REST setup and commit, and at most the 30 s statement; user, 2026-11-07).
  -- The bound relies on PostgREST applying the function's 30 s setting: only `authenticated`
  -- executes this function, and it reaches it through REST; a direct SQL call has no such timeout.
  if v_now - v_stage.created_at >= 140000 then
    update app.restore_staging set result = 'not_applied', reason = 'too_late', payload = null, finished_at = v_now
     where id = p_restore_id;
    return jsonb_build_object('status', 'not_applied', 'result', null);
  end if;
  v_payload := v_stage.payload;
  if v_payload is null then
    return jsonb_build_object('status', 'not_applied', 'result', null);
  end if;

  -- Format 1 only, and the five tables must be arrays; anything else is refused before any lock on
  -- the account's rows and before anything changes.
  if jsonb_typeof(v_payload -> 'format_version') is distinct from 'number'
     or (v_payload ->> 'format_version') is distinct from '1'
     or jsonb_typeof(v_payload -> 'nodes') is distinct from 'array'
     or jsonb_typeof(v_payload -> 'bits') is distinct from 'array'
     or jsonb_typeof(v_payload -> 'chunks') is distinct from 'array'
     or jsonb_typeof(v_payload -> 'scratch_breakdowns') is distinct from 'array'
     or jsonb_typeof(v_payload -> 'staged_candidates') is distinct from 'array' then
    update app.restore_staging set result = 'unsupported_format', payload = null, finished_at = v_now
     where id = p_restore_id;
    return jsonb_build_object('status', 'rejected', 'result', null,
                              'rejection', jsonb_build_object('code', 'unsupported_format'));
  end if;

  perform n.id from app.nodes n where n.user_id = v_user order by n.id for update;
  perform b.id from app.bits b where b.user_id = v_user order by b.id for update;

  if p_expected_fingerprint is distinct from internal.account_fingerprint(v_user) then
    update app.restore_staging set result = 'account_changed', payload = null, finished_at = v_now
     where id = p_restore_id;
    return jsonb_build_object('status', 'rejected', 'result', null,
                              'rejection', jsonb_build_object('code', 'account_changed'));
  end if;

  -- The versions of the rows being replaced: a restored row gets greatest(backup, current) + 1.
  select coalesce(jsonb_object_agg(n.id::text, n.version), '{}') into v_old_nodes
    from app.nodes n where n.user_id = v_user;
  select coalesce(jsonb_object_agg(b.id::text, b.version), '{}') into v_old_bits
    from app.bits b where b.user_id = v_user;
  select coalesce(jsonb_object_agg(s.id::text, s.version), '{}') into v_old_scratch
    from app.scratch_breakdowns s where s.user_id = v_user;
  select coalesce(jsonb_object_agg(k.id::text, k.version), '{}') into v_old_staged
    from app.staged_candidates k where k.user_id = v_user;

  delete from app.staged_candidates where user_id = v_user;
  delete from app.scratch_breakdowns where user_id = v_user;
  delete from app.chunks where user_id = v_user;
  delete from app.bits where user_id = v_user;
  delete from app.nodes where user_id = v_user;

  insert into app.nodes (id, user_id, title, color, icon, deadline, deadline_all_day, mtime, created_at,
                         version, parent_id, level, x, y, deleted_at, archived_at, system_role,
                         hidden_from_grid, past_deadline_dismissed, favorite_order)
  select r.id, v_user, r.title, r.color, r.icon, r.deadline, coalesce(r.deadline_all_day, false), r.mtime,
         r.created_at,
         greatest(coalesce(r.version, 1), coalesce((v_old_nodes ->> r.id::text)::integer, 0)) + 1,
         r.parent_id, r.level, r.x, r.y, r.deleted_at, r.archived_at, r.system_role,
         coalesce(r.hidden_from_grid, false), coalesce(r.past_deadline_dismissed, false), r.favorite_order
    from jsonb_populate_recordset(null::app.nodes, v_payload -> 'nodes') r;

  insert into app.bits (id, user_id, title, description, icon, deadline, deadline_all_day, priority, status,
                        mtime, created_at, version, parent_id, x, y, deleted_at, archived_at,
                        past_deadline_dismissed)
  select r.id, v_user, r.title, coalesce(r.description, ''), r.icon, r.deadline,
         coalesce(r.deadline_all_day, false), r.priority, coalesce(r.status, 'active'), r.mtime, r.created_at,
         greatest(coalesce(r.version, 1), coalesce((v_old_bits ->> r.id::text)::integer, 0)) + 1,
         r.parent_id, r.x, r.y, r.deleted_at, r.archived_at, coalesce(r.past_deadline_dismissed, false)
    from jsonb_populate_recordset(null::app.bits, v_payload -> 'bits') r;

  insert into app.chunks (id, user_id, title, description, time, time_all_day, status, "order", parent_id)
  select r.id, v_user, r.title, coalesce(r.description, ''), r.time, coalesce(r.time_all_day, false),
         coalesce(r.status, 'incomplete'), r."order", r.parent_id
    from jsonb_populate_recordset(null::app.chunks, v_payload -> 'chunks') r;

  insert into app.scratch_breakdowns (id, user_id, scratch_bit_id, content, "order", created_at, consumed_at, version)
  select r.id, v_user, r.scratch_bit_id, r.content, r."order", r.created_at, r.consumed_at,
         greatest(coalesce(r.version, 1), coalesce((v_old_scratch ->> r.id::text)::integer, 0)) + 1
    from jsonb_populate_recordset(null::app.scratch_breakdowns, v_payload -> 'scratch_breakdowns') r;

  insert into app.staged_candidates (id, user_id, scratch_bit_id, source_breakdown_id, result_type, lifecycle,
                                     created_at, updated_at, version)
  select r.id, v_user, r.scratch_bit_id, r.source_breakdown_id, r.result_type, coalesce(r.lifecycle, 'staged'),
         r.created_at, r.updated_at,
         greatest(coalesce(r.version, 1), coalesce((v_old_staged ->> r.id::text)::integer, 0)) + 1
    from jsonb_populate_recordset(null::app.staged_candidates, v_payload -> 'staged_candidates') r;

  -- What the file still holds archived on its own does not come back (Hook 10, "No Bit archived on its own").
  perform internal.settle_lone_archives(v_user);

  update app.restore_staging set result = 'applied', payload = null, finished_at = v_now
   where id = p_restore_id;

  return jsonb_build_object('status', 'applied', 'result', jsonb_build_object('server_now', v_now));
end
$function$;

CREATE OR REPLACE FUNCTION public.update_bit(p_id uuid, p_changes jsonb, p_extend_parent boolean DEFAULT false, p_pull jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_allowed constant text[] := array[
    'title', 'description', 'icon', 'deadline', 'deadline_all_day', 'priority', 'status', 'parent_id', 'x', 'y',
    'past_deadline_dismissed'
  ];
  v_key text;
  v_extend boolean := coalesce(p_extend_parent, false);
  v_old app.bits;
  v_new app.bits;
  v_rec app.bits;
  v_parent app.nodes;
  v_oldparent app.nodes;
  v_cur uuid;
  v_target uuid;
  v_attempt integer;
  v_position boolean;
  v_touches boolean;
  v_check boolean;
  v_extended boolean := false;
  v_touch_ids uuid[];
  v_bit jsonb;
  v_nodes jsonb;
  v_rej jsonb;
  v_locked uuid[];
  v_settled boolean := false;
  v_pulls boolean;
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
      raise exception 'update_bit does not accept the key %', v_key using errcode = '22023';
    end if;
  end loop;
  if not internal.valid_pull(p_pull, array['chunks']) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'invalid_input'));
  end if;
  v_pulls := exists (select 1 from internal.pull_entries(p_pull));
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

  select * into v_old from app.bits where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if p_changes ? 'parent_id' and jsonb_typeof(p_changes -> 'parent_id') = 'null' then
    return internal.envelope('rejected', null, internal.changes('[]', jsonb_build_array(to_jsonb(v_old))),
                             jsonb_build_object('code', 'invalid_target'));
  end if;

  -- The Grid the Bit ends up in: the Grid advisory lock first, then the row locks (S30).
  v_target := case when p_changes ? 'parent_id' then (p_changes ->> 'parent_id')::uuid else v_old.parent_id end;
  v_position := p_changes ?| array['parent_id', 'x', 'y'];
  if v_position then
    perform internal.lock_grid(v_user, v_target);
  end if;

  -- Row locks: the old and the target parent Node, in one statement ordered by id, then the Bit
  -- (Nodes before Bits, as the lifecycle functions do), then the Chunks that the call names. The set
  -- is settled only when the ids that the statement returned hold the Bit's parent and the target as
  -- they are now: the Bit may have moved while the call waited, and a row deleted and inserted again
  -- (restore_account) is not locked by the wait. Otherwise the block is rolled back by a private
  -- SQLSTATE, which lets its row locks go, before the next try.
  for v_attempt in 1 .. 3 loop
    begin
      select parent_id into v_cur from app.bits where id = p_id and user_id = v_user;
      if not found then
        return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
      end if;
      select coalesce(array_agg(id), '{}') into v_locked from (
        select n.id from app.nodes n
         where n.user_id = v_user and n.id in (v_cur, v_target) order by n.id for update
      ) locked;
      select * into v_old from app.bits where id = p_id and user_id = v_user for update;
      v_settled := found
                   and not exists (
                     select 1 from app.nodes n
                      where n.user_id = v_user and n.id in (v_old.parent_id, v_target) and n.id <> all (v_locked)
                   );
      if v_settled and v_pulls then
        v_settled := internal.lock_pulled(v_user, null, p_id, p_pull);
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
    raise exception 'update_bit could not settle its lock set' using errcode = '40001';
  end if;
  if v_position and not (p_changes ? 'parent_id') and v_old.parent_id is distinct from v_target then
    raise exception 'update_bit: the Bit moved while the call waited' using errcode = '40001';
  end if;

  v_rec := jsonb_populate_record(null::app.bits, p_changes);
  v_new := v_old;
  if p_changes ? 'title' then v_new.title := v_rec.title; end if;
  if p_changes ? 'description' then v_new.description := v_rec.description; end if;
  if p_changes ? 'icon' then v_new.icon := v_rec.icon; end if;
  if p_changes ? 'deadline' then v_new.deadline := v_rec.deadline; end if;
  if p_changes ? 'deadline_all_day' then v_new.deadline_all_day := v_rec.deadline_all_day; end if;
  if p_changes ? 'priority' then v_new.priority := v_rec.priority; end if;
  if p_changes ? 'status' then v_new.status := v_rec.status; end if;
  if p_changes ? 'parent_id' then v_new.parent_id := v_rec.parent_id; end if;
  if p_changes ? 'x' then v_new.x := v_rec.x; end if;
  if p_changes ? 'y' then v_new.y := v_rec.y; end if;
  if p_changes ? 'past_deadline_dismissed' then v_new.past_deadline_dismissed := v_rec.past_deadline_dismissed; end if;

  if internal.pull_misfits(p_pull, v_new.deadline, v_new.deadline_all_day) then
    return internal.envelope('rejected', null, internal.changes('[]', jsonb_build_array(to_jsonb(v_old))),
                             jsonb_build_object('code', 'invalid_input'));
  end if;

  -- A call that pulls always writes the Bit itself, as in update_node().
  v_touches := v_pulls or v_new.title is distinct from v_old.title or v_new.description is distinct from v_old.description
               or v_new.icon is distinct from v_old.icon or v_new.deadline is distinct from v_old.deadline
               or v_new.deadline_all_day is distinct from v_old.deadline_all_day
               or v_new.priority is distinct from v_old.priority or v_new.status is distinct from v_old.status
               or v_new.past_deadline_dismissed is distinct from v_old.past_deadline_dismissed;
  if not v_touches and v_new.parent_id is not distinct from v_old.parent_id
     and v_new.x is not distinct from v_old.x and v_new.y is not distinct from v_old.y then
    return internal.envelope('applied');
  end if;

  v_bit := to_jsonb(v_old);
  select * into v_parent from app.nodes where id = v_new.parent_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, internal.changes('[]', jsonb_build_array(v_bit)),
                             jsonb_build_object('code', 'not_found'));
  end if;
  v_rej := jsonb_build_array(to_jsonb(v_parent));
  if v_new.parent_id is distinct from v_old.parent_id then
    select * into v_oldparent from app.nodes where id = v_old.parent_id and user_id = v_user;
    v_rej := v_rej || jsonb_build_array(to_jsonb(v_oldparent));
    -- One in the Archive stays with its project: moved away it would be archived on its own (Hooks 8 and 10).
    if v_old.archived_at is not null or v_parent.system_role is not null or v_oldparent.system_role = 'inbox' then
      return internal.envelope('rejected', null, internal.changes(v_rej, jsonb_build_array(v_bit)),
                               jsonb_build_object('code', 'invalid_target'));
    end if;
    if v_parent.deleted_at is not null or v_parent.archived_at is not null then
      return internal.envelope('rejected', null, internal.changes(v_rej, jsonb_build_array(v_bit)),
                               jsonb_build_object('code', 'parent_inactive'));
    end if;
  end if;

  if (v_new.parent_id is distinct from v_old.parent_id or v_new.x <> v_old.x or v_new.y <> v_old.y)
     and not (coalesce(v_parent.system_role, '') = 'inbox' and v_new.x = 0 and v_new.y = 0)
     and internal.cell_taken(v_user, v_new.parent_id, v_new.x, v_new.y, null, p_id) then
    return internal.envelope('rejected', null, internal.changes(v_rej, jsonb_build_array(v_bit)),
                             jsonb_build_object('code', 'cell_taken'));
  end if;

  -- Hook 2.
  v_check := v_new.deadline is distinct from v_old.deadline or v_new.deadline_all_day is distinct from v_old.deadline_all_day
             or v_new.parent_id is distinct from v_old.parent_id;
  if v_check and v_new.deadline is not null and v_parent.deadline is not null
     and internal.deadline_after(v_new.deadline, v_new.deadline_all_day, v_parent.deadline, v_parent.deadline_all_day) then
    if not v_extend then
      return internal.envelope('rejected', null, internal.changes(v_rej, jsonb_build_array(v_bit)),
                               jsonb_build_object('code', 'deadline_exceeds_parent', 'table', 'nodes'));
    end if;
    v_extended := true;
  end if;

  update app.bits
     set title = v_new.title, description = v_new.description, icon = v_new.icon, deadline = v_new.deadline,
         deadline_all_day = v_new.deadline_all_day, priority = v_new.priority, status = v_new.status,
         parent_id = v_new.parent_id, x = v_new.x, y = v_new.y,
         past_deadline_dismissed = v_new.past_deadline_dismissed,
         mtime = case when v_touches then v_now else mtime end,
         version = version + 1
   where id = p_id and user_id = v_user
  returning to_jsonb(app.bits.*) into v_bit;

  v_touch_ids := case
    when v_new.parent_id is distinct from v_old.parent_id then array[v_old.parent_id, v_new.parent_id]
    when v_touches then array[v_new.parent_id]
    else '{}'::uuid[]
  end;
  with upd as (
    update app.nodes n
       set mtime = v_now,
           deadline = case when v_extended and n.id = v_parent.id then v_new.deadline else n.deadline end,
           deadline_all_day = case when v_extended and n.id = v_parent.id then v_new.deadline_all_day else n.deadline_all_day end,
           version = case when v_extended and n.id = v_parent.id then n.version + 1 else n.version end
     where n.user_id = v_user and n.id = any (v_touch_ids)
    returning to_jsonb(n.*) as j
  )
  select coalesce(jsonb_agg(j), '[]'::jsonb) into v_nodes from upd;

  if v_pulls then
    select * into v_written from internal.write_pulled(v_user, v_now, null, p_id, v_new.deadline, v_new.deadline_all_day,
                                                       p_pull, 0);
    return internal.envelope('applied', null, internal.changes(
      v_nodes, jsonb_build_array(v_bit), internal.chunk_rows(v_user, v_written.chunk_ids)));
  end if;

  return internal.envelope('applied', null, internal.changes(v_nodes, jsonb_build_array(v_bit)));
end
$function$;

revoke create on schema internal from griddo_writer;
revoke create on schema public from griddo_writer;

-- Every account. Nodes before Bits as every function does: reads go on, writes wait until this file has ended, steps,
-- rows and candidates too, since each such write locks its Bit or its Node; a call that holds rows ends before it.
do $settle$
begin
  lock table app.nodes, app.bits in exclusive mode;
  perform internal.settle_lone_archives(null);
end
$settle$;
