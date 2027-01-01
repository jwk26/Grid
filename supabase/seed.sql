-- Task 229: local-only browser-check seed. Runs on `supabase db reset` (config.toml
-- [db.seed]) and is never a migration, so production never gets the `dev` schema.
--
-- dev.seed_fixture(user_id, scenario) gives one fixture test user (email domain
-- @griddo.test) a known account: it runs ensure_account(), clears every row except the
-- accounts row and the system Nodes (hidden, as every entry keeps them from Phase 62), and
-- inserts the scenario outside the top-left 3x2 block (feedback F34) with times relative to
-- now. The function is SECURITY DEFINER and owned by griddo_writer like every write function,
-- so RLS still applies inside it; EXECUTE goes to service_role alone. SQL checklist
-- (PLANNING_STANDARD §6): account row locked FOR UPDATE; no envelope, change set or account
-- limit check (it is not a client write function; the scenario stays under even the guest
-- limits); schema `dev` USAGE for service_role and the owner only; checked by
-- supabase/tests/dev-seed.db.test.ts.

create schema dev;
revoke all on schema dev from public;
grant usage on schema dev to griddo_writer, service_role;
grant create on schema dev to griddo_writer;

-- postgres can read auth.users; griddo_writer cannot, so this one question is asked here.
create function dev.is_fixture_user(p_user uuid) returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from auth.users u where u.id = p_user and u.email like '%@griddo.test') $$;

-- Task 262: the backup function refuses a user with no OAuth identity, and the fixture user
-- signs in by password. This gives a fixture user one local `github` identity row so a browser
-- check can run `Back Up Now` and a restore. postgres owns it (griddo_writer cannot write
-- auth.identities); it refuses a user outside the fixture email domain; idempotent.
create function dev.give_oauth_identity(p_user uuid) returns void
  language plpgsql volatile security definer set search_path = ''
  as $$
  begin
    if not dev.is_fixture_user(p_user) then
      raise exception 'not a fixture user' using errcode = '42501';
    end if;
    insert into auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    select gen_random_uuid(), 'fixture-gh-' || p_user::text, p_user, jsonb_build_object('sub', 'fixture-gh-' || p_user::text), 'github', now(), now(), now()
     where not exists (select 1 from auth.identities i where i.user_id = p_user and i.provider = 'github');
  end
  $$;

create function dev.reserved_cells() returns jsonb
  language sql immutable security invoker set search_path = ''
  as $$ select '[{"x":0,"y":0},{"x":1,"y":0},{"x":2,"y":0},{"x":0,"y":1},{"x":1,"y":1},{"x":2,"y":1}]'::jsonb $$;

-- The first free cell of the parent's Grid outside the reserved block.
create function dev.put_node(
  p_user uuid, p_now bigint, p_title text, p_parent uuid, p_level integer,
  p_icon text default 'Folder', p_deleted_at bigint default null
) returns uuid
  language plpgsql volatile security invoker set search_path = ''
  as $$
declare
  v_id uuid := gen_random_uuid();
  v_x integer;
  v_y integer;
begin
  select f.x, f.y into v_x, v_y from internal.pick_free_cell(p_user, p_parent, dev.reserved_cells()) f;
  if v_x is null then
    raise exception 'no free cell for %', p_title;
  end if;
  insert into app.nodes (id, user_id, title, color, icon, mtime, created_at, level, parent_id, x, y, deleted_at)
  values (v_id, p_user, p_title, 'hsl(210, 50%, 50%)', p_icon, p_now, p_now, p_level, p_parent, v_x, v_y, p_deleted_at);
  return v_id;
end
$$;

create function dev.put_bit(
  p_user uuid, p_now bigint, p_title text, p_parent uuid,
  p_icon text default 'FileText', p_priority text default null, p_deadline bigint default null,
  p_status text default 'active', p_created_at bigint default null, p_mtime bigint default null,
  p_deleted_at bigint default null, p_archived_at bigint default null
) returns uuid
  language plpgsql volatile security invoker set search_path = ''
  as $$
declare
  v_id uuid := gen_random_uuid();
  v_x integer;
  v_y integer;
begin
  select f.x, f.y into v_x, v_y from internal.pick_free_cell(p_user, p_parent, dev.reserved_cells()) f;
  if v_x is null then
    raise exception 'no free cell for %', p_title;
  end if;
  insert into app.bits (id, user_id, title, icon, priority, deadline, status, mtime, created_at,
                        parent_id, x, y, deleted_at, archived_at)
  values (v_id, p_user, p_title, p_icon, p_priority, p_deadline, p_status,
          coalesce(p_mtime, p_now), coalesce(p_created_at, p_now), p_parent, v_x, v_y, p_deleted_at, p_archived_at);
  return v_id;
end
$$;

create function dev.put_row(
  p_user uuid, p_now bigint, p_scratch uuid, p_content text, p_order integer, p_consumed boolean default false
) returns uuid
  language plpgsql volatile security invoker set search_path = ''
  as $$
declare
  v_id uuid := gen_random_uuid();
  v_owner_created bigint;
  v_created bigint;
begin
  select created_at into v_owner_created from app.bits where user_id = p_user and id = p_scratch;
  v_created := least(p_now - 1, v_owner_created + (p_order + 1) * 60000);
  insert into app.scratch_breakdowns (id, user_id, scratch_bit_id, content, "order", created_at, consumed_at)
  values (v_id, p_user, p_scratch, p_content, p_order, v_created,
          case when p_consumed then greatest(v_created + 1, p_now - 3600000) end);
  return v_id;
