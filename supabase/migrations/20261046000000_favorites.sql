-- Task 274: Favorites storage (R6; SCHEMA nodes `favoriteOrder`, §Constraints, §Exposed functions,
-- Favorites, §Locks, §Account backup Format versions).
--
-- Adds app.nodes.favorite_order (nullable integer: the Node's place among the account's Favorites,
-- from 0), its CHECKs and the deferrable unique constraint, and public.set_favorite(). Replaces
-- internal.undo_placement(), reconcile_undo_direct_placement() and reconcile_undo_staged_placement()
-- so their Node row comparison leaves out favorite_order on both sides, and restore_account() so its
-- column list carries favorite_order. Expand only: no function, column or result shape that deployed
-- code uses changes; a client that does not know the column keeps its placement Undo, and the
-- snapshot rows only gain a key.
--
-- SQL function checklist (PLANNING_STANDARD §6, S38) for set_favorite():
--   (1) schema: `public`, a client function;
--   (2) owner: `security definer`, owned by griddo_writer, so RLS applies inside it (internal.uid());
--   (3) empty search_path, schema-qualified names;
--   (4) EXECUTE revoked from public, anon and service_role, granted to authenticated alone;
--   (5) locks, in this order: an advisory lock per account for Favorites (key 'favorites:' || user,
--       taken by no other function), then the target Node and every Favorite `for update`, ordered
--       by id (SCHEMA §Locks); the rows are read again after the locks;
--   (6) result: the write envelope; `changes.nodes.upserted` holds every Node whose favorite_order
--       changed; no mtime and no other column is written, and version + 1 once on each changed Node.
-- The three replaced Undo functions and restore_account() keep their owner, grants and signatures
-- (`create or replace`).

grant create on schema internal to griddo_writer;
grant create on schema public to griddo_writer;

alter table app.nodes
  add column favorite_order integer,
  add constraint nodes_favorite_order_check check (favorite_order is null or favorite_order >= 0),
  add constraint nodes_favorite_not_system check (favorite_order is null or system_role is null),
  add constraint nodes_user_favorite_order_key unique (user_id, favorite_order) deferrable initially immediate;

-- ---------------------------------------------------------------------------------------------
-- The placement Undo functions compare a placed Node's whole row with the row the client sends;
-- both sides now leave out favorite_order (the version comparison still stops an Undo after a
-- Favorite change).


create or replace FUNCTION internal.undo_placement(p_result jsonb, p_source jsonb, p_candidate jsonb, p_staged boolean)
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

  select id into v_inbox from app.nodes where user_id = v_user and system_role = 'inbox';
  if v_inbox is null then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  perform 1 from app.nodes
   where user_id = v_user and id in (v_inbox, v_parent, case when v_isnode then v_rid end)
   order by id for update;

  select * into v_scratch from app.bits where id = v_scid and user_id = v_user;
  if v_scratch.id is null then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_scratch.parent_id <> v_inbox then
    return internal.envelope('rejected', null, internal.inbox_changes(jsonb_build_array(to_jsonb(v_scratch))),
                             jsonb_build_object('code', 'invalid_target'));
  end if;
  perform 1 from app.bits
   where user_id = v_user and id in (v_scid, case when not v_isnode then v_rid end)
   order by id for update;
  select * into v_scratch from app.bits where id = v_scid and user_id = v_user;
  if v_scratch.id is null or v_scratch.parent_id <> v_inbox then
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

