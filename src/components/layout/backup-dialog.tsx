"use client";

import { CloudUpload } from "lucide-react";
import { Fragment, useEffect, useRef, useState, type MouseEvent } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { useHeldWhileClosing } from "@/hooks/use-held-while-closing";
import { useClosesWithPage } from "@/hooks/use-rail-focus";
import { useRestore, type UseBackup, type UseRestore } from "@/hooks/use-backup";
import type { BackupEntry } from "@/lib/backup/backup-client";
import type { RestoreNotice } from "@/lib/backup/restore-controller";
import { BACKUP_BUTTON_LABEL, BACKUP_COPY, formatBackupDate, formatBackupTime } from "@/lib/copy/feedback";
import { swallowSecondPress } from "@/lib/press";
import { cn } from "@/lib/utils";

// The backup dialog of an account, opened from the account window (SPEC §Account backup; DESIGN_TOKENS BK-4, BK-5). It wears
// the account modal's frame (the Scratch Trash dialog card), so every theme restyles it through
// the shared dialog classes and no theme id branches here. `Esc`, `Close` and `Cancel` go back one step at a time, from its
// first one to the account window; only a change of the page closes it at once (user, 2027-01-01).

type Tone = "success" | "warning" | "error" | "neutral" | "running";

const LAMP_TONE: Record<Tone, string> = {
  success: "bg-[hsl(var(--status-success))]",
  warning: "bg-[hsl(var(--status-warning))]",
  error: "bg-[hsl(var(--status-error))]",
  neutral: "bg-[hsl(var(--status-item))]",
  running: "bg-primary backup-lamp--running",
};

export type BackupLine = { tone: Tone; text: string; detail?: string; checkAgain?: boolean };

export function BackupLamp({ tone }: { tone: Tone }) {
  return (
    <span
      aria-hidden="true"
      className={cn("backup-lamp inline-block h-2 w-2 shrink-0 rounded-full", LAMP_TONE[tone])}
      data-app-role="backup-lamp"
    />
  );
}

/** What the account window says of the backup, before its dialog has asked anything. */
export const backupLineAtRest = ({ derived }: Pick<UseBackup, "derived">): BackupLine =>
  backupLine({ derived, dialog: { read: "idle", inline: { kind: "none" }, busy: false } });

/** What the status line says, by the dialog's state first and then the account's. Pure. */
export function backupLine(backup: Pick<UseBackup, "derived" | "dialog">, notice: RestoreNotice | null = null): BackupLine {
  const { derived, dialog } = backup;
  if (dialog.read === "checking") return { tone: "running", text: BACKUP_COPY.checking };
  if (dialog.read === "failed") return { tone: "error", text: BACKUP_COPY.readFailed, checkAgain: true };
  if (dialog.busy) return { tone: "running", text: BACKUP_COPY.running };
  // A restore that changed nothing says why (SPEC §Restore, End), until the user moves on.
  if (notice === "rate_limited") return { tone: "neutral", text: BACKUP_COPY.rateLimited };
  if (notice === "account_changed") return { tone: "warning", text: BACKUP_COPY.restore.accountChanged };
  if (notice === "unsupported_format") return { tone: "warning", text: BACKUP_COPY.restore.unsupportedFormat };
  if (notice === "not_applied") return { tone: "warning", text: BACKUP_COPY.restore.notApplied };
  const time = derived.lastFileAt === null ? "" : formatBackupTime(derived.lastFileAt);
  switch (dialog.inline.kind) {
    case "still_finishing":
      return { tone: "running", text: BACKUP_COPY.stillFinishing, checkAgain: true };
    case "already_running":
      return { tone: "running", text: BACKUP_COPY.running, checkAgain: true };
    case "rate_limited":
      return { tone: "neutral", text: BACKUP_COPY.rateLimited };
    case "not_started":
      return { tone: "warning", text: BACKUP_COPY.notStarted };
    case "unchanged":
      return { tone: "success", text: BACKUP_COPY.unchanged(time) };
    case "failed":
      return { tone: "error", text: BACKUP_COPY.red, detail: BACKUP_COPY.redReason(dialog.inline.reason) };
    default:
      break;
  }
  switch (derived.line) {
    case "running":
      return { tone: "running", text: BACKUP_COPY.running };
    case "red":
      return { tone: "error", text: BACKUP_COPY.red, detail: BACKUP_COPY.redReason(derived.reason) };
    case "yellow":
      return { tone: "warning", text: BACKUP_COPY.yellow(time) };
    case "green":
      return { tone: "success", text: BACKUP_COPY.green(time) };
    case "gray":
      return { tone: "neutral", text: BACKUP_COPY.gray };
  }
}

type BackupDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** From its first step: the account window takes its place. */
  onBack: () => void;
  backup: UseBackup;
  /** Where the focus goes as it closes. */
  onCloseAutoFocus?: (event: Event) => void;
  /** Tests inject the restore flow; the app uses the shared one. */
  restore?: UseRestore;
};

