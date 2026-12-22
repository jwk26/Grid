import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/(grid)/page";
import { NodeGridBody } from "@/components/layout/node-grid-body";

// Task 286: the edit-mode X of both Grid pages goes to the one owner, with no dialog between.

const moveToTrash = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock("@/hooks/use-grid-actions", () => ({ useGridActions: () => ({ moveToTrash }) }));
vi.mock("@/components/layout/add-flow-context", () => ({ useAddFlow: () => ({ openAddAtCell: vi.fn() }) }));
vi.mock("@/components/grid/onboarding-hints", () => ({ OnboardingHints: () => null }));
vi.mock("@/components/grid/edit-node-dialog", () => ({ EditNodeDialog: () => null }));
vi.mock("@/components/grid/grid-view", () => ({
  GridView: ({ onDelete }: { onDelete?: (item: { id: string; type: "node" }) => void }) => (
    <button onClick={() => onDelete?.({ id: "n1", type: "node" })} type="button">
      X
    </button>
  ),
}));

afterEach(() => {
  cleanup();
  moveToTrash.mockClear();
});

describe("the edit-mode X", () => {
  it.each([
    ["Home", <HomePage key="home" />],
    ["a Node's Grid", <NodeGridBody key="node" node={undefined} nodeId="p" />],
  ])("on %s moves the card to Trash at once", (_name, page) => {
    render(page);
    fireEvent.click(screen.getByRole("button", { name: "X" }));
    expect(moveToTrash).toHaveBeenCalledWith({ id: "n1", type: "node" });
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });
});