end
$$;

create function dev.put_stage(
  p_user uuid, p_now bigint, p_source uuid, p_type text, p_n integer
) returns void
  language plpgsql volatile security invoker set search_path = ''
  as $$
declare
  v_scratch uuid;
begin
  select scratch_bit_id into v_scratch from app.scratch_breakdowns where user_id = p_user and id = p_source;
  insert into app.staged_candidates (id, user_id, scratch_bit_id, source_breakdown_id, result_type, created_at, updated_at)
  values (gen_random_uuid(), p_user, v_scratch, p_source, p_type,
          p_now - 1800000 + p_n, p_now - 1800000 + p_n);
end
$$;

create function dev.seed_fixture(p_user_id uuid, p_scenario jsonb default '{}')
  returns jsonb
  language plpgsql volatile security definer set search_path = ''
  as $$
declare
  c_min constant bigint := 60000;
  c_hour constant bigint := 3600000;
  c_day constant bigint := 86400000;
  v_now bigint;
  v_overflow boolean := false;
  v_envelope jsonb;
  v_ids jsonb := '{}'::jsonb;
  v_inbox uuid;
  v_archive uuid;
  v_sysfolder uuid;
  v_apps uuid;
  v_docs uuid;
  v_bitonly uuid;
  v_full uuid;
  v_ext uuid;
  v_cpanels uuid;
  v_sound uuid;
  v_s uuid[] := '{}';
  v_stage uuid[] := '{}';
  v_place uuid[] := '{}';
  v_staged_only uuid[] := '{}';
  v_key text;
  v_i integer;
  v_text text;
  v_dummy uuid;
