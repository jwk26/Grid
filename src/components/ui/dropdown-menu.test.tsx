import "@testing-library/jest-dom/vitest";
import { cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";

afterEach(cleanup);

// Fixed `data-*` slots of the menu part (DESIGN_TOKENS Visual Stage Contract "Fixed `data-*` slots";
// Task 282). The look lives in `src/app/parts.css`, keyed by these slots.

function Menu({ children }: { children: React.ReactNode }) {
  return (
    <DropdownMenu open modal={false}>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent>{children}</DropdownMenuContent>
    </DropdownMenu>
  );
}

describe("Menu slots", () => {
  it("draws the content as the menu surface", () => {
    render(
      <Menu>
        <DropdownMenuItem>Open</DropdownMenuItem>
      </Menu>,
    );
    expect(screen.getByRole("menu")).toHaveAttribute("data-surface", "menu");
  });

  it("marks each item as an item part with no variant", () => {
    render(
      <Menu>
        <DropdownMenuItem>Edit</DropdownMenuItem>
      </Menu>,
    );
    const item = screen.getByRole("menuitem", { name: "Edit" });
    expect(item).toHaveAttribute("data-part", "item");
    expect(item).not.toHaveAttribute("data-variant");
  });

  it("marks a danger item with data-variant=danger", () => {
    render(
      <Menu>
        <DropdownMenuItem variant="danger">Move to Trash</DropdownMenuItem>
      </Menu>,
    );
    expect(screen.getByRole("menuitem", { name: "Move to Trash" })).toHaveAttribute("data-variant", "danger");
  });

  it("marks a disabled item with data-disabled", () => {
    render(
      <Menu>
        <DropdownMenuItem disabled>Archive</DropdownMenuItem>
      </Menu>,
    );
    expect(screen.getByRole("menuitem", { name: "Archive" })).toHaveAttribute("data-disabled");
  });

  it("dims an item, shows its reason part and keeps it focusable but inert", () => {
    const onSelect = vi.fn();
    const onClick = vi.fn();
    render(
      <Menu>
        <DropdownMenuItem dim reason="Already at the deepest level" onSelect={onSelect} onClick={onClick}>
          Turn into project
        </DropdownMenuItem>
      </Menu>,
    );
    const item = screen.getByRole("menuitem", { name: "Turn into project" });
    expect(item).toHaveAccessibleDescription("Already at the deepest level");
    expect(item).toHaveAttribute("data-dim", "");
    expect(item).toHaveAttribute("aria-disabled", "true");
    expect(item).not.toHaveAttribute("data-disabled");
    const reason = item.querySelector('[data-part="reason"]');
    expect(reason).toHaveTextContent("Already at the deepest level");

    fireEvent.click(item);
    fireEvent.keyDown(item, { key: "Enter" });
    expect(onSelect).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });

  it("runs an item that is not dim", () => {
    const onSelect = vi.fn();
    const onClick = vi.fn();
    render(
      <Menu>
        <DropdownMenuItem onSelect={onSelect} onClick={onClick}>
          Edit
        </DropdownMenuItem>
      </Menu>,
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("shows a reason without dimming only when asked", () => {
    render(
      <Menu>
        <DropdownMenuItem>Edit</DropdownMenuItem>
      </Menu>,
    );
    const item = screen.getByRole("menuitem", { name: "Edit" });
    expect(item).not.toHaveAttribute("data-dim");
    expect(item.querySelector('[data-part="reason"]')).toBeNull();
  });

  it("passes forced catalog states through", () => {
    render(
      <Menu>
        <DropdownMenuItem data-hot="">Edit</DropdownMenuItem>
      </Menu>,
    );
    expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveAttribute("data-hot", "");
  });

  it("tells the pointer's row from the keyboard's, whichever moved last", () => {
    render(
      <Menu>
        <DropdownMenuItem>Edit</DropdownMenuItem>
      </Menu>,
    );
    const menu = screen.getByRole("menu");
    const move = (x: number) => {
      const event = createEvent.pointerMove(screen.getByRole("menuitem"));
      Object.defineProperties(event, { movementX: { value: x }, movementY: { value: 0 } });
      fireEvent(screen.getByRole("menuitem"), event);
    };
    // A menu that opens under a still pointer.
    move(0);
    expect(menu).not.toHaveAttribute("data-pointing");
    move(4);
    expect(menu).toHaveAttribute("data-pointing");
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(menu).not.toHaveAttribute("data-pointing");
  });

  it("keeps the separator a separator", () => {
    render(
      <Menu>
        <DropdownMenuItem>Edit</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>Archive</DropdownMenuItem>
      </Menu>,
    );
    expect(screen.getByRole("separator")).toHaveAttribute("data-slot", "dropdown-menu-separator");
  });
});
