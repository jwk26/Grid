-- Task 297: the account fingerprint leaves out each row's `version` (SCHEMA §Account backup,
-- Fingerprint, "From Phase 62"; user, 2026-12-04).
--
-- Replaces the body of internal.account_fingerprint() from 20261041000000_account_backup.sql.
-- restore_account() raises the `version` of every row it writes, so with `version` in it a restored
-- account never had the fingerprint of the file it came from. Every logical change still shows in
-- another column; a change taken back leaves the same content.
--
-- Every fingerprint changes once, so the next scheduled run backs up every account once.
--
-- Expand: the backup function deployed before this phase only compares values of this function, so it
-- works with either rule. It records the fingerprint read before the export, so until the new one is
-- deployed a card moved and moved back during that run could leave the latest file with the move in it
-- and the next run `unchanged`, until the next change.
--
-- SQL function checklist (PLANNING_STANDARD §6, S38): (1) schema `internal`; (2) `security
-- invoker`, owned by postgres; (3) empty search_path; (4) EXECUTE for service_role and
-- griddo_writer alone. Owner and grants are kept by `create or replace`; `stable`, `security
-- invoker` and the search_path are restated, since it resets what it does not name. (5) to (7) a
-- read: no lock, no envelope, no limit. (8) tests in supabase/tests/: backup-export.db.test.ts and
-- restore-account.db.test.ts.

-- Declared `stable` on purpose: under READ COMMITTED it reads the calling statement's snapshot, so
-- export_account() puts the fingerprint and the rows of one point in time in one value. `accounts`
-- and `backup_status` are left out.
create or replace function internal.account_fingerprint(p_user_id uuid) returns text
  language sql stable security invoker set search_path = ''
  as $$
    select md5(
      coalesce((select md5(coalesce(string_agg((to_jsonb(t) - 'version')::text, ',' order by t.id), ''))
                  from app.nodes t where t.user_id = p_user_id), '') ||
      coalesce((select md5(coalesce(string_agg((to_jsonb(t) - 'version')::text, ',' order by t.id), ''))
                  from app.bits t where t.user_id = p_user_id), '') ||
      coalesce((select md5(coalesce(string_agg((to_jsonb(t) - 'version')::text, ',' order by t.id), ''))
                  from app.chunks t where t.user_id = p_user_id), '') ||
      coalesce((select md5(coalesce(string_agg((to_jsonb(t) - 'version')::text, ',' order by t.id), ''))
                  from app.scratch_breakdowns t where t.user_id = p_user_id), '') ||
      coalesce((select md5(coalesce(string_agg((to_jsonb(t) - 'version')::text, ',' order by t.id), ''))
                  from app.staged_candidates t where t.user_id = p_user_id), '')
    )
  $$;