begin
  if p_scenario is null or jsonb_typeof(p_scenario) <> 'object' then
    raise exception 'scenario must be a JSON object' using errcode = '22023';
  end if;
  for v_key in select jsonb_object_keys(p_scenario) loop
    if v_key <> 'overflow' then
      raise exception 'unknown scenario option %', v_key using errcode = '22023';
    end if;
  end loop;
  if p_scenario ? 'overflow' then
    if jsonb_typeof(p_scenario -> 'overflow') <> 'boolean' then
      raise exception 'overflow must be a boolean' using errcode = '22023';
    end if;
    v_overflow := (p_scenario ->> 'overflow')::boolean;
  end if;

  if p_user_id is null or not dev.is_fixture_user(p_user_id) then
    raise exception 'not a fixture test user' using errcode = '42501';
  end if;

  -- RLS and ensure_account() read the caller from the JWT claims, which a service_role
  -- call does not carry: act as the fixture user for this transaction only.
  perform set_config('request.jwt.claims',
    jsonb_build_object('sub', p_user_id::text, 'role', 'authenticated')::text, true);

  -- A fixture user whose account was marked for deletion (Task 235 browser checks) starts clean.
  -- The L0 Grid lock first keeps the lock order of ensure_account() and delete_my_account().
  perform internal.lock_grid(p_user_id, null);
  update app.accounts set deletion_requested_at = null where user_id = p_user_id;

  v_envelope := public.ensure_account(dev.reserved_cells());
  if v_envelope ->> 'status' <> 'applied' then
    raise exception 'ensure_account answered %', v_envelope::text;
  end if;

  perform 1 from app.accounts where user_id = p_user_id for update;
  v_now := internal.now_ms();

  delete from app.staged_candidates where user_id = p_user_id;
  delete from app.scratch_breakdowns where user_id = p_user_id;
  delete from app.chunks where user_id = p_user_id;
  delete from app.bits where user_id = p_user_id;
  delete from app.nodes where user_id = p_user_id and system_role is null;

  -- The system Nodes are off the Grid (Phase 62) and take no cell.
  update app.nodes set deleted_at = null, archived_at = null, hidden_from_grid = true,
         x = 0, y = 0, mtime = v_now
   where user_id = p_user_id and system_role = 'inbox' returning id into v_inbox;
  update app.nodes set deleted_at = null, archived_at = null, hidden_from_grid = true,
         x = 0, y = 0, mtime = v_now
   where user_id = p_user_id and system_role = 'archive_view' returning id into v_archive;
  if v_inbox is null or v_archive is null then
    raise exception 'the system Nodes are missing';
  end if;

  -- L0 and the Explorer hierarchy.
  v_sysfolder := dev.put_node(p_user_id, v_now, 'System Folder', null, 0, 'Settings');
  v_apps := dev.put_node(p_user_id, v_now, 'Applications', null, 0, 'Layers');
  v_docs := dev.put_node(p_user_id, v_now, 'Documents', null, 0);
  v_bitonly := dev.put_node(p_user_id, v_now, 'Bit only folder', null, 0);
  v_full := dev.put_node(p_user_id, v_now, 'Full folder', null, 0, 'Box');
  v_ext := dev.put_node(p_user_id, v_now, 'Extensions', v_sysfolder, 1);
  v_cpanels := dev.put_node(p_user_id, v_now, 'Control Panels', v_sysfolder, 1);
  v_dummy := dev.put_node(p_user_id, v_now, 'MacPaint', v_apps, 1, 'Palette');
  v_sound := dev.put_node(p_user_id, v_now, 'Sound', v_cpanels, 2);
  v_dummy := dev.put_node(p_user_id, v_now, 'Monitors', v_cpanels, 2);

  -- Bits for Finder cards: duplicates, metadata, completion and a 200-character title.
  v_dummy := dev.put_bit(p_user_id, v_now, 'Finder 7.0', v_sysfolder);
  v_dummy := dev.put_bit(p_user_id, v_now, 'HyperCard 2.1', v_apps);
  v_dummy := dev.put_bit(p_user_id, v_now, 'Quarterly report', v_docs);
  v_dummy := dev.put_bit(p_user_id, v_now, 'Review note', v_docs);
  v_dummy := dev.put_bit(p_user_id, v_now, 'Review note', v_docs);
  v_dummy := dev.put_bit(p_user_id, v_now, 'High priority with deadline', v_docs,
    p_priority => 'high', p_deadline => v_now + c_day);
  v_dummy := dev.put_bit(p_user_id, v_now, 'Overdue Bit', v_docs, p_deadline => v_now - c_day);
  v_dummy := dev.put_bit(p_user_id, v_now, 'Completed Bit', v_docs,
    p_status => 'complete', p_mtime => v_now - 10 * c_day);
  v_dummy := dev.put_bit(p_user_id, v_now, 'Completed overdue Bit', v_docs,
    p_status => 'complete', p_deadline => v_now - c_day);
  v_dummy := dev.put_bit(p_user_id, v_now, rpad('Long Bit title at the 200-character limit ', 200, 'x'), v_docs,
    p_priority => 'mid');
  v_dummy := dev.put_bit(p_user_id, v_now, 'Mid priority note', v_docs, p_priority => 'mid');
  v_dummy := dev.put_bit(p_user_id, v_now, 'Bit only note', v_bitonly);
  v_dummy := dev.put_bit(p_user_id, v_now, 'Volume settings', v_sound);
  -- Trash and Archive states: a recent Trash entry, two past the 30-day retention, an
  -- archived project with its Bit (no Bit is archived on its own: SCHEMA Hook 10). They sit last so the active
  -- items above keep the first cells.
  v_dummy := dev.put_bit(p_user_id, v_now, 'Trashed two days ago', v_docs, p_deleted_at => v_now - 2 * c_day);
  v_dummy := dev.put_bit(p_user_id, v_now, 'Trashed 45 days ago', v_docs, p_deleted_at => v_now - 45 * c_day);
  v_dummy := dev.put_node(p_user_id, v_now, 'Trashed Node 40 days ago', null, 0, 'Folder', v_now - 40 * c_day);
  v_dummy := dev.put_node(p_user_id, v_now, 'Archived project', null, 0);
  update app.nodes set archived_at = v_now - 7 * c_day where id = v_dummy;
  v_dummy := dev.put_bit(p_user_id, v_now, 'Archived last week', v_dummy, p_archived_at => v_now - 7 * c_day);

  -- The Full folder: every cell outside the reserved block holds a Bit.
  insert into app.bits (id, user_id, title, icon, mtime, created_at, parent_id, x, y)
  select gen_random_uuid(), p_user_id, 'Occupied ' || gx || ',' || gy, 'FileText', v_now, v_now, v_full, gx, gy
    from generate_series(0, 17) gx, generate_series(0, 8) gy
   where not (gx < 3 and gy < 2);

  if v_overflow then
    for v_i in 0 .. 39 loop
      v_dummy := dev.put_node(p_user_id, v_now, 'Column anchor ' || v_i, null, 0);
    end loop;
  end if;

  -- Inbox Scratches. Ages cover the relative-date labels and the absolute date.
  v_s[1] := dev.put_bit(p_user_id, v_now, 'Plan the field study', v_inbox, 'Lightbulb',
    p_created_at => v_now - 45 * c_min, p_mtime => v_now - 45 * c_min);
  v_s[2] := dev.put_bit(p_user_id, v_now, 'Collect workshop feedback', v_inbox, 'Lightbulb',
    p_created_at => v_now - 26 * c_hour, p_mtime => v_now - 26 * c_hour);
  v_s[3] := dev.put_bit(p_user_id, v_now, 'Placement title limits', v_inbox, 'Lightbulb',
    p_created_at => v_now - 52 * c_hour, p_mtime => v_now - 52 * c_hour);
  v_s[4] := dev.put_bit(p_user_id, v_now, 'Ready to archive', v_inbox, 'Lightbulb',
    p_created_at => v_now - 6 * c_day, p_mtime => v_now - 6 * c_day);
  v_s[5] := dev.put_bit(p_user_id, v_now, 'Waiting on one row', v_inbox, 'Lightbulb',
    p_created_at => v_now - 10 * c_day, p_mtime => v_now - 10 * c_day);
  v_s[6] := dev.put_bit(p_user_id, v_now, 'Empty scratch', v_inbox, 'Lightbulb',
    p_created_at => v_now - 30 * c_day, p_mtime => v_now - 30 * c_day);
  v_s[7] := dev.put_bit(p_user_id, v_now, rpad('Long Scratch title at the 200-character limit ', 200, 'x'), v_inbox,
    'Lightbulb', p_created_at => v_now - 2 * c_hour, p_mtime => v_now - 2 * c_hour);
  v_s[8] := dev.put_bit(p_user_id, v_now, 'Staged only', v_inbox, 'Lightbulb',
    p_created_at => v_now - 14 * c_day, p_mtime => v_now - 14 * c_day);

  -- Staging: open rows with one Node and one Bit candidate.
  v_i := 0;
  foreach v_text in array array['Review the field notes', 'Draft the study summary', 'Book the meeting room',
    'Send the participant list', 'Archive the old drafts'] loop
    v_stage[v_i + 1] := dev.put_row(p_user_id, v_now, v_s[1], v_text, v_i);
    v_i := v_i + 1;
  end loop;
  perform dev.put_stage(p_user_id, v_now, v_stage[1], 'node', 0);
  perform dev.put_stage(p_user_id, v_now, v_stage[2], 'bit', 1);
  -- Breakdown: 20 rows for scrolling, the first two consumed.
  for v_i in 0 .. 19 loop
    v_dummy := dev.put_row(p_user_id, v_now, v_s[2], 'Workshop feedback item ' || (v_i + 1), v_i, v_i < 2);
  end loop;
  -- Placement: result-title limits are 100 (Node) and 200 (Bit) characters.
  v_place[1] := dev.put_row(p_user_id, v_now, v_s[3], 'Implement pixel-perfect window dragging', 0);
  v_place[2] := dev.put_row(p_user_id, v_now, v_s[3], rpad('Row at the Node title limit, 100 characters ', 100, 'x'), 1);
  v_place[3] := dev.put_row(p_user_id, v_now, v_s[3], rpad('Row one over the Node title limit, 101 characters ', 101, 'x'), 2);
  v_place[4] := dev.put_row(p_user_id, v_now, v_s[3], rpad('Row at the Bit title limit, 200 characters ', 200, 'x'), 3);
  v_place[5] := dev.put_row(p_user_id, v_now, v_s[3], rpad('Row one over the Bit title limit, 201 characters ', 201, 'x'), 4);
  v_place[6] := dev.put_row(p_user_id, v_now, v_s[3], rpad('Row at the 1000-character content limit ', 1000, 'x'), 5);
  v_place[7] := dev.put_row(p_user_id, v_now, v_s[3], 'System setup', 6);
  v_place[8] := dev.put_row(p_user_id, v_now, v_s[3], 'Configure AppleTalk', 7);
  perform dev.put_stage(p_user_id, v_now, v_place[7], 'node', 2);
  perform dev.put_stage(p_user_id, v_now, v_place[8], 'bit', 3);
  perform dev.put_stage(p_user_id, v_now, v_place[3], 'node', 4);
  perform dev.put_stage(p_user_id, v_now, v_place[5], 'bit', 5);
  -- Completion and Archive: eligible, an open row, empty, and staged-only.
  v_i := 0;
  foreach v_text in array array['Confirm the venue', 'Send the invitations', 'Print the agenda'] loop
    v_dummy := dev.put_row(p_user_id, v_now, v_s[4], v_text, v_i, true);
    v_i := v_i + 1;
  end loop;
  v_dummy := dev.put_row(p_user_id, v_now, v_s[5], 'Collect the receipts', 0, true);
  v_dummy := dev.put_row(p_user_id, v_now, v_s[5], 'File the expense report', 1);
  v_dummy := dev.put_row(p_user_id, v_now, v_s[8], 'Order the supplies', 0, true);
  v_staged_only[1] := dev.put_row(p_user_id, v_now, v_s[8], 'Pick up the badges', 1);
  perform dev.put_stage(p_user_id, v_now, v_staged_only[1], 'bit', 6);

  v_ids := jsonb_build_object(
    'inbox', v_inbox, 'archive', v_archive, 'systemFolder', v_sysfolder, 'documents', v_docs,
    'fullFolder', v_full, 'depth2Target', v_sound,
    'stagingScratch', v_s[1], 'longBreakdownScratch', v_s[2], 'titleLimitScratch', v_s[3],
    'archiveEligibleScratch', v_s[4], 'activeRowScratch', v_s[5], 'emptyScratch', v_s[6],
    'longTitleScratch', v_s[7], 'stagedOnlyScratch', v_s[8]);
  return jsonb_build_object(
    'ids', v_ids,
    'inboxRoute', '/grid/' || v_inbox,
    'counts', jsonb_build_object(
      'nodes', (select count(*) from app.nodes where user_id = p_user_id),
      'bits', (select count(*) from app.bits where user_id = p_user_id),
      'scratchBreakdowns', (select count(*) from app.scratch_breakdowns where user_id = p_user_id),
      'stagedCandidates', (select count(*) from app.staged_candidates where user_id = p_user_id)));
