import "@testing-library/jest-dom/vitest";
import { DndContext, useDraggable, useSensor, useSensors } from "@dnd-kit/core";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { GridKeyboardSensor } from "./dnd-sensors";

const onDragEnd = vi.fn();
const onDragCancel = vi.fn();

function Card() {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: "card" });
  return <div ref={setNodeRef} {...attributes} {...listeners} data-lifted={isDragging} data-testid="card" />;
}

function Page() {
  const sensors = useSensors(useSensor(GridKeyboardSensor));
  return (
    <DndContext onDragCancel={onDragCancel} onDragEnd={onDragEnd} sensors={sensors}>
      <Card />
      <input />
    </DndContext>
  );
}

const lift = async () => {
  render(<Page />);
  fireEvent.keyDown(screen.getByTestId("card"), { key: " ", code: "Space" });
  // The library listens for the drag's keys from the next task on.
  await act(() => new Promise((resolve) => setTimeout(resolve, 5)));
  expect(screen.getByTestId("card")).toHaveAttribute("data-lifted", "true");
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it.each(["pointerdown", "popstate"])("ends a drag by keyboard with no drop when the user goes on otherwise: %s", async (type) => {
  await lift();
  const event = new Event(type, { bubbles: true, cancelable: true });
  act(() => void (type === "popstate" ? window : screen.getByRole("textbox")).dispatchEvent(event));
  expect(screen.getByTestId("card")).toHaveAttribute("data-lifted", "false");
  expect(onDragCancel).toHaveBeenCalledOnce();
  // The press itself goes on, and the keys typed next are the field's.
  expect(event.defaultPrevented).toBe(false);
  expect(fireEvent.keyDown(screen.getByRole("textbox"), { key: " ", code: "Space" })).toBe(true);
  expect(onDragEnd).not.toHaveBeenCalled();
});

it("ends when the focus leaves the lifted card, so its keys are no longer the drag's", async () => {
  await lift();
  act(() => screen.getByTestId("card").focus());
  expect(screen.getByTestId("card")).toHaveAttribute("data-lifted", "true");
  act(() => screen.getByRole("textbox").focus());
  expect(onDragCancel).toHaveBeenCalledOnce();
  expect(onDragEnd).not.toHaveBeenCalled();
});

it("still drops with Space and cancels with Esc", async () => {
  await lift();
  fireEvent.keyDown(screen.getByTestId("card"), { key: " ", code: "Space" });
  expect(onDragEnd).toHaveBeenCalledOnce();
  // The drag is over: what follows is not its cancel.
  act(() => void fireEvent.pointerDown(document.body));
  expect(onDragCancel).not.toHaveBeenCalled();
  cleanup();
  await lift();
  fireEvent.keyDown(screen.getByTestId("card"), { key: "Escape", code: "Escape" });
  expect(onDragCancel).toHaveBeenCalledOnce();
});
