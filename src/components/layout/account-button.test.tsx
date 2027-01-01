import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { AccountButton } from "@/components/layout/account-button";
import { RailProvider } from "@/hooks/use-rail-focus";
import type { UseBackup } from "@/hooks/use-backup";
import { getSessionController } from "@/lib/auth/session";
import type { DerivedBackup } from "@/lib/backup/backup-slot";
import { registerForcedBackup } from "@/lib/backup/forced-backup";
import { ACCOUNT_MODAL, BACKUP_BUTTON_LABEL, BACKUP_COPY } from "@/lib/copy/feedback";
import { SIDEBAR_COPY } from "@/lib/copy/sidebar";
import { getConnectionMonitor } from "@/lib/db/connection";
import { useLocaleStore } from "@/stores/locale-store";

// The names in English here; both languages are in sidebar-names.test.tsx.
useLocaleStore.setState({ language: "en" });

const cleared = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/use-backup", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/hooks/use-backup")>();
  return { ...real, useRestore: () => ({ ...real.useRestore(), clearNotice: cleared }) };
});

beforeAll(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  act(() => getConnectionMonitor().setForced(null));
  act(() => registerForcedBackup(null));
  cleanup();
  vi.restoreAllMocks();
  cleared.mockClear();
  useLocaleStore.setState({ language: "en" });
});

function force(state: "normal" | "unstable" | "offline" | null) {
  act(() => getConnectionMonitor().setForced(state));
}

const entry = () => document.querySelector<HTMLElement>('[data-app-role="account-button"]')!;
const badge = () => document.querySelector('[data-app-role="account-badge"]');
const live = () => document.querySelector('[data-feedback-role="status-announcement"]');

const noError = {
  hasSignInError: () => false,
  takeSignInError: () => false,
  subscribeSignInError: () => () => undefined,
};