end
$$;

alter function dev.put_node(uuid, bigint, text, uuid, integer, text, bigint) owner to griddo_writer;
alter function dev.put_bit(uuid, bigint, text, uuid, text, text, bigint, text, bigint, bigint, bigint, bigint) owner to griddo_writer;
alter function dev.put_row(uuid, bigint, uuid, text, integer, boolean) owner to griddo_writer;
alter function dev.put_stage(uuid, bigint, uuid, text, integer) owner to griddo_writer;
alter function dev.reserved_cells() owner to griddo_writer;
alter function dev.seed_fixture(uuid, jsonb) owner to griddo_writer;

revoke all on function dev.is_fixture_user(uuid) from public, anon, authenticated, service_role;
revoke all on function dev.reserved_cells() from public, anon, authenticated, service_role;
revoke all on function dev.give_oauth_identity(uuid) from public, anon, authenticated;
grant execute on function dev.give_oauth_identity(uuid) to service_role;
revoke all on function dev.put_node(uuid, bigint, text, uuid, integer, text, bigint) from public, anon, authenticated, service_role;
revoke all on function dev.put_bit(uuid, bigint, text, uuid, text, text, bigint, text, bigint, bigint, bigint, bigint) from public, anon, authenticated, service_role;
revoke all on function dev.put_row(uuid, bigint, uuid, text, integer, boolean) from public, anon, authenticated, service_role;
revoke all on function dev.put_stage(uuid, bigint, uuid, text, integer) from public, anon, authenticated, service_role;
revoke all on function dev.seed_fixture(uuid, jsonb) from public, anon, authenticated;
grant execute on function dev.is_fixture_user(uuid) to griddo_writer;
grant execute on function dev.reserved_cells() to griddo_writer;
grant execute on function dev.put_node(uuid, bigint, text, uuid, integer, text, bigint) to griddo_writer;
grant execute on function dev.put_bit(uuid, bigint, text, uuid, text, text, bigint, text, bigint, bigint, bigint, bigint) to griddo_writer;
grant execute on function dev.put_row(uuid, bigint, uuid, text, integer, boolean) to griddo_writer;
grant execute on function dev.put_stage(uuid, bigint, uuid, text, integer) to griddo_writer;
grant execute on function dev.seed_fixture(uuid, jsonb) to service_role;

