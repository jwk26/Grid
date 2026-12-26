-- What supabase/migrations/20261054000000_archive_repair.sql will put back, as numbers alone: no title, no
-- account id. Read only. The production close of Phase 69 runs it before the push (its answer is shown to
-- the user) and after it, when every number is 0. The part up to `found` is the migration's own text; a
-- test in archive-stays.db.test.ts holds the two equal.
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
select (select count(*)::int from found where alone) as projects,
       (select count(*)::int from found where not alone) as projects_below,
       (select count(*)::int from found f join app.bits b
          on b.user_id = f.user_id and b.parent_id = f.id and b.deleted_at = f.deleted_at) as tasks_below,
       -- Rows among them that are not archived: they would come back live inside an archived project. No function
       -- makes one; more than 0 stops the close.
       (select count(*)::int from found f join app.nodes n on n.user_id = f.user_id and n.id = f.id
         where n.archived_at is null)
       + (select count(*)::int from found f join app.bits b
            on b.user_id = f.user_id and b.parent_id = f.id and b.deleted_at = f.deleted_at
           where b.archived_at is null) as not_archived;
