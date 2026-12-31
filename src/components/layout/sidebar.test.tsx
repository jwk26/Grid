import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { REAL_RAIL_MARKS, registerForcedRailMarks } from "@/lib/forced-rail-marks";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Node, UrgencyLevel } from "@/types";
import { useLocaleStore } from "@/stores/locale-store";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";

// The names in English here; both languages are in sidebar-names.test.tsx.
useLocaleStore.setState({ language: "en" });

const pushMock = vi.hoisted(() => vi.fn());
const usePathnameMock = vi.hoisted(() => vi.fn());
const openLauncherMock = vi.hoisted(() => vi.fn());
const setColorThemeMock = vi.hoisted(() => vi.fn());
const useInboxMock = vi.hoisted(() => vi.fn());
const urgencyMock = vi.hoisted(() => ({ level: null as UrgencyLevel }));
const departureState = vi.hoisted(() => ({
  cancelWaiting: vi.fn(),
  focus: vi.fn(),
  destination: null as null | {
    focus?: () => void;
    id: string;
    kind: "route";
    perform: () => void;
  },
  requestDeparture: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: usePathnameMock,
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: pushMock }),
}));

vi.mock("@/hooks/use-triage-departure", () => ({
  captureTriageRouteFocus: vi.fn(() => departureState.focus),
  cancelWaitingTriageDeparture: departureState.cancelWaiting,
  requestActiveTriageDeparture: departureState.requestDeparture,
  useTriageRouteFocusHandoff: vi.fn(),
}));

vi.mock("motion/react", async () => {
  const React = await import("react");

  const MotionButton = React.forwardRef<
    HTMLButtonElement,
    ComponentProps<"button"> & {
      animate?: unknown;
      initial?: unknown;
      transition?: unknown;
    }
  >(function MotionButton({ animate, initial, transition, ...props }, ref) {
    return (
      <button
        ref={ref}
        data-motion-animate={JSON.stringify(animate)}
        data-motion-initial={JSON.stringify(initial)}
        data-motion-transition={JSON.stringify(transition)}
        {...props}
      />
    );
  });

  const MotionSpan = React.forwardRef<
    HTMLSpanElement,
    ComponentProps<"span"> & {
      animate?: unknown;
      initial?: unknown;
      layout?: unknown;
      layoutId?: string;
      transition?: unknown;
    }
  >(function MotionSpan({ animate, initial, layout, layoutId, transition, ...props }, ref) {
    return (
      <span
        ref={ref}
        data-motion-layout={JSON.stringify(layout)}
        data-layout-id={layoutId}
        data-motion-animate={JSON.stringify(animate)}
        data-motion-initial={JSON.stringify(initial)}
        data-motion-transition={JSON.stringify(transition)}
        {...props}
      />
    );
  });

  return {
    motion: {
      button: MotionButton,
      span: MotionSpan,
    },
    useReducedMotion: () => false,
  };
});

vi.mock("@/components/layout/theme-toggle", () => ({
  ThemeToggle: ({ className }: { className?: string }) => (
    <button className={className} type="button">
      Dark switch
    </button>
  ),
}));

vi.mock("@/components/ui/popover", async () => {
  const React = await import("react");

  const PopoverContext = React.createContext<{
    onOpenChange: (open: boolean) => void;
    open: boolean;
  } | null>(null);

  function Popover({
    children,
    open = false,
    onOpenChange = () => {},
  }: {
    children: React.ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
  }) {
    return (
      <PopoverContext.Provider value={{ open, onOpenChange }}>
        {children}
      </PopoverContext.Provider>
    );
  }

  function PopoverTrigger({
    children,
  }: {
    children: React.ReactElement<{ onClick?: (event: React.MouseEvent) => void }>;
  }) {
    const context = React.useContext(PopoverContext);

    if (!context) {
      return children;
    }

    return React.cloneElement(children, {
      onClick: (event: React.MouseEvent) => {
        children.props.onClick?.(event);
        context.onOpenChange(!context.open);
      },
    });
  }

  function PopoverContent(props: React.ComponentProps<"div">) {
    const context = React.useContext(PopoverContext);

    if (!context?.open) {
      return null;
    }

    return <div {...props} />;
  }

  return { Popover, PopoverContent, PopoverTrigger };
});