-- Task 339: what the final board draws in the Archive and the Trash beside the guest seed, for one local guest
-- (PLANNING_STANDARD §5.4, "Same data before comparing"). Names, numbers and days are read from
-- grid-final-board@d32fc5f: src/archive/Archive52.tsx (COV52, MOVE24), src/trash/trash-data.ts and the Korean names
-- in src/trash/Trash.tsx. The board draws nothing inside the other eight covers, so their tasks are "할 일 1" and so
-- on, without a word that one of its searches uses.
--
-- An item, and each one inside it, has a title `t` and, where it applies:
--   in        the way to the project that holds it (none: Home); "idea": true for one in the Inbox
--   icon, c   a project's icon and its colour, 0 to 7 in the board's order; what has an icon is a project
--   on        archived on this day; `archived_h`, archived so many hours ago
--   ago_h     in Trash for so many hours
--   done      finished, with everything inside that does not say otherwise
--   day       a task was finished on this day, its deadline; a project has it as its deadline
--   due_d     a deadline so many days from now
--   high, steps, steps_done (how many of them, all of a finished task), rows (of an idea)
--   tasks, tasks_done     so many tasks without a name of their own
--   items     what is inside, in reading order; `at` its place in that order when another variant has one between
-- Hours in Trash: a whole number of days and an hour or two at most, so that today's Trash, which rounds up, and
-- calendar days give the same number to a guest made around noon. The last row of `rest` goes 10 hours after the
-- call: later, the app's cleanup would delete it at once (user, 2027-01-01).
create function dev.board_items() returns jsonb
  language sql immutable security invoker set search_path = ''
  as $$ select '{
  "rest": [
    {"t": "로고 다시 그리기", "icon": "PenLine", "c": 0, "in": ["사이트 개편"], "on": "2026-11-06", "done": true, "tasks": 5},
    {"t": "가을 워크숍", "icon": "Lightbulb", "c": 1, "in": ["팀 워크숍"], "on": "2026-10-24", "done": true, "tasks": 3, "items": [
      {"t": "준비", "icon": "Folder", "c": 1, "tasks": 3},
      {"t": "진행", "icon": "Folder", "c": 1, "tasks": 3}]},
    {"t": "2025 건강검진", "icon": "Heart", "c": 2, "on": "2026-09-30", "done": true, "tasks": 4},
    {"t": "2분기 회고", "icon": "Music", "c": 3, "in": ["팀 워크숍"], "on": "2026-07-08", "tasks": 3, "tasks_done": 1},
    {"t": "제주 여행", "icon": "Plane", "c": 4, "on": "2026-06-02", "done": true, "tasks": 3, "items": [
      {"t": "숙소와 항공", "icon": "Folder", "c": 4, "tasks": 4},
      {"t": "다닐 곳", "icon": "Folder", "c": 4, "tasks": 4}]},
    {"t": "스페인어 A1", "icon": "Languages", "c": 1, "on": "2026-04-15", "tasks": 8, "tasks_done": 5},
    {"t": "2025 가계부", "icon": "Wallet", "c": 3, "on": "2026-01-05", "done": true, "tasks": 12},
    {"t": "2025 읽은 책", "icon": "BookOpen", "c": 0, "in": ["Reading list"], "on": "2026-01-03", "done": true, "tasks": 24},
    {"t": "2024 이사", "icon": "Home", "c": 2, "on": "2024-03-10", "day": "2024-03-10", "done": true, "items": [
      {"t": "짐 싸기", "icon": "Briefcase", "c": 3, "day": "2024-03-09", "items": [
        {"t": "옷 정리하기", "day": "2024-02-20", "steps": ["계절 옷 먼저", "안 입는 옷 기부하기"]},
        {"t": "책 상자에 담기", "day": "2024-02-24"},
        {"t": "주방 그릇 싸기", "day": "2024-03-02", "steps": ["깨지는 것 신문지로 싸기", "상자에 ‘주방’ 쓰기"]},
        {"t": "냉장고 비우기", "day": "2024-03-07"},
        {"t": "가구 사진 찍어 두기", "day": "2024-03-08"},
        {"t": "이삿날 가방 꾸리기", "day": "2024-03-09", "steps": ["충전기", "세면도구", "서류"]}]},
      {"t": "업체 · 계약", "icon": "PenLine", "c": 0, "day": "2024-02-28", "items": [
        {"t": "업체 세 곳 견적 받기", "day": "2024-02-05", "steps": ["방문 견적 날짜 잡기", "짐 양 사진 보내기"]},
        {"t": "업체 정하기", "day": "2024-02-12", "high": true},
        {"t": "계약금 보내기", "day": "2024-02-13"},
        {"t": "사다리차 예약하기", "day": "2024-02-28"}]},
      {"t": "새 집 정리", "icon": "Sprout", "c": 1, "day": "2024-03-10", "items": [
        {"t": "입주 청소", "day": "2024-03-09"},
        {"t": "인터넷 옮기기", "day": "2024-03-06", "steps": ["설치 날짜 잡기"]},
        {"t": "커튼 달기", "day": "2024-03-10"},
        {"t": "가구 배치하기", "day": "2024-03-10"},
        {"t": "집들이 날짜 정하기", "day": "2024-03-10"}]},
      {"t": "이사 날짜 정하기", "day": "2024-01-28"},
      {"t": "전입신고", "day": "2024-03-10"},
      {"t": "관리비 정산", "day": "2024-03-10"}]},
    {"t": "이벤트 페이지", "icon": "Gift", "c": 5, "in": ["사이트 개편"], "ago_h": 1, "due_d": -1, "items": [
      {"t": "이벤트 문구 쓰기", "done": true},
      {"t": "배너 크기 정하기"},
      {"t": "당첨자 안내 메일"}]},
    {"t": "책상 조명 고르기", "idea": true, "ago_h": 3, "rows": ["책상 깊이 재기", "8만 원 아래 조명 세 개 비교하기", "따뜻한 색 전구 확인하기", "동생에게 쓰던 조명 묻기"]},
    {"t": "예전 협력사 목록", "icon": "Sprout", "c": 7, "in": ["사이트 개편"], "ago_h": 24, "items": [
      {"t": "블루라인에 다시 연락"},
      {"t": "견적 후속 메일"},
      {"t": "협력사 시트 고치기", "at": 4},
      {"t": "단가표 보내기", "at": 5, "done": true}]},
    {"t": "리스본 항공권 예약", "in": ["Travel", "Lisbon"], "ago_h": 168, "due_d": 12, "steps": ["항공사 두 곳 비교", "3월 14일 앞뒤로 날짜 고르기", "여행 카드로 결제"], "steps_done": 1},
    {"t": "2024 연말정산", "icon": "Wallet", "c": 3, "in": ["가계부"], "ago_h": 408, "items": [
      {"t": "영수증", "icon": "Wallet", "c": 3, "items": [
        {"t": "1월 영수증 스캔", "done": true},
        {"t": "2월 영수증 스캔", "done": true},
        {"t": "3월 영수증 스캔"},
        {"t": "약국 영수증 분류"}]},
      {"t": "공제 서류", "icon": "Home", "c": 4, "items": [{"t": "기부금 영수증 모으기"}, {"t": "재택 비용 합산"}, {"t": "의료비 목록 만들기"}]},
      {"t": "신고 양식", "icon": "PenLine", "c": 2, "items": [{"t": "작년 신고서 내려받기"}]},
      {"t": "세무사 상담 예약"}]},
    {"t": "2025 인턴 지원", "icon": "Folder", "c": 0, "ago_h": 432, "archived_h": 1152, "items": [
      {"t": "감사 메일 보내기", "done": true},
      {"t": "코딩 테스트 준비", "done": true}]},
    {"t": "헬스 일정", "icon": "Dumbbell", "c": 6, "in": ["운동"], "ago_h": 672, "items": [{"t": "트레이너 예약"}, {"t": "주간 계획표 출력"}]},
    {"t": "봄 뉴스레터 초안을 쓰고 구독자 전체에게 보내기", "in": ["사이트 개편", "마케팅"], "ago_h": 710, "steps": ["머리말 쓰기", "사진 세 장 고르기"]}
  ],
  "long": [
    {"t": "헬스장 카드 갱신", "in": ["집안일"], "ago_h": 26},
    {"t": "주말 장터 부스", "icon": "Gift", "c": 1, "ago_h": 50, "items": [{"t": "첫 단계"}, {"t": "둘째 단계"}]},
    {"t": "새 파스타집 가 보기", "in": ["집안일"], "ago_h": 74},
    {"t": "팟캐스트 아이디어", "icon": "Music", "c": 2, "ago_h": 98, "items": [{"t": "첫 단계"}, {"t": "둘째 단계"}]},
    {"t": "도서관 책 반납", "in": ["집안일"], "ago_h": 122},
    {"t": "욕실 수도꼭지 고치기", "in": ["집안일"], "ago_h": 193},
    {"t": "스페인어 A1 교재", "icon": "Languages", "c": 4, "ago_h": 217, "items": [{"t": "첫 단계"}, {"t": "둘째 단계"}]},
    {"t": "프린터 잉크 주문", "in": ["집안일"], "ago_h": 265},
    {"t": "스케치북 연작", "icon": "Lightbulb", "c": 5, "ago_h": 289, "items": [{"t": "첫 단계"}, {"t": "둘째 단계"}]},
    {"t": "치과 예약 옮기기", "in": ["집안일"], "ago_h": 337},
    {"t": "베란다 허브", "icon": "Sprout", "c": 7, "ago_h": 361, "items": [{"t": "첫 단계"}, {"t": "둘째 단계"}]},
    {"t": "옛 휴대폰 요금제 해지", "in": ["집안일"], "ago_h": 457},
    {"t": "결혼식 플레이리스트", "icon": "Music", "c": 3, "ago_h": 529, "items": [{"t": "첫 단계"}, {"t": "둘째 단계"}]},
    {"t": "주차 과태료 내기", "in": ["집안일"], "ago_h": 601}
  ],
  "sep-child": [
    {"t": "인테리어 업체에 메일", "in": ["사이트 개편", "예전 협력사 목록"], "at": 3, "ago_h": 73}
  ],
  "parent-arch": [
    {"t": "2025 인턴 지원", "icon": "Folder", "c": 0, "archived_h": 240, "items": [{"t": "포트폴리오 링크 보내기", "ago_h": 313}]}
  ],
  "days": [
    {"t": "여름옷 정리하기", "in": ["집안일"], "ago_h": 649},
    {"t": "자전거 바퀴 갈기", "in": ["집안일"], "ago_h": 697},
    {"t": "베란다 정리", "icon": "Folder", "c": 6, "ago_h": 673, "items": [{"t": "선반 주문하기"}, {"t": "화분 옮기기", "ago_h": 2}]}
  ]
}'::jsonb $$;

