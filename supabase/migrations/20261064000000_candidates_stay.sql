-- Task 382: an idea in Trash keeps its candidates (SCHEMA Hook 4, "From Phase 77", Hooks 5 and 13, matrix row Trash
-- Scratch; user, 2027-01-01). A restore, the Undo of a move and the Undo of a restore bring all of it back.
--
--   * trash_scratch() writes the Scratch (`deleted_at`, `version`; its `mtime` stays) and the Inbox Node's `mtime`. A
--     submitted set is compared as before, so the deployed page goes on; null is not. The postcondition of the
--     command and of its reconcile is the Scratch alone.
--   * undo_restore() leaves the candidates, so internal.drop_candidates() goes. An old call that already holds or waits
--     for its rows when the push begins ends the old way before this file does, and deletes the candidates as today's
--     question says; one that comes while the tables are locked below finds no such function and is rolled back, and the
--     same call sent again applies.
--   * unstage_candidate() refuses a Scratch in Trash or archived, and its reconcile says `not_applied` only where the
--     command could run: until now no such Scratch had a candidate. The other commands ask already.
--   * At the end the one-time step of Task 381 once more (Phase 77 mi-1).
--
-- The bodies were generated from the live definitions (pg_get_functiondef) after a reset; names, arguments, result
-- shapes, owners and grants stay.
--
-- SQL function checklist (PLANNING_STANDARD §6, S38): (1) and (2) no new function, the classes and the owner as they
-- were; (3) empty search_path; (4) EXECUTE unchanged; (5) trash_scratch() locks the Inbox Node and then the Scratch
-- (internal.lock_bit_and_node) and no row, since it writes none and every command that writes a row or a candidate
-- holds the Scratch; the set is read after the locks; (6) `changes` holds the Scratch and the Inbox Node, for
-- undo_restore() the Nodes and Bits written; (7) nothing is created; (8) tests in supabase/tests/:
-- candidates-in-trash, trash-scratch-commands, archive-trash-concurrency.