describe("AccountButton sign-in return", () => {
  it("reopens the modal once with the inline error after a sign-in that did not complete", () => {
    let flagged = true;
    const takeSignInError = vi.fn(() => {
      const was = flagged;
      flagged = false;
      return was;
    });
    render(<AccountButton variant="guest" controller={{ hasSignInError: () => flagged, takeSignInError, subscribeSignInError: () => () => undefined }}
      />,
    );
    expect(takeSignInError).toHaveBeenCalled();
    expect(screen.getByText("Sign-in didn't complete. You're still browsing as a guest.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByRole("button", { name: "Account" }));
    expect(screen.queryByText("Sign-in didn't complete. You're still browsing as a guest.")).toBeNull();
  });

  it("reopens the modal when a back-forward-cache restore raises the error while the app shows", () => {
    let flagged = false;
    let notify: () => void = () => undefined;
    const controller = {
      hasSignInError: () => flagged,
      takeSignInError: () => {
        const was = flagged;
        flagged = false;
        return was;
      },
      subscribeSignInError: (listener: () => void) => {
        notify = listener;
        return () => undefined;
      },
    };
    render(<AccountButton variant="guest" controller={controller} />);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    flagged = true;
    act(() => notify());
    expect(screen.getByText("Sign-in didn't complete. You're still browsing as a guest.")).toBeInTheDocument();
  });

  it("stays closed when nothing failed", () => {
    render(<AccountButton variant="guest" controller={noError} />);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });
});

describe("AccountButton", () => {
  it("is a button named Account that opens the account modal, with no sentence when normal", () => {
    render(<AccountButton variant="guest" />);
    const icon = screen.getByLabelText("Account");
    expect(icon).toHaveAttribute("data-app-role", "account-button");
    expect(icon.tagName).toBe("BUTTON");
    expect(icon).toHaveAttribute("type", "button");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    fireEvent.click(icon);
    expect(screen.getByRole("alertdialog")).toHaveAccessibleName("You're browsing as a guest");
    expect(icon).not.toHaveAccessibleDescription(expect.stringMatching(/./));
    expect(badge()).toBeNull();
  });

  it("tells the ring whose it is, around the same person", () => {
    const { rerender } = render(<AccountButton variant="guest" />);
    expect(entry()).toHaveAttribute("data-account", "guest");
    rerender(<AccountButton variant="account" />);
    expect(entry()).toHaveAttribute("data-account", "account");
    expect(entry().querySelector("svg")).toHaveClass("lucide-user-round");
    expect(entry()).toHaveAccessibleName("Account");
  });

  it("shows an unstable connection nowhere", async () => {
    render(<AccountButton variant="guest" />);
    force("unstable");
    expect(badge()).toBeNull();
    expect(entry()).toHaveAccessibleName("Account");
    expect(live()).toHaveTextContent("");
    fireEvent.pointerMove(entry(), { pointerType: "mouse" });
    expect(await screen.findByRole("tooltip")).toHaveTextContent(/^Account$/);
  });

  it("shows offline on the badge, in the name and in the balloon", async () => {
    render(<AccountButton variant="guest" />);
    force("offline");
    expect(badge()).toHaveAttribute("data-s", "offline");
    expect(badge()?.querySelector("svg")).toHaveClass("lucide-wifi-off");
    expect(entry()).toHaveAccessibleName(`Account. ${SIDEBAR_COPY.offline.en}`);
    fireEvent.pointerMove(entry(), { pointerType: "mouse" });
    expect(await screen.findByRole("tooltip")).toHaveTextContent(SIDEBAR_COPY.offline.en);
  });

  it("does not announce the state it mounts with", () => {
    render(<AccountButton variant="guest" />);
    expect(live()).toHaveTextContent("");
  });

  it("announces offline once and the return from it, by way of unstable too", () => {
    render(<AccountButton variant="guest" />);
    force("offline");
    expect(live()).toHaveTextContent(SIDEBAR_COPY.offline.en);
    force("unstable");
    expect(live()).toHaveTextContent(SIDEBAR_COPY.offline.en);
    force("normal");
    expect(live()).toHaveTextContent("Back online.");
    force("unstable");
    force("normal");
    force("offline");
    expect(live()).toHaveTextContent(SIDEBAR_COPY.offline.en);
  });

  it("does not announce a recovery that never left normal", () => {
    render(<AccountButton variant="guest" />);
    force("normal");
    expect(live()).toHaveTextContent("");
  });
});

function backup(derived: Partial<DerivedBackup> = {}): UseBackup {
  return {
    derived: { line: "green", dot: null, running: false, lastFileAt: 1_700_000_000_000, reason: null, nextChangeIn: null, ...derived },
    slot: { known: true, value: null, arrivedAt: 0, pending: null },
    dialog: { read: "idle", inline: { kind: "none" }, busy: false },
    canBackUpNow: true,
    open: vi.fn(),
    close: vi.fn(),
    backUpNow: vi.fn(),
    checkAgain: vi.fn(),
    refreshList: vi.fn(),
  };
}


const layer = () => screen.queryByRole("alertdialog")?.getAttribute("data-app-role") ?? null;
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
/** Radix gives the focus back a moment after the window has gone. */
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 5)));
/** jsdom has no motion, and Radix keeps a layer for as long as its animation changes. */
function withMotion() {
  const real = window.getComputedStyle;
  return vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) =>
    new Proxy(real(element, pseudo), {
      get: (of, name) => (name === "animationName" ? (element.getAttribute("data-state") ?? "none") : name === "display" ? "block" : Reflect.get(of, name, of)),
    }),
  );
}

