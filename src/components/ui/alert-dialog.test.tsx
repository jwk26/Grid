import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "./alert-dialog";

afterEach(cleanup);

type ContentProps = React.ComponentProps<typeof AlertDialogContent>;

function renderAlert(props: Partial<ContentProps> = {}) {
  render(
    <AlertDialog open>
      <AlertDialogContent {...props}>
        <AlertDialogTitle>Title</AlertDialogTitle>
        <AlertDialogDescription>Body</AlertDialogDescription>
        <AlertDialogCancel disabled>Cancel</AlertDialogCancel>
        <AlertDialogAction variant="danger" aria-busy>
          Delete
        </AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>,
  );
  return {
    content: screen.getByRole("alertdialog"),
    overlay: document.querySelector('[data-slot="alert-dialog-overlay"]'),
  };
}

describe("AlertDialog slots (Task 281)", () => {
  it("is an alert surface with the caution tone by default and no look classes", () => {
    const { content } = renderAlert();
    expect(content).toHaveAttribute("data-surface", "alert");
    expect(content).toHaveAttribute("data-tone", "caution");
    expect(content).not.toHaveAttribute("data-kind");
    expect(content.className).not.toMatch(/\bbg-background\b|\brounded-lg\b|\bshadow-lg\b|\bp-6\b/);
    expect(screen.getByText("Title")).toHaveAttribute("data-part", "title");
  });

  it.each(["stop", "caution", "note"] as const)("carries data-tone=%s", (tone) => {
    expect(renderAlert({ tone }).content).toHaveAttribute("data-tone", tone);
  });

  it("can be a dialog surface with a kind and no tone (the account dialog's account step)", () => {
    const { content } = renderAlert({ surface: "dialog", kind: "account", tone: "stop" });
    expect(content).toHaveAttribute("data-surface", "dialog");
    expect(content).toHaveAttribute("data-kind", "account");
    expect(content).not.toHaveAttribute("data-tone");
  });

  it("puts the alert veil behind an alert and the window veil behind a dialog surface", () => {
    expect(renderAlert().overlay?.className).toContain("--alert-veil-bg");
    cleanup();
    expect(renderAlert({ surface: "dialog" }).overlay?.className).toContain("--veil-bg");
  });

  it("appends overlayClassName to the overlay only", () => {
    const { content, overlay } = renderAlert({ overlayClassName: "scratch-trash-overlay" });
    expect(overlay).toHaveClass("scratch-trash-overlay", "fixed", "inset-0");
    expect(content).not.toHaveClass("scratch-trash-overlay");
  });

  it("gives its action and cancel buttons their state slots", () => {
    renderAlert();
    const cancel = screen.getByRole("button", { name: "Cancel" });
    const action = screen.getByRole("button", { name: "Delete" });
    expect(cancel).toHaveAttribute("data-variant", "normal");
    expect(cancel).toHaveAttribute("data-disabled", "");
    expect(action).toHaveAttribute("data-variant", "danger");
    expect(action).toHaveAttribute("data-busy", "");
  });
});