-- An anonymous user: auth.users is postgres's to read, as in dev.is_fixture_user().
create function dev.is_guest(p_user uuid) returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from auth.users u where u.id = p_user and u.is_anonymous) $$;

-- 11:00 UTC is on that day in every time zone from UTC-11 to UTC+12.
create function dev.board_day(p_day text) returns bigint
  language sql stable security invoker set search_path = ''
  as $$ select (extract(epoch from (p_day::date + time '11:00') at time zone 'UTC') * 1000)::bigint $$;

-- One item with what is inside it. p_from: what it takes from the one above it, `deleted`, `archived`, `done`.
create function dev.put_board_item(
  p_user uuid, p_now bigint, p_item jsonb, p_parent uuid, p_level integer, p_x integer, p_y integer, p_from jsonb
) returns void
  language plpgsql volatile security invoker set search_path = ''
  as $$
declare
  c_hour constant bigint := 3600000;
  c_day constant bigint := 86400000;
  c_colors constant text[] := array['hsl(16, 65%, 65%)', 'hsl(132, 28%, 56%)', 'hsl(272, 36%, 71%)', 'hsl(46, 72%, 61%)',
    'hsl(199, 45%, 60%)', 'hsl(339, 57%, 75%)', 'hsl(31, 70%, 62%)', 'hsl(83, 36%, 56%)'];
  v_id uuid := gen_random_uuid();
  v_idea boolean := coalesce((p_item ->> 'idea')::boolean, false);
  v_deleted bigint := coalesce(p_now - (p_item ->> 'ago_h')::bigint * c_hour, (p_from ->> 'deleted')::bigint);
  v_archived bigint := coalesce(dev.board_day(p_item ->> 'on'), p_now - (p_item ->> 'archived_h')::bigint * c_hour,
                                (p_from ->> 'archived')::bigint);
  v_done boolean := coalesce((p_item ->> 'done')::boolean, (p_from ->> 'done')::boolean, false);
  v_deadline bigint := coalesce(dev.board_day(p_item ->> 'day'), p_now + (p_item ->> 'due_d')::bigint * c_day);
  v_last bigint := least(v_deleted, v_archived);
  v_touched bigint := coalesce(dev.board_day(p_item ->> 'day'), v_last - c_hour);
  v_made bigint := v_last - 60 * c_day;
  v_steps integer := coalesce((p_item ->> 'steps_done')::integer, case when v_done then 1000 else 0 end);
  v_item jsonb;
  v_n bigint;
  v_at integer;
