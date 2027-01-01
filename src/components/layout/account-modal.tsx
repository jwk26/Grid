"use client";

import { ChevronRight, CloudUpload, TriangleAlert, UserRound, XIcon } from "lucide-react";
import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { BackupLamp, type BackupLine } from "@/components/layout/backup-dialog";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { useHeldWhileClosing } from "@/hooks/use-held-while-closing";
import { useOpening } from "@/hooks/use-opening";
import { useClosesWithPage } from "@/hooks/use-rail-focus";
import { getSessionController, type SessionController } from "@/lib/auth/session";
import { ACCOUNT_BUTTON_LABEL, ACCOUNT_MODAL, BACKUP_BUTTON_LABEL, toastCopy } from "@/lib/copy/feedback";
import { showToast } from "@/lib/feedback/toast";
import { swallowSecondPress } from "@/lib/press";

// The guest and account modal (SPEC §Account icon and modal; DESIGN_TOKENS SA-6). It wears the
// Scratch Trash dialog frame, so every theme restyles it through the shared dialog classes and no
// theme id branches here. `signInError` is the inline line of a sign-in that did not complete.
// `Esc` and a step's own button go back one step at a time; the `×` and a change of the page close it (user, 2027-01-01).

type ModalController = Pick<SessionController, "signOut" | "requestAccountDeletion" | "getAccountName" | "getAccountDetail" | "signInWithOAuth">;

type AccountModalProps = {
  variant: "guest" | "account";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** An account's row Backup: opens the backup window in place of this one. */
  onBackup?: () => void;
  /** It opens as the backup window goes back to it: the row Backup has the focus. */
  isBackFromBackup?: boolean;
  /** The backup's state in words, in that row. */
  backupLine?: BackupLine;
  /** Where the focus goes as it closes. */
  onCloseAutoFocus?: (event: Event) => void;
  /** The inline error of a sign-in that did not complete (a problem inside a dialog, F11). */
  signInError?: string | null;
  /** Tests inject a controller; the app uses the shared one. */
  controller?: ModalController;
};

type Step = "account" | "confirm";

