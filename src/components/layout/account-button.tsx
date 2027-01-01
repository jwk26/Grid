"use client";

import { CloudAlert, UserRound, WifiOff } from "lucide-react";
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
import { AccountModal } from "@/components/layout/account-modal";
import { BackupDialog, backupLineAtRest } from "@/components/layout/backup-dialog";
import { isFocusFree } from "@/lib/grid-stop";

// The account's entry on the rail (SPEC §Account icon and modal; DESIGN_TOKENS SA-1, SA-2, BK-2): it opens the account
// window, and from there the backup window. A ring stands around the person, dashed for a guest; one badge at its corner
// names the matter that needs attention, the more urgent one alone, and the balloon says them all. An unstable
// connection is no such matter: it would be seen too often (user, 2026-12-31).

/** Offline and what comes back from it are told once each. The state the entry mounts with is not. */
function useConnectionAnnouncement(isOffline: boolean, isNormal: boolean, copy: SidebarCopy) {
  const { announcement, announce } = useStatusAnnouncement();
  const wasOffline = useRef(isOffline);
  useEffect(() => {
    if (isOffline === wasOffline.current || (!isOffline && !isNormal)) return;
    wasOffline.current = isOffline;
    announce(isOffline ? copy.offline : copy.recovered);
  }, [isOffline, isNormal, announce, copy]);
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
  const isOffline = state === "offline";
  const announcement = useConnectionAnnouncement(isOffline, state === "normal", copy);
  const controller = injected ?? getSessionController();
  const restore = useRestore();
  // A sign-in that did not complete reopens the modal once, with its inline error (SPEC §Account
  // icon and modal). Entry sets the flag before the app mounts; the effect only consumes it. And a page with a rail of its own may come while a restore of this tab runs or its reason waits to be read.
  const [shown, setShown] = useState<"account" | "backup" | null>(() =>
    controller.hasSignInError() ? "account" : variant === "account" && isRestoreHeld(restore.state) ? "backup" : null,
  );
  // The account window takes the place of the backup window it led to.
  const [isBackFromBackup, setIsBackFromBackup] = useState(false);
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
  const days = BACKUP_STALE_MS / DAY_MS;
  // The more urgent first: offline nothing can be saved now, a failed backup runs again by itself.
  const matters = [
    isOffline ? { state: "offline", Icon: WifiOff, text: copy.offline } : null,
    backupMark === "failed" ? { state: "fail", Icon: CloudAlert, text: copy.backupFailed } : null,
    backupMark === "stale" ? { state: "warn", Icon: CloudAlert, text: fill(copy.backupStale, { n: days }) } : null,
  ].filter((matter) => matter !== null);
  const name =
    backupMark === "failed" ? copy.accountBackupFailed
    : backupMark === "stale" ? fill(copy.accountBackupStale, { n: days })
    : copy.account;
  const entryRef = useRef<HTMLButtonElement>(null);

  // Neither window has a trigger that Radix knows. The other window or a new page may have the focus already.
  function giveFocusBack(event: Event) {
    event.preventDefault();
    if (!isFocusFree()) return;
    // One that opened again while it still faded out takes no focus by itself.
    const open = document.querySelector<HTMLElement>('[role="alertdialog"][data-state="open"]');
    (open?.querySelector<HTMLElement>('[data-slot="account-row"]') ?? open ?? entryRef.current)?.focus();
  }

  return (
    <>
      <SidebarEntry
        ref={entryRef}
        aria-haspopup="dialog"
        balloon={
          matters.length === 0 ? undefined : (
            <span className="grid gap-1 text-left">
              {matters.map(({ state: matter, Icon, text }) => (
                <span className="flex items-start gap-2" key={matter}>
                  <Icon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                  {text}
                </span>
              ))}
            </span>
          )
        }
        data-account={variant}
        data-app-role="account-button"
        icon={UserRound}
        isOpen={shown !== null}
        label={copy.account}
        markedName={isOffline ? `${name}. ${copy.offline}` : name}
        onClick={() => setShown("account")}
        sidebarKey="account"
      >
        {matters.slice(0, 1).map(({ state: matter, Icon }) => (
          <span aria-hidden="true" data-app-role="account-badge" data-part="signal" data-s={matter} key={matter}>
            <Icon strokeWidth={2.4} />
          </span>
        ))}
      </SidebarEntry>
      <StatusAnnouncement announcement={announcement} />
      <AccountModal
        backupLine={backupLineAtRest(backup)}
        variant={variant}
        open={shown === "account"}
        signInError={signInError}
        isBackFromBackup={isBackFromBackup}
        onBackup={() => setShown("backup")}
        onCloseAutoFocus={giveFocusBack}
        onOpenChange={(next) => {
          setShown(next ? "account" : null);
          setIsBackFromBackup(false);
          if (!next) setSignInError(null);
        }}
      />
      {variant === "account" ? (
        // It steps aside while the restoring screen covers the app, and returns with the reason.
        <BackupDialog
          backup={backup}
          open={shown === "backup" && restore.state.view.phase === "idle"}
          restore={restore}
          onBack={() => {
            setIsBackFromBackup(true);
            setShown("account");
          }}
          onCloseAutoFocus={giveFocusBack}
          onOpenChange={(next) => {
            setShown(next ? "backup" : null);
            setIsBackFromBackup(false);
          }}
        />
      ) : null}
    </>
  );
}
