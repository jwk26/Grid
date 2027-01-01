-- What supabase/migrations/20261061000000_lone_archives.sql will delete and correct, as numbers alone: no title, no
-- account id. Read only. The production close of Phase 72 runs it directly before the push, after it and once more after the
-- merge, and writes the numbers into the ledger. The condition is the function's own; a test in
-- lone-archives.db.test.ts holds the two equal. The last four stop the close when they are not 0 (user,
-- 2027-01-01): tasks archived since 2026-12-23 13:52 UTC were moved out of an archived project or came from an old tab,
-- and ideas archived since 2026-12-30 00:00 in Korea came after the deletion was approved;
-- `tasks_archived_with_a_project` have the very time of a project, so they were archived with it and moved out since;
-- `bits_near_their_node` are 1 to 5,000 ms from it: the function leaves them, also after the push (Phase 72 mi-3). The close
-- also stops when there is anything to delete while there are two or more backup targets.
with lone as (
  select b.user_id, b.id, b.deleted_at, b.archived_at, n.system_role is not distinct from 'inbox' as idea
    from app.bits b join app.nodes n on n.user_id = b.user_id and n.id = b.parent_id
   where internal.archived_on_its_own(b.archived_at, n.archived_at)
), gone as (
  select * from lone where deleted_at is null
)
select (select count(*)::int from gone where not idea) as tasks,
       (select count(*)::int from gone where idea) as ideas,
       (select count(*)::int from app.chunks c join gone g on g.user_id = c.user_id and g.id = c.parent_id) as steps,
       (select count(*)::int from app.scratch_breakdowns s join gone g on g.user_id = s.user_id and g.id = s.scratch_bit_id) as rows,
       (select count(*)::int from app.staged_candidates s join gone g on g.user_id = s.user_id and g.id = s.scratch_bit_id) as candidates,
       (select count(*)::int from lone where deleted_at is not null) as corrected_in_trash,
       (select count(*)::int from gone where not idea and archived_at >= 1798033920000) as tasks_since_phase_60,
       (select count(*)::int from gone where idea and archived_at >= 1798556400000) as ideas_since_approval,
       (select count(*)::int from gone g where not idea and exists (
          select 1 from app.nodes n where n.user_id = g.user_id and n.archived_at = g.archived_at)) as tasks_archived_with_a_project,
       (select count(*)::int from app.bits b join app.nodes n on n.user_id = b.user_id and n.id = b.parent_id
         where abs(b.archived_at - n.archived_at) between 1 and 5000) as bits_near_their_node;