begin
  if p_item ? 'icon' then
    insert into app.nodes (id, user_id, title, color, icon, deadline, mtime, created_at, level, parent_id, x, y,
                           deleted_at, archived_at)
    values (v_id, p_user, p_item ->> 't', c_colors[(p_item ->> 'c')::integer + 1], p_item ->> 'icon', v_deadline,
            v_touched, v_made, p_level, p_parent, p_x, p_y, v_deleted, v_archived);
    for v_item, v_n in
      select i.value, i.n from jsonb_array_elements(coalesce(p_item -> 'items', '[]'::jsonb)) with ordinality i(value, n)
      union all
      select jsonb_build_object('t', '할 일 ' || g, 'done', g <= coalesce((p_item ->> 'tasks_done')::integer, (p_item ->> 'tasks')::integer)),
             jsonb_array_length(coalesce(p_item -> 'items', '[]'::jsonb)) + g
        from generate_series(1, (p_item ->> 'tasks')::integer) g
      order by 2
    loop
      v_at := coalesce((v_item ->> 'at')::integer, v_n::integer) - 1;
      perform dev.put_board_item(p_user, p_now, v_item, v_id, p_level + 1, 3 + v_at % 15, v_at / 15,
        jsonb_build_object('deleted', v_deleted, 'archived', v_archived, 'done', v_done));
    end loop;
    return;
  end if;

  insert into app.bits (id, user_id, title, icon, priority, status, deadline, mtime, created_at, parent_id, x, y,
                        deleted_at, archived_at)
  values (v_id, p_user, p_item ->> 't', case when v_idea then 'sparkles' else 'FileText' end,
          case when (p_item ->> 'high')::boolean then 'high' end, case when v_done then 'complete' else 'active' end,
          v_deadline, v_touched, v_made, p_parent, p_x, p_y, v_deleted, v_archived);
  insert into app.chunks (id, user_id, title, status, "order", parent_id)
  select gen_random_uuid(), p_user, s.value, case when s.n <= v_steps then 'complete' else 'incomplete' end, s.n - 1, v_id
    from jsonb_array_elements_text(coalesce(p_item -> 'steps', '[]'::jsonb)) with ordinality s(value, n);
  insert into app.scratch_breakdowns (id, user_id, scratch_bit_id, content, "order", created_at)
  select gen_random_uuid(), p_user, v_id, r.value, r.n - 1, v_made + r.n * 60000
    from jsonb_array_elements_text(coalesce(p_item -> 'rows', '[]'::jsonb)) with ordinality r(value, n);