vi.mock("@/components/ui/tooltip", () => ({
  Tooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  TooltipProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@/hooks/use-global-urgency", () => ({
  useGlobalUrgency: () => urgencyMock.level,
}));

vi.mock("@/hooks/use-inbox", () => ({
  useInbox: useInboxMock,
}));

vi.mock("@/lib/launcher-open", () => ({ openLauncher: openLauncherMock }));

vi.mock("@/stores/color-theme-store", () => ({
  useColorThemeStore: (
    selector: (state: { colorTheme: string; setColorTheme: typeof setColorThemeMock }) => unknown,
  ) => selector({ colorTheme: "griddo", setColorTheme: setColorThemeMock }),
  useAppliedColorTheme: () => "griddo",
}));

const { Sidebar } = await import("@/components/layout/sidebar");

function createNode(overrides: Partial<Node> = {}): Node {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    title: overrides.title ?? "Node",
    color: overrides.color ?? "hsl(221, 83%, 53%)",
    icon: overrides.icon ?? "Folder",
    deadline: overrides.deadline ?? null,
    deadlineAllDay: overrides.deadlineAllDay ?? false,
    mtime: overrides.mtime ?? 1,
    createdAt: overrides.createdAt ?? 1,
    parentId: overrides.parentId ?? null,
    level: overrides.level ?? 0,
    x: overrides.x ?? 0,
    y: overrides.y ?? 0,
    deletedAt: overrides.deletedAt ?? null,
    archivedAt: overrides.archivedAt ?? null,
    systemRole: overrides.systemRole ?? null,
    hiddenFromGrid: overrides.hiddenFromGrid ?? false,
    version: overrides.version ?? 1,
    pastDeadlineDismissed: overrides.pastDeadlineDismissed ?? false,
    favoriteOrder: null,
  };
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

beforeEach(() => {
  usePathnameMock.mockReturnValue("/");
  useInboxMock.mockReturnValue({
    inboxNodeId: undefined,
    createScratchBit: vi.fn(),
    scratchCount: 0,
    systemNodes: [],
  });
  departureState.destination = null;
  departureState.requestDeparture.mockReset();
  departureState.requestDeparture.mockImplementation((destination) => {
    departureState.destination = destination;
    destination.perform();
    return "performed";
  });
});

