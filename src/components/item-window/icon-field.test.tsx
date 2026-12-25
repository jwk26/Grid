import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { pickCopy } from "@/lib/copy/resource";
import { IconField } from "./icon-field";

const onChoose = vi.fn();
const button = () => screen.getByRole("button", { name: /^아이콘: / });
beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  render(
    <RedrawnScreen>
      <IconField color={null} copy={pickCopy(ITEM_WINDOW_COPY, "ko")} language="ko" readOnly={false} onChoose={onChoose} value="Cells" />
    </RedrawnScreen>,
  );
});
afterEach(() => { cleanup(); onChoose.mockClear(); vi.unstubAllGlobals(); });

it("names the icon, chooses with a press, closes and has the focus again, though a click gave it none", async () => {
  expect(button()).toHaveAccessibleName("아이콘: 기본");
  fireEvent.click(button());
  fireEvent.click(await screen.findByRole("radio", { name: "새싹" }));
  expect(onChoose).toHaveBeenCalledExactlyOnceWith("Sprout");
  await waitFor(() => expect(screen.queryByRole("radio")).toBeNull());
  await waitFor(() => expect(button()).toHaveFocus());
});

it("lets the key that chose do nothing on the button while it is held", async () => {
  fireEvent.click(button());
  const cell = await screen.findByRole("radio", { name: "새싹" });
  cell.focus();
  fireEvent.keyDown(cell, { key: "Enter" });
  fireEvent.click(cell);
  await waitFor(() => expect(button()).toHaveFocus());
  expect(fireEvent.keyDown(button(), { key: "Enter", repeat: true })).toBe(false);
});

it("leaves the focus on the field that was pressed to close it", async () => {
  const field = document.body.appendChild(document.createElement("input"));
  fireEvent.click(button());
  await screen.findByRole("radio", { name: "새싹" });
  await new Promise((done) => setTimeout(done, 0));
  fireEvent.pointerDown(field);
  act(() => field.focus());
  await waitFor(() => expect(screen.queryByRole("radio")).toBeNull());
  await new Promise((done) => setTimeout(done, 20));
  expect(field).toHaveFocus();
  field.remove();
});

it("closes on Esc and changes nothing", async () => {
  fireEvent.click(button());
  fireEvent.keyDown(await screen.findByRole("radio", { name: "새싹" }), { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("radio")).toBeNull());
  expect(onChoose).not.toHaveBeenCalled();
});
