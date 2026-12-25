-- Task 307: a Node's or a Bit's earlier deadline can take along what is later inside, in the same
-- call (SCHEMA Hook 2, scenario 2, "One write"; real-use DECISION, "Visual stage bundle 5").
--
-- update_node() and update_bit() get `p_pull jsonb default null` as their last argument. The old
-- signatures are dropped first, in this same migration: with both, a call by the old arguments
-- would match two functions. The deployed client, open tabs and a rollback call by argument name
-- without the new one and find the new function through its default, with the same answers as
-- before. The bodies were generated from the live definitions (pg_get_functiondef) after a reset.

grant create on schema public to griddo_writer;
grant create on schema internal to griddo_writer;

drop function public.update_node(uuid, jsonb, jsonb, boolean);
drop function public.update_bit(uuid, jsonb, boolean);

-- ---------------------------------------------------------------------------------------------
-- What both callers share about the list. No client role can execute any of it.

-- The shape: an object that holds only the kinds the caller takes, each an array of entries with
-- exactly an id, a time the table accepts and its all-day flag, no id twice in one kind. SQL null
-- and JSON null are no list.
create function internal.valid_pull(p_pull jsonb, p_kinds text[]) returns boolean
  language plpgsql immutable security invoker set search_path = ''
  as $$
declare
  v_kind text;
  v_at text;
  v_entry jsonb;
  v_number numeric;
  v_ids text[];