type View = { name: "main" } | { name: "list" } | { name: "confirm"; entry: BackupEntry };

// The confirmation names the same date or time as the list row did.
const entryDate = (entry: BackupEntry) => (entry.kind === "pre_restore" ? formatBackupTime(entry.at) : formatBackupDate(entry.name));

// A daily entry is its date slot's date (from the name, in UTC, no time); a pre-restore entry keeps its time.
const entryLabel = (entry: BackupEntry) =>
  entry.kind === "pre_restore" ? BACKUP_COPY.restore.preRestoreEntry(formatBackupTime(entry.at)) : formatBackupDate(entry.name);

export function BackupDialog({ open, onOpenChange, onBack, onCloseAutoFocus, backup, restore: injectedRestore }: BackupDialogProps) {
  const realRestore = useRestore();
  const restore = injectedRestore ?? realRestore;
  const [step, setView] = useState<View>({ name: "main" });
  const view = useHeldWhileClosing(open, step);
  const notice = useHeldWhileClosing(open, restore.state.notice);
  const { clearNotice } = restore;

  // The dialog reads the status once when it opens; closing it stops no run.
  const { open: readStatus, close: stopReading } = backup;
  useEffect(() => {
    if (!open) return;
    readStatus();
    return stopReading;
  }, [open, readStatus, stopReading]);

  function startAgain() {
    setView({ name: "main" });
    clearNotice();
  }

  function handleOpenChange(next: boolean) {
    if (!next) startAgain();
    onOpenChange(next);
  }

  /** A window that fades out still has its buttons: they do nothing then. */
  const whileOpen = <Args extends unknown[]>(act: (...args: Args) => void) => (...args: Args) => {
    if (open) act(...args);
  };

  // The button that led to the step that was left, once the step before it is drawn.
  const contentRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<string | null>(null);
  useEffect(() => {
    const left = leftRef.current;
    leftRef.current = null;
    if (left === null) return;
    [...(contentRef.current?.querySelectorAll<HTMLElement>("[data-leads-to]") ?? [])].find((button) => button.dataset.leadsTo === left)?.focus();
  }, [step]);

  function goBack(click?: MouseEvent) {
    // One that fades out has gone back already.
    if (!open) return;
    // Under the button lies one of the step before, or of the account window.
    if (click && click.detail > 0) swallowSecondPress(click);
    if (step.name === "main") {
      startAgain();
      onBack();
      return;
    }
    leftRef.current = step.name === "confirm" ? step.entry.name : "list";
    setView(step.name === "confirm" ? { name: "list" } : { name: "main" });
  }

  // Set aside by a restore it is not open, so it comes back on the new page with the reason.
  useClosesWithPage(open, () => handleOpenChange(false));

  const line = backupLine(backup, notice);
  const busy = backup.dialog.busy;

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent
        ref={contentRef}
        aria-busy={busy ? "true" : undefined}
        aria-describedby={undefined}
        className="scratch-trash-dialog"
        data-app-role="backup-dialog"
        onCloseAutoFocus={onCloseAutoFocus}
        onEscapeKeyDown={(event) => {
          event.preventDefault();
          // A held key would go through every step.
          if (!event.repeat) goBack();
        }}
        // A held key would press its opener again, and `Restore` once a backup is chosen.
        onKeyDown={dropKeyRepeats}
        overlayClassName="scratch-trash-dialog-overlay"
        // The restore confirmation is an alert (board `account` confirm-restore); the rest is the account
        // window (the board draws the backup inside it), as wide as the account dialog.
        {...(view.name === "confirm" ? { surface: "alert" as const, tone: "caution" as const } : { surface: "dialog" as const, kind: "account" as const })}
      >
        <span aria-hidden="true" className="scratch-trash-dialog__mark">
          <CloudUpload className="h-5 w-5" />
        </span>
        <div className="scratch-trash-dialog__content grid gap-4">
          {view.name === "main" ? (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>{BACKUP_BUTTON_LABEL}</AlertDialogTitle>
              </AlertDialogHeader>
              <div className="grid gap-1">
                <p
                  aria-live="polite"
                  className="scratch-trash-dialog__state grid min-h-5 gap-0.5 text-sm font-medium"
                  data-backup-tone={line.tone}
                  role="status"
                >
                  <span className="flex items-center gap-2">
                    <BackupLamp tone={line.tone} />
                    <span>{line.text}</span>
                  </span>
                  {line.detail ? <span className="pl-4 font-normal">{line.detail}</span> : null}
                </p>
                {line.checkAgain ? (
                  <div className="pl-4">
                    <Button size="sm" type="button" variant="normal" onClick={whileOpen(backup.checkAgain)} disabled={busy}>
                      {BACKUP_COPY.checkAgain}
                    </Button>
                  </div>
                ) : null}
              </div>
              <div className="flex items-center justify-between gap-2 border-t pt-4" data-app-role="backup-actions">
                <Button
                  data-leads-to="list"
                  disabled={busy || backup.dialog.read === "checking"}
                  type="button"
                  variant="normal"
                  onClick={whileOpen(() => {
                    clearNotice();
                    backup.refreshList();
                    setView({ name: "list" });
                  })}
                >
                  {BACKUP_COPY.restore.action}
                </Button>
                <Button
                  disabled={!backup.canBackUpNow || backup.dialog.read === "checking"}
                  type="button"
                  variant="default"
                  onClick={whileOpen(() => {
                    clearNotice();
                    backup.backUpNow();
                  })}
                >
                  {BACKUP_COPY.backUpNow}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground" style={{ lineHeight: 1.5 }}>
                {BACKUP_COPY.privacy}
              </p>
              <AlertDialogFooter>
                <AlertDialogCancel
                  onClick={(event) => {
                    event.preventDefault();
                    goBack(event);
                  }}
                >
                  {BACKUP_COPY.close}
                </AlertDialogCancel>
              </AlertDialogFooter>
            </>
          ) : (
            <RestoreView
              backup={backup}
              view={view}
              onBack={goBack}
              onCheckAgain={whileOpen(backup.refreshList)}
              onChoose={whileOpen((entry, click) => {
                // Under some rows lies the button that restores.
                if (click.detail > 0) swallowSecondPress(click);
                setView({ name: "confirm", entry });
              })}
              onRestore={whileOpen((entry) => {
                setView({ name: "main" });
                if (entry.etag !== null) restore.start(entry.name, entry.etag);
              })}
            />
          )}
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// The restore list and the confirmation replace the dialog's body inside the same card (BK-5).
function RestoreView({
  backup,
  view,
  onBack,
  onCheckAgain,
  onChoose,
  onRestore,
}: {
  backup: UseBackup;
  view: View;
  onBack: (click: MouseEvent) => void;
  onCheckAgain: () => void;
  onChoose: (entry: BackupEntry, click: MouseEvent) => void;
  onRestore: (entry: BackupEntry) => void;
}) {
  const backups = backup.dialog.backups;
  if (view.name === "confirm") {
    return (
      // A key of its own: the list's Cancel would stay in its place, and take no focus.
      <Fragment key="confirm">
        <AlertDialogHeader>
          <AlertDialogTitle>{BACKUP_COPY.restore.listTitle}</AlertDialogTitle>
        </AlertDialogHeader>
        <p className="text-sm" data-app-role="restore-confirmation">
          {BACKUP_COPY.restore.confirm(entryDate(view.entry))}
        </p>
        <div className="flex items-center justify-end gap-2 border-t pt-4">
          {/* The safe answer has the focus, as in the deletion's question: going back gives it to the row, so quick Enters would restore. */}
          <Button autoFocus type="button" variant="normal" onClick={onBack}>
            {BACKUP_COPY.restore.cancel}
          </Button>
          <Button type="button" variant="default" onClick={() => onRestore(view.entry)}>
            {BACKUP_COPY.restore.confirmAction}
          </Button>
        </div>
      </Fragment>
    );
  }
  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>{BACKUP_COPY.restore.listTitle}</AlertDialogTitle>
      </AlertDialogHeader>
      {backups === undefined ? (
        <p className="scratch-trash-dialog__state text-sm font-medium" role="status">
          {BACKUP_COPY.checking}
        </p>
      ) : backups === null ? (
        <div className="grid gap-1">
          <p className="scratch-trash-dialog__state text-sm font-medium" role="status">
            {BACKUP_COPY.restore.listFailed}
          </p>
          <div>
            <Button size="sm" type="button" variant="normal" onClick={onCheckAgain} disabled={backup.dialog.busy}>
              {BACKUP_COPY.checkAgain}
            </Button>
          </div>
        </div>
      ) : backups.length === 0 ? (
        <p className="scratch-trash-dialog__state text-sm font-medium" role="status">
          {BACKUP_COPY.restore.emptyList}
        </p>
      ) : (
        <ul className="grid max-h-64 gap-1.5 overflow-y-auto" data-app-role="restore-list">
          {backups.map((entry) => (
            <li key={entry.name}>
              <Button
                className="w-full justify-start"
                data-leads-to={entry.name}
                disabled={entry.etag === null}
                type="button"
                variant="normal"
                onClick={(event) => onChoose(entry, event)}
              >
                {entryLabel(entry)}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex items-center justify-end gap-2 border-t pt-4">
        <Button type="button" variant="normal" onClick={onBack}>
          {BACKUP_COPY.restore.cancel}
        </Button>
      </div>
    </>
  );
}