CREATE OR REPLACE FUNCTION public.trash_scratch(p_scratch_id uuid, p_expected_version integer, p_candidates jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_scratch app.bits;
  v_inbox uuid;
  v_inbox_active boolean;
  v_items jsonb;
  v_cids uuid[];
  v_sids uuid[];
  v_cands integer;
  v_post boolean;
  v_pre boolean;
  v_new_scratch jsonb;
  v_new_inbox jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_scratch_id is null or p_expected_version is null or jsonb_typeof(p_candidates) <> 'array' then
    raise exception 'trash_scratch needs the Scratch, its version and an array of candidates or null' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_candidates) e
     where jsonb_typeof(e) <> 'object'
        or not (e ?& array['candidate_id', 'candidate_expected_version', 'source_breakdown_id', 'source_expected_version'])
        or jsonb_typeof(e -> 'candidate_id') <> 'string' or jsonb_typeof(e -> 'source_breakdown_id') <> 'string'
        or (e ->> 'candidate_id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        or (e ->> 'source_breakdown_id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        or jsonb_typeof(e -> 'candidate_expected_version') <> 'number' or jsonb_typeof(e -> 'source_expected_version') <> 'number'
        or (e ->> 'candidate_expected_version') !~ '^[1-9][0-9]{0,8}$' or (e ->> 'source_expected_version') !~ '^[1-9][0-9]{0,8}$'
  ) then
    raise exception 'trash_scratch candidates are malformed' using errcode = '22023';
  end if;
  select coalesce(array_agg((e ->> 'candidate_id')::uuid), '{}'), coalesce(array_agg((e ->> 'source_breakdown_id')::uuid), '{}')
    into v_cids, v_sids from jsonb_array_elements(p_candidates) e;
  if (select count(distinct x) from unnest(v_cids) x) <> cardinality(v_cids)
     or (select count(distinct x) from unnest(v_sids) x) <> cardinality(v_sids) then
    raise exception 'trash_scratch candidates must be a set' using errcode = '22023';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'cid', (e ->> 'candidate_id')::uuid, 'cv', (e ->> 'candidate_expected_version')::integer,
           'sid', (e ->> 'source_breakdown_id')::uuid, 'sv', (e ->> 'source_expected_version')::integer)), '[]'::jsonb)
    into v_items from jsonb_array_elements(p_candidates) e;

  v_scratch := internal.lock_bit_and_node(v_user, p_scratch_id);
  select id into v_inbox from app.nodes where user_id = v_user and system_role = 'inbox';
  if v_scratch.id is not null and (v_inbox is null or v_scratch.parent_id <> v_inbox) then
    -- Not a child of the Inbox Node: nothing else is locked, and the postcondition cannot hold.
    return internal.envelope('rejected', null, internal.trash_view(v_user, p_scratch_id, v_sids),
                             jsonb_build_object('code', 'invalid_target'));
  end if;

  -- No row is written, and every command that writes one of this Scratch holds the Scratch: no lock of their own.
  select count(*) into v_cands from app.staged_candidates where user_id = v_user and scratch_bit_id = p_scratch_id;
  select coalesce(v_inbox is not null and exists (select 1 from app.nodes n where n.user_id = v_user and n.id = v_inbox
                    and n.deleted_at is null and n.archived_at is null), false) into v_inbox_active;

  v_post := v_scratch.id is not null and v_scratch.deleted_at is not null and v_scratch.archived_at is null
    and v_scratch.version = p_expected_version + 1;
  if v_post then
    return internal.envelope('already_applied', jsonb_build_object('id', p_scratch_id),
                             internal.trash_view(v_user, p_scratch_id, v_sids));
  end if;

  v_pre := v_scratch.id is not null and v_inbox_active and v_scratch.deleted_at is null and v_scratch.archived_at is null
    and v_scratch.version = p_expected_version
    -- The set of an older page is compared; null says that none was shown.
    and (p_candidates is null or v_cands = cardinality(v_cids) and not exists (
      select 1 from jsonb_to_recordset(v_items) as i(cid uuid, cv integer, sid uuid, sv integer)
       where not exists (
         select 1 from app.staged_candidates c join app.scratch_breakdowns r on r.user_id = c.user_id and r.id = i.sid
          where c.user_id = v_user and c.scratch_bit_id = p_scratch_id and c.id = i.cid and c.version = i.cv
            and c.source_breakdown_id = i.sid and r.scratch_bit_id = p_scratch_id and r.consumed_at is null and r.version = i.sv)
    ));
  if not v_pre then
    return internal.envelope('conflict', null, internal.trash_view(v_user, p_scratch_id, v_sids));
  end if;

  -- The candidates stay, and so does the time of the Scratch: a restore brings all of it back (Hook 4).
  update app.bits set deleted_at = v_now, version = version + 1
   where id = p_scratch_id and user_id = v_user returning to_jsonb(app.bits.*) into v_new_scratch;
  update app.nodes set mtime = v_now where id = v_inbox and user_id = v_user returning to_jsonb(app.nodes.*) into v_new_inbox;

  return internal.envelope('applied', jsonb_build_object('id', p_scratch_id),
                           internal.changes(jsonb_build_array(v_new_inbox), jsonb_build_array(v_new_scratch)));
end
$function$;

