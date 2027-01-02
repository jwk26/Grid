import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { addDays, startOfDay } from "date-fns";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ITEM, setup, STEP, SUB, TASK } from "@/lib/db/pull-server-test-utils";
import { openLauncher } from "@/lib/launcher-open";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { Calendar } from "lucide-react";
import type { UseBackup } from "@/hooks/use-backup";
import { AccountButton } from "./account-button";
import { SidebarPageEntry } from "./sidebar-page-entry";

// The path's deadline with the real row, small windows, question, hooks and store, to a server that counts requests
// (SPEC Breadcrumb reveal and Home button; The pulling window).

const nothing = () => undefined;
/** The account's backup, without its server. */
const BACKED_UP: UseBackup = {
  derived: { line: "green", dot: null, running: false, lastFileAt: 0, reason: null, nextChangeIn: null },
  slot: { known: true, value: null, arrivedAt: 0, pending: null },
  dialog: { read: "idle", inline: { kind: "none" }, busy: false },
  canBackUpNow: true, open: nothing, close: nothing, backUpNow: nothing, checkAgain: nothing, refreshList: nothing,
};

type Server = Awaited<ReturnType<typeof setup>>;
let server: Server;
const params = vi.hoisted(() => ({ current: new URLSearchParams() }));
const showToast = vi.hoisted(() => vi.fn());
const showNamedToast = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useSearchParams: () => params.current }));
vi.mock("@/lib/feedback/toast", () => ({ showToast, showNamedToast, closeAllToasts: () => undefined }));
vi.mock("@/lib/db/datastore", () => ({
  getDataStore: async () => server.store,
  liveRead: (read: never) => server.store.liveRead(read),
}));
const { BreadcrumbDeadline } = await import("./breadcrumb-deadline");

// A Monday, whatever day the suite runs: on a Saturday the list has no 일주일 뒤 (SPEC, The date button).
const NOW = new Date(2027, 0, 4, 10);
const at = (days: number, hour?: number, minute = 0) => addDays(startOfDay(NOW), days).setHours(hour ?? 0, minute);
const wait = (ms = 0) => act(() => new Promise<void>((done) => setTimeout(done, ms)));
const onHeld = vi.fn();
const page = () => (
  <>
    <button data-grid-stop="t1" tabIndex={0} type="button">card</button>
    <BreadcrumbDeadline nodeId={ITEM} onHeldChange={onHeld} />
  </>
);
const due = (days: number, hour?: number) => ({ deadline: at(days, hour), deadline_all_day: hour === undefined });

