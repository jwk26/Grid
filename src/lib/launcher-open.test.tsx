import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useEscapeLayer } from "@/hooks/use-escape-layers";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { openLauncher, passLauncherOpener } from "@/lib/launcher-open";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";

vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });

const isOpen = () => useQuickCaptureStore.getState().activeOverlay === "launcher";
const opener = () => useQuickCaptureStore.getState().launcher.opener;
const settle = () => new Promise((done) => setTimeout(done, 30));

beforeEach(() => {
  useQuickCaptureStore.setState({ activeOverlay: null, launcher: { opening: 0, opener: null } });
  useToastAnchorStore.getState().reset();
});
afterEach(cleanup);

describe("openLauncher", () => {
  it("opens at once and remembers what has the focus, or that nothing has", () => {
    render(<button type="button">card</button>);
    openLauncher();
    expect([isOpen(), opener()]).toEqual([true, null]);
    useQuickCaptureStore.getState().closeAll();
    screen.getByText("card").focus();
    openLauncher();
    expect(opener()).toBe(screen.getByText("card"));
    const { opening } = useQuickCaptureStore.getState().launcher;
    openLauncher();
    expect(useQuickCaptureStore.getState().launcher.opening).toBe(opening);
  });

  it.each([
    ["a dialog", <Dialog key="a" open><DialogContent aria-describedby={undefined}><DialogTitle>Edit</DialogTitle></DialogContent></Dialog>],
    ["a question", <div key="b" role="alertdialog" />],
    ["the idea window", <div key="c" aria-modal="true" role="dialog" />],
    ["a popover inside a dialog", <div key="d" role="dialog"><Popover defaultOpen><PopoverTrigger>date</PopoverTrigger><PopoverContent /></Popover></div>],
  ])("does nothing over %s", async (_name, layer) => {
    render(layer);
    openLauncher();
    await settle();
    expect(isOpen()).toBe(false);
  });

  it("opens over a task window and over a dialog that has closed", () => {
    render(<><div data-app-role="task-window" role="dialog" /><div data-state="closed"><div role="dialog" /></div></>);
    openLauncher();
    expect(isOpen()).toBe(true);
  });

  it("does nothing while a card, or a row that registers its drag, is dragged", () => {
    useToastAnchorStore.getState().setDragActive(true);
    openLauncher();
    expect(isOpen()).toBe(false);
    useToastAnchorStore.getState().setDragActive(false);
    function Dragged({ kind }: { kind: "triage-drag" | "step-drag" }) {
      useEscapeLayer(true, kind);
      return null;
    }
    for (const kind of ["triage-drag", "step-drag"] as const) {
      const { unmount } = render(<Dragged kind={kind} />);
      openLauncher();
      expect(isOpen()).toBe(false);
      unmount();
    }
    openLauncher();
    expect(isOpen()).toBe(true);
  });

  it("closes an open menu first, then remembers what opened it", async () => {
    render(<DropdownMenu><DropdownMenuTrigger>more</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Open</DropdownMenuItem></DropdownMenuContent></DropdownMenu>);
    fireEvent.keyDown(screen.getByText("more"), { key: "Enter" });
    expect(screen.getByRole("menu")).toBeInTheDocument();
    openLauncher();
    expect(isOpen()).toBe(false);
    await waitFor(() => expect(isOpen()).toBe(true));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(opener()).toBe(screen.getByText("more"));
  });

  it("closes popovers one after the other, the inner one first, and asks once for two presses", async () => {
    render(
      <Popover>
        <PopoverTrigger>deadline</PopoverTrigger>
        <PopoverContent><Popover><PopoverTrigger>date</PopoverTrigger><PopoverContent>days</PopoverContent></Popover></PopoverContent>
      </Popover>,
    );
    screen.getByText("deadline").focus();
    fireEvent.click(screen.getByText("deadline"));
    fireEvent.click(screen.getByText("date"));
    expect(screen.getByText("days")).toBeInTheDocument();
    openLauncher();
    openLauncher();
    await waitFor(() => expect(isOpen()).toBe(true));
    expect(useQuickCaptureStore.getState().launcher.opening).toBeGreaterThan(0);
    expect(screen.queryByText("date")).not.toBeInTheDocument();
    expect(opener()).toBe(screen.getByText("deadline"));
  });

  it("closes the popover under a balloon, which takes the first key", async () => {
    render(
      <>
        <Popover><PopoverTrigger>more</PopoverTrigger><PopoverContent>rows</PopoverContent></Popover>
        <TooltipProvider><Tooltip><TooltipTrigger>trash</TooltipTrigger><TooltipContent>name</TooltipContent></Tooltip></TooltipProvider>
      </>,
    );
    fireEvent.click(screen.getByText("more"));
    fireEvent.pointerMove(screen.getByText("trash"), { pointerType: "mouse" });
    await waitFor(() => expect(screen.getByRole("tooltip")).toBeInTheDocument());
    openLauncher();
    await waitFor(() => expect(isOpen()).toBe(true));
    expect(screen.queryByText("rows")).not.toBeInTheDocument();
  });

  it("does not open while a layer stays, and can be asked again", async () => {
    render(<Popover open><PopoverTrigger>pinned</PopoverTrigger><PopoverContent /></Popover>);
    openLauncher();
    await new Promise((done) => setTimeout(done, 750));
    expect(isOpen()).toBe(false);
    cleanup();
    openLauncher();
    expect(isOpen()).toBe(true);
  });

  it("takes another element to give the focus to, while it is open", () => {
    render(<button type="button">Edit</button>);
    expect(passLauncherOpener(screen.getByText("Edit"))).toBe(false);
    openLauncher();
    expect(passLauncherOpener(null)).toBe(true);
    expect(opener()).toBeNull();
    expect(passLauncherOpener(screen.getByText("Edit"))).toBe(true);
    expect(opener()).toBe(screen.getByText("Edit"));
    expect(isOpen()).toBe(true);
  });

  it("keeps what had the focus while it is there, unless it is in the part that is replaced", () => {
    render(<><input aria-label="search" /><input aria-label="title" /><button type="button">Check again</button></>);
    screen.getByLabelText("search").focus();
    openLauncher();
    passLauncherOpener(screen.getByText("Check again"), screen.getByLabelText("title"));
    expect(opener()).toBe(screen.getByLabelText("search"));
    useQuickCaptureStore.setState({ launcher: { opening: 1, opener: screen.getByLabelText("title") } });
    passLauncherOpener(screen.getByText("Check again"), screen.getByLabelText("title"));
    expect(opener()).toBe(screen.getByText("Check again"));
  });

  it("keeps another element for the create window beside its request, which stays the same one", () => {
    const { rerender } = render(<><button key="a" type="button">plus</button><button key="b" type="button">row</button></>);
    const store = useQuickCaptureStore.getState();
    store.openCreateDialog({ kind: "node", grid: { id: null, level: 0 } }, screen.getByText("plus"));
    const request = useQuickCaptureStore.getState().createDialog;
    expect(passLauncherOpener(screen.getByText("row"))).toBe(true);
    expect(useQuickCaptureStore.getState().createOpener).toBe(screen.getByText("plus"));
    rerender(<><button key="b" type="button">row</button></>);
    passLauncherOpener(screen.getByText("row"));
    expect(useQuickCaptureStore.getState().createOpener).toBe(screen.getByText("row"));
    expect(useQuickCaptureStore.getState().createDialog).toBe(request);
    store.closeCreateDialog();
    expect(passLauncherOpener(screen.getByText("row"))).toBe(false);
  });
});