CREATE OR REPLACE FUNCTION public.reconcile_trash_scratch(p_scratch_id uuid, p_expected_version integer, p_candidates jsonb)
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
    raw as (
      select e from jsonb_array_elements(case when jsonb_typeof(p_candidates) = 'array' then p_candidates else '[]'::jsonb end) e
    ),
    chk as (
      select e,
        (jsonb_typeof(e) = 'object'
         and e ?& array['candidate_id', 'candidate_expected_version', 'source_breakdown_id', 'source_expected_version']
         and jsonb_typeof(e -> 'candidate_id') = 'string' and jsonb_typeof(e -> 'source_breakdown_id') = 'string'
         and (e ->> 'candidate_id') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
         and (e ->> 'source_breakdown_id') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
         and jsonb_typeof(e -> 'candidate_expected_version') = 'number' and jsonb_typeof(e -> 'source_expected_version') = 'number'
         and (e ->> 'candidate_expected_version') ~ '^[1-9][0-9]{0,8}$' and (e ->> 'source_expected_version') ~ '^[1-9][0-9]{0,8}$') as ok
        from raw
    ),
    items as (
      select case when ok then (e ->> 'candidate_id')::uuid end as cid,
             case when ok then (e ->> 'candidate_expected_version')::integer end as cv,
             case when ok then (e ->> 'source_breakdown_id')::uuid end as sid,
             case when ok then (e ->> 'source_expected_version')::integer end as sv
        from chk
    ),
    inputs as (
      select coalesce((p_candidates is null or jsonb_typeof(p_candidates) = 'array') and p_scratch_id is not null and p_expected_version is not null
              and not exists (select 1 from chk where not ok)
              and (select count(distinct cid) from items) = (select count(*) from items)
              and (select count(distinct sid) from items) = (select count(*) from items), false) as ok
    ),
    sc as (select b.* from app.bits b, u where b.user_id = u.id and b.id = p_scratch_id),
    owner_inbox as (
      select n.* from app.nodes n, u, sc where n.user_id = u.id and n.id = sc.parent_id and n.system_role = 'inbox'
    ),
    cds as (select c.* from app.staged_candidates c, u where c.user_id = u.id and c.scratch_bit_id = p_scratch_id),
    src as (
      select r.* from app.scratch_breakdowns r, u
       where r.user_id = u.id and (r.id in (select sid from items) or r.id in (select source_breakdown_id from cds))
    ),
    verdict as (
      select case
        when not acct.ok then 'account_missing'
        when acct.deleting then 'account_deleting'
        when not inputs.ok then 'conflict'
        when exists (select 1 from sc, owner_inbox where sc.deleted_at is not null and sc.archived_at is null
                        and sc.version = p_expected_version + 1) then 'already_applied'
        when exists (select 1 from sc, owner_inbox where owner_inbox.deleted_at is null and owner_inbox.archived_at is null
                        and sc.deleted_at is null and sc.archived_at is null and sc.version = p_expected_version)
             and (p_candidates is null or (select count(*) from cds) = (select count(*) from items) and not exists (
               select 1 from items i
                where not exists (select 1 from cds join src on src.id = i.sid
                                   where cds.id = i.cid and cds.version = i.cv and cds.source_breakdown_id = i.sid
                                     and src.scratch_bit_id = p_scratch_id and src.consumed_at is null and src.version = i.sv))) then 'not_applied'
        else 'conflict'
      end as s
      from acct, inputs
    )
    select case when verdict.s in ('account_missing', 'account_deleting')
      then jsonb_build_object('status', 'rejected', 'result', null, 'changes', '{}'::jsonb,
                              'rejection', jsonb_build_object('code', verdict.s))
      else jsonb_build_object('status', verdict.s, 'result', null, 'changes', coalesce((select jsonb_object_agg(t.k, t.v) from (values
        ('bits', case when exists (select 1 from sc) then jsonb_build_object('upserted', (select jsonb_agg(to_jsonb(sc)) from sc), 'deleted', '[]'::jsonb) end),
        ('scratch_breakdowns', case when exists (select 1 from src) then jsonb_build_object('upserted', (select jsonb_agg(to_jsonb(src) order by src.id) from src), 'deleted', '[]'::jsonb) end),
        ('staged_candidates', case when exists (select 1 from cds) then jsonb_build_object('upserted', (select jsonb_agg(to_jsonb(cds) order by cds.id) from cds), 'deleted', '[]'::jsonb) end)
      ) as t(k, v) where t.v is not null), '{}'::jsonb))
    end
    from verdict
  $function$;

