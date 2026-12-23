import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ComponentProps, ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ENTER_SEQUENCE, pressEnter } from "@/lib/locale/ime-test-utils";
import { useSearchStore } from "@/stores/search-store";
import { SearchOverlay } from "./search-overlay";

const pushMock = vi.hoisted(() => vi.fn());
const searchState = vi.hoisted(() => ({
  results: [] as Array<{
    deadline: number | null;
    id: string;
    parentPath: string[];
    title: string;
    type: "node" | "bit" | "chunk";
  }>,
}));
const departureState = vi.hoisted(() => ({
  focus: vi.fn(),
  destination: null as null | {
    focus?: () => void;
    id: string;
    kind: "route";
    perform: () => void;
  },
  requestDeparture: vi.fn(),
}));

type MotionDivProps = ComponentProps<"div"> & {
  animate?: unknown;
  exit?: unknown;
  initial?: unknown;
  variants?: unknown;
};

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

vi.mock("@/hooks/use-search", () => ({
  useSearch: () => ({ results: searchState.results }),
}));

vi.mock("@/hooks/use-triage-departure", () => ({
  captureTriageRouteFocus: vi.fn(() => departureState.focus),
  requestActiveTriageDeparture: departureState.requestDeparture,
}));

vi.mock("motion/react", () => ({
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
  motion: {
    div: ({ animate, exit, initial, variants, ...props }: MotionDivProps) => (
      <div
        data-motion-animate={String(animate)}
        data-motion-exit={String(exit)}
        data-motion-initial={String(initial)}
        data-motion-variants={variants ? "present" : "absent"}
        {...props}
      />
    ),
  },
}));

function resetSearchStore() {
  useSearchStore.setState({ isOpen: false, query: "" });
}

afterEach(() => {
  cleanup();
  resetSearchStore();
  vi.clearAllMocks();
  searchState.results = [];
  departureState.destination = null;
});

describe("SearchOverlay", () => {
  it("does not handle Cmd+K globally", () => {
    render(<SearchOverlay />);

    fireEvent.keyDown(window, { key: "k", metaKey: true });

    expect(useSearchStore.getState().isOpen).toBe(false);
  });

  it.each(["mouse", "keyboard"] as const)(
    "captures a %s result route before router mutation",
    (input) => {
      searchState.results = [
        {
          deadline: null,
          id: "node-2",
          parentPath: ["Home"],
          title: "Destination",
          type: "node",
        },
      ];
      departureState.requestDeparture.mockImplementation((destination) => {
        departureState.destination = destination;
        return "decision-required";
      });
      useSearchStore.setState({ isOpen: true, query: "destination" });
      render(<SearchOverlay />);

      const option = screen.getByRole("option", { name: /Destination/ });
      if (input === "mouse") {
        fireEvent.click(option);
      } else {
        const searchbox = screen.getByRole("textbox");
        fireEvent.keyDown(searchbox, { key: "ArrowDown" });
        fireEvent.keyDown(searchbox, { key: "Enter" });
      }

      expect(pushMock).not.toHaveBeenCalled();
      expect(departureState.destination).toMatchObject({
        id: "/grid/node-2",
        kind: "route",
      });
      expect(departureState.destination?.focus).toBe(departureState.focus);
      expect(useSearchStore.getState().isOpen).toBe(false);

      departureState.destination?.perform();
      expect(pushMock).toHaveBeenCalledOnce();
      expect(pushMock).toHaveBeenCalledWith("/grid/node-2");
    },
  );
});

describe("SearchOverlay composition guard", () => {
  it("Search: Enter during IME composition does nothing; the Enter after composition acts once", () => {
    searchState.results = [
      { deadline: null, id: "node-2", parentPath: ["Home"], title: "Destination", type: "node" },
    ];
    departureState.requestDeparture.mockImplementation((destination) => {
      departureState.destination = destination;
      return "decision-required";
    });
    useSearchStore.setState({ isOpen: true, query: "destination" });
    render(<SearchOverlay />);

    const searchbox = screen.getByRole("textbox");
    fireEvent.keyDown(searchbox, { key: "ArrowDown" });

    for (const kind of ENTER_SEQUENCE) {
      pressEnter(searchbox, kind);
      expect(departureState.requestDeparture).toHaveBeenCalledTimes(kind === "plain" ? 1 : 0);
      expect(useSearchStore.getState().isOpen).toBe(kind !== "plain");
    }
    departureState.destination?.perform();
    expect(pushMock).toHaveBeenCalledOnce();
    expect(pushMock).toHaveBeenCalledWith("/grid/node-2");
  });
});

describe("Esc", () => {
  it("closes Search wherever the focus is, and takes the press from a task window under it", () => {
    useSearchStore.getState().open();
    render(<SearchOverlay />);
    expect(fireEvent.keyDown(document.body, { key: "Escape" })).toBe(false);
    expect(useSearchStore.getState().isOpen).toBe(false);
    expect(fireEvent.keyDown(document.body, { key: "Escape" })).toBe(true);
  });

  it("leaves a press that a layer over it took", () => {
    useSearchStore.getState().open();
    render(<SearchOverlay />);
    const take = (event: Event) => event.preventDefault();
    window.addEventListener("keydown", take, true);
    fireEvent.keyDown(document.body, { key: "Escape" });
    window.removeEventListener("keydown", take, true);
    expect(useSearchStore.getState().isOpen).toBe(true);
  });
});

it("is drawn after the task window, so over it", () => {
  const providers = readFileSync(join(process.cwd(), "src/app/providers.tsx"), "utf8");
  expect(providers.indexOf("<SearchOverlay />")).toBeGreaterThan(providers.indexOf("<BitDetailPopup />"));
});