create or replace FUNCTION public.reconcile_undo_direct_placement(p_result jsonb, p_source jsonb)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
    with u as (select (select auth.uid()) as id),
    acct as (
      select exists (select 1 from app.accounts a, u where a.user_id = u.id) as ok,
             exists (select 1 from app.accounts a, u
                      where a.user_id = u.id and a.deletion_requested_at is not null) as deleting
    ),
    k as (
      select (jsonb_typeof(p_result) = 'object' and jsonb_typeof(p_source) = 'object') as shaped,
             (p_result ->> 'id')::uuid as rid, (p_source ->> 'id')::uuid as sid,
             (p_source ->> 'scratch_bit_id')::uuid as scid, null::uuid as cid,
             (p_result ->> 'parent_id')::uuid as pid, jsonb_exists(p_result, 'level') as isnode
    ),
    rn as (select n.* from app.nodes n, u, k where n.user_id = u.id and n.id = k.rid),
    rb as (select b.* from app.bits b, u, k where b.user_id = u.id and b.id = k.rid),
    src as (select r.* from app.scratch_breakdowns r, u, k where r.user_id = u.id and r.id = k.sid),
    sc as (select b.* from app.bits b, u, k where b.user_id = u.id and b.id = k.scid),
    cand as (select c.* from app.staged_candidates c, u, k where c.user_id = u.id and c.id = k.cid),
    bysrc as (select c.* from app.staged_candidates c, u, k where c.user_id = u.id and c.source_breakdown_id = k.sid),
    kids as (
      select (exists (select 1 from app.nodes n, u, k where n.user_id = u.id and n.parent_id = k.rid)
           or exists (select 1 from app.bits b, u, k where b.user_id = u.id and b.parent_id = k.rid)
           or exists (select 1 from app.chunks c, u, k where c.user_id = u.id and c.parent_id = k.rid)) as any
    ),
    par as (select (k.pid is null or exists (select 1 from app.nodes n, u where n.user_id = u.id and n.id = k.pid)) as ok from k),
    act as (
      select exists (
        select 1 from sc join app.nodes n on n.user_id = sc.user_id and n.id = sc.parent_id
         where sc.deleted_at is null and sc.archived_at is null
           and n.system_role = 'inbox' and n.deleted_at is null and n.archived_at is null
      ) as ok
    ),
    snap as (
      select coalesce(
        (p_result ->> 'version')::integer = 1 and (p_result -> 'created_at') = (p_result -> 'mtime')
        and (p_result ->> 'deleted_at') is null and (p_result ->> 'archived_at') is null
        and (not k.isnode or ((p_result ->> 'system_role') is null and (p_result ->> 'hidden_from_grid')::boolean = false))
        and (p_source -> 'consumed_at') = (p_result -> 'created_at'), false) as ok
      from k
    ),
    post as (
      select coalesce(
        not exists (select 1 from rn) and not exists (select 1 from rb) and not kids.any
        and exists (select 1 from src where (to_jsonb(src) - 'user_id') = ((p_source - 'user_id')
              || jsonb_build_object('consumed_at', null, 'version', (p_source ->> 'version')::integer + 1)))
        and not exists (select 1 from bysrc), false) as ok
      from kids
    ),
    pre as (
      select coalesce(
        snap.ok and not kids.any and par.ok
        and exists (select 1 from src where (to_jsonb(src) - 'user_id') = (p_source - 'user_id'))
        and (case when k.isnode then exists (select 1 from rn where (to_jsonb(rn) - 'user_id' - 'favorite_order') = (p_result - 'user_id' - 'favorite_order')) and not exists (select 1 from rb)
                  else exists (select 1 from rb where (to_jsonb(rb) - 'user_id') = (p_result - 'user_id')) and not exists (select 1 from rn) end)
        and not exists (select 1 from bysrc), false) as ok
      from k, snap, kids, par
    ),
    verdict as (
      select case
        when not acct.ok then 'account_missing'
        when acct.deleting then 'account_deleting'
        when not k.shaped or k.rid is null or k.sid is null or k.scid is null then 'conflict'
        when post.ok then 'already_applied'
        when not act.ok then 'rejected'
        when pre.ok then 'not_applied'
        else 'conflict'
      end as s
      from acct, k, post, act, pre
    )
    select case when verdict.s in ('account_missing', 'account_deleting')
      then jsonb_build_object('status', 'rejected', 'result', null, 'changes', '{}'::jsonb,
                              'rejection', jsonb_build_object('code', verdict.s))
      else jsonb_build_object('status', verdict.s, 'result', null, 'changes', coalesce((select jsonb_object_agg(t.k, t.v) from (values
        ('nodes', case when exists (select 1 from rn) then jsonb_build_object('upserted', (select jsonb_agg(to_jsonb(rn)) from rn), 'deleted', '[]'::jsonb) end),
        ('bits', case when exists (select 1 from sc union all select 1 from rb)
           then jsonb_build_object('upserted', (select jsonb_agg(to_jsonb(w)) from (select * from sc union select * from rb) w), 'deleted', '[]'::jsonb) end),
        ('scratch_breakdowns', case when exists (select 1 from src) then jsonb_build_object('upserted', (select jsonb_agg(to_jsonb(src)) from src), 'deleted', '[]'::jsonb) end),
        ('staged_candidates', case when exists (select 1 from cand union all select 1 from bysrc)
           then jsonb_build_object('upserted', (select jsonb_agg(to_jsonb(x)) from (select * from cand union select * from bysrc) x), 'deleted', '[]'::jsonb) end)
      ) as t(k, v) where t.v is not null), '{}'::jsonb))
        || case when verdict.s = 'rejected' then jsonb_build_object('rejection', jsonb_build_object('code', 'invalid_target')) else '{}'::jsonb end
    end
    from verdict
  $function$;