CREATE OR REPLACE FUNCTION public.undo_restore(p_undo jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_trash boolean;
  v_id uuid;
  v_item record;
  v_now_row record;
  -- The entries, column by column: a list read from jsonb in each statement would be joined row by row.
  e_node boolean[];
  e_id uuid[];
  e_deleted bigint[];
  e_archived bigint[];
  e_x integer[];
  e_y integer[];
  e_parent uuid[];
  v_system uuid[];
  v_inside uuid[] := '{}';
  v_walk uuid[] := '{}';
  v_lone uuid[] := '{}';
  v_left_home boolean := false;
  v_returns boolean := false;
  v_shift integer := 0;
  v_at bigint[];
  v_nodes uuid[] := '{}';
  v_gone uuid[] := '{}';
  v_bits uuid[] := '{}';
  v_leaves uuid[] := '{}';
  v_above record;
  v_seen uuid[] := '{}';
  v_holds uuid[];
  v_n app.nodes;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if not internal.valid_undo(p_undo, v_now) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'invalid_input'));
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

  v_trash := p_undo ->> 'state' = 'trash';
  v_id := (p_undo ->> 'id')::uuid;
  select array_agg(e.is_node), array_agg(e.id), array_agg(e.deleted_at), array_agg(e.archived_at), array_agg(e.x), array_agg(e.y), array_agg(e.parent_id)
    into e_node, e_id, e_deleted, e_archived, e_x, e_y, e_parent
    from internal.undo_entries(p_undo) e;
  select * into v_item from internal.undo_entries(p_undo) e where e.id = v_id;

  v_system := array(select id from app.nodes where user_id = v_user and system_role is not null and id = any (e_id));
  if cardinality(v_system) > 0 then
    return internal.envelope('rejected', null, internal.changes(internal.node_rows(v_user, v_system)),
                             jsonb_build_object('code', 'invalid_target'));
  end if;

  perform internal.lock_undo(v_user, array(select u.id from unnest(e_node, e_id) u(is_node, id) where u.is_node),
                             case when v_item.is_node then null else v_id end, v_item.parent_id);
  if v_item.is_node then
    select n.parent_id, n.deleted_at, n.archived_at into v_now_row from app.nodes n where n.id = v_id and n.user_id = v_user;
  else
    select b.parent_id, b.deleted_at, b.archived_at into v_now_row from app.bits b where b.id = v_id and b.user_id = v_user;
  end if;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  -- Not as the restore left it any more: nothing to do.
  if v_now_row.deleted_at is not null
     or v_now_row.archived_at is distinct from (case when v_trash then v_item.archived_at end) then
    return internal.envelope('applied', jsonb_build_object('id', v_id),
      case when v_item.is_node then internal.changes(internal.node_rows(v_user, array[v_id]))
           else internal.changes('[]', internal.bit_rows(v_user, array[v_id])) end);
  end if;

  -- What goes back with the item. To the Archive everything inside it (Hook 10). To Trash what a move takes
  -- along (Hook 4), and beside it the entries that a move would leave, since they were archived on their own
  -- or under such a Node before the restore already: in the Archive with the time of their entry, and no entry
  -- on the way up to the item that was archived meanwhile.
  if v_item.is_node then
    v_inside := internal.subtree_ids(v_user, v_id);
    v_walk := case when v_trash then internal.trash_ids(v_user, v_id) else v_inside end;
    if v_trash then
      with recursive sub as (
        select n.id, false as held from app.nodes n where n.id = v_id and n.user_id = v_user
        union all
        select c.id, sub.held or (c.archived_at is not null and e.id is not null and c.archived_at is distinct from e.archived_at)
          from app.nodes c join sub on c.parent_id = sub.id left join unnest(e_id, e_archived) e(id, archived_at) on e.id = c.id
         where c.user_id = v_user
      ), free as (
        select id from sub where not held
      ), taken as (
        select t.id from app.nodes n join free on free.id = n.id
          join unnest(e_id, e_archived) e(id, archived_at) on e.id = n.id and e.archived_at = n.archived_at
         cross join lateral unnest(internal.trash_ids(v_user, n.id)) t(id)
         where n.user_id = v_user and n.id <> all (v_walk)
      )
      select v_walk || coalesce((select array_agg(distinct id) from taken where id <> all (v_walk)), '{}'),
             coalesce((select array_agg(b.id) from app.bits b join free on free.id = b.parent_id
                         join unnest(e_id, e_archived) e(id, archived_at) on e.id = b.id and e.archived_at = b.archived_at
                        where b.user_id = v_user), '{}')
        into v_walk, v_lone;
    end if;
  else
    v_lone := array[v_id];
  end if;

  -- From the Archive to Home, and back: under the former parent when that is still there, not inside the Node
  -- and leaves room for its levels, otherwise on Home without a place of its own, as in Hook 6.
  if not v_trash and v_now_row.parent_id is null and v_item.parent_id is not null then
    v_left_home := true;
    select p.level + 1 into v_shift from app.nodes p
     where p.id = v_item.parent_id and p.user_id = v_user and p.system_role is null and p.id <> all (v_inside)
       and p.level + 1 + (select max(n.level) from app.nodes n where n.user_id = v_user and n.id = any (v_inside)) <= 2;
    v_returns := found;
    v_shift := coalesce(v_shift, 0);
  end if;

  -- The Nodes, each row once. `at` is the entry's own time, otherwise that of the nearest one above that goes back.
  if v_item.is_node then
    with recursive sub as (
      select n.id, case when v_trash then v_item.deleted_at else v_item.archived_at end as at
        from app.nodes n where n.id = v_id and n.user_id = v_user
      union all
      select c.id, case when e.id is not null and c.id = any (v_walk) and (case when v_trash then c.deleted_at else c.archived_at end) is null
                        then e.at else sub.at end
        from app.nodes c join sub on c.parent_id = sub.id
        left join unnest(e_id, case when v_trash then e_deleted else e_archived end) e(id, at) on e.id = c.id
       where c.user_id = v_user
    ) select array_agg(id), array_agg(at) into v_inside, v_at from sub;

    with written as (
      update app.nodes n
         set deleted_at = case when v_trash then w.at else n.deleted_at end,
             archived_at = case when v_trash then n.archived_at else coalesce(n.archived_at, w.at) end,
             favorite_order = null,
             parent_id = case when v_returns and n.id = v_id then v_item.parent_id else n.parent_id end,
             level = n.level + v_shift,
             x = case when not w.goes then n.x when v_left_home and n.id = v_id and not v_returns then 0
                      when w.own_cell or n.id = v_id and v_returns then w.x else n.x end,
             y = case when not w.goes then n.y when v_left_home and n.id = v_id and not v_returns then 0
                      when w.own_cell or n.id = v_id and v_returns then w.y else n.y end,
             version = n.version + 1
        from (
          select c.id, i.at, e.x, e.y, coalesce(e.id is not null and e.parent_id is not distinct from c.parent_id, false) as own_cell,
                 c.id = any (v_walk) and (case when v_trash then c.deleted_at else c.archived_at end) is null as goes
            from app.nodes c join unnest(v_inside, v_at) i(id, at) on i.id = c.id
            left join unnest(e_id, e_x, e_y, e_parent) e(id, x, y, parent_id) on e.id = c.id
           where c.user_id = v_user
        ) w
       where n.id = w.id and n.user_id = v_user and (w.goes or v_shift <> 0)
      returning n.id, w.goes
    ) select coalesce(array_agg(id), '{}'), coalesce(array_agg(id) filter (where goes), '{}') into v_nodes, v_gone from written;
  end if;

  -- The Bits. In the Archive none may stand there on its own (Hook 10): one keeps a time within 5 seconds of its
  -- Node's, its entry's or the one that it has, and gets the Node's otherwise.
  with written as (
    update app.bits b
       set deleted_at = case when v_trash then w.at else b.deleted_at end,
           archived_at = case when v_trash then b.archived_at else w.at end,
           x = case when w.own_cell then w.x else b.x end,
           y = case when w.own_cell then w.y else b.y end,
           version = b.version + 1
      from (
        select c.id, e.x, e.y, coalesce(e.id is not null and e.parent_id = c.parent_id, false) as own_cell,
               case when v_trash then coalesce(e.deleted_at, i.at)
                    when c.archived_at is null and abs(e.archived_at - n.archived_at) <= 5000 then e.archived_at
                    else n.archived_at end as at
          from app.bits c join app.nodes n on n.user_id = c.user_id and n.id = c.parent_id
          left join unnest(v_inside, v_at) i(id, at) on i.id = c.parent_id
          left join unnest(e_id, e_deleted, e_archived, e_x, e_y, e_parent) e(id, deleted_at, archived_at, x, y, parent_id) on e.id = c.id
         where c.user_id = v_user
           and case when v_trash then c.deleted_at is null and (c.parent_id = any (v_walk) or c.id = any (v_lone))
                    else c.parent_id = any (v_walk)
                         and (c.archived_at is null or (c.parent_id = any (v_gone) and internal.archived_on_its_own(c.archived_at, n.archived_at)))
               end
      ) w
     where b.id = w.id and b.user_id = v_user
    returning b.id
  ) select coalesce(array_agg(id), '{}') into v_bits from written;
  if not v_returns then
    v_leaves := array[v_now_row.parent_id];
  end if;

  -- The Nodes above that came back with the item, from the lowest up, each only when nothing in it would be
  -- taken along that is not in Trash yet.
  if v_trash then
    select * into v_above from unnest(e_node, e_id, e_deleted, e_archived, e_x, e_y, e_parent) e(is_node, id, deleted_at, archived_at, x, y, parent_id)
     where e.is_node and e.id = v_item.parent_id;
    while found and v_above.id <> all (v_seen) loop
      v_seen := v_seen || v_above.id;
      select * into v_n from app.nodes where id = v_above.id and user_id = v_user;
      if found and v_n.deleted_at is null and (v_n.archived_at is null or v_n.archived_at is not distinct from v_above.archived_at) then
        v_holds := internal.trash_ids(v_user, v_n.id);
        if not exists (select 1 from app.nodes where user_id = v_user and id = any (v_holds) and id <> v_n.id and deleted_at is null)
           and not exists (select 1 from app.bits where user_id = v_user and parent_id = any (v_holds) and deleted_at is null) then
          update app.nodes
             set deleted_at = v_above.deleted_at, favorite_order = null,
                 x = case when parent_id is not distinct from v_above.parent_id then v_above.x else x end,
                 y = case when parent_id is not distinct from v_above.parent_id then v_above.y else y end,
                 version = version + 1
           where id = v_n.id and user_id = v_user;
          v_nodes := v_nodes || v_n.id;
          v_leaves := v_leaves || v_n.parent_id;
        end if;
      end if;
      select * into v_above from unnest(e_node, e_id, e_deleted, e_archived, e_x, e_y, e_parent) e(is_node, id, deleted_at, archived_at, x, y, parent_id)
       where e.is_node and e.id = v_above.parent_id;
    end loop;
  end if;

  with touched as (
    update app.nodes set mtime = v_now
     where user_id = v_user and id = any (v_leaves) and deleted_at is null and archived_at is null
    returning id
  ) select v_nodes || coalesce(array_agg(id), '{}') into v_nodes from touched;

  return internal.envelope('applied', jsonb_build_object('id', v_id),
                           internal.changes(internal.node_rows(v_user, v_nodes), internal.bit_rows(v_user, v_bits)));
