import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionToast } from "@/lib/feedback/toast";
import { useLocaleStore } from "@/stores/locale-store";
import { registerActiveTriageDeparture, type TriageDepartureController } from "@/hooks/use-triage-departure";
import { gridPage, lastCell } from "@/stores/grid-focus-store";
import { showCreatedToast, showIdeaToast } from "./create-toast";

const toast = vi.hoisted(() => ({ showToastIn: vi.fn(), showActionToast: vi.fn(() => "t1"), replaceToast: vi.fn(), closeToast: vi.fn() }));
const wantWindowFocus = vi.hoisted(() => vi.fn());
const enterGrid = vi.hoisted(() => vi.fn());
const getBit = vi.hoisted(() => vi.fn());
vi.mock("@/lib/feedback/toast", () => toast);
vi.mock("@/lib/bit-window-focus", () => ({ wantWindowFocus }));
vi.mock("@/lib/grid-stop", async (original) => ({ ...(await original<object>()), enterGrid }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: async () => ({ getBit }) }));

const at = (path: string) => window.history.pushState(null, "", path);
const push = vi.fn();
const raised = () => toast.showActionToast.mock.lastCall as unknown as [ActionToast<unknown[]>];
const text = () => raised()[0].row.single(...raised()[0].args);
const press = async () => {
  raised()[0].action?.onPress();
  await vi.waitFor(() => expect(toast.closeToast.mock.calls.length + toast.replaceToast.mock.calls.length).toBe(1));
};
const task = { kind: "bit", id: "b1", title: "우유 사기", parentId: "g1", place: "장보기" } as const;
const project = { kind: "node", id: "n1", title: "여행", parentId: null, place: "" } as const;

beforeEach(() => {
  vi.clearAllMocks();
  getBit.mockResolvedValue(undefined);
  useLocaleStore.setState({ language: "ko" });
  at("/");
});

describe("showCreatedToast", () => {
  it("only informs when the item is in the Grid on screen, a task window over it or not", () => {
    showCreatedToast(project, push);
    at("/grid/g1?bit=x");
    showCreatedToast(task, push);
    expect(toast.showToastIn.mock.calls.map(([, row, title]) => row.single(title))).toEqual(["'여행'을 만들었어요", "'우유 사기'를 만들었어요"]);
    expect(toast.showActionToast).not.toHaveBeenCalled();
  });

  it.each(["/calendar/weekly", "/trash", "/", "/grid/g2"])("names the other Grid from %s, with a button and no line", (path) => {
    at(path);
    showCreatedToast(task, push);
    expect(text()).toBe("'우유 사기'를 장보기에 만들었어요");
    expect(raised()[0]).toMatchObject({ language: "ko", hasTimer: false, action: { label: "열기" } });
    expect(toast.showToastIn).not.toHaveBeenCalled();
  });

  it("names Home in the device language", () => {
    at("/calendar/weekly");
    showCreatedToast(project, push);
    expect(text()).toBe("'여행'을 홈에 만들었어요");
    useLocaleStore.setState({ language: "en" });
    showCreatedToast({ ...project, title: "Trip" }, push);
    expect(text()).toBe("Created 'Trip' in Home");
  });

  it("opens a task's window over its Grid, where the task is by then", async () => {
    showCreatedToast(task, push);
    getBit.mockResolvedValue({ parentId: "g9", x: 11, y: 4 });
    await press();
    expect(push).toHaveBeenCalledExactlyOnceWith("/grid/g9?bit=b1");
    expect(wantWindowFocus).toHaveBeenCalledExactlyOnceWith("b1", "window");
    expect(toast.closeToast).toHaveBeenCalledExactlyOnceWith("t1");
    // Closed, the window gives the focus to the task's card.
    expect(lastCell(gridPage("g9"))).toMatchObject({ x: 11, y: 4 });
  });

  it("leaves an open editor first, which saves it, and stays while it holds typed text", async () => {
    document.body.innerHTML = '<div class="triage-inline-editor" data-triage-editor-state="dirty"><input /></div>';
    const field = document.querySelector("input")!;
    const saved = vi.fn();
    field.addEventListener("blur", saved);
    field.focus();
    showCreatedToast(task, push);
    await press();
    expect(saved).toHaveBeenCalledOnce();
    expect(push).not.toHaveBeenCalled();
    expect(toast.replaceToast).toHaveBeenCalledOnce();
    toast.replaceToast.mockClear();
    for (const [index, state] of ["pristine", "validation"].entries()) {
      toast.closeToast.mockClear();
      field.parentElement!.dataset.triageEditorState = state;
      await press();
      expect(push).toHaveBeenCalledTimes(index + 1);
    }
    document.body.innerHTML = "";
  });

  it("opens a project's Grid", async () => {
    at("/calendar/weekly");
    showCreatedToast(project, push);
    await press();
    expect(push).toHaveBeenCalledExactlyOnceWith("/grid/n1");
    expect(enterGrid).toHaveBeenCalledExactlyOnceWith(null, "n1");
  });

  it.each(["blocked", "decision-required"] as const)("keeps the button, and asks for no focus, when the Ideas page answers %s", async (answer) => {
    const requestDeparture = vi.fn(() => answer);
    const leave = registerActiveTriageDeparture({ requestDeparture } as unknown as TriageDepartureController);
    showCreatedToast(task, push);
    await press();
    leave();
    expect(requestDeparture).toHaveBeenCalledOnce();
    expect(push).not.toHaveBeenCalled();
    expect(wantWindowFocus).not.toHaveBeenCalled();
    expect(toast.replaceToast).toHaveBeenCalledExactlyOnceWith("t1", raised()[0]);
  });
});

describe("showIdeaToast", () => {
  it("offers 보기", async () => {
    const open = vi.fn(() => "performed" as const);
    showIdeaToast("이사", open);
    expect(text()).toBe("'이사'를 아이디어에 적었어요");
    expect(raised()[0].action?.label).toBe("보기");
    await press();
    expect(open).toHaveBeenCalledOnce();
  });
});