end
$$;

-- Puts the items of `rest`, and of p_variant beside them, into a guest that has the demo seed, once. It acts as the
-- guest for this transaction, as dev.seed_fixture() does, and takes the locks of a write: Home's Grid, the account.
-- No live project gets a new `mtime`, so none looks fresher than on the board.
create function dev.seed_board_items(p_user uuid, p_variant text) returns void
  language plpgsql volatile security definer set search_path = ''
  as $$
declare
  v_items jsonb := dev.board_items();
  v_now bigint;
  v_shift bigint;
  v_hunt bigint;
  v_item jsonb;
  v_inside jsonb;
  v_parent uuid;
  v_level integer;
  v_title text;
  v_x integer;
  v_y integer;
begin
  if p_variant is null or not v_items ? p_variant then
    raise exception 'unknown variant %', p_variant using errcode = '22023';
  end if;
  if p_user is null or not dev.is_guest(p_user) then
    raise exception 'not a local guest' using errcode = '42501';
  end if;
  perform set_config('request.jwt.claims',
    jsonb_build_object('sub', p_user::text, 'role', 'authenticated')::text, true);
  perform internal.lock_grid(p_user, null);
  perform 1 from app.accounts where user_id = p_user for update;
  v_now := internal.now_ms();

  if exists (select 1 from app.nodes where user_id = p_user and title = '2024 이사') then
    raise exception 'the board''s items are there already' using errcode = '55000';
  end if;
  select archived_at into v_hunt from app.nodes
   where user_id = p_user and parent_id is null and title = '집 구하기' and archived_at is not null;
  if v_hunt is null then
    raise exception 'the guest has no demo seed' using errcode = '55000';
  end if;

  -- The seed's own two: its row of Trash is the newest, and its archived project has the board's day with every date in it.
  update app.bits set deleted_at = v_now - 20 * 60000 where user_id = p_user and title = '삭제한 소개 초안';
  v_shift := dev.board_day('2026-11-20') - v_hunt;
  update app.nodes set archived_at = archived_at + v_shift, deadline = deadline + v_shift, mtime = mtime + v_shift,
         created_at = created_at + v_shift where user_id = p_user and archived_at = v_hunt;
  update app.bits set archived_at = archived_at + v_shift, deadline = deadline + v_shift, mtime = mtime + v_shift,
         created_at = created_at + v_shift where user_id = p_user and archived_at = v_hunt;

  for v_item in
    select value from jsonb_array_elements(v_items -> 'rest')
    union all
    select value from jsonb_array_elements(case when p_variant = 'rest' then '[]'::jsonb else v_items -> p_variant end)
  loop
    v_parent := null;
    v_level := 0;
    if coalesce((v_item ->> 'idea')::boolean, false) then
      select id into strict v_parent from app.nodes where user_id = p_user and system_role = 'inbox';
      perform dev.put_board_item(p_user, v_now, v_item, v_parent, 1, 0, 0, '{}');
      continue;
    end if;
    for v_title in select jsonb_array_elements_text(coalesce(v_item -> 'in', '[]'::jsonb)) loop
      select id, level + 1 into strict v_parent, v_level from app.nodes
       where user_id = p_user and parent_id is not distinct from v_parent and title = v_title and system_role is null
         and (deleted_at is null or v_item ? 'at') and archived_at is null;
    end loop;
    -- A cell that no row of that Grid has, also none in Trash or in the Archive.
    if v_item ? 'at' then
      v_x := 2 + (v_item ->> 'at')::integer;
      v_y := 0;
    else
      select c.x, c.y into strict v_x, v_y
        from (select gx as x, gy as y from generate_series(3, 17) gx, generate_series(0, 8) gy) c
       where not exists (select 1 from app.nodes n where n.user_id = p_user and n.parent_id is not distinct from v_parent
                          and n.system_role is null and n.x = c.x and n.y = c.y)
         and not exists (select 1 from app.bits b where b.user_id = p_user and b.parent_id = v_parent and b.x = c.x and b.y = c.y)
       order by c.y, c.x limit 1;
    end if;
    perform dev.put_board_item(p_user, v_now, v_item, v_parent, v_level, v_x, v_y, '{}');
  end loop;
end
$$;

alter function dev.board_items() owner to griddo_writer;
alter function dev.board_day(text) owner to griddo_writer;
alter function dev.put_board_item(uuid, bigint, jsonb, uuid, integer, integer, integer, jsonb) owner to griddo_writer;
alter function dev.seed_board_items(uuid, text) owner to griddo_writer;
revoke all on function dev.is_guest(uuid) from public, anon, authenticated, service_role;
revoke all on function dev.board_items() from public, anon, authenticated, service_role;
revoke all on function dev.board_day(text) from public, anon, authenticated, service_role;
revoke all on function dev.put_board_item(uuid, bigint, jsonb, uuid, integer, integer, integer, jsonb) from public, anon, authenticated, service_role;
revoke all on function dev.seed_board_items(uuid, text) from public, anon, authenticated;
grant execute on function dev.is_guest(uuid) to griddo_writer;
grant execute on function dev.board_items() to griddo_writer;
grant execute on function dev.board_day(text) to griddo_writer;
grant execute on function dev.put_board_item(uuid, bigint, jsonb, uuid, integer, integer, integer, jsonb) to griddo_writer;
grant execute on function dev.seed_board_items(uuid, text) to service_role;

revoke create on schema dev from griddo_writer;
