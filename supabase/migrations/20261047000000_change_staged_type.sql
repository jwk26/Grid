-- Task 283: the Change staged type command (SCHEMA §Atomic command matrix: Change staged type;
-- §Inbox/Triage command functions; §Locks; Hook 13). One revision-checked change of a staged
-- candidate's result type, with no production caller until the 아이디어 screen phase (expand).
--
-- Same shape as unstage_candidate (Task 222): `security definer`, owner griddo_writer, no
-- `operationId` parameter. No reconcile function: after an unknown outcome the client refetches
-- the snapshot and classifies the rows by the matrix rule. Locks: the Scratch is found through the
-- source (unlocked read), then the Inbox Node and the Scratch Bit `for update`
-- (internal.lock_bit_and_node), then the source row `for update`, then the candidate is read; the
-- candidate is written before the source version, as Stage and Unstage do.

grant create on schema internal to griddo_writer;
grant create on schema public to griddo_writer;

-- ---------------------------------------------------------------------------------------------
-- change_staged_type(p_candidate_id, p_candidate_expected_version, p_source_id,
--                    p_source_expected_version, p_result_type)
-- Sets the candidate's result_type, created_at and updated_at (the transaction time, so it sorts
-- first in its new subsection) and version + 1, and the source row's version + 1 (content,
-- `order`, created_at and consumed_at unchanged). Result: {id} (the candidate id).
-- Checks, in SCHEMA's order: a null argument raises 22023; account_missing; account_deleting
-- (SCHEMA §Account deletion, as every write function); a type other than
-- node or bit is invalid_input before any lock; a missing source is invalid_target when a
-- candidate of that id sits on another source and conflict otherwise; the source's Scratch missing
-- is not_found; that Scratch inactive or outside the Inbox is invalid_target (unlike Unstage;
-- checked right after its lock, before the source is locked, so a Scratch that trash_scratch or
-- archive_scratch changed before or while the call waits is answered here, and a source deleted
-- and its Scratch trashed while the call waits is invalid_target, not conflict); a candidate
-- of another source is invalid_target; the postcondition found is already_applied; a missing
-- candidate, a consumed source or another version of either row is conflict; and only with both
-- versions matching is the candidate's own type invalid_input. already_applied and the refusals
-- after the lock carry the current source and candidate rows, so a second tab's snapshot catches up.
create function public.change_staged_type(
  p_candidate_id uuid, p_candidate_expected_version integer, p_source_id uuid, p_source_expected_version integer,
  p_result_type text
) returns jsonb
  language plpgsql volatile security definer set search_path = ''
  as $$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_scratch_id uuid;
  v_scratch app.bits;
  v_src app.scratch_breakdowns;
  v_cur app.staged_candidates;
  v_by_src app.staged_candidates;
  v_cands jsonb;
  v_cand jsonb;
  v_new jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_candidate_id is null or p_candidate_expected_version is null or p_source_id is null
     or p_source_expected_version is null or p_result_type is null then
    raise exception 'change_staged_type needs every argument' using errcode = '22023';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;
  if p_result_type not in ('node', 'bit') then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'invalid_input'));
  end if;

  select scratch_bit_id into v_scratch_id from app.scratch_breakdowns where id = p_source_id and user_id = v_user;
  if v_scratch_id is null then
    -- No source. A candidate of that id can still exist on another source (invalid_target, as
    -- Unstage); otherwise the Stage was undone or never ran. Unlocked read, no write.
    select * into v_cur from app.staged_candidates where id = p_candidate_id and user_id = v_user;
    if v_cur.id is not null then
      return internal.envelope('rejected', null, internal.inbox_changes('[]', '[]', jsonb_build_array(to_jsonb(v_cur))),
                               jsonb_build_object('code', 'invalid_target'));
    end if;
    return internal.envelope('conflict', null, '{}');
  end if;
  v_scratch := internal.lock_bit_and_node(v_user, v_scratch_id);
  if v_scratch.id is null then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if not internal.active_inbox_scratch(v_user, v_scratch) then
    select * into v_src from app.scratch_breakdowns where id = p_source_id and user_id = v_user;
    select coalesce(jsonb_agg(to_jsonb(c)), '[]'::jsonb) into v_cands
      from app.staged_candidates c
     where c.user_id = v_user and (c.id = p_candidate_id or c.source_breakdown_id = p_source_id);
    return internal.envelope('rejected', null,
                             internal.inbox_changes(jsonb_build_array(to_jsonb(v_scratch)),
                                                    case when v_src.id is null then '[]' else jsonb_build_array(to_jsonb(v_src)) end,
                                                    v_cands),
                             jsonb_build_object('code', 'invalid_target'));
  end if;
  select * into v_src from app.scratch_breakdowns where id = p_source_id and user_id = v_user for update;
  if v_src.id is not null and v_src.scratch_bit_id <> v_scratch_id then
    -- The id was deleted and added again under another Scratch between the unlocked read and the lock.
    raise exception 'could not settle the lock set of Breakdown %', p_source_id using errcode = '40001';
  end if;
  select * into v_cur from app.staged_candidates where id = p_candidate_id and user_id = v_user;
  if v_src.id is null then
    -- Deleted while this call waited for the lock: same verdict as the unlocked branch above.
    if v_cur.id is not null then
      return internal.envelope('rejected', null, internal.inbox_changes('[]', '[]', jsonb_build_array(to_jsonb(v_cur))),
                               jsonb_build_object('code', 'invalid_target'));
    end if;
    return internal.envelope('conflict', null, internal.inbox_changes(jsonb_build_array(to_jsonb(v_scratch))));
  end if;
  select * into v_by_src from app.staged_candidates where source_breakdown_id = p_source_id and user_id = v_user;
  select coalesce(jsonb_agg(to_jsonb(c)), '[]'::jsonb) into v_cands
    from app.staged_candidates c
   where c.user_id = v_user and (c.id = p_candidate_id or c.source_breakdown_id = p_source_id);

  if v_cur.id is not null and v_cur.source_breakdown_id <> p_source_id then
    return internal.envelope('rejected', null,
                             internal.inbox_changes('[]', jsonb_build_array(to_jsonb(v_src)), v_cands),
                             jsonb_build_object('code', 'invalid_target'));
  end if;
  if v_cur.id is not null and v_by_src.id = v_cur.id and v_cur.lifecycle = 'staged'
     and v_cur.result_type = p_result_type and v_cur.version = p_candidate_expected_version + 1
     and v_src.consumed_at is null and v_src.version = p_source_expected_version + 1 then
    return internal.envelope('already_applied', jsonb_build_object('id', p_candidate_id),
                             internal.inbox_changes('[]', jsonb_build_array(to_jsonb(v_src)), v_cands));
  end if;
  if v_cur.id is null or v_by_src.id is distinct from v_cur.id or v_cur.lifecycle <> 'staged'
     or v_cur.version <> p_candidate_expected_version
     or v_src.consumed_at is not null or v_src.version <> p_source_expected_version then
    return internal.envelope('conflict', null,
                             internal.inbox_changes('[]', jsonb_build_array(to_jsonb(v_src)), v_cands));
  end if;
  if v_cur.result_type = p_result_type then
    return internal.envelope('rejected', null,
                             internal.inbox_changes('[]', jsonb_build_array(to_jsonb(v_src)), v_cands),
                             jsonb_build_object('code', 'invalid_input'));
  end if;

  update app.staged_candidates
     set result_type = p_result_type, created_at = v_now, updated_at = v_now, version = version + 1
   where id = p_candidate_id and user_id = v_user
  returning to_jsonb(app.staged_candidates.*) into v_cand;
  update app.scratch_breakdowns set version = version + 1 where id = p_source_id and user_id = v_user
  returning to_jsonb(app.scratch_breakdowns.*) into v_new;

  return internal.envelope('applied', jsonb_build_object('id', p_candidate_id),
                           internal.inbox_changes('[]', jsonb_build_array(v_new), jsonb_build_array(v_cand)));
end
$$;

-- ---------------------------------------------------------------------------------------------
alter function public.change_staged_type(uuid, integer, uuid, integer, text) owner to griddo_writer;
revoke all on function public.change_staged_type(uuid, integer, uuid, integer, text) from public, anon, authenticated, service_role;
grant execute on function public.change_staged_type(uuid, integer, uuid, integer, text) to authenticated;
revoke create on schema internal from griddo_writer;
revoke create on schema public from griddo_writer;
