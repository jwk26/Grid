-- Task 319, the repair: what had gone along to Trash before is in the Archive again (SCHEMA Hook 4, "What
-- had gone along before"; user, 2026-12-26).
--
-- Until 20261053000000_archive_stays.sql a move of a project to Trash took the projects along that were
-- archived on their own inside it. Every Node that the new rule would have kept leaves Trash, with
-- everything below it that went in the same move: it was archived on its own, before it was trashed, and
-- it has the deletedAt of its parent. version + 1, no mtime; no other column.
--
-- One statement that finds nothing when it runs again, so the suite reads this file and runs it on rows
-- of its own (archive-stays.db.test.ts). The close counts first with
-- supabase/tests/fixtures/archive-repair-count.sql, whose condition is this text word for word; it calls no
-- function of the migration before this one, since production does not have it at that moment.
--
-- The walk down follows only what has the same deletedAt, so nothing comes out of Trash below a Node that
-- is still in it. Both tables are locked first, Nodes before Bits as every function does: reads go on,
-- writes wait until the push of this file has ended, and a call that already holds rows ends before it.
do $repair$
begin
  lock table app.nodes, app.bits in exclusive mode;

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
  ), nodes_back as (
    update app.nodes n set deleted_at = null, version = n.version + 1
      from found f where n.user_id = f.user_id and n.id = f.id
  )
  update app.bits b set deleted_at = null, version = b.version + 1
    from found f where b.user_id = f.user_id and b.parent_id = f.id and b.deleted_at = f.deleted_at;
end
$repair$;
