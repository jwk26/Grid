import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { isBlockingLayerOpen } from "@/lib/dialog-layer";
import { openLauncher, passLauncherOpener } from "@/lib/launcher-open";
import { leaveOpenWindow } from "@/lib/open-window";
import { useLocaleStore } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { IdeaWindow } from "./idea-window";

const fake = vi.hoisted(() => ({ openIdea: vi.fn(), isOffline: vi.fn(() => false), offline: vi.fn(), ideaToast: vi.fn(), late: vi.fn() }));
vi.mock("@/hooks/use-open-idea", () => ({ useOpenIdea: () => fake.openIdea }));
vi.mock("@/lib/db/connection", () => ({ getConnectionMonitor: () => ({ isOffline: fake.isOffline }) }));
vi.mock("@/lib/feedback/offline-write", () => ({ reportOfflineWrite: fake.offline }));
vi.mock("@/lib/feedback/create-toast", () => ({ showIdeaToast: fake.ideaToast }));
vi.mock("@/lib/feedback/create-refusal", async (original) => ({ ...(await original<object>()), reportLateCreateRefusal: fake.late }));

const onCreateIdea = vi.fn();
const onCaptured = vi.fn();
const flush = (ms = 0) => act(async () => void (await new Promise((done) => setTimeout(done, ms))));
const isOpen = () => useQuickCaptureStore.getState().activeOverlay === "scratch";
const input = () => screen.getByRole<HTMLInputElement>("textbox", { name: "제목" });
const question = () => screen.queryByRole("alertdialog", { name: "이 아이디어를 버릴까요?" });
const answer = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const type = (text: string) => fireEvent.change(input(), { target: { value: text } });
const press = (key: string, more = {}) => fireEvent.keyDown(document.activeElement ?? document.body, { key, ...more });
const enter = async () => {
  press("Enter");
  fireEvent.keyUp(window, { key: "Enter" });
  await flush();
};
const veil = () => document.querySelector('[data-slot="idea-veil"]')!;
const card = () => screen.getByText("card");
const show = () => act(() => useQuickCaptureStore.getState().openIdeaWindow(document.activeElement));

const page = ({ taskWindow = false, hasCard = true, isAsked = false } = {}) => (
    <>
      {hasCard ? <button type="button">card</button> : null}
      <button type="button">row</button>
      {taskWindow ? <div data-app-role="task-window" role="dialog" tabIndex={-1} /> : null}
      <IdeaWindow onCaptured={onCaptured} onCreateIdea={onCreateIdea} />
      <AlertDialog open={isAsked}>
        <AlertDialogContent aria-describedby={undefined} onCloseAutoFocus={(event) => event.preventDefault()}>
          <AlertDialogTitle>Deadline conflict</AlertDialogTitle>
          <AlertDialogCancel>late</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    </>
);
async function open(options = {}) {
  const view = render(page(options));
  card().focus();
  show();
  await flush();
  return view;
}
/** The save that waits, and its answers. */
function hold() {
  let resolve!: (id: string) => void;
  let reject!: (error: unknown) => void;
  onCreateIdea.mockReturnValueOnce(new Promise<string>((yes, no) => ([resolve, reject] = [yes, no])));
  return {
    made: (id = "i1") => act(async () => resolve(id)),
    refused: (error: unknown) => act(async () => reject(error)),
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  fake.isOffline.mockReturnValue(false);
  onCreateIdea.mockResolvedValue("i1");
  useLocaleStore.setState({ language: "ko" });
});
afterEach(() => {
  cleanup();
  fireEvent.keyUp(window, { key: "Enter" });
  fireEvent.keyUp(window, { key: "Escape" });
  act(() => useQuickCaptureStore.getState().closeAll());
});

