import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionToast } from "@/lib/feedback/toast";
import { useLocaleStore } from "@/stores/locale-store";
import { useOpenItem, type OpenItemRequest } from "@/hooks/use-open-item";
import { registerActiveTriageDeparture, type TriageDepartureController } from "@/hooks/use-triage-departure";
import { gridPage, lastCell } from "@/stores/grid-focus-store";
import { registerOpenWindow } from "@/lib/open-window";
import { notePageAsked } from "@/lib/open-item";
import { showCreatedToast, showIdeaToast, showMovedToast, type CreatedItem } from "./create-toast";

const toast = vi.hoisted(() => ({ showToastIn: vi.fn(), showActionToast: vi.fn(() => "t1"), replaceToast: vi.fn(), closeToast: vi.fn() }));
const wantWindowFocus = vi.hoisted(() => vi.fn());
const enterGrid = vi.hoisted(() => vi.fn());
const getBit = vi.hoisted(() => vi.fn());
const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/feedback/toast", () => toast);
vi.mock("@/lib/bit-window-focus", () => ({ wantWindowFocus }));
vi.mock("@/lib/grid-stop", async (original) => ({ ...(await original<object>()), enterGrid }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: async () => ({ getBit }) }));

const at = (path: string) => {
  notePageAsked(path);
  window.history.pushState(null, "", path);
};
const raised = () => toast.showActionToast.mock.lastCall as unknown as [ActionToast<unknown[]>];
const text = () => raised()[0].row.single(...raised()[0].args);
const press = async () => {
  raised()[0].action?.onPress();
  await vi.waitFor(() => expect(toast.closeToast.mock.calls.length + toast.replaceToast.mock.calls.length).toBe(1));
};
const task = { kind: "bit", id: "b1", title: "우유 사기", parentId: "g1", place: "장보기" } as const;
const project = { kind: "node", id: "n1", title: "여행", parentId: null, place: "" } as const;

/** As the create owner raises it, its page gone by the time of the press. */
const raise = (item: CreatedItem & OpenItemRequest, isTypedThere = true) => {
  const { result, unmount } = renderHook(() => useOpenItem());
  unmount();
  const { kind, id, parentId } = item;
  showCreatedToast({ ...item, isTypedThere }, () => result.current({ kind, id, parentId }));
};

beforeEach(() => {
  vi.clearAllMocks();
  getBit.mockResolvedValue(undefined);
  useLocaleStore.setState({ language: "ko" });
  at("/");
});

