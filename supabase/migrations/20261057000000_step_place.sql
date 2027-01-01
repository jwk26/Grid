-- Task 330: a Chunk's date and its place in its Bit can be saved in one call (SCHEMA Hook 3, "A step's place
-- with its date"; real-use DECISION, "Visual stage bundle 6").
--
-- update_chunk() gets `p_place jsonb default null` as its last argument. The old signature is dropped first, in this
-- same migration: with both, a call by the old arguments would match two functions. The deployed client, open tabs and a
-- rollback call by argument name without the new one and find the new function through its default, with the same
-- answers as before. The body was generated from the live definition (pg_get_functiondef) after a reset.

grant create on schema public to griddo_writer;
grant create on schema internal to griddo_writer;

drop function public.update_chunk(uuid, jsonb, boolean);

-- The shape of `p_place`: an object with the one key `after`, null or an id that is not the Chunk's own.
create function internal.valid_place(p_place jsonb, p_id uuid) returns boolean
  language plpgsql immutable security invoker set search_path = ''
  as $$
begin
  if jsonb_typeof(p_place) is distinct from 'object' then
    return false;
  end if;
  if not p_place ? 'after' or p_place - 'after' <> '{}'::jsonb then
    return false;
  end if;
  if jsonb_typeof(p_place -> 'after') = 'null' then
    return true;
  end if;
  if jsonb_typeof(p_place -> 'after') <> 'string'
     or (p_place ->> 'after') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;
  return (p_place ->> 'after')::uuid is distinct from p_id;
end
$$;

-- Gives the listed Chunks the order 0, 1, 2 ... and returns the rows whose order changed. The caller holds them.
create function internal.write_chunk_order(p_user uuid, p_ids uuid[]) returns jsonb
  language sql volatile security invoker set search_path = ''
  as $$
  with wanted as (
    select id, (ord - 1)::integer as new_order from unnest(p_ids) with ordinality as t(id, ord)
  ), upd as (
    update app.chunks c set "order" = w.new_order
      from wanted w where c.id = w.id and c.user_id = p_user and c."order" <> w.new_order
    returning to_jsonb(c.*) as j
  )
  select coalesce(jsonb_agg(j), '[]'::jsonb) from upd
$$;

create function public.update_chunk(p_id uuid, p_changes jsonb, p_extend_parent boolean default false, p_place jsonb default null)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := internal.uid();
  v_now bigint := internal.now_ms();
  v_allowed constant text[] := array['title', 'description', 'time', 'time_all_day', 'status'];
  v_key text;
  v_extend boolean := coalesce(p_extend_parent, false);
  v_old app.chunks;
  v_new app.chunks;
  v_rec app.chunks;
  v_bit app.bits;
  v_node app.nodes;
  v_extended boolean := false;
  v_status_changed boolean;
  v_chunk jsonb;
  v_places boolean := p_place is not null and jsonb_typeof(p_place) <> 'null';
  v_after uuid;
  v_ids uuid[];
  v_order integer;
  v_moved jsonb := '[]';
  v_rows jsonb;
  v_settled jsonb;