create or replace FUNCTION public.reconcile_undo_staged_placement(p_result jsonb, p_source jsonb, p_candidate jsonb)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
    with u as (select (select auth.uid()) as id),
    acct as (
      select exists (select 1 from app.accounts a, u where a.user_id = u.id) as ok,
             exists (select 1 from app.accounts a, u
                      where a.user_id = u.id and a.deletion_requested_at is not null) as deleting
    ),
    k as (
      select (jsonb_typeof(p_result) = 'object' and jsonb_typeof(p_source) = 'object' and jsonb_typeof(p_candidate) = 'object') as shaped,
             (p_result ->> 'id')::uuid as rid, (p_source ->> 'id')::uuid as sid,
             (p_source ->> 'scratch_bit_id')::uuid as scid, (p_candidate ->> 'id')::uuid as cid,
             (p_result ->> 'parent_id')::uuid as pid, jsonb_exists(p_result, 'level') as isnode
    ),
    rn as (select n.* from app.nodes n, u, k where n.user_id = u.id and n.id = k.rid),
    rb as (select b.* from app.bits b, u, k where b.user_id = u.id and b.id = k.rid),
    src as (select r.* from app.scratch_breakdowns r, u, k where r.user_id = u.id and r.id = k.sid),
    sc as (select b.* from app.bits b, u, k where b.user_id = u.id and b.id = k.scid),
    cand as (select c.* from app.staged_candidates c, u, k where c.user_id = u.id and c.id = k.cid),
    bysrc as (select c.* from app.staged_candidates c, u, k where c.user_id = u.id and c.source_breakdown_id = k.sid),
    kids as (
      select (exists (select 1 from app.nodes n, u, k where n.user_id = u.id and n.parent_id = k.rid)
           or exists (select 1 from app.bits b, u, k where b.user_id = u.id and b.parent_id = k.rid)
           or exists (select 1 from app.chunks c, u, k where c.user_id = u.id and c.parent_id = k.rid)) as any
    ),
    par as (select (k.pid is null or exists (select 1 from app.nodes n, u where n.user_id = u.id and n.id = k.pid)) as ok from k),
    act as (
      select exists (
        select 1 from sc join app.nodes n on n.user_id = sc.user_id and n.id = sc.parent_id
         where sc.deleted_at is null and sc.archived_at is null
           and n.system_role = 'inbox' and n.deleted_at is null and n.archived_at is null
      ) as ok
    ),
    snap as (
      select coalesce(
        (p_result ->> 'version')::integer = 1 and (p_result -> 'created_at') = (p_result -> 'mtime')
        and (p_result ->> 'deleted_at') is null and (p_result ->> 'archived_at') is null
        and (not k.isnode or ((p_result ->> 'system_role') is null and (p_result ->> 'hidden_from_grid')::boolean = false))
        and (p_source -> 'consumed_at') = (p_result -> 'created_at')
        and (p_candidate ->> 'scratch_bit_id') = (p_source ->> 'scratch_bit_id')
        and (p_candidate ->> 'source_breakdown_id') = (p_source ->> 'id')
        and (p_candidate ->> 'result_type') = case when k.isnode then 'node' else 'bit' end
        and (p_candidate ->> 'lifecycle') = 'staged', false) as ok
      from k
    ),
    post as (
      select coalesce(
        not exists (select 1 from rn) and not exists (select 1 from rb) and not kids.any
        and exists (select 1 from src where (to_jsonb(src) - 'user_id') = ((p_source - 'user_id')
              || jsonb_build_object('consumed_at', null, 'version', (p_source ->> 'version')::integer + 1)))
        and exists (select 1 from cand, bysrc where bysrc.id = cand.id and cand.updated_at >= cand.created_at
              and (to_jsonb(cand) - 'user_id' - 'updated_at') = ((p_candidate - 'user_id' - 'updated_at')
                  || jsonb_build_object('version', (p_candidate ->> 'version')::integer + 1))), false) as ok
      from kids
    ),
    pre as (
      select coalesce(
        snap.ok and not kids.any and par.ok
        and exists (select 1 from src where (to_jsonb(src) - 'user_id') = (p_source - 'user_id'))
        and (case when k.isnode then exists (select 1 from rn where (to_jsonb(rn) - 'user_id' - 'favorite_order') = (p_result - 'user_id' - 'favorite_order')) and not exists (select 1 from rb)
                  else exists (select 1 from rb where (to_jsonb(rb) - 'user_id') = (p_result - 'user_id')) and not exists (select 1 from rn) end)
        and not exists (select 1 from cand) and not exists (select 1 from bysrc), false) as ok
      from k, snap, kids, par
    ),
    verdict as (
      select case
        when not acct.ok then 'account_missing'
        when acct.deleting then 'account_deleting'
        when not k.shaped or k.rid is null or k.sid is null or k.scid is null or k.cid is null then 'conflict'
        when post.ok then 'already_applied'
        when not act.ok then 'rejected'
        when pre.ok then 'not_applied'
        else 'conflict'
      end as s
      from acct, k, post, act, pre
    )
    select case when verdict.s in ('account_missing', 'account_deleting')
      then jsonb_build_object('status', 'rejected', 'result', null, 'changes', '{}'::jsonb,
                              'rejection', jsonb_build_object('code', verdict.s))
      else jsonb_build_object('status', verdict.s, 'result', null, 'changes', coalesce((select jsonb_object_agg(t.k, t.v) from (values
        ('nodes', case when exists (select 1 from rn) then jsonb_build_object('upserted', (select jsonb_agg(to_jsonb(rn)) from rn), 'deleted', '[]'::jsonb) end),
        ('bits', case when exists (select 1 from sc union all select 1 from rb)
           then jsonb_build_object('upserted', (select jsonb_agg(to_jsonb(w)) from (select * from sc union select * from rb) w), 'deleted', '[]'::jsonb) end),
        ('scratch_breakdowns', case when exists (select 1 from src) then jsonb_build_object('upserted', (select jsonb_agg(to_jsonb(src)) from src), 'deleted', '[]'::jsonb) end),
        ('staged_candidates', case when exists (select 1 from cand union all select 1 from bysrc)
           then jsonb_build_object('upserted', (select jsonb_agg(to_jsonb(x)) from (select * from cand union select * from bysrc) x), 'deleted', '[]'::jsonb) end)
      ) as t(k, v) where t.v is not null), '{}'::jsonb))
        || case when verdict.s = 'rejected' then jsonb_build_object('rejection', jsonb_build_object('code', 'invalid_target')) else '{}'::jsonb end
    end
    from verdict
  $function$;