describe("showCreatedToast", () => {
  it("only informs when the item is in the Grid on screen, a task window over it or not", () => {
    raise(project);
    at("/grid/g1?bit=x");
    raise(task);
    expect(toast.showToastIn.mock.calls.map(([, row, title]) => row.single(title))).toEqual(["'여행'을 만들었어요", "'우유 사기'를 만들었어요"]);
    expect(toast.showActionToast).not.toHaveBeenCalled();
  });

  it.each(["/calendar/weekly", "/trash", "/", "/grid/g2"])("names the other Grid from %s, with a button and no line", (path) => {
    at(path);
    raise(task);
    expect(text()).toBe("'우유 사기'를 '장보기'에 만들었어요");
    expect(raised()[0]).toMatchObject({ language: "ko", hasTimer: false, action: { label: "열기" } });
    expect(toast.showToastIn).not.toHaveBeenCalled();
  });

  it("names the place when another page was asked for, though the address is still the Grid's", () => {
    notePageAsked("/grid/g2");
    raise(project);
    expect(text()).toBe("'여행'을 홈에 만들었어요");
    expect(toast.showToastIn).not.toHaveBeenCalled();
  });

  it("names the place of what was typed elsewhere, or while its Grid was left, though that Grid is shown by now", () => {
    raise(project, false);
    expect(text()).toBe("'여행'을 홈에 만들었어요");
    expect(toast.showToastIn).not.toHaveBeenCalled();
  });

  it("names Home in the device language", () => {
    at("/calendar/weekly");
    raise(project);
    expect(text()).toBe("'여행'을 홈에 만들었어요");
    useLocaleStore.setState({ language: "en" });
    raise({ ...project, title: "Trip" });
    expect(text()).toBe("Created 'Trip' in Home");
  });

  it("opens a task's window over its Grid, where the task is by then", async () => {
    raise(task);
    getBit.mockResolvedValue({ parentId: "g9", x: 11, y: 4 });
    await press();
    expect(push).toHaveBeenCalledExactlyOnceWith("/grid/g9?bit=b1");
    expect(wantWindowFocus).toHaveBeenCalledExactlyOnceWith("b1", "window");
    expect(toast.closeToast).toHaveBeenCalledExactlyOnceWith("t1");
    // Closed, the window gives the focus to the task's card.
    expect(lastCell(gridPage("g9"))).toMatchObject({ x: 11, y: 4 });
  });

  it("opens a project's Grid", async () => {
    at("/calendar/weekly");
    raise(project);
    await press();
    expect(push).toHaveBeenCalledExactlyOnceWith("/grid/n1");
    expect(enterGrid).toHaveBeenCalledExactlyOnceWith(null, "n1");
  });

  it.each(["blocked", "decision-required"] as const)("keeps the button, and asks for no focus, when the Ideas page answers %s", async (answer) => {
    const requestDeparture = vi.fn(() => answer);
    const leave = registerActiveTriageDeparture({ requestDeparture } as unknown as TriageDepartureController);
    raise(task);
    await press();
    leave();
    expect(requestDeparture).toHaveBeenCalledOnce();
    expect(push).not.toHaveBeenCalled();
    expect(wantWindowFocus).not.toHaveBeenCalled();
    expect(toast.replaceToast).toHaveBeenCalledExactlyOnceWith("t1", raised()[0]);
  });
});

describe("with a window open that can hold text", () => {
  it("does nothing while its text is kept, and the button stays", async () => {
    const open = vi.fn(() => "performed" as const);
    const end = registerOpenWindow(async () => null);
    showIdeaToast("이사", open);
    await press();
    end();
    expect(open).not.toHaveBeenCalled();
    expect(toast.replaceToast).toHaveBeenCalledExactlyOnceWith("t1", raised()[0]);
  });

  it.each([
    ["performed", 1],
    ["blocked", 1],
    ["decision-required", 0],
  ] as const)("goes on once it is left (%s), and the focus can go back unless the page asks", async (went, times) => {
    const giveFocusBack = vi.fn();
    const open = vi.fn(() => went);
    const end = registerOpenWindow(async () => giveFocusBack);
    showIdeaToast("이사", open);
    await press();
    end();
    expect(open).toHaveBeenCalledOnce();
    expect(giveFocusBack).toHaveBeenCalledTimes(times);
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

describe("showMovedToast", () => {
  it.each([
    ["우유", "여행", "'우유'를 '여행'으로 옮겼어요"],
    ["책", "이사", "'책'을 '이사'로 옮겼어요"],
    ["책", "서울", "'책'을 '서울'로 옮겼어요"],
    ["Milk", "Trip", "'Milk'을(를) 'Trip'(으)로 옮겼어요"],
  ])("names %s and %s, each with its particle, and offers 열기", (title, place, said) => {
    showMovedToast({ title, parentId: "elsewhere", place }, vi.fn(() => "performed" as const));
    expect(text()).toBe(said);
    expect(raised()[0].action?.label).toBe("열기");
  });
  it("speaks English", () => {
    useLocaleStore.setState({ language: "en" });
    showMovedToast({ title: "Milk", parentId: "elsewhere", place: "Trip" }, vi.fn(() => "performed" as const));
    expect(text()).toBe("Moved 'Milk' to 'Trip'");
  });
});
