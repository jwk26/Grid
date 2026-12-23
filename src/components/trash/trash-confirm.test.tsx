import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { useLocaleStore } from "@/stores/locale-store";
import type { Bit, Node } from "@/types";
import { TrashList } from "./trash-list";

const actions = vi.hoisted(() => ({ restoreNode: vi.fn(), hardDeleteNode: vi.fn(), restoreBit: vi.fn(), hardDeleteBit: vi.fn(), emptyTrash: vi.fn() }));
vi.mock("@/hooks/use-trash-actions", () => ({ useTrashActions: () => actions }));
vi.mock("@/lib/feedback/toast", () => ({ showToast: vi.fn() }));

const node = { ...baseEntities.node, id: "n1", title: "Old node", parentId: null, deletedAt: 30 } as Node;
const bit = { ...baseEntities.bit, id: "b1", title: "Old bit", parentId: "elsewhere", deletedAt: 20 } as Bit;
const scratch = { ...bit, id: "s1", title: "Old idea", parentId: "inbox", deletedAt: 10 } as Bit;

const opener = (which: number | "all") =>
  which === "all" ? screen.getByRole("button", { name: "Empty trash" }) : screen.getAllByRole("button", { name: "Delete", hidden: true })[which];
const ask = (which: number | "all") => {
  fireEvent.click(opener(which));
  return within(screen.getByRole("alertdialog"));
};

beforeEach(() => {
  useLocaleStore.setState({ language: "ko" });
  render(<TrashList inboxId="inbox" items={{ nodes: [node], bits: [bit, scratch] }} />);
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const CASES = [
  ["a Node", 0, "영구 삭제할까요?", "이 프로젝트와 휴지통에 있는 하위 항목을 영구 삭제해요", "영구 삭제", "hardDeleteNode", ["n1"]],
  ["a Bit", 1, "영구 삭제할까요?", "이 할 일과 단계를 영구 삭제해요", "영구 삭제", "hardDeleteBit", ["b1"]],
  ["a Scratch", 2, "영구 삭제할까요?", "이 아이디어와 줄을 영구 삭제해요", "영구 삭제", "hardDeleteBit", ["s1"]],
  ["all of Trash", "all", "휴지통을 비울까요?", "되돌릴 수 없어요", "비우기", "emptyTrash", []],
] as const;

describe("the Trash confirmations", () => {
  it.each(CASES)("asks about %s with the focus on Cancel, and deletes by the red button alone", async (_what, which, title, body, action, method, args) => {
    const dialog = ask(which);
    expect(screen.getByRole("alertdialog", { name: title })).toHaveAccessibleDescription(body);
    expect(screen.getByRole("alertdialog")).toHaveAttribute("data-tone", "stop");
    expect(dialog.getByRole("button", { name: "취소" })).toHaveFocus();
    expect(dialog.getByRole("button", { name: action })).toHaveAttribute("data-variant", "danger");

    fireEvent.click(dialog.getByRole("button", { name: "취소" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(opener(which)).toHaveFocus();
    expect(actions[method]).not.toHaveBeenCalled();

    fireEvent.click(ask(which).getByRole("button", { name: action }));
    await waitFor(() => expect(actions[method]).toHaveBeenCalledExactlyOnceWith(...args));
  });

  it.each(CASES)("keeps the focus on the button that asked about %s while it waits and once it is refused, and asks nothing meanwhile", async (_what, which, _title, _body, action, method) => {
    let refuse!: (error: Error) => void;
    actions[method].mockImplementationOnce(() => new Promise((_resolve, reject) => (refuse = reject)));
    const button = opener(which);
    button.focus();
    fireEvent.click(ask(which).getByRole("button", { name: action }));
    await waitFor(() => expect(button).toHaveFocus());
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveAttribute("data-disabled");
    fireEvent.click(button);
    expect(screen.queryByRole("alertdialog")).toBeNull();

    await act(async () => refuse(new Error("refused")));
    expect(button).toHaveFocus();
    expect(button).not.toHaveAttribute("aria-disabled");
    ask(which);
  });

  it.each([
    [0, ["프로젝트"], ["project"]],
    [1, ["할 일", "단계"], ["task", "steps"]],
    [2, ["아이디어", "줄"], ["idea", "rows"]],
    ["all", [], []],
  ] as const)("shows what goes in bold (%s)", (which, ko, en) => {
    ask(which);
    const bold = () => [...screen.getByRole("alertdialog").querySelectorAll("strong")].map((word) => word.textContent);
    expect(bold()).toEqual(ko);
    act(() => useLocaleStore.setState({ language: "en" }));
    expect(bold()).toEqual(en);
  });

  it("speaks the device's language, while the screen under it stays English", () => {
    useLocaleStore.setState({ language: "en" });
    const dialog = ask(2);
    expect(screen.getByRole("alertdialog", { name: "Delete permanently?" })).toHaveAccessibleDescription("This idea and its rows will be deleted permanently");
    expect(dialog.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });

  it("answers nothing with the repeats of the key that asked", () => {
    expect(fireEvent.keyDown(opener(0), { key: "Enter" })).toBe(true);
    const dialog = ask(0);
    expect(fireEvent.keyDown(dialog.getByRole("button", { name: "취소" }), { key: "Enter", repeat: true })).toBe(false);
    fireEvent.keyUp(window, { key: "Enter" });
    expect(fireEvent.keyDown(dialog.getByRole("button", { name: "취소" }), { key: "Enter" })).toBe(true);
  });

  it("does not press the button that asked again with the repeats of the answer", () => {
    const cancel = ask(0).getByRole("button", { name: "취소" });
    fireEvent.keyDown(cancel, { key: "Enter" });
    expect(fireEvent.keyDown(opener(0), { key: "Enter", repeat: true })).toBe(false);
    fireEvent.keyUp(window, { key: "Enter" });
  });
});