create or replace function public.restore_account(p_restore_id uuid, p_expected_fingerprint text)
  returns jsonb
  language plpgsql volatile security definer set search_path = '' set statement_timeout = '30s'
  as $$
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

  update app.restore_staging set result = 'applied', payload = null, finished_at = v_now
   where id = p_restore_id;

  return jsonb_build_object('status', 'applied', 'result', jsonb_build_object('server_now', v_now));
end
$$;

-- ---------------------------------------------------------------------------------------------
-- ensure_account(): its System Node insert named a bare `on conflict do nothing`, which takes
-- every unique constraint as an arbiter and so refuses the deferrable favorite_order one
-- ("ON CONFLICT does not support deferrable unique constraints/exclusion constraints as
-- arbiters"). It now names the partial unique index it guards, uq_nodes_system_role: the only
-- other unique index a System Node insert can meet (the id is fresh and random). The rest of the
-- body is unchanged.

create or replace function public.ensure_account(p_reserved_cells jsonb DEFAULT '[]'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_role text;
  v_node app.nodes;
  v_x integer;
  v_y integer;
  v_written jsonb := '[]'::jsonb;
  v_row jsonb;
  v_inbox uuid;
  v_seeded jsonb := null;
  v_requested bigint;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not internal.valid_reserved_cells(p_reserved_cells) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'invalid_input'));
  end if;

  -- Lock order: the L0 Grid lock, then the account row, then the system Node rows.
  perform internal.lock_grid(v_user, null);

  -- Unlocked read under the L0 lock: a cancel serializes on the same lock, so the value returned
  -- here is consistent with it. The rejection carries the request time and the server's time (S42).
  select a.deletion_requested_at into v_requested from app.accounts a where a.user_id = v_user;
  if v_requested is not null then
    return internal.envelope('rejected', null, '{}', jsonb_build_object(
      'code', 'account_deleting', 'deletion_requested_at', v_requested, 'server_now', v_now));
  end if;

  begin
    insert into app.accounts (user_id, created_at, last_visit_at)
    values (v_user, v_now, v_now)
    on conflict (user_id) do update
      set last_visit_at = greatest(app.accounts.last_visit_at, excluded.last_visit_at);
  exception when foreign_key_violation then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end;

  -- A trashed or archived system Node returns to active in place, in its own cell when
  -- that is free, otherwise in the first free cell; a hidden one stays where it is. When no
  -- cell is free it is skipped and the rest of the call still applies.
  foreach v_role in array array['inbox', 'archive_view'] loop
    select * into v_node from app.nodes
     where user_id = v_user and system_role = v_role
       and (deleted_at is not null or archived_at is not null)
     for update;
    if found then
      if v_node.hidden_from_grid then
        v_x := v_node.x;
        v_y := v_node.y;
      else
        v_x := null;
        select f.x, f.y into v_x, v_y
          from internal.pick_free_cell(v_user, null, p_reserved_cells, v_node.x, v_node.y) f;
        if v_x is distinct from v_node.x or v_y is distinct from v_node.y then
          v_x := null;
          select f.x, f.y into v_x, v_y from internal.pick_free_cell(v_user, null, p_reserved_cells) f;
          if v_x is null then
            continue;
          end if;
        end if;
      end if;
      update app.nodes
         set deleted_at = null, archived_at = null, x = v_x, y = v_y,
             mtime = v_now, version = version + 1
       where id = v_node.id and user_id = v_user
      returning to_jsonb(app.nodes.*) into v_row;
      v_written := v_written || jsonb_build_array(v_row);
    end if;
  end loop;

  foreach v_role in array array['inbox', 'archive_view'] loop
    if exists (select 1 from app.nodes where user_id = v_user and system_role = v_role) then
      continue;
    end if;
    v_x := null;
    select f.x, f.y into v_x, v_y from internal.pick_free_cell(v_user, null, p_reserved_cells) f;
    if v_x is null then
      continue;
    end if;
    insert into app.nodes (id, user_id, title, color, icon, mtime, created_at, level, x, y, system_role)
    select gen_random_uuid(), v_user,
           case v_role when 'inbox' then 'Inbox' else 'Archive' end,
           case v_role when 'inbox' then 'hsl(221, 83%, 53%)' else 'hsl(240, 4%, 46%)' end,
           case v_role when 'inbox' then 'inbox' else 'layers' end,
           v_now, v_now, 0, v_x, v_y, v_role
    on conflict (user_id, system_role) where system_role is not null do nothing
    returning to_jsonb(app.nodes.*) into v_row;
    if v_row is not null then
      v_written := v_written || jsonb_build_array(v_row);
      v_row := null;
    end if;
  end loop;

  -- Step 3 (Task 237): the demo seed, for a guest that has not been seeded and holds no row
  -- besides its system Nodes. The L0 Grid lock and the account row are held; the Inbox Grid lock
  -- comes next, and only for a guest that looks empty, so no Scratch exists whose command could
  -- hold the Inbox lock and wait for the L0 lock (SCHEMA §Locks, Order). The emptiness is
  -- checked again once the Inbox lock is held.
  if internal.is_guest()
     and exists (select 1 from app.accounts where user_id = v_user and seeded_at is null)
     and not exists (select 1 from app.nodes where user_id = v_user and system_role is null)
     and not exists (select 1 from app.bits where user_id = v_user) then
    select id into v_inbox from app.nodes
     where user_id = v_user and system_role = 'inbox' and deleted_at is null and archived_at is null;
    if v_inbox is not null then
      perform internal.lock_grid(v_user, v_inbox);
    end if;
    if not exists (select 1 from app.bits where user_id = v_user) then
      v_seeded := internal.copy_demo_seed(v_user, v_now, v_inbox, p_reserved_cells);
      update app.accounts set seeded_at = v_now where user_id = v_user;
      -- Hook 1: the Inbox is not older than its Scratches. An Inbox made by this call already
      -- carries v_now; one that an earlier call made is touched here and returned in the changes.
      if v_inbox is not null then
        update app.nodes set mtime = v_now where id = v_inbox and user_id = v_user and mtime < v_now
        returning to_jsonb(app.nodes.*) into v_row;
        if v_row is not null then
          v_written := v_written || jsonb_build_array(v_row);
        end if;
      end if;
    end if;
  end if;

  return internal.envelope(
    'applied', null,
    case when jsonb_array_length(v_written) = 0 and v_seeded is null then '{}'::jsonb
         else jsonb_build_object('nodes', jsonb_build_object(
                'upserted', v_written || coalesce(v_seeded -> 'nodes', '[]'::jsonb), 'deleted', '[]'::jsonb))
           || case when v_seeded is null then '{}'::jsonb else jsonb_build_object(
                'bits', jsonb_build_object('upserted', v_seeded -> 'bits', 'deleted', '[]'::jsonb),
                'chunks', jsonb_build_object('upserted', v_seeded -> 'chunks', 'deleted', '[]'::jsonb),
                'scratch_breakdowns', jsonb_build_object('upserted', v_seeded -> 'scratch_breakdowns', 'deleted', '[]'::jsonb),
                'staged_candidates', jsonb_build_object('upserted', v_seeded -> 'staged_candidates', 'deleted', '[]'::jsonb)) end
    end
  );
