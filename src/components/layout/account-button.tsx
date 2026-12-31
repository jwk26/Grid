"use client";

import { UserRound, UserRoundCheck, WifiOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { StatusAnnouncement, useStatusAnnouncement } from "@/components/feedback/status-announcement";
import { getSessionController, type SessionController } from "@/lib/auth/session";
import { SidebarEntry } from "@/components/layout/sidebar-entry";
import { useBackup, useRestore, type UseBackup } from "@/hooks/use-backup";
import type { RestoreState } from "@/lib/backup/restore-controller";
import { BACKUP_STALE_MS } from "@/lib/constants";
import { ACCOUNT_MODAL } from "@/lib/copy/feedback";
import { fill } from "@/lib/copy/resource";
import { useSidebarCopy, type SidebarCopy } from "@/lib/copy/sidebar";
import { useConnectionState } from "@/lib/db/connection";
import type { ConnectionState } from "@/lib/db/connection-monitor";
import { AccountModal } from "@/components/layout/account-modal";
import { BackupDialog } from "@/components/layout/backup-dialog";
import { isFocusFree } from "@/lib/grid-stop";

// The account's entry on the rail (SPEC §Account icon and modal; DESIGN_TOKENS SA-1, SA-2, BK-2): it opens the account
// window, and from there the backup window. The connection's mark is at its top right, the backup's at its bottom right.

function ConnectionMark({ state }: { state: ConnectionState }) {
  if (state === "normal") return null;
  return (
    <span aria-hidden="true" data-app-role="account-badge" data-connection-state={state} data-slot="sidebar-connection">
      {state === "unstable" ? "!" : <WifiOff strokeWidth={3} />}
    </span>
  );
}

// Each change to unstable or offline is announced once; a recovery is told to screen readers
// only. The state the icon mounts with is not announced.
function useConnectionAnnouncement(state: ConnectionState, copy: SidebarCopy) {
  const { announcement, announce } = useStatusAnnouncement();
  const previous = useRef(state);
  useEffect(() => {
    if (previous.current === state) return;
    const from = previous.current;
    previous.current = state;
    if (state === "normal") announce(copy.recovered);
    else if (from !== state) announce(copy[state]);
  }, [state, announce, copy]);
  return announcement;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** The end of a restore whose reason a backup window has shown. Outside React, since the Grid, the Calendar and Trash each draw a rail of their own. */
let told: RestoreState | null = null;

/** This tab restores, or the reason why a restore changed nothing waits to be read. */
const isRestoreHeld = (state: RestoreState): boolean =>
  state !== told && (state.notice !== null || (state.view.phase !== "idle" && state.view.role === "self"));

export function AccountButton({
  variant,
  backup: injectedBackup,
  controller: injected,
}: {
  variant: "guest" | "account";
  /** The catalog's and the tests'; the app reads its own. */
  backup?: UseBackup;
  /** Tests inject a controller; the app uses the shared one. */
  controller?: Pick<SessionController, "hasSignInError" | "takeSignInError" | "subscribeSignInError">;
}) {
  const copy = useSidebarCopy();
  const state = useConnectionState();
  const announcement = useConnectionAnnouncement(state, copy);
  const controller = injected ?? getSessionController();
  const restore = useRestore();
  // A sign-in that did not complete reopens the modal once, with its inline error (SPEC §Account
  // icon and modal). Entry sets the flag before the app mounts; the effect only consumes it. And a page with a rail of its own may come while a restore of this tab runs or its reason waits to be read.
  const [shown, setShown] = useState<"account" | "backup" | null>(() =>
    controller.hasSignInError() ? "account" : variant === "account" && isRestoreHeld(restore.state) ? "backup" : null,
  );
  const { state: restored, clearNotice } = restore;
  useEffect(() => {
    if (restored.notice === null) return;
    if (shown === "backup") told = restored;
    // Its window went with the rail before this one.
    else if (restored === told) clearNotice();
  }, [restored, shown, clearNotice]);
  const [signInError, setSignInError] = useState<string | null>(() =>
    controller.hasSignInError() ? ACCOUNT_MODAL.guest.signInError : null,
  );
  useEffect(() => {
    controller.takeSignInError();
    // A page restored from the back-forward cache raises the same error while the app is showing.
    return controller.subscribeSignInError(() => {
      if (!controller.takeSignInError()) return;
      setSignInError(ACCOUNT_MODAL.guest.signInError);
      setShown("account");
    });
  }, [controller]);
  const realBackup = useBackup();
  const backup = injectedBackup ?? realBackup;
  // Nothing of a guest's is backed up.
  const backupMark = variant === "account" ? backup.derived.dot : null;
  const name =
    backupMark === "failed" ? copy.accountBackupFailed
    : backupMark === "stale" ? fill(copy.accountBackupStale, { n: BACKUP_STALE_MS / DAY_MS })
    : copy.account;
  const entryRef = useRef<HTMLButtonElement>(null);

  // Neither window has a trigger that Radix knows. The other window or a new page may have the focus already.
  function giveFocusBack(event: Event) {
    event.preventDefault();
    if (isFocusFree()) entryRef.current?.focus();
  }

  return (
    <>
      <SidebarEntry
        ref={entryRef}
        aria-haspopup="dialog"
        balloon={state === "normal" ? undefined : copy[state]}
        data-app-role="account-button"
        icon={variant === "account" ? UserRoundCheck : UserRound}
        isOpen={shown !== null}
        label={copy.account}
        markedName={state === "normal" ? name : `${name}. ${copy[state]}`}
        onClick={() => setShown("account")}
        sidebarKey="account"
      >
        <ConnectionMark state={state} />
        {backupMark === null ? null : (
          <span aria-hidden="true" data-app-role="backup-dot" data-part="signal" data-s={backupMark === "failed" ? "fail" : "warn"} />
        )}
      </SidebarEntry>
      <StatusAnnouncement announcement={announcement} />
      <AccountModal
        variant={variant}
        open={shown === "account"}
        signInError={signInError}
        onBackup={() => setShown("backup")}
        onCloseAutoFocus={giveFocusBack}
        onOpenChange={(next) => {
          setShown(next ? "account" : null);
          if (!next) setSignInError(null);
        }}
      />
      {variant === "account" ? (
        // It steps aside while the restoring screen covers the app, and returns with the reason.
        <BackupDialog
          backup={backup}
          open={shown === "backup" && restore.state.view.phase === "idle"}
          restore={restore}
          onCloseAutoFocus={giveFocusBack}
          onOpenChange={(next) => setShown(next ? "backup" : null)}
        />
      ) : null}
    </>
  );
}