end
$function$;

CREATE OR REPLACE FUNCTION public.unstage_candidate(p_candidate_id uuid, p_candidate_expected_version integer, p_source_id uuid, p_source_expected_version integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_scratch_id uuid;
  v_scratch app.bits;
  v_src app.scratch_breakdowns;
  v_cur app.staged_candidates;
  v_by_src app.staged_candidates;
  v_cands jsonb;
  v_new jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_candidate_id is null or p_candidate_expected_version is null or p_source_id is null
     or p_source_expected_version is null then
    raise exception 'unstage_candidate needs every argument' using errcode = '22023';
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

  select scratch_bit_id into v_scratch_id from app.scratch_breakdowns where id = p_source_id and user_id = v_user;
  if v_scratch_id is null then
    -- No source. A candidate of that id can still exist on another source (invalid_target, as Dexie
    -- checks it first); otherwise the Stage was undone or never ran. Unlocked read, no write.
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
  if v_scratch.status <> 'active' or v_scratch.deleted_at is not null or v_scratch.archived_at is not null then
    -- A done Scratch takes no change until it is reopened (Hook 15), one in Trash none until it is restored (Hook 4).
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

  if v_cur.id is null and v_by_src.id is null and v_src.consumed_at is null
     and v_src.version = p_source_expected_version + 1 then
    return internal.envelope('already_applied', jsonb_build_object('id', p_candidate_id),
                             internal.inbox_changes('[]', jsonb_build_array(to_jsonb(v_src))));
  end if;
  if v_cur.id is not null and v_cur.source_breakdown_id <> p_source_id then
    return internal.envelope('rejected', null,
                             internal.inbox_changes('[]', jsonb_build_array(to_jsonb(v_src)), v_cands),
                             jsonb_build_object('code', 'invalid_target'));
  end if;
  if v_cur.id is null or v_by_src.id is distinct from v_cur.id or v_cur.lifecycle <> 'staged'
     or v_cur.version <> p_candidate_expected_version
     or v_src.consumed_at is not null or v_src.version <> p_source_expected_version then
    return internal.envelope('conflict', null,
                             internal.inbox_changes('[]', jsonb_build_array(to_jsonb(v_src)), v_cands));
  end if;

  delete from app.staged_candidates where id = p_candidate_id and user_id = v_user;
  update app.scratch_breakdowns set version = version + 1 where id = p_source_id and user_id = v_user
  returning to_jsonb(app.scratch_breakdowns.*) into v_new;

  return internal.envelope('applied', jsonb_build_object('id', p_candidate_id),
                           internal.inbox_changes('[]', jsonb_build_array(v_new), '[]', '{}', array[p_candidate_id]));
end
$function$;

CREATE OR REPLACE FUNCTION public.reconcile_unstage_candidate(p_candidate_id uuid, p_candidate_expected_version integer, p_source_id uuid, p_source_expected_version integer)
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
    src as (select r.* from app.scratch_breakdowns r, u where r.user_id = u.id and r.id = p_source_id),
    -- The write takes nothing out of an idea that is done, in Trash or archived, so it cannot be sent again there.
    open as (
      select exists (select 1 from app.bits b join src on b.user_id = src.user_id and b.id = src.scratch_bit_id
                      where b.status = 'active' and b.deleted_at is null and b.archived_at is null) as ok
    ),
    cand as (select c.* from app.staged_candidates c, u where c.user_id = u.id and c.id = p_candidate_id),
    bysrc as (select c.* from app.staged_candidates c, u where c.user_id = u.id and c.source_breakdown_id = p_source_id),
    verdict as (
      select case
        when not acct.ok then 'account_missing'
        when acct.deleting then 'account_deleting'
        when p_candidate_id is null or p_candidate_expected_version is null or p_source_id is null
             or p_source_expected_version is null then 'conflict'
        when not exists (select 1 from cand) and not exists (select 1 from bysrc)
             and exists (select 1 from src where src.consumed_at is null and src.version = p_source_expected_version + 1) then 'already_applied'
        when open.ok and exists (select 1 from cand, bysrc, src where bysrc.id = cand.id and cand.source_breakdown_id = p_source_id
                       and cand.lifecycle = 'staged' and cand.version = p_candidate_expected_version
                       and src.scratch_bit_id = cand.scratch_bit_id and src.consumed_at is null
                       and src.version = p_source_expected_version) then 'not_applied'
        else 'conflict'
      end as s
      from acct, open
    )
    select case when verdict.s in ('account_missing', 'account_deleting')
      then jsonb_build_object('status', 'rejected', 'result', null, 'changes', '{}'::jsonb,
                              'rejection', jsonb_build_object('code', verdict.s))
      else jsonb_build_object('status', verdict.s, 'result', null, 'changes', coalesce((select jsonb_object_agg(t.k, t.v) from (values
        ('scratch_breakdowns', case when exists (select 1 from src) then jsonb_build_object('upserted', (select jsonb_agg(to_jsonb(src)) from src), 'deleted', '[]'::jsonb) end),
        ('staged_candidates', case when exists (select 1 from cand union all select 1 from bysrc)
           then jsonb_build_object('upserted', (select jsonb_agg(to_jsonb(x)) from (select * from cand union select * from bysrc) x), 'deleted', '[]'::jsonb) end)
      ) as t(k, v) where t.v is not null), '{}'::jsonb))
    end
    from verdict
  $function$;

drop function internal.drop_candidates(uuid, uuid);

-- Once more, every account, word for word as in 20261063000000_done_scratch.sql: what an old call left that
-- waited for that migration. Nodes before Bits as every function does.
do $reopen$
begin
  lock table app.nodes, app.bits in exclusive mode;
  update app.bits b set status = 'active', version = b.version + 1
    from app.nodes n
   where n.user_id = b.user_id and n.id = b.parent_id and n.system_role = 'inbox' and b.status = 'complete';
end
$reopen$;