describe("Sidebar", () => {
  it.each([
    [null, "Calendar", undefined],
    ["near", "Calendar, a deadline is near", ""],
    ["soon", "Calendar, a deadline is near", ""],
    ["overdue", "Calendar, a deadline has passed", "!"],
  ] as const)("draws the Calendar's mark at %s and says it in its name", (level, name, text) => {
    urgencyMock.level = level;
    render(<Sidebar />);
    urgencyMock.level = null;
    const mark = screen.getByRole("button", { name }).querySelector("[data-part=signal]");
    expect(mark?.textContent).toBe(text);
    if (level !== null) expect(mark).toHaveAttribute("data-urgency", level);
  });

  it("shows a home button and calendar creation chooser on calendar routes", () => {
    usePathnameMock.mockReturnValue("/calendar/weekly");

    render(<Sidebar />);

    fireEvent.click(screen.getByRole("button", { name: "Home" }));
    expect(pushMock).toHaveBeenCalledWith("/");

    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByRole("button", { name: "Node" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bit" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Node" }));

    expect(screen.queryByRole("button", { name: "Node" })).not.toBeInTheDocument();
  });

  it("gives up a way out that waits, when the page on screen is pressed", () => {
    usePathnameMock.mockReturnValue("/");
    render(<Sidebar />);
    fireEvent.click(screen.getByRole("button", { name: "Home" }));
    expect(departureState.cancelWaiting).toHaveBeenCalledOnce();
    expect(departureState.requestDeparture).not.toHaveBeenCalled();
  });

  it("marks Home as the current page only on L0", () => {
    usePathnameMock.mockReturnValue("/");
    const { unmount } = render(<Sidebar />);
    expect(screen.getByRole("button", { name: "Home" })).toHaveAttribute("aria-current", "page");
    unmount();

    usePathnameMock.mockReturnValue("/trash");
    render(<Sidebar />);
    expect(screen.getByRole("button", { name: "Home" })).not.toHaveAttribute("aria-current");
  });

  it("shows Home button on system node routes and navigates to root on click", () => {
    const inbox = createNode({ id: "inbox-id", systemRole: "inbox" });
    usePathnameMock.mockReturnValue(`/grid/inbox-id`);
    useInboxMock.mockReturnValue({
      inboxNodeId: inbox.id,
      createScratchBit: vi.fn(),
      scratchCount: 0,
      systemNodes: [inbox],
    });

    render(<Sidebar />);

    expect(screen.getByRole("button", { name: "Home" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Home" }));
    expect(pushMock).toHaveBeenCalledWith("/");
  });

  it("captures an Inbox SPA route before calling the router", () => {
    const inbox = createNode({ id: "inbox-id", systemRole: "inbox" });
    usePathnameMock.mockReturnValue("/grid/inbox-id");
    useInboxMock.mockReturnValue({
      inboxNodeId: inbox.id,
      createScratchBit: vi.fn(),
      scratchCount: 0,
      systemNodes: [inbox],
    });
    departureState.requestDeparture.mockImplementation((destination) => {
      departureState.destination = destination;
      return "decision-required";
    });

    render(<Sidebar />);
    fireEvent.click(screen.getByRole("button", { name: "Home" }));

    expect(pushMock).not.toHaveBeenCalled();
    expect(departureState.destination).toMatchObject({
      id: "/",
      kind: "route",
    });
    expect(departureState.destination?.focus).toBe(departureState.focus);

    departureState.destination?.perform();
    expect(pushMock).toHaveBeenCalledOnce();
    expect(pushMock).toHaveBeenCalledWith("/");
  });

  it("sends Home on a standard grid route through the departure guard", () => {
    usePathnameMock.mockReturnValue("/grid/some-regular-node");

    render(<Sidebar />);
    fireEvent.click(screen.getByRole("button", { name: "Home" }));

    expect(departureState.destination).toMatchObject({ id: "/", kind: "route" });
    expect(pushMock).toHaveBeenCalledWith("/");
  });

  it("calls onNodeCreate and closes chooser when Node option is clicked", () => {
    usePathnameMock.mockReturnValue("/calendar/weekly");
    const onNodeCreate = vi.fn();

    render(<Sidebar onNodeCreate={onNodeCreate} />);

    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    fireEvent.click(screen.getByRole("button", { name: "Node" }));

    expect(onNodeCreate).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Node" })).not.toBeInTheDocument();
  });

  it("calls onBitCreate and closes chooser when Bit option is clicked", () => {
    usePathnameMock.mockReturnValue("/calendar/weekly");
    const onBitCreate = vi.fn();

    render(<Sidebar onBitCreate={onBitCreate} />);

    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    fireEvent.click(screen.getByRole("button", { name: "Bit" }));

    expect(onBitCreate).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Bit" })).not.toBeInTheDocument();
  });

  it("marks the grid add button active when requested", () => {
    render(<Sidebar isAddActive={true} onAddClick={vi.fn()} />);

    const add = screen.getByRole("button", { name: "Add" });
    expect(add).toHaveAttribute("data-pressed");
    expect(add).toHaveAttribute("aria-expanded", "true");
    // Open is not the page in view.
    expect(add).not.toHaveAttribute("aria-current");
  });

  it("closes chooser without error when Node clicked and onNodeCreate is absent", () => {
    usePathnameMock.mockReturnValue("/calendar/weekly");

    render(<Sidebar />);

    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    fireEvent.click(screen.getByRole("button", { name: "Node" }));

    expect(screen.queryByRole("button", { name: "Node" })).not.toBeInTheDocument();
  });

  it.each(["/", "/calendar/weekly"])("has no pencil button on %s", (pathname) => {
    usePathnameMock.mockReturnValue(pathname);
    render(<Sidebar />);
    expect(screen.queryByRole("button", { name: "Toggle edit mode" })).not.toBeInTheDocument();
  });

  it("disables the + with its reason on the wrapper while the unavailable Grid shows (ST30)", () => {
    const onAddClick = vi.fn();
    render(<Sidebar onAddClick={onAddClick} addDisabledReason="Adding restricted on this page" />);

    const add = screen.getByRole("button", { name: "Add" });

    expect(add).toBeDisabled();
    expect(add).toHaveAttribute("data-dim");
    expect(add).not.toHaveAttribute("title");
    expect(add.parentElement).toHaveAttribute("title", "Adding restricted on this page");

    fireEvent.click(add);
    expect(onAddClick).not.toHaveBeenCalled();
  });

  it("keeps the + enabled without a reason", () => {
    render(<Sidebar onAddClick={() => undefined} />);
    expect(screen.getByRole("button", { name: "Add" })).toBeEnabled();
  });

  it.each([["/", "a card of the Grid"], ["/calendar/weekly", "an item of the Calendar"]])("dims every entry on %s while %s is dragged, and changes none", (pathname) => {
    usePathnameMock.mockReturnValue(pathname);
    render(<Sidebar onAddClick={vi.fn()} />);
    const entries = () => [...document.querySelectorAll<HTMLElement>("[data-sidebar-key]")];
    const icons = () => entries().map((entry) => [entry.dataset.sidebarKey, entry.innerHTML]);
    const before = icons();
    // `gridCollisionDetection` finds the rail by this name.
    expect(entries()[0].closest('aside[data-part="sidebar"]')).not.toBeNull();
    expect(entries().filter((entry) => entry.hasAttribute("data-dim"))).toEqual([]);

    act(() => useToastAnchorStore.getState().setDragActive(true));
    expect(entries().filter((entry) => !entry.hasAttribute("data-dim"))).toEqual([]);
    expect(icons()).toEqual(before);

    act(() => useToastAnchorStore.getState().setDragActive(false));
    expect(entries().filter((entry) => entry.hasAttribute("data-dim"))).toEqual([]);
  });

  it("opens the launcher once under a held key, by the magnifier", () => {
    render(<Sidebar />);

    const button = screen.getByRole("button", { name: "Launcher" });
    fireEvent.click(button);
    expect(openLauncherMock).toHaveBeenCalledOnce();

    fireEvent.keyDown(button, { key: "Enter" });
    expect(fireEvent.keyDown(document.body, { key: "Enter", repeat: true })).toBe(false);
    fireEvent.keyUp(document.body, { key: "Enter" });
  });

  it("opens the + surface once under a held key", () => {
    render(<Sidebar onAddClick={vi.fn()} />);
    const button = screen.getByRole("button", { name: "Add" });
    fireEvent.keyDown(button, { key: "Enter" });
    expect(fireEvent.keyDown(button, { key: "Enter", repeat: true })).toBe(false);
    fireEvent.keyUp(button, { key: "Enter" });
  });

  it.each([
    [0, undefined, "Ideas"],
    [1, "1", "Ideas, 1"],
    [7, "7", "Ideas, 7"],
    [8, "8", "Ideas, 8"],
    [14, "14", "Ideas, 14"],
    [15, "15", "Ideas, 15"],
    [99, "99", "Ideas, 99"],
    [100, "99+", "Ideas, 100"],
  ])("draws the count of %i ideas and says the real number in the name, alike at every number", (count, label, name) => {
    const inbox = createNode({ id: "inbox-node", title: "Inbox", systemRole: "inbox" });
    useInboxMock.mockReturnValue({ inboxNodeId: inbox.id, createScratchBit: vi.fn(), scratchCount: count, systemNodes: [inbox] });
    render(<Sidebar />);
    const badge = screen.getByRole("button", { name }).querySelector("[data-part=count]");
    expect(badge?.textContent).toBe(label);
    // Nothing on it that a look could follow.
    if (badge) expect(badge.getAttributeNames().sort()).toEqual(["aria-hidden", "data-part"]);
    expect(screen.getByRole("button", { name }).querySelector("svg")).toHaveClass("lucide-lightbulb");
  });

  it("takes the number and the level that the development switch forces", () => {
    render(<Sidebar />);
    act(() => registerForcedRailMarks({ ideas: 120, urgency: "overdue" }));
    expect(screen.getByRole("button", { name: "Ideas, 120" })).toHaveTextContent("99+");
    expect(screen.getByRole("button", { name: "Calendar, a deadline has passed" })).toBeInTheDocument();
    act(() => registerForcedRailMarks({ ideas: 0, urgency: "none" }));
    expect(document.querySelector("[data-part=count], [data-part=signal]")).toBeNull();
    act(() => registerForcedRailMarks(REAL_RAIL_MARKS));
  });

  describe("ColorThemeToggle in sidebar", () => {
    it("renders the color theme trigger button", () => {
      render(<Sidebar />);
      expect(screen.getByRole("button", { name: "Theme" })).toBeInTheDocument();
    });

    it("offers only the Grid theme when trigger is clicked", () => {
      render(<Sidebar />);
      fireEvent.click(screen.getByRole("button", { name: "Theme" }));
      expect(screen.getByRole("button", { name: "Grid" })).toBeInTheDocument();
      for (const hidden of [/GridDO/, /Ink/, /New Morphism/, /3D Clay/, /Retro Mac/]) {
        expect(screen.queryByRole("button", { name: hidden })).not.toBeInTheDocument();
      }
    });

    it("calls setColorTheme with griddo when the Grid row is clicked", () => {
      render(<Sidebar />);
      fireEvent.click(screen.getByRole("button", { name: "Theme" }));
      fireEvent.click(screen.getByRole("button", { name: "Grid" }));
      expect(setColorThemeMock).toHaveBeenCalledWith("griddo");
    });

    it("closes the popover after a theme row is clicked", () => {
      render(<Sidebar />);
      fireEvent.click(screen.getByRole("button", { name: "Theme" }));
      expect(screen.getByRole("button", { name: "Grid" })).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Grid" }));
      expect(screen.queryByRole("button", { name: "Grid" })).not.toBeInTheDocument();
    });

    it("marks the currently active theme row with bg-accent", () => {
      render(<Sidebar />);
      fireEvent.click(screen.getByRole("button", { name: "Theme" }));
      const gridRow = screen.getByRole("button", { name: "Grid" });
      expect(gridRow).toHaveClass("bg-accent");
    });

    it("marks the currently active theme row with aria-pressed true", () => {
      render(<Sidebar />);
      fireEvent.click(screen.getByRole("button", { name: "Theme" }));
      const gridRow = screen.getByRole("button", { name: "Grid" });
      expect(gridRow).toHaveAttribute("aria-pressed", "true");
    });

    it("renders existing sidebar buttons alongside the color theme toggle", () => {
      render(<Sidebar />);
      expect(screen.getByRole("button", { name: "Launcher" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Trash" })).toBeInTheDocument();
    });

    it("does not render the dark switch while the app is light only", () => {
      render(<Sidebar />);
      // "Dark switch" is the name the ThemeToggle mock above renders.
      expect(screen.queryByRole("button", { name: "Dark switch" })).not.toBeInTheDocument();
    });

    it("moves focus to the selected theme row when the popover opens", async () => {
      render(<Sidebar />);
      fireEvent.click(screen.getByRole("button", { name: "Theme" }));
      const gridRow = screen.getByRole("button", { name: "Grid" });
      await waitFor(() => expect(gridRow).toHaveFocus());
    });
  });
});