begin
  if p_pull is null or jsonb_typeof(p_pull) = 'null' then
    return true;
  end if;
  if jsonb_typeof(p_pull) <> 'object' then
    return false;
  end if;
  for v_kind in select jsonb_object_keys(p_pull) loop
    if v_kind <> all (p_kinds) or jsonb_typeof(p_pull -> v_kind) <> 'array' then
      return false;
    end if;
    v_at := case when v_kind = 'chunks' then 'time' else 'deadline' end;
    v_ids := '{}';
    for v_entry in select value from jsonb_array_elements(p_pull -> v_kind) loop
      if jsonb_typeof(v_entry) <> 'object' then
        return false;
      end if;
      if (select count(*) from jsonb_object_keys(v_entry)) <> 3
         or jsonb_typeof(v_entry -> 'id') is distinct from 'string'
         or jsonb_typeof(v_entry -> v_at) is distinct from 'number'
         or jsonb_typeof(v_entry -> (v_at || '_all_day')) is distinct from 'boolean' then
        return false;
      end if;
      if (v_entry ->> 'id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
        return false;
      end if;
      v_number := (v_entry ->> v_at)::numeric;
      if v_number <> trunc(v_number) or v_number not between 1 and 9007199254740991 then
        return false;
      end if;
      v_ids := v_ids || lower(v_entry ->> 'id');
    end loop;
    if (select count(distinct i) from unnest(v_ids) i) <> cardinality(v_ids) then
      return false;
    end if;
  end loop;
  return true;
end
$$;

-- The entries of a valid list as rows; none for a missing list.
create function internal.pull_entries(p_pull jsonb)
  returns table (kind text, id uuid, at bigint, all_day boolean)
  language sql immutable security invoker set search_path = ''
  as $$
    select k.kind, (e.value ->> 'id')::uuid, (e.value ->> k.at)::numeric::bigint, (e.value ->> (k.at || '_all_day'))::boolean
      from (values ('nodes', 'deadline'), ('bits', 'deadline'), ('chunks', 'time')) as k(kind, at)
     cross join lateral jsonb_array_elements(coalesce(p_pull -> k.kind, '[]'::jsonb)) as e(value)
  $$;

-- True when the call must be refused: entries, and the item is left without a deadline or one of
-- them is later than it.
create function internal.pull_misfits(p_pull jsonb, p_deadline bigint, p_all_day boolean) returns boolean
  language sql immutable security invoker set search_path = ''
  as $$
    select exists (
      select 1 from internal.pull_entries(p_pull) e
       where p_deadline is null or internal.deadline_after(e.at, e.all_day, p_deadline, p_all_day)
    )
  $$;

-- The Nodes that update_node() locks when it pulls: the item and every Node inside it; its parent
-- when the call may extend it; for a call with a position key its parent and the target Grid's
-- Node with that one's ancestors. Only Nodes that are there.
create function internal.pull_node_set(p_user uuid, p_node uuid, p_with_parent boolean, p_position boolean, p_target uuid)
  returns uuid[]
  language sql stable security invoker set search_path = ''
  as $$
    select coalesce(array_agg(n.id), '{}') from app.nodes n
     where n.user_id = p_user and n.id = any (
       internal.subtree_ids(p_user, p_node)
       || case when p_with_parent or p_position
            then array(select i.parent_id from app.nodes i where i.id = p_node and i.user_id = p_user) else '{}'::uuid[] end
       || case when p_position then internal.ancestor_ids(p_user, p_target) || p_target else '{}'::uuid[] end
     )
  $$;

-- Locks the named Bits and the Bits of the named Chunks, by id, then the named Chunks, by id, those
-- inside the item only: a Node's (p_node) or a Bit's (p_bit; its Chunks alone). The caller holds the
-- Nodes and, for a Bit, the Bit. False when a row that is inside now was not returned by the lock.
create function internal.lock_pulled(p_user uuid, p_node uuid, p_bit uuid, p_pull jsonb) returns boolean
  language plpgsql volatile security invoker set search_path = ''
  as $$
declare
  v_nodes uuid[] := internal.subtree_ids(p_user, p_node);
  v_named_bits uuid[];
  v_named_chunks uuid[];
  v_bits uuid[];
  v_chunks uuid[];
begin
  select coalesce(array_agg(e.id) filter (where e.kind = 'bits'), '{}'),
         coalesce(array_agg(e.id) filter (where e.kind = 'chunks'), '{}')
    into v_named_bits, v_named_chunks from internal.pull_entries(p_pull) e;
  if p_bit is not null then
    v_bits := array[p_bit];
  else
    v_named_bits := v_named_bits || array(
      select distinct c.parent_id from app.chunks c where c.user_id = p_user and c.id = any (v_named_chunks)
    );
    select coalesce(array_agg(id), '{}') into v_bits from (
      select b.id from app.bits b
       where b.user_id = p_user and b.id = any (v_named_bits) and b.parent_id = any (v_nodes)
       order by b.id for update
    ) locked;
    if exists (
      select 1 from app.bits b
       where b.user_id = p_user and b.id = any (v_named_bits) and b.parent_id = any (v_nodes) and b.id <> all (v_bits)
    ) then
      return false;
    end if;
  end if;
  select coalesce(array_agg(id), '{}') into v_chunks from (
    select c.id from app.chunks c
     where c.user_id = p_user and c.id = any (v_named_chunks) and c.parent_id = any (v_bits)
     order by c.id for update
  ) locked;
  return not exists (
    select 1 from app.chunks c
     where c.user_id = p_user and c.id = any (v_named_chunks) and c.parent_id = any (v_bits) and c.id <> all (v_chunks)
  );
end
$$;

-- The entries that count, on the locked rows: inside the item at any depth (never the item), live
-- with everything between, not finished (a Bit and a Chunk by their own status), still later than
-- the item's new deadline, and no later than the deadline of the record right above as the call
-- leaves it. Read from the top down, so that a pulled record above counts with its new deadline.
create function internal.pull_taken(
  p_user uuid, p_node uuid, p_bit uuid, p_deadline bigint, p_all_day boolean, p_pull jsonb
) returns table (kind text, id uuid, parent_id uuid, at bigint, all_day boolean)
  language sql stable security invoker set search_path = ''
  as $$
    with recursive entry as materialized (
      select e.kind, e.id, e.at, e.all_day from internal.pull_entries(p_pull) e
    ), tree as (
      select n.id, null::uuid as parent_id, true as live, false as taken, p_deadline as at, p_all_day as all_day
        from app.nodes n where n.id = p_node and n.user_id = p_user
      union all
      select n.id, n.parent_id, w.live, w.taken,
             case when w.taken then e.at else n.deadline end, case when w.taken then e.all_day else n.deadline_all_day end
        from tree t
        join app.nodes n on n.parent_id = t.id and n.user_id = p_user
        left join entry e on e.kind = 'nodes' and e.id = n.id
       cross join lateral (select t.live and n.deleted_at is null and n.archived_at is null as live) l
       cross join lateral (
         select l.live, coalesce(
           e.id is not null and l.live and internal.deadline_after(n.deadline, n.deadline_all_day, p_deadline, p_all_day)
           and (t.at is null or not internal.deadline_after(e.at, e.all_day, t.at, t.all_day)), false) as taken
       ) w
    ), bit as (
      select b.id, null::uuid as parent_id, true as live, false as taken, p_deadline as at, p_all_day as all_day
        from app.bits b where b.id = p_bit and b.user_id = p_user
      union all
      select b.id, b.parent_id, w.live, w.taken,
             case when w.taken then e.at else b.deadline end, case when w.taken then e.all_day else b.deadline_all_day end
        from tree t
        join app.bits b on b.parent_id = t.id and b.user_id = p_user
        left join entry e on e.kind = 'bits' and e.id = b.id
       cross join lateral (select t.live and b.deleted_at is null and b.archived_at is null as live) l
       cross join lateral (
         select l.live, coalesce(
           e.id is not null and l.live and b.status <> 'complete'
           and internal.deadline_after(b.deadline, b.deadline_all_day, p_deadline, p_all_day)
           and (t.at is null or not internal.deadline_after(e.at, e.all_day, t.at, t.all_day)), false) as taken
       ) w
    )
    select 'nodes', t.id, t.parent_id, t.at, t.all_day from tree t where t.taken
    union all
    select 'bits', b.id, b.parent_id, b.at, b.all_day from bit b where b.taken
    union all
    select 'chunks', c.id, c.parent_id, e.at, e.all_day
      from entry e
      join app.chunks c on c.id = e.id and c.user_id = p_user
      join bit b on b.id = c.parent_id and b.live
     where e.kind = 'chunks' and c.status <> 'complete'
       and internal.deadline_after(c.time, c.time_all_day, p_deadline, p_all_day)
       and (b.at is null or not internal.deadline_after(e.at, e.all_day, b.at, b.all_day))
  $$;

-- Writes what counts, every row once: a second write of a row in one transaction checks its foreign
-- key again, which locks its parent, and that Node may not be among the caller's locks. So the level
-- that a move gives the Nodes inside (p_delta) is written here too, and the item itself and, for a
-- Bit, its Node are the caller's. A pulled Node or Bit gets one version and mtime; the record right
-- above gets mtime, and a pulled Chunk touches its Bit and that one's Node (Hook 1).
-- Returns the ids of the written rows and of every named row, so that the caller's `changes` also
-- hold the present row of an entry that was left as it was.
create function internal.write_pulled(
  p_user uuid, p_now bigint, p_node uuid, p_bit uuid, p_deadline bigint, p_all_day boolean, p_pull jsonb, p_delta integer,
  out node_ids uuid[], out bit_ids uuid[], out chunk_ids uuid[]
) language plpgsql volatile security invoker set search_path = ''
  as $$
declare
  v_node uuid[]; v_node_at bigint[]; v_node_all_day boolean[];
  v_bit uuid[]; v_bit_at bigint[]; v_bit_all_day boolean[];
  v_chunk uuid[]; v_chunk_at bigint[]; v_chunk_all_day boolean[];
  v_touched_bits uuid[];
  v_touched_nodes uuid[];
begin
  -- Read whole before the first write, into arrays: their sizes are known to the planner, which
  -- joins a full account's list row by row otherwise.
  select array_agg(t.id) filter (where t.kind = 'nodes'), array_agg(t.at) filter (where t.kind = 'nodes'),
         array_agg(t.all_day) filter (where t.kind = 'nodes'),
         array_agg(t.id) filter (where t.kind = 'bits'), array_agg(t.at) filter (where t.kind = 'bits'),
         array_agg(t.all_day) filter (where t.kind = 'bits'),
         array_agg(t.id) filter (where t.kind = 'chunks'), array_agg(t.at) filter (where t.kind = 'chunks'),
         array_agg(t.all_day) filter (where t.kind = 'chunks'),
         array_agg(distinct t.parent_id) filter (where t.kind = 'chunks'),
         array_agg(distinct t.parent_id) filter (where t.kind <> 'chunks')
    into v_node, v_node_at, v_node_all_day, v_bit, v_bit_at, v_bit_all_day, v_chunk, v_chunk_at, v_chunk_all_day,
         v_touched_bits, v_touched_nodes
    from internal.pull_taken(p_user, p_node, p_bit, p_deadline, p_all_day, p_pull) t;
  v_touched_nodes := v_touched_nodes || array(
    select distinct b.parent_id from app.bits b where b.user_id = p_user and b.id = any (v_touched_bits)
  );

  with written as (
    update app.nodes n
       set deadline = case when t.id is null then n.deadline else t.at end,
           deadline_all_day = case when t.id is null then n.deadline_all_day else t.all_day end,
           level = n.level + p_delta,
           mtime = case when t.id is not null or n.id = any (v_touched_nodes) then p_now else n.mtime end,
           version = n.version + case when t.id is not null or p_delta <> 0 then 1 else 0 end
      from unnest(internal.subtree_ids(p_user, p_node)) as s(id)
      left join unnest(v_node, v_node_at, v_node_all_day) as t(id, at, all_day) on t.id = s.id
     where n.user_id = p_user and n.id = s.id and n.id <> p_node
       and (t.id is not null or p_delta <> 0 or n.id = any (v_touched_nodes))
    returning n.id
  ) select array(select id from written) into node_ids;
  with written as (
    update app.bits b
       set deadline = case when t.id is null then b.deadline else t.at end,
           deadline_all_day = case when t.id is null then b.deadline_all_day else t.all_day end,
           mtime = p_now,
           version = b.version + case when t.id is null then 0 else 1 end
      from (select unnest(v_bit) union select unnest(v_touched_bits)) as s(id)
      left join unnest(v_bit, v_bit_at, v_bit_all_day) as t(id, at, all_day) on t.id = s.id
     where b.user_id = p_user and b.id = s.id and b.id is distinct from p_bit
    returning b.id
  ) select array(select id from written) into bit_ids;
  with written as (
    update app.chunks c set time = t.at, time_all_day = t.all_day
      from unnest(v_chunk, v_chunk_at, v_chunk_all_day) as t(id, at, all_day)
     where c.id = t.id and c.user_id = p_user
    returning c.id
  ) select array(select id from written) into chunk_ids;
  select node_ids || coalesce(array_agg(e.id) filter (where e.kind = 'nodes'), '{}'),
         bit_ids || coalesce(array_agg(e.id) filter (where e.kind = 'bits'), '{}'),
         chunk_ids || coalesce(array_agg(e.id) filter (where e.kind = 'chunks'), '{}')
    into node_ids, bit_ids, chunk_ids from internal.pull_entries(p_pull) e;
end
$$;

create function internal.chunk_rows(p_user uuid, p_ids uuid[]) returns jsonb
  language sql stable security invoker set search_path = ''
  as $$ select coalesce(jsonb_agg(to_jsonb(c) order by c.id), '[]'::jsonb) from app.chunks c where c.user_id = p_user and c.id = any (p_ids) $$;

-- ---------------------------------------------------------------------------------------------
-- update_node(): `p_pull` may name Nodes, Bits and Chunks inside the Node, each with the date it gets.
-- Everything is written in this one call. An entry that no longer fits, since another tab changed
-- it, is left as it is. Without entries the paths, the locks and the answers are as before.
CREATE FUNCTION public.update_node(p_id uuid, p_changes jsonb, p_reserved_cells jsonb DEFAULT '[]'::jsonb, p_extend_parent boolean DEFAULT NULL::boolean, p_pull jsonb DEFAULT NULL::jsonb)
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
  -- A call that pulls locks everything it may write: these Nodes with every Node inside, in one
  -- statement ordered by id, then the Bits, then the Chunks. It goes on only when the set read again
  -- under the locks is within the ids that the statements returned; otherwise the block is rolled
  -- back in the same way before the next try.
  if v_pulls then
    v_with_parent := p_extend_parent is not null and p_changes ?| array['deadline', 'deadline_all_day'];
    for v_attempt in 1 .. 3 loop
      begin
        v_ids := internal.pull_node_set(v_user, p_id, v_with_parent, v_position, v_target);
        select coalesce(array_agg(id), '{}') into v_ids_locked from (
          select n.id from app.nodes n where n.user_id = v_user and n.id = any (v_ids) order by n.id for update
        ) locked;
        if not exists (select 1 from app.nodes where id = p_id and user_id = v_user) then
          return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
        end if;
        v_settled := internal.pull_node_set(v_user, p_id, v_with_parent, v_position, v_target) <@ v_ids_locked
                     and internal.lock_pulled(v_user, p_id, null, p_pull);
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
  elsif not v_position and p_extend_parent is not null and p_changes ?| array['deadline', 'deadline_all_day'] then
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
  for v_attempt in 1 .. case when v_position and not v_pulls then 3 else 0 end loop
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

  if internal.pull_misfits(p_pull, v_new.deadline, v_new.deadline_all_day) then
    return internal.envelope('rejected', null, internal.changes(jsonb_build_array(to_jsonb(v_old))),
                             jsonb_build_object('code', 'invalid_input'));
  end if;

  -- A call that pulls always writes the Node itself: its row alone says after an unknown outcome
  -- whether the call was written, also when another tab already gave it this deadline.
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

-- ---------------------------------------------------------------------------------------------
-- update_bit(): `p_pull` may name the Bit's own Chunks only. With and without it, the call goes on
-- only with the Nodes and the Bit that its lock statements returned.
CREATE FUNCTION public.update_bit(p_id uuid, p_changes jsonb, p_extend_parent boolean DEFAULT false, p_pull jsonb DEFAULT NULL::jsonb)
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
    if v_parent.system_role is not null or v_oldparent.system_role = 'inbox' then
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

-- ---------------------------------------------------------------------------------------------
alter function internal.valid_pull(jsonb, text[]) owner to griddo_writer;
alter function internal.pull_entries(jsonb) owner to griddo_writer;
alter function internal.pull_misfits(jsonb, bigint, boolean) owner to griddo_writer;
alter function internal.pull_node_set(uuid, uuid, boolean, boolean, uuid) owner to griddo_writer;
alter function internal.lock_pulled(uuid, uuid, uuid, jsonb) owner to griddo_writer;
alter function internal.pull_taken(uuid, uuid, uuid, bigint, boolean, jsonb) owner to griddo_writer;
alter function internal.write_pulled(uuid, bigint, uuid, uuid, bigint, boolean, jsonb, integer) owner to griddo_writer;
alter function internal.chunk_rows(uuid, uuid[]) owner to griddo_writer;
revoke all on function internal.valid_pull(jsonb, text[]) from public;
revoke all on function internal.pull_entries(jsonb) from public;
revoke all on function internal.pull_misfits(jsonb, bigint, boolean) from public;
revoke all on function internal.pull_node_set(uuid, uuid, boolean, boolean, uuid) from public;
revoke all on function internal.lock_pulled(uuid, uuid, uuid, jsonb) from public;
revoke all on function internal.pull_taken(uuid, uuid, uuid, bigint, boolean, jsonb) from public;
revoke all on function internal.write_pulled(uuid, bigint, uuid, uuid, bigint, boolean, jsonb, integer) from public;
revoke all on function internal.chunk_rows(uuid, uuid[]) from public;
grant execute on function internal.valid_pull(jsonb, text[]) to griddo_writer;
grant execute on function internal.pull_entries(jsonb) to griddo_writer;
grant execute on function internal.pull_misfits(jsonb, bigint, boolean) to griddo_writer;
grant execute on function internal.pull_node_set(uuid, uuid, boolean, boolean, uuid) to griddo_writer;
grant execute on function internal.lock_pulled(uuid, uuid, uuid, jsonb) to griddo_writer;
grant execute on function internal.pull_taken(uuid, uuid, uuid, bigint, boolean, jsonb) to griddo_writer;
grant execute on function internal.write_pulled(uuid, bigint, uuid, uuid, bigint, boolean, jsonb, integer) to griddo_writer;
grant execute on function internal.chunk_rows(uuid, uuid[]) to griddo_writer;

alter function public.update_node(uuid, jsonb, jsonb, boolean, jsonb) owner to griddo_writer;
alter function public.update_bit(uuid, jsonb, boolean, jsonb) owner to griddo_writer;
revoke all on function public.update_node(uuid, jsonb, jsonb, boolean, jsonb) from public, anon, authenticated, service_role;
revoke all on function public.update_bit(uuid, jsonb, boolean, jsonb) from public, anon, authenticated, service_role;
grant execute on function public.update_node(uuid, jsonb, jsonb, boolean, jsonb) to authenticated;
grant execute on function public.update_bit(uuid, jsonb, boolean, jsonb) to authenticated;
revoke create on schema internal from griddo_writer;
revoke create on schema public from griddo_writer;