describe("AccountButton, the backup's mark", () => {
  it("shows none when backed up, while a run goes on, and for a guest", () => {
    const { rerender } = render(<AccountButton backup={backup()} variant="account" />);
    expect(badge()).toBeNull();
    rerender(<AccountButton backup={backup({ line: "running", running: true })} variant="account" />);
    expect(badge()).toBeNull();
    rerender(<AccountButton backup={backup({ dot: "failed", line: "red" })} variant="guest" />);
    expect(badge()).toBeNull();
    expect(entry()).toHaveAccessibleName("Account");
  });

  it.each([
    ["failed", "fail", "Account, the last backup failed", "계정, 마지막 백업 실패", "마지막 백업 실패"],
    ["stale", "warn", "Account, no backup check in over 7 days", "계정, 7일 넘게 백업을 확인하지 못함", "7일 넘게 백업을 확인하지 못함"],
  ] as const)("shows %s as a cloud, in the name of both languages and in the balloon", async (dot, state, en, ko, words) => {
    render(<AccountButton backup={backup({ dot })} variant="account" />);
    expect(badge()).toHaveAttribute("data-s", state);
    expect(badge()?.querySelector("svg")).toHaveClass("lucide-cloud-alert");
    expect(entry()).toHaveAccessibleName(en);
    act(() => useLocaleStore.setState({ language: "ko" }));
    expect(entry()).toHaveAccessibleName(ko);
    fireEvent.pointerMove(entry(), { pointerType: "mouse" });
    expect((await screen.findByRole("tooltip")).textContent).toBe(words);
  });

  it("shows offline before an old backup too, and says it in English", async () => {
    render(<AccountButton backup={backup({ dot: "stale" })} variant="account" />);
    force("offline");
    expect(badge()).toHaveAttribute("data-s", "offline");
    fireEvent.pointerMove(entry(), { pointerType: "mouse" });
    expect((await screen.findByRole("tooltip")).textContent).toBe(`${SIDEBAR_COPY.offline.en}No backup check in over 7 days`);
  });

  it("shows offline alone when the backup failed too, says both, and the backup again once back online", async () => {
    act(() => useLocaleStore.setState({ language: "ko" }));
    render(<AccountButton backup={backup({ dot: "failed" })} variant="account" />);
    force("offline");
    expect(document.querySelectorAll("[data-part=signal]")).toHaveLength(1);
    expect(badge()).toHaveAttribute("data-s", "offline");
    expect(entry()).toHaveAccessibleName(`계정, 마지막 백업 실패. ${SIDEBAR_COPY.offline.ko}`);
    fireEvent.pointerMove(entry(), { pointerType: "mouse" });
    expect((await screen.findByRole("tooltip")).textContent).toBe(`${SIDEBAR_COPY.offline.ko}마지막 백업 실패`);
    force("normal");
    expect(badge()).toHaveAttribute("data-s", "fail");
    expect(live()).toHaveTextContent("다시 연결됐어요");
  });
});