/** 이사 is due in 14 days; a task in 12, its step in 11, and a project in 13. */
async function show(item: { deadline: number | null; deadline_all_day: boolean } = due(14)) {
  server = await setup();
  server.elsewhere("nodes", ITEM, { title: "이사", ...item });
  server.elsewhere("nodes", SUB, { title: "짐 싸기", ...due(13) });
  server.elsewhere("bits", TASK, { title: "우편물", ...due(12, 15) });
  server.elsewhere("chunks", STEP, { title: "주소 적기", time: at(11), time_all_day: true });
  await act(() => server.snapshot.refetch());
  const view = render(page());
  await wait();
  return view;
}
const elsewhere = async (table: "nodes" | "bits", id: string, values: object) => {
  server.elsewhere(table, id, values as never);
  await act(() => server.snapshot.refetch());
  await wait();
};
const button = (name: string | RegExp) => screen.getByRole("button", { name, hidden: true });
const chip = () => button(/^(Due|Add due date)/);
const click = (target: Element) => act(async () => {
  fireEvent.pointerDown(target);
  fireEvent.pointerUp(target);
  fireEvent.click(target);
});
const openChip = async () => {
  chip().focus();
  await click(chip());
};
const pill = (at = 0) => [...document.querySelectorAll('[data-slot="deadline-pill"]')][at];
const choose = async (name: RegExp) => {
  await click(pill());
  await click(screen.getByRole("menuitemradio", { name }));
  await wait(60);
};
const typeHour = async (value: string) => {
  await click(pill(1));
  await act(async () => void fireEvent.change(screen.getByLabelText("Hour"), { target: { value } }));
};
const endTyping = async () => {
  await act(async () => void fireEvent.keyDown(screen.getByLabelText("Hour"), { key: "Enter" }));
  await wait(60);
};
const question = () => screen.queryByRole("alertdialog");
const rows = () => screen.getAllByRole("checkbox");
const sent = () => server.requests.map(({ args }) => args);
const answerAll = async () => {
  await act(async () => server.requests.forEach((request) => request.answer()));
  await wait();
};

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  params.current = new URLSearchParams();
});
afterEach(async () => {
  cleanup();
  // A question that came takes the keys for half a second, in the next test too.
  await new Promise((done) => setTimeout(done, 510));
  vi.clearAllMocks();
  useQuickCaptureStore.setState({ activeOverlay: null, createDialog: null });
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("a date chosen beside the path", () => {
  it("asks once about what is later inside, and moves everything in one request", async () => {
    await show();
    await openChip();
    await choose(/^Tomorrow/);
    expect(server.requests).toHaveLength(0);
    expect(question()).toHaveTextContent("프로젝트 '이사'의 마감일이");
    expect(question()).toHaveTextContent("마감일보다 늦은 '우편물' 외 2개가 있어요.");
    expect(rows().map((row) => row.textContent?.split(" ")[0])).toEqual(["우편물", "주소", "짐"]);
    expect(button("함께 조정")).toHaveFocus();
    expect(document.querySelector('[data-slot="deadline-pill"]')).toBeNull();
    await click(button("함께 조정"));
    expect(question()).toBeNull();
    await wait();
    expect(sent()).toMatchObject([{
      p_id: ITEM, p_changes: { deadline: at(1), deadline_all_day: true },
      p_pull: { nodes: [{ id: SUB, deadline: at(1) }], bits: [{ id: TASK, deadline: at(1, 15), deadline_all_day: false }], // Not later than its task.
        chunks: [{ id: STEP, time: at(1, 15), time_all_day: false }] },
    }]);
    await answerAll();
    expect(server.requests).toHaveLength(1);
    expect(showToast).not.toHaveBeenCalled();
  });

  it("leaves an unchecked row, with what is inside it", async () => {
    await show();
    await openChip();
    await choose(/^Tomorrow/);
    await click(rows()[0]);
    expect(rows().map((row) => row.getAttribute("aria-checked"))).toEqual(["false", "false", "true"]);
    expect(rows()[1]).toBeDisabled();
    await click(button("함께 조정"));
    await wait();
    expect(sent()[0].p_pull).toEqual({ nodes: [{ id: SUB, deadline: at(1), deadline_all_day: true }] });
  });

  it("moves the project alone, and nothing after `×` or `Esc`, with the focus on the chip", async () => {
    await show();
    for (const [answer, count] of [["마감일 바꾸기 그만두기", 0], ["Escape", 0], ["'이사'만 조정", 1]] as const) {
      await openChip();
      await choose(/^Tomorrow/);
      await wait(510);
      if (answer === "Escape") await act(async () => void fireEvent.keyDown(document.activeElement!, { key: "Escape" }));
      else await click(button(answer));
      await wait(20);
      expect(question()).toBeNull();
      expect(chip()).toHaveFocus();
      expect(server.requests).toHaveLength(count);
    }
    expect(sent()[0].p_pull).toBeUndefined();
  });

  it("asks nothing about a choice that another one replaced while it was checked", async () => {
    await show();
    await openChip();
    const read = server.store.getAllActiveNodes;
    let answer!: () => void;
    const slow = new Promise<void>((resolve) => (answer = resolve));
    vi.spyOn(server.store, "getAllActiveNodes").mockImplementationOnce(async () => (await slow, read()));
    await choose(/^Tomorrow/);
    await click(button("Clear due date"));
    await act(async () => answer());
    await wait();
    expect(question()).toBeNull();
    expect(sent()).toMatchObject([{ p_changes: { deadline: null } }]);
  });

  it("asks nothing for a later date, or with nothing later inside, and stays open for a time", async () => {
    await show(due(5));
    await openChip();
    await choose(/^In a week/);
    expect(sent()).toMatchObject([{ p_changes: { deadline: at(7) } }]);
    expect(pill()).toBeInTheDocument();
    for (const [table, id] of [["nodes", SUB], ["bits", TASK]] as const) server.elsewhere(table, id, { deadline: null, deadline_all_day: false });
    await answerAll();
    await elsewhere("nodes", ITEM, { title: "이사" });
    await choose(/^Tomorrow/);
    expect(question()).toBeNull();
    expect(server.requests).toHaveLength(2);
  });

  it("asks about a first deadline too, from the icon that stands alone", async () => {
    await show({ deadline: null, deadline_all_day: false });
    expect(chip()).toHaveAccessibleName("Add due date");
    expect(chip()).toHaveTextContent("");
    await openChip();
    expect(onHeld).toHaveBeenLastCalledWith(true);
    await choose(/^Tomorrow/);
    expect(question()).toBeInTheDocument();
    expect(onHeld).toHaveBeenLastCalledWith(true);
    await click(button("함께 조정"));
    await wait();
    expect(sent()).toMatchObject([{ p_changes: { deadline: at(1) }, p_pull: { bits: [{ id: TASK }] } }]);
    expect(onHeld).toHaveBeenLastCalledWith(false);
  });

  it("stays open after a clear, with the focus on its date button, and closed gives it to the chip", async () => {
    await show();
    await openChip();
    await click(button("Clear due date"));
    await wait();
    expect(sent()).toMatchObject([{ p_changes: { deadline: null } }]);
    expect(pill()).toHaveFocus();
    expect(chip()).toHaveAccessibleName("Add due date");
    await act(async () => void fireEvent.keyDown(document.activeElement!, { key: "Escape" }));
    await wait(20);
    expect(chip()).toHaveFocus();
  });
});

describe("a time typed beside the path", () => {
  it("is asked about once its small window closes, never at a digit", async () => {
    await show(due(12));
    await openChip();
    await typeHour("1");
    await act(async () => void fireEvent.change(screen.getByLabelText("Hour"), { target: { value: "14" } }));
    expect(question()).toBeNull();
    await endTyping();
    // 15:00 of the same day is later than 14:00, and the texts name the times.
    expect(question()).toHaveTextContent("오후 2시로 조정돼요.");
    expect(rows()[0]).toHaveTextContent("오후 3:00 → 오후 2:00");
    await click(button("함께 조정"));
    await wait();
    expect(sent()).toMatchObject([{ p_changes: { deadline: at(12, 14) }, p_pull: { bits: [{ id: TASK, deadline: at(12, 14) }] } }]);
  });

  it("is saved without a question when the Grid is left, and when its press led to another window", async () => {
    for (const leave of [
      (view: { unmount: () => void }) => view.unmount(),
      () => useQuickCaptureStore.setState({ activeOverlay: "launcher" }),
      () => {
        render(<SidebarPageEntry href="/calendar/weekly" icon={Calendar} label="캘린더" onNavigate={() => undefined} sidebarKey="calendar" />);
        const calendar = screen.getByRole("button", { name: "캘린더" });
        fireEvent.pointerDown(calendar, { button: 2, pointerType: "mouse" });
        fireEvent.contextMenu(calendar);
        expect(screen.getByRole("menu")).toBeInTheDocument();
      },
      () => {
        render(<AccountButton backup={BACKED_UP} variant="account" />);
        fireEvent.click(document.querySelector('[data-app-role="account-button"]')!);
        fireEvent.click(screen.getByRole("button", { name: "Backup" }));
        expect(screen.getByRole("alertdialog")).toHaveAttribute("data-app-role", "backup-dialog");
      },
    ]) {
      const view = await show(due(12));
      await openChip();
      await typeHour("14");
      // A press outside closes both small windows.
      await act(async () => {
        fireEvent.pointerDown(document.body);
        fireEvent.pointerUp(document.body);
        fireEvent.click(document.body);
      });
      await wait(100);
      expect(server.requests).toHaveLength(0);
      leave(view);
      await wait(600);
      // The account's windows are of the same role and name themselves.
      expect(screen.queryAllByRole("alertdialog").filter((layer) => layer.dataset.appRole === undefined)).toEqual([]);
      expect(sent()).toMatchObject([{ p_changes: { deadline: at(12, 14) } }]);
      expect(sent()[0].p_pull).toBeUndefined();
      cleanup();
      useQuickCaptureStore.setState({ activeOverlay: null });
    }
    // Four ways to leave, each with its typing and its waits: 3.6 seconds alone, more beside other heavy work.
  }, 20_000);

  it("is saved without its question once the task that its press opened shows late", async () => {
    const view = await show(due(12));
    await openChip();
    await typeHour("14");
    await endTyping();
    expect(question()).toBeInTheDocument();
    params.current = new URLSearchParams("bit=x");
    view.rerender(<><button type="button">card</button><BreadcrumbDeadline nodeId={ITEM} onHeldChange={onHeld} /></>);
    await wait();
    expect(question()).toBeNull();
    expect(sent()).toMatchObject([{ p_changes: { deadline: at(12, 14) } }]);
  });

  it("ends when another tab clears the deadline", async () => {
    await show(due(12));
    await openChip();
    await typeHour("14");
    await elsewhere("nodes", ITEM, { deadline: null, deadline_all_day: false });
    expect(pill()).toHaveTextContent("Date");
    cleanup();
    await wait();
    expect(server.requests).toHaveLength(0);
  });
});

describe("a typed time that a press outside ended", () => {
  const pressOutside = () => {
    fireEvent.pointerDown(document.body);
    fireEvent.pointerUp(document.body);
    fireEvent.click(document.body);
  };
  const typeAndPress = async () => {
    const view = await show(due(12));
    await openChip();
    await typeHour("14");
    await act(async () => pressOutside());
    await wait(100);
    return view;
  };

  it("is asked about when the user stays, by the list as it is after the press, and gives the focus back to where it was", async () => {
    await typeAndPress();
    server.elsewhere("bits", TASK, { title: "새 이름" });
    await act(() => server.snapshot.refetch());
    const card = screen.getByText("card");
    card.focus();
    await wait(600);
    expect(question()).toHaveTextContent("새 이름");
    await click(button("마감일 바꾸기 그만두기"));
    await wait(20);
    expect(card).toHaveFocus();
  });

  it.each([
    ["a menu", () => document.body.appendChild(Object.assign(document.createElement("div"), { role: "menu" }))],
    ["the `+` menu", () => (useQuickCaptureStore.getState().toggleEntry(false), null)],
    ["a dialog", () => document.body.appendChild(Object.assign(document.createElement("div"), { role: "dialog" }))],
    ["a task", () => void window.history.replaceState(null, "", "/grid/x?bit=y")],
  ])("is saved without a question when the press opened %s", async (_name, openOther) => {
    await typeAndPress();
    const other = openOther();
    if (other) other.setAttribute("role", _name === "a menu" ? "menu" : "dialog");
    await wait(600);
    expect(question()).toBeNull();
    expect(sent()).toMatchObject([{ p_changes: { deadline: at(12, 14) } }]);
    other?.remove();
    useQuickCaptureStore.setState({ activeOverlay: null });
    window.history.replaceState(null, "", "/");
  });

  it("is dropped for a choice made while it waits, and for a project that goes", async () => {
    await typeAndPress();
    await openChip();
    await click(button("Clear due date"));
    await wait(600);
    expect(question()).toBeNull();
    expect(sent()).toMatchObject([{ p_changes: { deadline: null } }]);
    cleanup();
    await typeAndPress();
    await elsewhere("nodes", ITEM, { deleted_at: 9 });
    await wait(600);
    expect(question()).toBeNull();
    expect(server.requests).toHaveLength(0);
  });

  it("is judged only once the press is over", async () => {
    await show(due(12));
    // Nothing is later inside, so that nothing else delays it.
    server.elsewhere("bits", TASK, { deadline: null, deadline_all_day: false });
    await elsewhere("nodes", SUB, { deadline: null, deadline_all_day: false });
    await openChip();
    await typeHour("14");
    await act(async () => void fireEvent.pointerDown(document.body));
    await wait(80);
    expect(server.requests).toHaveLength(0);
    await act(async () => {
      fireEvent.pointerUp(document.body);
      fireEvent.click(document.body);
    });
    await wait(60);
    expect(sent()).toMatchObject([{ p_changes: { deadline: at(12, 14) } }]);
  });

  it("is saved once when the press left the Grid for one with another window over it", async () => {
    const view = await typeAndPress();
    view.unmount();
    useQuickCaptureStore.setState({ activeOverlay: "launcher" });
    await wait(600);
    // A second one would wait for the first one's answer.
    await answerAll();
    expect(server.requests).toHaveLength(1);
  });
});

describe("a typed time while the chip or the launcher is on its way", () => {
  it("is asked about when the chip's own small window was opened again meanwhile", async () => {
    await show(due(12));
    await openChip();
    await typeHour("14");
    await click(chip());
    await click(chip());
    await wait(700);
    expect(question()).toBeInTheDocument();
    expect(server.requests).toHaveLength(0);
  });

  it("is saved without a question for the launcher, which opens", async () => {
    await show(due(12));
    await openChip();
    await typeHour("14");
    await act(async () => openLauncher());
    await wait(900);
    expect(useQuickCaptureStore.getState().activeOverlay).toBe("launcher");
    expect(question()).toBeNull();
    expect(sent()).toMatchObject([{ p_changes: { deadline: at(12, 14) } }]);
  });

  it("waits for the end of a drag", async () => {
    await show(due(12));
    await openChip();
    await typeHour("14");
    await click(chip());
    act(() => useToastAnchorStore.setState({ dragActive: true }));
    await wait(700);
    expect(question()).toBeNull();
    expect(server.requests).toHaveLength(0);
    act(() => useToastAnchorStore.setState({ dragActive: false }));
    await wait(100);
    expect(question()).toBeInTheDocument();
  });
});

describe("a typed time whose question is open", () => {
  const ask = async () => {
    const view = await show(due(12));
    await openChip();
    await typeHour("14");
    await endTyping();
    expect(question()).toBeInTheDocument();
    return view;
  };
  it("is saved when the Grid is left", async () => {
    const view = await ask();
    view.unmount();
    await wait();
    expect(sent()).toMatchObject([{ p_changes: { deadline: at(12, 14) } }]);
  });
  it("is not saved any more once it was given up", async () => {
    const view = await ask();
    await click(button("마감일 바꾸기 그만두기"));
    view.unmount();
    await wait();
    expect(server.requests).toHaveLength(0);
  });
  it("writes nothing when it is the time that stands", async () => {
    await show(due(12, 14));
    await openChip();
    await typeHour("9");
    await act(async () => void fireEvent.change(screen.getByLabelText("Hour"), { target: { value: "14" } }));
    await endTyping();
    expect(question()).toBeNull();
    expect(server.requests).toHaveLength(0);
  });
});

it("leaves the question about a chosen date to the user when a task opens", async () => {
  const view = await show();
  await openChip();
  await choose(/^Tomorrow/);
  params.current = new URLSearchParams("bit=x");
  view.rerender(<><button type="button">card</button><BreadcrumbDeadline nodeId={ITEM} onHeldChange={onHeld} /></>);
  await wait();
  expect(question()).toBeInTheDocument();
  expect(server.requests).toHaveLength(0);
});

describe("what another tab does while the question is open", () => {
  const ask = async () => {
    await show();
    await openChip();
    await choose(/^Tomorrow/);
  };
  it("leaves a changed row as it is, and the list as it was", async () => {
    await ask();
    await elsewhere("bits", TASK, due(20));
    expect(rows()).toHaveLength(3);
    await click(button("함께 조정"));
    await wait();
    expect(Object.keys(sent()[0].p_pull!)).toEqual(["nodes"]);
  });
  it("keeps the question when the deadline is cleared, and closes it when the project goes", async () => {
    await ask();
    await elsewhere("nodes", ITEM, { deadline: null, deadline_all_day: false });
    expect(question()).toBeInTheDocument();
    await elsewhere("nodes", ITEM, { deleted_at: 9 });
    expect(question()).toBeNull();
    expect(onHeld).toHaveBeenLastCalledWith(false);
    expect(server.requests).toHaveLength(0);
    // Restored, it opens nothing by itself.
    await elsewhere("nodes", ITEM, { deleted_at: null });
    expect(question()).toBeNull();
  });
});

describe("a choice that fails", () => {
  const refuse = { status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" } } as never;
  it("rolls everything back and is told once, also after the Grid was left", async () => {
    for (const isLeft of [false, true]) {
      showToast.mockClear();
      const view = await show();
      await openChip();
      await choose(/^Tomorrow/);
      await click(button("함께 조정"));
      await wait();
      expect(server.shown().task).toBe(at(1, 15));
      if (isLeft) view.unmount();
      server.refusal.current = refuse;
      await answerAll();
      expect(server.shown()).toMatchObject({ item: at(14), sub: at(13), task: at(12, 15), step: at(11) });
      expect(showToast).toHaveBeenCalledOnce();
      expect(server.reportFailure).not.toHaveBeenCalled();
      cleanup();
    }
  });

  it("says nothing of the previous date once a newer one was sent, but tells what did not move along", async () => {
    await show();
    await openChip();
    await choose(/^Tomorrow/);
    await click(button("함께 조정"));
    await wait();
    await openChip();
    await choose(/^In a week/);
    server.refusal.current = refuse;
    await act(async () => server.requests[0].answer());
    server.refusal.current = null;
    await wait();
    expect(server.requests).toHaveLength(2);
    expect(showToast).not.toHaveBeenCalled();
    expect(showNamedToast.mock.calls.map((call) => call[1].key)).toEqual(["pull-not-saved"]);
  });
});