end
$function$;

-- ---------------------------------------------------------------------------------------------
-- set_favorite(p_node_id, p_position): SCHEMA Favorites.
create function public.set_favorite(p_node_id uuid, p_position integer)
  returns jsonb
  language plpgsql volatile security definer set search_path = ''
  as $$
declare
  v_user uuid := internal.uid();
  v_node app.nodes;
  v_all uuid[];
  v_others uuid[];
  v_new uuid[];
  v_cur integer;
  v_pos integer;
  v_rows jsonb;
  v_attempt integer;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;
  if p_node_id is null then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if p_position is not null and p_position < 0 then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'invalid_input'));
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('favorites:' || v_user::text, 0));
  -- Twice: a restore_account() that commits while the first statement waits deletes the rows it
  -- skipped and inserts new ones the first statement's snapshot cannot see; the second statement
  -- sees and locks them (expert review, Task 274).
  for v_attempt in 1 .. 2 loop
    perform 1 from app.nodes
     where user_id = v_user and (id = p_node_id or favorite_order is not null)
     order by id for update;
  end loop;

  select * into v_node from app.nodes where id = p_node_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_node.system_role is not null then
    return internal.envelope('rejected', null, internal.changes(jsonb_build_array(to_jsonb(v_node))),
                             jsonb_build_object('code', 'invalid_target'));
  end if;

  select coalesce(array_agg(id order by favorite_order, id), '{}') into v_all
    from app.nodes where user_id = v_user and favorite_order is not null;
  v_others := array_remove(v_all, p_node_id);
  v_cur := array_position(v_all, p_node_id);

  if p_position is null then
    if v_cur is null then
      return internal.envelope('applied', null, internal.changes());
    end if;
    v_new := v_others;
  else
    v_pos := least(p_position, cardinality(v_others));
    if v_cur is not null and v_cur - 1 = v_pos then
      return internal.envelope('applied', null, internal.changes());
    end if;
    if v_node.deleted_at is not null or v_node.archived_at is not null then
      return internal.envelope('rejected', null, internal.changes(jsonb_build_array(to_jsonb(v_node))),
                               jsonb_build_object('code', 'invalid_target'));
    end if;
    v_new := v_others[1:v_pos] || p_node_id || v_others[v_pos + 1:cardinality(v_others)];
  end if;

  -- Renumber every Favorite 0, 1, 2 … with no gap; the places are unique only at the end of the
  -- statement, so the renumbering never trips the constraint midway.
  set constraints app.nodes_user_favorite_order_key deferred;
  with want as (
    select t.id, (t.ord - 1)::integer as fo from unnest(v_new) with ordinality as t(id, ord)
    union all
    select p_node_id, null::integer where p_position is null
  ), upd as (
    update app.nodes n set favorite_order = w.fo, version = n.version + 1
      from want w
     where n.id = w.id and n.user_id = v_user and n.favorite_order is distinct from w.fo
    returning to_jsonb(n.*) as j
  )
  select coalesce(jsonb_agg(j), '[]'::jsonb) into v_rows from upd;
  set constraints app.nodes_user_favorite_order_key immediate;

  return internal.envelope('applied', null, internal.changes(v_rows));
end
$$;

alter function public.set_favorite(uuid, integer) owner to griddo_writer;
revoke all on function public.set_favorite(uuid, integer) from public, anon, service_role;
grant execute on function public.set_favorite(uuid, integer) to authenticated;

revoke create on schema internal from griddo_writer;
revoke create on schema public from griddo_writer;
