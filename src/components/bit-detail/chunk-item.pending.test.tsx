import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { ENTER_SEQUENCE, pressEnter } from "@/lib/locale/ime-test-utils";
import { ChunkItem } from "./chunk-item";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("ChunkItem delete (group 3)", () => {
  it("is busy at once, shows the loader after 300 ms and ignores a second press", async () => {
    vi.useFakeTimers();
    let release!: () => void;
    const onDelete = vi.fn(() => new Promise<void>((resolve) => {
      release = resolve;
    }));
    const chunk = { ...baseEntities.chunk, id: "c1", title: "Step one" };
    render(
      <ChunkItem
        chunk={chunk as never}
        isDraggable={false}
        onDelete={onDelete}
        onEdit={vi.fn()}
        onToggle={vi.fn()}
        showConnector={false}
      />,
    );
    const button = screen.getByRole("button", { name: /Delete "Step one"/ });

    await act(async () => {
      fireEvent.click(button);
    });
    expect(button).toHaveAttribute("aria-busy", "true");
    // Not `disabled`, which would drop the focus.
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(within(button).queryByRole("img")).not.toBeInTheDocument();

    fireEvent.click(button);
    expect(onDelete).toHaveBeenCalledTimes(1);

    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(within(button).getByRole("img", { name: "Deleting…" })).toBeInTheDocument();

    await act(async () => {
      release();
    });
    expect(button).not.toHaveAttribute("aria-disabled");
  });
});

describe("ChunkItem composition guard", () => {
  it("Step title edit: Enter during IME composition does nothing; the Enter after composition acts once", async () => {
    const onEdit = vi.fn(async () => true);
    const chunk = { ...baseEntities.chunk, id: "c1", title: "Step one" };
    render(
      <ChunkItem
        chunk={chunk as never}
        isDraggable={false}
        onDelete={vi.fn()}
        onEdit={onEdit}
        onToggle={vi.fn()}
        showConnector={false}
      />,
    );
    fireEvent.click(screen.getByText("Step one"));
    const field = screen.getByDisplayValue("Step one");
    fireEvent.change(field, { target: { value: "Renamed" } });
    field.focus();
    expect(field).toHaveFocus();

    for (const kind of ENTER_SEQUENCE) {
      await act(async () => {
        pressEnter(field, kind);
      });
      if (kind === "plain") {
        expect(onEdit).toHaveBeenCalledTimes(1);
        expect(onEdit).toHaveBeenCalledWith("c1", "Renamed");
      } else {
        expect(field).toHaveFocus();
        expect(onEdit).not.toHaveBeenCalled();
      }
    }
  });
});

it("leaves a step's title alone when nothing was typed, though it has changed since", () => {
  const onEdit = vi.fn(async () => true);
  const chunk = { ...baseEntities.chunk, id: "c1", title: "Step one" };
  const item = (title: string) => (
    <ChunkItem chunk={{ ...chunk, title } as never} isDraggable={false} onDelete={vi.fn()} onEdit={onEdit} onToggle={vi.fn()} showConnector={false} />
  );
  const { rerender } = render(item("Step one"));
  fireEvent.click(screen.getByText("Step one"));
  rerender(item("Newer"));
  fireEvent.blur(screen.getByDisplayValue("Newer"));
  expect(onEdit).not.toHaveBeenCalled();
});

it("keeps what was typed in a step's title when its save is refused", async () => {
  const onEdit = vi.fn(async () => false);
  render(
    <ChunkItem chunk={{ ...baseEntities.chunk, id: "c1", title: "Step one" } as never} isDraggable={false} onDelete={vi.fn()} onEdit={onEdit} onToggle={vi.fn()} showConnector={false} />,
  );
  fireEvent.click(screen.getByText("Step one"));
  const field = screen.getByDisplayValue("Step one");
  fireEvent.change(field, { target: { value: "Typed" } });
  await act(async () => void fireEvent.blur(field));
  expect(screen.getByDisplayValue("Typed")).toBeInTheDocument();
  await act(async () => void fireEvent.blur(screen.getByDisplayValue("Typed")));
  expect(onEdit).toHaveBeenCalledTimes(2);
});

it("loses no step title that was typed or left again while an earlier save was on its way", async () => {
  const answers: ((kept: boolean) => void)[] = [];
  const onEdit = vi.fn(() => new Promise<boolean>((resolve) => answers.push(resolve)));
  const item = (title: string) => (
    <ChunkItem chunk={{ ...baseEntities.chunk, id: "c1", title } as never} isDraggable={false} onDelete={vi.fn()} onEdit={onEdit} onToggle={vi.fn()} showConnector={false} />
  );
  const { rerender } = render(item("Step one"));
  fireEvent.click(screen.getByText("Step one"));
  const field = screen.getByDisplayValue("Step one");
  fireEvent.change(field, { target: { value: "Typed" } });
  fireEvent.blur(field);
  rerender(item("Typed"));
  fireEvent.blur(field);
  expect(onEdit).toHaveBeenCalledOnce();
  expect(screen.getByDisplayValue("Typed")).toBeInTheDocument();

  fireEvent.change(field, { target: { value: "Newer" } });
  fireEvent.blur(field);
  await act(async () => answers[0](true));
  expect(screen.getByDisplayValue("Newer")).toBeInTheDocument();
  fireEvent.change(field, { target: { value: "Newer " } });
  fireEvent.blur(field);
  expect(onEdit).toHaveBeenCalledTimes(2);
  await act(async () => answers[1](true));
  expect(onEdit).toHaveBeenLastCalledWith("c1", "Newer");
  expect(screen.queryByDisplayValue("Newer")).toBeNull();
});

it("does not close a step's title under the user, who has only typed a space so far", async () => {
  let answer!: (kept: boolean) => void;
  render(
    <ChunkItem chunk={{ ...baseEntities.chunk, id: "c1", title: "Step one" } as never} isDraggable={false} onDelete={vi.fn()} onEdit={() => new Promise<boolean>((resolve) => (answer = resolve))} onToggle={vi.fn()} showConnector={false} />,
  );
  fireEvent.click(screen.getByText("Step one"));
  const field = screen.getByDisplayValue("Step one");
  fireEvent.change(field, { target: { value: "Typed" } });
  fireEvent.blur(field);
  fireEvent.change(field, { target: { value: "Typed " } });
  await act(async () => answer(true));
  expect(field).toBeInTheDocument();
});