describe("the window", () => {
  it("is named, has the focus in its one line and says what comes of it", async () => {
    await open();
    expect(screen.getByRole("dialog", { name: "아이디어 추가" })).toHaveAccessibleDescription("아이디어에서 나중에 배치");
    expect(input()).toHaveFocus();
    expect(screen.getByText("아이디어에 저장")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("follows the device language", async () => {
    await open();
    act(() => useLocaleStore.setState({ language: "en" }));
    expect(screen.getByRole("dialog", { name: "Add idea" })).toHaveAccessibleDescription("Place it later from Ideas");
  });

  it("lets the launcher do nothing over it", async () => {
    await open();
    expect(isBlockingLayerOpen()).toBe(true);
    openLauncher();
    expect(isOpen()).toBe(true);
  });
});

describe("Enter", () => {
  it("saves the trimmed text; the answer closes the window, names the idea and gives the focus back", async () => {
    const save = hold();
    await open();
    type("  세탁소에서 옷 찾아오기 ");
    await enter();
    expect(onCreateIdea).toHaveBeenCalledExactlyOnceWith("세탁소에서 옷 찾아오기");
    expect(isOpen()).toBe(true);
    expect(input()).toHaveAttribute("readonly");
    expect(input()).toHaveFocus();
    await save.made();
    expect(isOpen()).toBe(false);
    expect(card()).toHaveFocus();
    expect(onCaptured).toHaveBeenCalledExactlyOnceWith("i1");
    expect(fake.ideaToast).toHaveBeenCalledExactlyOnceWith("세탁소에서 옷 찾아오기", expect.any(Function));
    fake.ideaToast.mock.calls[0][1]();
    expect(fake.openIdea).toHaveBeenCalledExactlyOnceWith("i1");
  });

  it("saves once, held or pressed again, and does nothing on an empty line", async () => {
    hold();
    await open();
    press("Enter");
    fireEvent.keyUp(window, { key: "Enter" });
    type("   ");
    press("Enter");
    fireEvent.keyUp(window, { key: "Enter" });
    expect(onCreateIdea).not.toHaveBeenCalled();
    type("가");
    act(() => {
      press("Enter");
      press("Enter", { repeat: true });
      fireEvent.keyUp(window, { key: "Enter" });
      press("Enter");
    });
    expect(onCreateIdea).toHaveBeenCalledOnce();
  });

  it("still held after the save, it does not press what got the focus", async () => {
    await open();
    type("가");
    press("Enter");
    await flush();
    expect(card()).toHaveFocus();
    expect(press("Enter", { repeat: true })).toBe(false);
  });

  it("ends a syllable without saving", async () => {
    await open();
    type("가");
    press("Enter", { isComposing: true });
    press("Enter", { keyCode: 229 });
    expect(onCreateIdea).not.toHaveBeenCalled();
    await enter();
    expect(onCreateIdea).toHaveBeenCalledOnce();
  });

  it("sends nothing offline: the toast says so and the text stays", async () => {
    fake.isOffline.mockReturnValue(true);
    await open();
    type("가");
    await enter();
    expect(onCreateIdea).not.toHaveBeenCalled();
    expect(fake.offline).toHaveBeenCalledExactlyOnceWith("ko");
    expect(input()).toHaveValue("가");
  });

  it("does not cut a title over 200; the line says why at once, and nothing is saved", async () => {
    await open();
    type(` ${"가".repeat(200)} `);
    expect(screen.queryByRole("alert")).toBeNull();
    type("가".repeat(201));
    expect(screen.getByRole("alert")).toHaveTextContent("제목을 200자 이하로 줄여 주세요");
    expect(input()).toHaveAccessibleDescription("제목을 200자 이하로 줄여 주세요");
    await enter();
    expect(onCreateIdea).not.toHaveBeenCalled();
    expect(input().value).toHaveLength(201);
  });
});

describe("a save that fails", () => {
  it.each([
    ["the account limit", new WriteRejectedError("no", { code: "account_limit", table: "bits", limit: 2500 }), "할 일과 아이디어가 가득 찼어요. 안 쓰는 것을 지우고 휴지통을 비워 주세요."],
    ["unsettled", new WriteOutcomeUnknownError(null), "'가방'이 저장됐는지 확인하지 못했어요."],
    ["not kept", new WriteOutcomeUnknownError(false), "저장하지 못했어요. 다시 시도해 주세요."],
    ["refused", new WriteRejectedError("no", { code: "not_found" }), "저장하지 못했어요. 다시 시도해 주세요."],
  ])("%s: the text stays with a line, which goes with the next letter, and it can be sent again", async (_, error, line) => {
    const save = hold();
    await open();
    type("가방");
    await enter();
    await save.refused(error);
    expect(screen.getByRole("alert")).toHaveTextContent(line);
    expect(input()).toHaveValue("가방");
    expect(input()).toHaveFocus();
    expect(input()).not.toHaveAttribute("readonly");
    expect(fake.late).not.toHaveBeenCalled();
    type("가방들");
    expect(screen.queryByRole("alert")).toBeNull();
    await enter();
    expect(onCreateIdea).toHaveBeenLastCalledWith("가방들");
    expect(isOpen()).toBe(false);
  });

  it("offline meanwhile: no line, since the store's toast said it", async () => {
    const save = hold();
    await open();
    type("가");
    await enter();
    await save.refused(new WriteOfflineError());
    expect(screen.queryByRole("alert")).toBeNull();
    expect(input()).toHaveValue("가");
  });
});

describe("closed while its save runs", () => {
  const leaveSaving = async () => {
    const save = hold();
    await open();
    type("가방");
    await enter();
    press("Escape");
    fireEvent.keyUp(window, { key: "Escape" });
    await flush();
    expect(question()).toBeNull();
    expect(isOpen()).toBe(false);
    return save;
  };

  it("the toast tells of the idea, and the Ideas page keeps its selection", async () => {
    const save = await leaveSaving();
    await save.made();
    expect(fake.ideaToast).toHaveBeenCalledOnce();
    expect(onCaptured).not.toHaveBeenCalled();
  });

  it.each(["made", "refused"] as const)("the answer (%s) leaves a window opened since as it is", async (outcome) => {
    const save = await leaveSaving();
    show();
    await flush();
    type("다음 생각");
    const error = new WriteOutcomeUnknownError(null);
    await (outcome === "made" ? save.made() : save.refused(error));
    expect(isOpen()).toBe(true);
    expect(input()).toHaveValue("다음 생각");
    expect(input()).not.toHaveAttribute("readonly");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(onCaptured).not.toHaveBeenCalled();
    if (outcome === "refused") expect(fake.late).toHaveBeenCalledExactlyOnceWith(error, "가방");
  });
});

describe("ways out", () => {
  const escape = () => {
    press("Escape");
    fireEvent.keyUp(window, { key: "Escape" });
  };
  const ways = [
    ["Esc", escape],
    ["a press on the veil", () => fireEvent.click(veil(), { detail: 1 })],
  ] as const;

  it.each(ways)("%s: without text it closes, and the focus goes back", async (_, out) => {
    await open();
    type("  ");
    out();
    await flush();
    expect(question()).toBeNull();
    expect(isOpen()).toBe(false);
    expect(card()).toHaveFocus();
  });

  it.each(ways)("%s: with text it asks; 취소 goes back to it, 지우기 closes", async (_, out) => {
    await open();
    type("가방");
    input().setSelectionRange(1, 1);
    out();
    expect(question()).toHaveAccessibleDescription("적은 내용은 사라져요");
    expect(screen.getByRole("button", { name: "취소" })).toHaveFocus();
    answer("취소");
    expect(input()).toHaveFocus();
    expect(input()).toHaveValue("가방");
    expect([input().selectionStart, input().selectionEnd]).toEqual([1, 1]);
    await flush();
    expect(input()).toHaveFocus();
    out();
    answer("지우기");
    await flush();
    expect(isOpen()).toBe(false);
    expect(card()).toHaveFocus();
    expect(onCreateIdea).not.toHaveBeenCalled();
  });

  it("the second press of the double click that opened it does not close it", async () => {
    await open();
    fireEvent.click(veil(), { detail: 2 });
    expect(isOpen()).toBe(true);
  });

  it("`Esc` in an open syllable, or held since before, is not a way out; a taken one goes no further", async () => {
    await open();
    press("Escape", { isComposing: true });
    press("Escape", { repeat: true });
    expect(isOpen()).toBe(true);
    expect(press("Escape")).toBe(false);
    expect(isOpen()).toBe(false);
  });

  it("over a task window that window gets the focus, not the card behind it that was pressed to open it", async () => {
    await open({ taskWindow: true });
    escape();
    await flush();
    expect(document.querySelector('[data-app-role="task-window"]')).toHaveFocus();
  });
});

describe("a toast that leads away", () => {
  const leave = () => {
    const left = vi.fn();
    act(() => void leaveOpenWindow().then(left));
    return left;
  };

  it("goes on at once with no window open", async () => {
    expect(await leaveOpenWindow()).toEqual(expect.any(Function));
  });

  it("closes a window without text; what opens gets the focus, and only if nothing takes it does it go back", async () => {
    await open();
    const left = leave();
    await flush();
    expect(isOpen()).toBe(false);
    expect(document.body).toHaveFocus();
    left.mock.calls[0][0]();
    await flush(120);
    expect(card()).toHaveFocus();

    show();
    await flush();
    const again = leave();
    await flush();
    again.mock.calls[0][0]();
    screen.getByText("row").focus();
    await flush(120);
    expect(screen.getByText("row")).toHaveFocus();
  });

  it("asks about text first: 취소 gives the action up for good, 지우기 lets it go on", async () => {
    await open();
    type("가방");
    const left = leave();
    await flush();
    expect(question()).not.toBeNull();
    expect(left).not.toHaveBeenCalled();
    answer("취소");
    await flush();
    expect(left).toHaveBeenCalledExactlyOnceWith(null);
    await enter();
    expect(isOpen()).toBe(false);
    expect(left).toHaveBeenCalledOnce();

    show();
    await flush();
    type("가방");
    const first = leave();
    const second = leave();
    await flush();
    expect(first).toHaveBeenCalledExactlyOnceWith(null);
    answer("지우기");
    await flush();
    expect(second).toHaveBeenCalledExactlyOnceWith(expect.any(Function));
    expect(document.body).toHaveFocus();
  });

  it("asks nothing while a save runs", async () => {
    hold();
    await open();
    type("가방");
    await enter();
    const left = leave();
    await flush();
    expect(question()).toBeNull();
    expect(left).toHaveBeenCalledExactlyOnceWith(expect.any(Function));
  });
});

describe("the page behind it", () => {
  it("does not get the focus, and the text keeps its caret", async () => {
    await open();
    type("세탁소에서");
    input().setSelectionRange(2, 2);
    screen.getByText("row").focus();
    expect(input()).toHaveFocus();
    expect([input().selectionStart, input().selectionEnd]).toEqual([2, 2]);
    press("Escape");
    answer("지우기");
    await flush();
    // What had it is still there.
    expect(card()).toHaveFocus();
  });

  it("a screen over the whole app may take it, and the text keeps its caret after it", async () => {
    await open();
    type("세탁소에서");
    input().setSelectionRange(2, 2);
    const cover = document.createElement("div");
    cover.dataset.inertExempt = "";
    cover.tabIndex = -1;
    document.body.append(cover);
    cover.focus();
    expect(cover).toHaveFocus();
    expect([input().selectionStart, input().selectionEnd]).toEqual([2, 2]);
    cover.remove();
  });

  it("a late question of the page has it, unanswered by what is being typed, and then the text again", async () => {
    const { rerender } = await open();
    type("세탁소에서");
    rerender(page({ isAsked: true }));
    const button = screen.getByRole("button", { name: "late" });
    expect(button).toHaveFocus();
    expect(press("Enter")).toBe(false);
    expect(button).toHaveFocus();
    rerender(page());
    await flush(150);
    expect(input()).toHaveFocus();
    expect(input()).toHaveValue("세탁소에서");
    // Until those keys work again.
    await flush(500);
  });

  it("what asked for it gets it at the end when what had it is gone", async () => {
    const { rerender } = await open();
    rerender(page({ hasCard: false }));
    screen.getByText("row").focus();
    expect(input()).toHaveFocus();
    press("Escape");
    await flush();
    expect(screen.getByText("row")).toHaveFocus();
  });

  it("an editor that asks before it takes the focus is told that a window has it", async () => {
    await open();
    expect(passLauncherOpener(screen.getByText("row"))).toBe(true);
    press("Escape");
    await flush();
    expect(passLauncherOpener(screen.getByText("row"))).toBe(false);
  });
});