begin
  if v_user is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_changes is null or jsonb_typeof(p_changes) <> 'object' then
    raise exception 'p_changes must be a JSON object' using errcode = '22023';
  end if;
  for v_key in select jsonb_object_keys(p_changes) loop
    if v_key <> all (v_allowed) then
      raise exception 'update_chunk does not accept the key %', v_key using errcode = '22023';
    end if;
  end loop;
  if v_places then
    if not internal.valid_place(p_place, p_id) then
      return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'invalid_input'));
    end if;
    v_after := (p_place ->> 'after')::uuid;
  end if;
  if not exists (select 1 from app.accounts where user_id = v_user) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_missing'));
  end if;
  if exists (select 1 from app.accounts where user_id = v_user and deletion_requested_at is not null) then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'account_deleting'));
  end if;

  select * into v_old from app.chunks where id = p_id and user_id = v_user;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  v_bit := internal.lock_bit_and_node(v_user, v_old.parent_id);
  if v_bit.id is null then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;
  if v_places then
    -- Every Chunk of the Bit in one statement by id, this one among them: none is locked before another.
    with locked as (
      select * from app.chunks where user_id = v_user and parent_id = v_bit.id order by id for update
    )
    select array_agg(l.id order by l."order", l.id) into v_ids from locked l;
    select * into v_old from app.chunks where id = p_id and user_id = v_user and id = any (v_ids);
  else
    select * into v_old from app.chunks where id = p_id and user_id = v_user for update;
  end if;
  if not found then
    return internal.envelope('rejected', null, '{}', jsonb_build_object('code', 'not_found'));
  end if;

  v_rec := jsonb_populate_record(null::app.chunks, p_changes);
  v_new := v_old;
  if p_changes ? 'title' then v_new.title := v_rec.title; end if;
  if p_changes ? 'description' then v_new.description := v_rec.description; end if;
  if p_changes ? 'time' then v_new.time := v_rec.time; end if;
  if p_changes ? 'time_all_day' then v_new.time_all_day := v_rec.time_all_day; end if;
  if p_changes ? 'status' then v_new.status := v_rec.status; end if;
  v_order := v_old."order";
  -- A named Chunk that is not in the Bit: no order is looked at.
  if v_places and (v_after is null or v_after = any (v_ids)) then
    v_ids := array_remove(v_ids, p_id);
    v_ids := case when v_after is null then p_id || v_ids
                  else v_ids[:array_position(v_ids, v_after)] || p_id || v_ids[array_position(v_ids, v_after) + 1:] end;
    v_order := array_position(v_ids, p_id) - 1;
  else
    v_places := false;
  end if;
  if v_new is not distinct from v_old then
    -- As reorder_chunks(): the order alone, no mtime; nothing when no order changes either.
    if v_places then
      v_moved := internal.write_chunk_order(v_user, v_ids);
    end if;
    return internal.envelope('applied', null, internal.changes('[]', '[]', v_moved));
  end if;

  v_chunk := to_jsonb(v_old);
  select * into v_node from app.nodes where id = v_bit.parent_id and user_id = v_user;
  v_rows := jsonb_build_array(to_jsonb(v_node));

  if (v_new.time is distinct from v_old.time or v_new.time_all_day is distinct from v_old.time_all_day)
     and v_new.time is not null and v_bit.deadline is not null
     and internal.deadline_after(v_new.time, v_new.time_all_day, v_bit.deadline, v_bit.deadline_all_day) then
    if not v_extend then
      return internal.envelope('rejected', null,
                               internal.changes(v_rows, jsonb_build_array(to_jsonb(v_bit)), jsonb_build_array(v_chunk)),
                               jsonb_build_object('code', 'deadline_exceeds_parent', 'table', 'bits'));
    end if;
    if v_node.deadline is not null
       and internal.deadline_after(v_new.time, v_new.time_all_day, v_node.deadline, v_node.deadline_all_day) then
      return internal.envelope('rejected', null,
                               internal.changes(v_rows, jsonb_build_array(to_jsonb(v_bit)), jsonb_build_array(v_chunk)),
                               jsonb_build_object('code', 'deadline_exceeds_parent', 'table', 'nodes'));
    end if;
    v_extended := true;
  end if;

  v_status_changed := v_new.status is distinct from v_old.status;
  update app.chunks set title = v_new.title, description = v_new.description, time = v_new.time,
         time_all_day = v_new.time_all_day, status = v_new.status, "order" = v_order
   where id = p_id and user_id = v_user
  returning to_jsonb(app.chunks.*) into v_chunk;

  if v_places then
    -- The Chunk itself has its order already and is not written twice.
    v_moved := internal.write_chunk_order(v_user, v_ids);
  end if;

  v_settled := internal.settle_bit(v_user, v_bit, v_now,
                                   case when not v_status_changed then null
                                        when v_new.status = 'complete' then 'check' else 'uncheck' end,
                                   v_extended, v_new.time, v_new.time_all_day);
  return internal.envelope('applied', null,
                           internal.changes(jsonb_build_array(v_settled -> 'node'), jsonb_build_array(v_settled -> 'bit'),
                                            jsonb_build_array(v_chunk) || v_moved));
end
$function$;

alter function internal.valid_place(jsonb, uuid) owner to griddo_writer;
alter function internal.write_chunk_order(uuid, uuid[]) owner to griddo_writer;
revoke all on function internal.valid_place(jsonb, uuid) from public;
revoke all on function internal.write_chunk_order(uuid, uuid[]) from public;
grant execute on function internal.valid_place(jsonb, uuid) to griddo_writer;
grant execute on function internal.write_chunk_order(uuid, uuid[]) to griddo_writer;

alter function public.update_chunk(uuid, jsonb, boolean, jsonb) owner to griddo_writer;
revoke all on function public.update_chunk(uuid, jsonb, boolean, jsonb) from public, anon, authenticated, service_role;
grant execute on function public.update_chunk(uuid, jsonb, boolean, jsonb) to authenticated;
revoke create on schema internal from griddo_writer;
revoke create on schema public from griddo_writer;