describe("AccountButton, the way to backup", () => {
  it("opens the backup window in place of the account window and goes back to it, which gives the focus to the entry", async () => {
    const given = backup();
    render(<AccountButton backup={given} controller={noError} variant="account" />);
    press("Account");
    press(BACKUP_BUTTON_LABEL);
    expect(layer()).toBe("backup-dialog");
    expect(given.open).toHaveBeenCalledTimes(1);
    expect(entry()).toHaveAttribute("data-pressed");
    await settle();
    expect(entry()).not.toHaveFocus();
    press(BACKUP_COPY.close);
    expect(layer()).toBe("account-modal");
    await settle();
    expect(screen.getByRole("button", { name: BACKUP_BUTTON_LABEL })).toHaveFocus();
    press(ACCOUNT_MODAL.close);
    expect(layer()).toBeNull();
    await settle();
    expect(entry()).toHaveFocus();
    // Opened anew it starts on the × again.
    fireEvent.click(entry());
    await settle();
    expect(screen.getByRole("button", { name: ACCOUNT_MODAL.close })).toHaveFocus();
  });

  it("closes by one Esc for each step, from the list to the entry", async () => {
    render(<AccountButton backup={backup()} controller={noError} variant="account" />);
    const esc = async () => {
      fireEvent.keyDown(document.activeElement!, { key: "Escape" });
      await settle();
    };
    press("Account");
    press(BACKUP_BUTTON_LABEL);
    press(BACKUP_COPY.restore.action);
    await esc();
    expect(screen.getByRole("button", { name: BACKUP_COPY.restore.action })).toHaveFocus();
    await esc();
    expect(layer()).toBe("account-modal");
    expect(screen.getByRole("button", { name: BACKUP_BUTTON_LABEL })).toHaveFocus();
    await esc();
    expect(layer()).toBeNull();
    expect(entry()).toHaveFocus();
  });

  it("gives the focus to the account window that opens again while it still fades out", async () => {
    render(<AccountButton backup={backup()} controller={noError} variant="account" />);
    press("Account");
    const motion = withMotion();
    press(BACKUP_BUTTON_LABEL);
    motion.mockRestore();
    fireEvent.click(screen.getByText(BACKUP_COPY.close));
    expect(document.querySelectorAll('[data-app-role="account-modal"][data-state="open"]')).toHaveLength(1);
    await settle();
    expect(screen.getByRole("button", { name: BACKUP_BUTTON_LABEL })).toHaveFocus();
  });

  it("leaves the focus to whatever has it by then", async () => {
    render(
      <>
        <input aria-label="page" />
        <AccountButton controller={noError} variant="guest" />
      </>,
    );
    press("Account");
    fireEvent.click(screen.getByRole("button", { name: ACCOUNT_MODAL.close }));
    screen.getByLabelText("page").focus();
    await settle();
    expect(screen.getByLabelText("page")).toHaveFocus();
  });

  it("drops the repeats of a held key in both windows", () => {
    render(<AccountButton backup={backup()} controller={noError} variant="account" />);
    press("Account");
    for (const open of [() => undefined, () => press(BACKUP_BUTTON_LABEL)]) {
      open();
      const button = screen.getByRole("button", { name: ACCOUNT_MODAL.close });
      expect(fireEvent.keyDown(button, { key: "Enter" })).toBe(true);
      expect(fireEvent.keyDown(button, { key: "Enter", repeat: true })).toBe(false);
      fireEvent.keyUp(button, { key: "Enter" });
    }
  });

  it("tells the end of a scheduled run in the open window and on the entry", () => {
    const { rerender } = render(<AccountButton backup={backup({ line: "running", running: true })} controller={noError} variant="account" />);
    press("Account");
    expect(screen.getByRole("button", { name: BACKUP_BUTTON_LABEL })).toHaveAccessibleDescription(BACKUP_COPY.running);
    press(BACKUP_BUTTON_LABEL);
    const line = () => within(screen.getByRole("alertdialog")).getByRole("status");
    expect(line()).toHaveTextContent(BACKUP_COPY.running);
    rerender(<AccountButton backup={backup({ line: "red", dot: "failed" })} controller={noError} variant="account" />);
    expect(line()).toHaveTextContent(BACKUP_COPY.red);
    expect(badge()).toHaveAttribute("data-s", "fail");
  });

  it("steps aside while a restore runs and comes back with its reason", () => {
    render(<AccountButton backup={backup()} controller={noError} variant="account" />);
    press("Account");
    press(BACKUP_BUTTON_LABEL);
    act(() => registerForcedBackup("restoring-applying"));
    expect(layer()).toBeNull();
    act(() => registerForcedBackup("restore-not-applied"));
    expect(layer()).toBe("backup-dialog");
    expect(within(screen.getByRole("alertdialog")).getByRole("status")).toHaveTextContent(BACKUP_COPY.restore.notApplied);
  });
});

