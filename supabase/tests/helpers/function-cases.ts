// The registered test cases of every function in `public` (SCHEMA §Database tests): each
// function needs a cross-account case, and each write function (`security definer`) also a
// change-set case (S14, S31). `coverage.db.test.ts` checks this table against the catalog and
// that each title is a live `it("…")` or `test("…")` in the named file. Add the entry in the
// same task that adds the function.

export type CaseRef = { file: string; title: string };
export type FunctionCases = { crossAccount: CaseRef; changeSet?: CaseRef };

export const FUNCTION_CASES: Record<string, FunctionCases> = {
  export_account: {
    crossAccount: {
      file: "backup-status.db.test.ts",
      title: "leaves another account's rows untouched through every backup function",
    },
  },
  backup_fingerprint: {
    crossAccount: {
      file: "backup-status.db.test.ts",
      title: "leaves another account's rows untouched through every backup function",
    },
  },
  backup_begin: {
    crossAccount: {
      file: "backup-status.db.test.ts",
      title: "leaves another account's rows untouched through every backup function",
    },
  },
  backup_finish: {
    crossAccount: {
      file: "backup-status.db.test.ts",
      title: "leaves another account's rows untouched through every backup function",
    },
  },
  backup_read_status: {
    crossAccount: {
      file: "backup-status.db.test.ts",
      title: "leaves another account's rows untouched through every backup function",
    },
  },
  backup_summary: {
    crossAccount: {
      file: "backup-status.db.test.ts",
      title: "leaves another account's rows untouched through every backup function",
    },
  },
  backup_account_check: {
    crossAccount: {
      file: "backup-account-check.db.test.ts",
      title: "answers only for the named account",
    },
  },
  backup_due_deletions: {
    crossAccount: {
      file: "backup-status.db.test.ts",
      title: "leaves another account's rows untouched through every backup function",
    },
  },
  backup_deletion_done: {
    crossAccount: {
      file: "backup-status.db.test.ts",
      title: "leaves another account's rows untouched through every backup function",
    },
  },
  backup_deletion_failed: {
    crossAccount: {
      file: "backup-status.db.test.ts",
      title: "leaves another account's rows untouched through every backup function",
    },
  },
  ensure_account: {
    crossAccount: {
      file: "ensure-account.db.test.ts",
      title: "leaves another account's rows untouched",
    },
    changeSet: {
      file: "change-set.db.test.ts",
      title: "matches for a first call and for a no-op rerun",
    },
  },
  delete_my_account: {
    crossAccount: {
      file: "delete-my-account.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "delete-my-account.db.test.ts",
      title: "before + changes equals after for a request, a repeat and a rejection",
    },
  },
  cancel_account_deletion: {
    crossAccount: {
      file: "account-deletion-grace.db.test.ts",
      title: "never touches another account's request or rows",
    },
    changeSet: {
      file: "account-deletion-grace.db.test.ts",
      title: "before + changes equals after for a cancel, a repeat and a rejection",
    },
  },
  update_node: {
    crossAccount: {
      file: "update-node.db.test.ts",
      title: "leaves another account's Node untouched and sees nothing of it",
    },
    changeSet: {
      file: "update-node.db.test.ts",
      title: "before + changes equals after for an edit, a no-op, a move and a rejection",
    },
  },
  create_node: {
    crossAccount: {
      file: "node-bit-writes.db.test.ts",
      title: "a duplicate id fails and leaves the existing row unchanged",
    },
    changeSet: {
      file: "node-bit-writes.db.test.ts",
      title: "before + changes equals after for creates, edits, moves, an extension and rejections",
    },
  },
  create_bit: {
    crossAccount: {
      file: "node-bit-writes.db.test.ts",
      title: "a duplicate id fails and leaves the existing row unchanged",
    },
    changeSet: {
      file: "node-bit-writes.db.test.ts",
      title: "before + changes equals after for creates, edits, moves, an extension and rejections",
    },
  },
  update_bit: {
    crossAccount: {
      file: "node-bit-writes.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "node-bit-writes.db.test.ts",
      title: "before + changes equals after for creates, edits, moves, an extension and rejections",
    },
  },
  create_chunk: {
    crossAccount: {
      file: "chunk-writes.db.test.ts",
      title: "a create with an id another account holds fails and leaves that Chunk unchanged",
    },
    changeSet: {
      file: "chunk-writes.db.test.ts",
      title: "before + changes equals after for create, update, extension, delete, reorder and rejections",
    },
  },
  update_chunk: {
    crossAccount: {
      file: "chunk-writes.db.test.ts",
      title: "leaves another account's Chunks untouched and sees nothing of them",
    },
    changeSet: {
      file: "chunk-writes.db.test.ts",
      title: "before + changes equals after for create, update, extension, delete, reorder and rejections",
    },
  },
  delete_chunk: {
    crossAccount: {
      file: "chunk-writes.db.test.ts",
      title: "leaves another account's Chunks untouched and sees nothing of them",
    },
    changeSet: {
      file: "chunk-writes.db.test.ts",
      title: "before + changes equals after for create, update, extension, delete, reorder and rejections",
    },
  },
  reorder_chunks: {
    crossAccount: {
      file: "chunk-writes.db.test.ts",
      title: "leaves another account's Chunks untouched and sees nothing of them",
    },
    changeSet: {
      file: "chunk-writes.db.test.ts",
      title: "before + changes equals after for create, update, extension, delete, reorder and rejections",
    },
  },
  set_favorite: {
    crossAccount: {
      file: "favorites.db.test.ts",
      title: "leaves another account's Favorites untouched and sees nothing of them",
    },
    changeSet: {
      file: "favorites.db.test.ts",
      title: "before + changes equals after for add, move, remove, gap closing, no-ops and rejections",
    },
  },
  get_snapshot: {
    crossAccount: {
      file: "snapshot.db.test.ts",
      title: "returns the caller's rows in all five tables and nothing of another account",
    },
  },
  soft_delete_node: {
    crossAccount: {
      file: "trash-writes.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "trash-writes.db.test.ts",
      title: "before + changes equals after for trash, restore, no-ops and rejections",
    },
  },
  soft_delete_bit: {
    crossAccount: {
      file: "trash-writes.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "trash-writes.db.test.ts",
      title: "before + changes equals after for trash, restore, no-ops and rejections",
    },
  },
  restore_node: {
    crossAccount: {
      file: "trash-writes.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "trash-writes.db.test.ts",
      title: "before + changes equals after for trash, restore, no-ops and rejections",
    },
  },
  restore_bit: {
    crossAccount: {
      file: "trash-writes.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "trash-writes.db.test.ts",
      title: "before + changes equals after for trash, restore, no-ops and rejections",
    },
  },
  undo_trash_node: {
    crossAccount: {
      file: "undo-trash.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "undo-trash.db.test.ts",
      title: "before + changes equals after for a whole move, what is left of one, no-ops and rejections",
    },
  },
  undo_restore: {
    crossAccount: {
      file: "undo-restore.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "undo-restore.db.test.ts",
      title: "before + changes equals after, and a row left out of `changes` fails it",
    },
  },
  undo_archive_node: {
    crossAccount: {
      file: "undo-archive.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "undo-archive.db.test.ts",
      title: "before + changes equals after, and a row left out of `changes` fails it",
    },
  },
  archive_node: {
    crossAccount: {
      file: "archive-writes.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "archive-writes.db.test.ts",
      title: "before + changes equals after for archive, unarchive, no-ops and rejections",
    },
  },
  archive_bit: {
    crossAccount: {
      file: "archive-writes.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "archive-writes.db.test.ts",
      title: "before + changes equals after for archive, unarchive, no-ops and rejections",
    },
  },
  unarchive_node: {
    crossAccount: {
      file: "archive-writes.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "archive-writes.db.test.ts",
      title: "before + changes equals after for archive, unarchive, no-ops and rejections",
    },
  },
  unarchive_bit: {
    crossAccount: {
      file: "archive-writes.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "archive-writes.db.test.ts",
      title: "before + changes equals after for archive, unarchive, no-ops and rejections",
    },
  },
  hard_delete_node: {
    crossAccount: {
      file: "hard-delete-writes.db.test.ts",
      title: "leaves another account's rows untouched",
    },
    changeSet: {
      file: "hard-delete-writes.db.test.ts",
      title: "before + changes equals after for hard deletes, Empty Trash, cleanup, no-ops and rejections",
    },
  },
  hard_delete_bit: {
    crossAccount: {
      file: "hard-delete-writes.db.test.ts",
      title: "leaves another account's rows untouched",
    },
    changeSet: {
      file: "hard-delete-writes.db.test.ts",
      title: "before + changes equals after for hard deletes, Empty Trash, cleanup, no-ops and rejections",
    },
  },
  empty_trash: {
    crossAccount: {
      file: "hard-delete-writes.db.test.ts",
      title: "leaves another account's rows untouched",
    },
    changeSet: {
      file: "hard-delete-writes.db.test.ts",
      title: "before + changes equals after for hard deletes, Empty Trash, cleanup, no-ops and rejections",
    },
  },
  cleanup_expired_trash: {
    crossAccount: {
      file: "hard-delete-writes.db.test.ts",
      title: "leaves another account's rows untouched",
    },
    changeSet: {
      file: "hard-delete-writes.db.test.ts",
      title: "before + changes equals after for hard deletes, Empty Trash, cleanup, no-ops and rejections",
    },
  },
  stage_candidate: {
    crossAccount: {
      file: "stage-commands.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "stage-commands.db.test.ts",
      title: "before + changes equals after for Stage, Unstage and their rejections",
    },
  },
  reconcile_stage_candidate: {
    crossAccount: {
      file: "stage-commands.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "stage-commands.db.test.ts",
      title: "before + changes equals after for Stage, Unstage and their rejections",
    },
  },
  unstage_candidate: {
    crossAccount: {
      file: "stage-commands.db.test.ts",
      title: "is refused for another account's candidate and source, with nothing of theirs in changes",
    },
    changeSet: {
      file: "stage-commands.db.test.ts",
      title: "before + changes equals after for Stage, Unstage and their rejections",
    },
  },
  reconcile_unstage_candidate: {
    crossAccount: {
      file: "stage-commands.db.test.ts",
      title: "is refused for another account's candidate and source, with nothing of theirs in changes",
    },
    changeSet: {
      file: "stage-commands.db.test.ts",
      title: "before + changes equals after for Stage, Unstage and their rejections",
    },
  },
  change_staged_type: {
    crossAccount: {
      file: "change-staged-type.db.test.ts",
      title: "is refused for another account's candidate and source, with nothing of theirs in changes",
    },
    changeSet: {
      file: "change-staged-type.db.test.ts",
      title: "before + changes equals after for Change staged type and its refusals",
    },
  },
  place_staged_candidate: {
    crossAccount: {
      file: "placement-commands.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "placement-commands.db.test.ts",
      title: "before + changes equals after for placements, reconciles and their rejections",
    },
  },
  reconcile_place_staged_candidate: {
    crossAccount: {
      file: "placement-commands.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "placement-commands.db.test.ts",
      title: "before + changes equals after for placements, reconciles and their rejections",
    },
  },  place_direct_breakdown: {
    crossAccount: {
      file: "placement-commands.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "placement-commands.db.test.ts",
      title: "before + changes equals after for direct placements, reconciles and their rejections",
    },
  },
  reconcile_place_direct_breakdown: {
    crossAccount: {
      file: "placement-commands.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "placement-commands.db.test.ts",
      title: "before + changes equals after for direct placements, reconciles and their rejections",
    },
  },  undo_staged_placement: {
    crossAccount: {
      file: "placement-undo.db.test.ts",
      title: "is refused for another account's rows, with nothing of theirs in changes",
    },
    changeSet: {
      file: "placement-undo.db.test.ts",
      title: "before + changes equals after for undo placements, reconciles and their rejections",
    },
  },
  undo_direct_placement: {
    crossAccount: {
      file: "placement-undo.db.test.ts",
      title: "is refused for another account's rows, with nothing of theirs in changes",
    },
    changeSet: {
      file: "placement-undo.db.test.ts",
      title: "before + changes equals after for undo placements, reconciles and their rejections",
    },
  },
  reconcile_undo_staged_placement: {
    crossAccount: {
      file: "placement-undo.db.test.ts",
      title: "is refused for another account's rows, with nothing of theirs in changes",
    },
    changeSet: {
      file: "placement-undo.db.test.ts",
      title: "before + changes equals after for undo placements, reconciles and their rejections",
    },
  },
  reconcile_undo_direct_placement: {
    crossAccount: {
      file: "placement-undo.db.test.ts",
      title: "is refused for another account's rows, with nothing of theirs in changes",
    },
    changeSet: {
      file: "placement-undo.db.test.ts",
      title: "before + changes equals after for undo placements, reconciles and their rejections",
    },
  },


  promote_bit_to_node: {
    crossAccount: {
      file: "promote-bit.db.test.ts",
      title: "leaves another account's rows untouched and sees nothing of them",
    },
    changeSet: {
      file: "promote-bit.db.test.ts",
      title: "before + changes equals after for promotions and rejections",
    },
  },
  add_breakdown: {
    crossAccount: { file: "breakdown-commands.db.test.ts", title: "leaves another account's rows untouched and sees nothing of them" },
    changeSet: { file: "breakdown-commands.db.test.ts", title: "before + changes equals after for the Breakdown commands and rejections" },
  },
  save_scratch_title: {
    crossAccount: { file: "breakdown-commands.db.test.ts", title: "leaves another account's rows untouched and sees nothing of them" },
    changeSet: { file: "breakdown-commands.db.test.ts", title: "before + changes equals after for the Breakdown commands and rejections" },
  },
  reconcile_add_breakdown: {
    crossAccount: { file: "breakdown-commands.db.test.ts", title: "leaves another account's rows untouched and sees nothing of them" },
    changeSet: { file: "breakdown-commands.db.test.ts", title: "before + changes equals after for the Breakdown commands and rejections" },
  },
  reconcile_save_scratch_title: {
    crossAccount: { file: "breakdown-commands.db.test.ts", title: "leaves another account's rows untouched and sees nothing of them" },
    changeSet: { file: "breakdown-commands.db.test.ts", title: "before + changes equals after for the Breakdown commands and rejections" },
  },
  save_breakdown: {
    crossAccount: { file: "breakdown-commands.db.test.ts", title: "leaves another account's rows untouched and sees nothing of them" },
    changeSet: { file: "breakdown-commands.db.test.ts", title: "before + changes equals after for the Breakdown commands and rejections" },
  },
  delete_breakdown: {
    crossAccount: { file: "breakdown-commands.db.test.ts", title: "leaves another account's rows untouched and sees nothing of them" },
    changeSet: { file: "breakdown-commands.db.test.ts", title: "before + changes equals after for the Breakdown commands and rejections" },
  },
  reconcile_save_breakdown: {
    crossAccount: { file: "breakdown-commands.db.test.ts", title: "leaves another account's rows untouched and sees nothing of them" },
    changeSet: { file: "breakdown-commands.db.test.ts", title: "before + changes equals after for the Breakdown commands and rejections" },
  },
  reconcile_delete_breakdown: {
    crossAccount: { file: "breakdown-commands.db.test.ts", title: "leaves another account's rows untouched and sees nothing of them" },
    changeSet: { file: "breakdown-commands.db.test.ts", title: "before + changes equals after for the Breakdown commands and rejections" },
  },
  archive_scratch: {
    crossAccount: { file: "archive-scratch-commands.db.test.ts", title: "leaves another account's rows untouched and sees nothing of them" },
    changeSet: { file: "archive-scratch-commands.db.test.ts", title: "before + changes equals after for Archive, recovery and their rejections" },
  },
  classify_archive_scratch_recovery: {
    crossAccount: { file: "archive-scratch-commands.db.test.ts", title: "leaves another account's rows untouched and sees nothing of them" },
    changeSet: { file: "archive-scratch-commands.db.test.ts", title: "before + changes equals after for Archive, recovery and their rejections" },
  },
  keep_scratch_done: {
    crossAccount: { file: "done-scratch.db.test.ts", title: "leave another account's idea alone and see nothing of it" },
    changeSet: { file: "done-scratch.db.test.ts", title: "before + changes equals after for Keep as done, Reopen and their refusals" },
  },
  reopen_scratch: {
    crossAccount: { file: "done-scratch.db.test.ts", title: "leave another account's idea alone and see nothing of it" },
    changeSet: { file: "done-scratch.db.test.ts", title: "before + changes equals after for Keep as done, Reopen and their refusals" },
  },
  trash_scratch: {
    crossAccount: { file: "trash-scratch-commands.db.test.ts", title: "leaves another account's rows untouched and sees nothing of them" },
    changeSet: { file: "trash-scratch-commands.db.test.ts", title: "before + changes equals after for Trash Scratch, its reconcile and their rejections" },
  },
  reconcile_trash_scratch: {
    crossAccount: { file: "trash-scratch-commands.db.test.ts", title: "leaves another account's rows untouched and sees nothing of them" },
    changeSet: { file: "trash-scratch-commands.db.test.ts", title: "before + changes equals after for Trash Scratch, its reconcile and their rejections" },
  },
  restore_begin: {
    crossAccount: { file: "restore-staging.db.test.ts", title: "refuses a reused restore id with invalid_input, also another account's" },
  },
  restore_stage: {
    crossAccount: { file: "restore-staging.db.test.ts", title: "changes nothing for another account's restore id" },
  },
  restore_abort: {
    crossAccount: { file: "restore-staging.db.test.ts", title: "changes nothing for another account's restore id" },
  },
  restore_account: {
    crossAccount: {
      file: "restore-account.db.test.ts",
      title: "reads only the caller's staging row, and a direct call applies only what was staged for it",
    },
    changeSet: {
      file: "restore-account.db.test.ts",
      title: "replaces the account: a re-export equals the backup except version, and versions are greatest + 1",
    },
  },
};
