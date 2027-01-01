import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useTriageStore } from "@/stores/triage-store";
import { QuickCaptureOverlays } from "./quick-capture-overlays";

const createScratchBit = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ usePathname: () => "/", useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/hooks/use-inbox", () => ({ useInbox: () => ({ createScratchBit }) }));
vi.mock("@/lib/db/connection", () => ({ getConnectionMonitor: () => ({ isOffline: () => false }) }));
vi.mock("@/components/launcher/launcher", () => ({ Launcher: () => <div data-testid="launcher" /> }));

const { getState } = useTriageStore;
const save = async () => {
  render(<QuickCaptureOverlays />);
  act(() => useQuickCaptureStore.getState().openIdeaWindow(null));
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "가방" } });
  fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
  fireEvent.keyUp(window, { key: "Enter" });
  await act(async () => {});
};

beforeEach(() => createScratchBit.mockResolvedValue("s-1"));
afterEach(() => {
  cleanup();
  act(() => useQuickCaptureStore.getState().closeAll());
  useTriageStore.setState({ triageWorkspaceMounted: false, requestedScratchSelectionId: null });
});

it("mounts the launcher and the idea window, which saves an idea", async () => {
  await save();
  expect(screen.getByTestId("launcher")).toBeInTheDocument();
  expect(createScratchBit).toHaveBeenCalledExactlyOnceWith("가방");
  expect(useQuickCaptureStore.getState().activeOverlay).toBeNull();
});

it("asks for the saved idea's selection on the Ideas page only", async () => {
  await save();
  expect(getState().requestedScratchSelectionId).toBeNull();
  cleanup();
  getState().setTriageWorkspaceMounted(true);
  await save();
  expect(getState().requestedScratchSelectionId).toBe("s-1");
});