export function AccountModal({ variant, open, onOpenChange, onBackup, isBackFromBackup = false, backupLine, onCloseAutoFocus, signInError = null, controller: injected }: AccountModalProps) {
  const controller: ModalController = injected ?? getSessionController();
  const [step, setStep] = useState<Step>("account");
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [startFailed, setStartFailed] = useState(false);

  const openingNow = useOpening(open);

  const detail = controller.getAccountDetail();
  const shownStep = useHeldWhileClosing(open, step);
  const hasFailed = useHeldWhileClosing(open, failed);
  const signInLine = useHeldWhileClosing(open, startFailed ? ACCOUNT_MODAL.guest.signInError : (signInError ?? ""));
  const confirming = variant === "account" && shownStep === "confirm";

  // A step change unmounts the focused button, which would drop focus on the dialog itself. The
  // confirmation starts on Cancel (the safe action); going back returns to Delete account.
  const contentRef = useRef<HTMLDivElement>(null);
  const previousStep = useRef<Step>(step);
  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    // Closed, it only starts again at its first step.
    if (!open) return;
    const label = step === "confirm" ? ACCOUNT_MODAL.confirm.cancel : ACCOUNT_MODAL.account.deleteAccount;
    for (const button of contentRef.current?.querySelectorAll("button") ?? []) {
      if (button.textContent === label) {
        button.focus();
        break;
      }
    }
  }, [step, open]);

  function handleOpenChange(next: boolean) {
    // A request in flight is not abandoned by Escape.
    if (!next && pending) return;
    if (!next) {
      setStep("account");
      setFailed(false);
      setStartFailed(false);
    }
    onOpenChange(next);
  }

  /** A window that fades out still has its buttons: they do nothing then. */
  const whileOpen = (act: () => void) => () => {
    if (open) act();
  };

  function goBack() {
    setFailed(false);
    setStep("account");
  }

  function handleEscape(event: KeyboardEvent) {
    // A held key would go through every step.
    if (event.repeat) return event.preventDefault();
    if (step !== "confirm") return;
    event.preventDefault();
    if (!pending) goBack();
  }

  // Not while a deletion is on its way: its failure would be told to nobody.
  useClosesWithPage(open, () => handleOpenChange(false));

  // The page leaves for the provider; only a request that could not start comes back here.
  async function signIn(provider: "github" | "google") {
    setStartFailed(false);
    const isStillShown = openingNow();
    if ((await controller.signInWithOAuth(provider)) === "failed" && isStillShown()) setStartFailed(true);
  }

  async function requestDeletion() {
    setPending(true);
    setFailed(false);
    const result = await controller.requestAccountDeletion();
    setPending(false);
    // A recorded request signs this browser out to a new guest; the toast outlives this dialog.
    if (result === "requested") showToast(toastCopy.accountDeletionScheduled);
    else setFailed(true);
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent
        ref={contentRef}
        aria-busy={pending ? "true" : undefined}
        // The account step has no description paragraph; the other steps name theirs.
        {...(variant === "account" && !confirming ? { "aria-describedby": undefined } : {})}
        className="scratch-trash-dialog"
        data-app-role="account-modal"
        onCloseAutoFocus={onCloseAutoFocus}
        onEscapeKeyDown={handleEscape}
        onOpenAutoFocus={(event) => {
          const row = isBackFromBackup ? contentRef.current?.querySelector<HTMLElement>('[data-slot="account-row"]') : null;
          if (!row) return;
          event.preventDefault();
          row.focus();
        }}
        // A held key would press its opener or the next window's button.
        onKeyDown={dropKeyRepeats}
        data-account-variant={variant}
        overlayClassName="scratch-trash-dialog-overlay"
        // The delete confirm is an alert (board `account` delete step); the other steps are the account window.
        // Caution, not stop: signing in again within the grace period cancels the deletion (SPEC, Phase 54).
        {...(confirming ? { surface: "alert" as const, tone: "caution" as const } : { surface: "dialog" as const, kind: "account" as const })}
      >
        {/* The themes that draw a mark beside the dialog (Retro Mac) reach it through this class; the rest hide it. */}
        <span aria-hidden="true" className="scratch-trash-dialog__mark" data-app-role="account-modal-mark">
          {confirming ? <TriangleAlert className="h-5 w-5" /> : <UserRound className="h-5 w-5" />}
        </span>
        <div className="scratch-trash-dialog__content grid min-w-0 gap-4">
          {confirming ? (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>{ACCOUNT_MODAL.confirm.title}</AlertDialogTitle>
                <AlertDialogDescription>{ACCOUNT_MODAL.confirm.body}</AlertDialogDescription>
              </AlertDialogHeader>
              <p
                aria-live="polite"
                className="scratch-trash-dialog__state min-h-5 text-sm font-medium"
                role="status"
              >
                {hasFailed ? ACCOUNT_MODAL.confirm.deleteFailed : ""}
              </p>
              <AlertDialogFooter>
                <AlertDialogCancel
                  disabled={pending}
                  onClick={(event) => {
                    event.preventDefault();
                    // Under the button lies one of the first step.
                    if (event.detail > 0) swallowSecondPress(event);
                    goBack();
                  }}
                >
                  {ACCOUNT_MODAL.confirm.cancel}
                </AlertDialogCancel>
                <Button disabled={pending} type="button" variant="danger" onClick={whileOpen(() => void requestDeletion())}>
                  {ACCOUNT_MODAL.confirm.delete}
                </Button>
              </AlertDialogFooter>
            </>
          ) : variant === "guest" ? (
            <>
              <AlertDialogHeader className="pr-8">
                <AlertDialogTitle>{ACCOUNT_MODAL.guest.heading}</AlertDialogTitle>
                <AlertDialogDescription asChild>
                  <div className="grid gap-1.5">
                    <p>{ACCOUNT_MODAL.guest.retention}</p>
                    <p>{ACCOUNT_MODAL.guest.signInNote}</p>
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <p
                aria-live="polite"
                className="scratch-trash-dialog__state min-h-5 text-sm font-medium"
                role="status"
              >
                {signInLine}
              </p>
              <div className="border-t pt-4">
                <p className="text-xs text-muted-foreground" style={{ lineHeight: 1.5 }}>
                  {ACCOUNT_MODAL.privacy}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="normal" onClick={whileOpen(() => void signIn("github"))}>
                  {ACCOUNT_MODAL.guest.signInGithub}
                </Button>
                <Button type="button" variant="normal" onClick={whileOpen(() => void signIn("google"))}>
                  {ACCOUNT_MODAL.guest.signInGoogle}
                </Button>
              </div>
            </>
          ) : (
            <>
              <AlertDialogHeader className="min-w-0 pr-8 [overflow-wrap:anywhere]">
                <AlertDialogTitle className="min-w-0">{controller.getAccountName() ?? ACCOUNT_BUTTON_LABEL}</AlertDialogTitle>
                {detail === null ? null : <p className="text-[length:var(--account-detail-size)] text-muted-foreground">{detail}</p>}
              </AlertDialogHeader>
              <div className="border-y py-4">
                <button aria-describedby="account-backup-state" aria-labelledby="account-backup-name" data-slot="account-row" type="button" onClick={whileOpen(() => onBackup?.())}>
                  <CloudUpload aria-hidden="true" />
                  <span className="grid min-w-0 flex-1 gap-0.5 text-left">
                    <span className="font-bold" id="account-backup-name">{BACKUP_BUTTON_LABEL}</span>
                    {backupLine ? (
                      <span className="flex items-start gap-2 text-[length:var(--account-detail-size)] text-muted-foreground" id="account-backup-state">
                        <span className="flex h-[1lh] items-center">
                          <BackupLamp tone={backupLine.tone} />
                        </span>
                        {[backupLine.text, backupLine.detail].filter(Boolean).join(" ")}
                      </span>
                    ) : null}
                  </span>
                  <ChevronRight aria-hidden="true" />
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <Button type="button" variant="danger" onClick={whileOpen(() => setStep("confirm"))}>
                  {ACCOUNT_MODAL.account.deleteAccount}
                </Button>
                <Button type="button" variant="normal" onClick={whileOpen(() => void controller.signOut())}>
                  {ACCOUNT_MODAL.account.signOut}
                </Button>
              </div>
            </>
          )}
        </div>
        {confirming ? null : (
          <AlertDialogPrimitive.Cancel aria-label={ACCOUNT_MODAL.close} className="absolute top-4 right-4" data-part="close">
            <XIcon aria-hidden="true" />
          </AlertDialogPrimitive.Cancel>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
