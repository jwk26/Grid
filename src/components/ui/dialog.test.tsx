import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { useLocaleStore } from "@/stores/locale-store";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./dialog";

afterEach(() => {
  cleanup();
  useLocaleStore.setState({ language: "ko" });
});

// Fixed slots of the dialog part (DESIGN_TOKENS Visual Stage Contract; Task 281).

function renderDialog(props: { kind?: "create" | "account"; showCloseButton?: boolean } = {}) {
  render(
    <Dialog open>
      <DialogContent {...props}>
        <DialogTitle>Title</DialogTitle>
        <DialogDescription>Body</DialogDescription>
      </DialogContent>
    </Dialog>,
  );
  return screen.getByRole("dialog");
}

describe("Dialog slots", () => {
  it("is a dialog surface with a title part and no look classes", () => {
    const dialog = renderDialog();
    expect(dialog).toHaveAttribute("data-surface", "dialog");
    expect(dialog).not.toHaveAttribute("data-kind");
    expect(dialog.className).not.toMatch(/\bbg-background\b|\brounded-lg\b|\bshadow-lg\b|\bp-6\b|\bborder\b/);
    expect(screen.getByText("Title")).toHaveAttribute("data-part", "title");
  });

  it.each(["create", "account"] as const)("carries data-kind=%s", (kind) => {
    expect(renderDialog({ kind })).toHaveAttribute("data-kind", kind);
  });

  it("puts the veil behind it as a token-read overlay", () => {
    renderDialog();
    const overlay = document.querySelector('[data-slot="dialog-overlay"]');
    expect(overlay?.className).toContain("--veil-bg");
    expect(overlay?.className).not.toContain("bg-black/50");
  });

  it("names its close part Close outside a redrawn screen (today's screens stay English)", () => {
    renderDialog();
    const close = screen.getByRole("button", { name: "Close" });
    expect(close).toHaveAttribute("data-part", "close");
  });

  it("names its close part in the device language inside a redrawn screen", () => {
    render(
      <RedrawnScreen>
        <Dialog open>
          <DialogContent>
            <DialogTitle>Title</DialogTitle>
          </DialogContent>
        </Dialog>
      </RedrawnScreen>,
    );
    expect(screen.getByRole("button", { name: "닫기" })).toHaveAttribute("data-part", "close");
  });

  it("leaves the close part out when asked", () => {
    renderDialog({ showCloseButton: false });
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });
});
