-- The tasks that were archived on their own and are in Trash, and that the repair
-- (supabase/migrations/20261054000000_archive_repair.sql) leaves there: a task cannot stand on Home, so one
-- goes to Trash with its project and is deleted with it after 30 days (SCHEMA Hook 4; PROMOTION_MAP §7
-- N13). One number, no title, no account id. Read only. The production close of Phase 69 shows it to the
-- user beside the repair's count, before the push, so that such a task can be restored in time. Ideas
-- (tasks of the Inbox) are not counted. The part up to `found` is the repair's own text, as in
-- archive-repair-count.sql.
  with recursive back as (
    select n.user_id, n.id, n.deleted_at, true as alone
      from app.nodes n join app.nodes p on p.user_id = n.user_id and p.id = n.parent_id
     where n.deleted_at = p.deleted_at
       and n.archived_at < n.deleted_at
       and (p.archived_at is null or abs(n.archived_at - p.archived_at) > 5000)
    union
    select c.user_id, c.id, c.deleted_at, false
      from app.nodes c join back b on c.user_id = b.user_id and c.parent_id = b.id
     where c.deleted_at = b.deleted_at
  ), found as (
    select user_id, id, deleted_at, bool_or(alone) as alone from back group by user_id, id, deleted_at
  )
select count(*)::int as tasks_left
  from app.bits b join app.nodes p on p.user_id = b.user_id and p.id = b.parent_id
 where b.archived_at is not null and b.deleted_at is not null
   and p.system_role is null
   and (p.archived_at is null or abs(b.archived_at - p.archived_at) > 5000)
   and not exists (
     select 1 from found f where f.user_id = b.user_id and f.id = b.parent_id and f.deleted_at = b.deleted_at
   );
