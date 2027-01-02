-- How many ideas supabase/migrations/20261063000000_done_scratch.sql opens, in Trash and in the Archive too, as a
-- number alone, and how many of them have a date: such a one counts as overdue again once it is open. Read only. The production close of Phase 77 runs it directly before the push and after it, when it is 0. The
-- condition is the migration's own; a test in done-scratch.db.test.ts holds the two equal.
select count(*)::int as complete_ideas,
       (count(*) filter (where b.deadline is not null))::int as with_a_date
  from app.bits b join app.nodes n on n.user_id = b.user_id and n.id = b.parent_id
 where n.system_role = 'inbox' and b.status = 'complete';