describe("AccountButton, when the page changes", () => {
  const at = (page: string) => (
    <RailProvider value={{ stop: "account", page, tellChange: () => undefined }}>
      <AccountButton backup={backup()} controller={noError} variant="account" />
    </RailProvider>
  );

  it("closes the account window, which starts again at its first step", () => {
    const { rerender } = render(at("/grid/a"));
    press("Account");
    press(ACCOUNT_MODAL.account.deleteAccount);
    rerender(at("/grid/b"));
    expect(layer()).toBeNull();
    fireEvent.click(entry());
    expect(screen.getByRole("button", { name: BACKUP_BUTTON_LABEL })).toBeInTheDocument();
  });

  it("closes the backup window, which starts again at its first step", () => {
    const { rerender } = render(at("/grid/a"));
    press("Account");
    press(BACKUP_BUTTON_LABEL);
    press(BACKUP_COPY.restore.action);
    expect(screen.queryByRole("button", { name: BACKUP_COPY.backUpNow })).toBeNull();
    rerender(at("/grid/b"));
    expect(layer()).toBeNull();
    fireEvent.click(entry());
    press(BACKUP_BUTTON_LABEL);
    expect(screen.getByRole("button", { name: BACKUP_COPY.backUpNow })).toBeInTheDocument();
  });

  it.each([
    ["the deletion", ACCOUNT_MODAL.account.deleteAccount, null, ACCOUNT_MODAL.confirm.title],
    ["the list", BACKUP_BUTTON_LABEL, BACKUP_COPY.restore.action, BACKUP_COPY.restore.listTitle],
  ])("shows %s to the end while the window fades out", (_, first, second, title) => {
    withMotion();
    const { rerender } = render(at("/grid/a"));
    press("Account");
    press(first);
    if (second) press(second);
    rerender(at("/grid/b"));
    const fading = [...document.querySelectorAll('[role="alertdialog"][data-state="closed"]')].at(-1);
    expect(fading).toHaveAccessibleName(title);
    // The red button of the deletion has the same words as the one that led to it.
    expect(document.activeElement?.closest("button")?.textContent).not.toBe(ACCOUNT_MODAL.confirm.delete);
    // It has gone back already: no window comes for a key pressed now.
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(document.querySelector('[role="alertdialog"][data-state="open"]')).toBeNull();
    // Nor does a button of it do anything.
    const request = vi.spyOn(getSessionController(), "requestAccountDeletion").mockResolvedValue("failed");
    for (const button of fading!.querySelectorAll("button")) fireEvent.click(button);
    expect(request).not.toHaveBeenCalled();
    expect(document.querySelector('[role="alertdialog"][data-state="open"]')).toBeNull();
  });

  it("does nothing by a button of the account window while it fades out, and starts at its first step again", () => {
    withMotion();
    const signOut = vi.spyOn(getSessionController(), "signOut").mockResolvedValue(undefined);
    render(at("/grid/a"));
    press("Account");
    const fading = screen.getByRole("alertdialog");
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(fading).toHaveAttribute("data-state", "closed");
    for (const button of fading.querySelectorAll("button")) fireEvent.click(button);
    expect(signOut).not.toHaveBeenCalled();
    expect(document.querySelector('[role="alertdialog"][data-state="open"]')).toBeNull();
    fireEvent.click(entry());
    expect(fading).toHaveAttribute("data-state", "open");
    expect(fading).not.toHaveAccessibleName(ACCOUNT_MODAL.confirm.title);
  });

  it("keeps the account window while a deletion is on its way, so that its failure is read on the new page", async () => {
    let answer: (result: "failed") => void = () => undefined;
    vi.spyOn(getSessionController(), "requestAccountDeletion").mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { rerender } = render(at("/grid/a"));
    press("Account");
    press(ACCOUNT_MODAL.account.deleteAccount);
    press(ACCOUNT_MODAL.confirm.delete);
    rerender(at("/grid/b"));
    await act(async () => answer("failed"));
    expect(layer()).toBe("account-modal");
    expect(within(screen.getByRole("alertdialog")).getByRole("status")).toHaveTextContent(ACCOUNT_MODAL.confirm.deleteFailed);
    rerender(at("/grid/c"));
    expect(layer()).toBeNull();
  });

  it("brings the backup window back after a restore on the new page, on a rail drawn anew too", () => {
    const first = render(at("/grid/a"));
    press("Account");
    press(BACKUP_BUTTON_LABEL);
    act(() => registerForcedBackup("restoring-applying"));
    first.rerender(at("/grid/b"));
    act(() => registerForcedBackup("restore-not-applied"));
    expect(layer()).toBe("backup-dialog");
    first.unmount();
    act(() => registerForcedBackup("restoring-applying"));
    render(at("/trash"));
    expect(layer()).toBeNull();
    act(() => registerForcedBackup("restore-not-applied"));
    expect(layer()).toBe("backup-dialog");
  });

  it("tells a reason once: a rail drawn anew after it was shown opens nothing", () => {
    const first = render(at("/"));
    press("Account");
    press(BACKUP_BUTTON_LABEL);
    act(() => registerForcedBackup("restore-not-applied"));
    expect(layer()).toBe("backup-dialog");
    first.unmount();
    expect(cleared).not.toHaveBeenCalled();
    render(at("/trash"));
    expect(layer()).toBeNull();
    // Else the window opened by hand would tell it again.
    expect(cleared).toHaveBeenCalled();
  });

  it("opens nothing on a rail drawn anew while another tab restores", () => {
    act(() => registerForcedBackup("restoring-other-tab"));
    render(at("/trash"));
    act(() => registerForcedBackup(null));
    expect(layer()).toBeNull();
  });
});
