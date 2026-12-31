import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useTriageStore } from "@/stores/triage-store";
import { registerActiveTriageDeparture, type TriageDepartureController } from "./use-triage-departure";
import { useIdeaRequestEnd, useOpenIdea } from "./use-open-idea";

// From another page; on the Ideas page: `triage-workspace.test.tsx`.

const push = vi.hoisted(() => vi.fn());
const page = vi.hoisted(() => ({ path: "/" }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }), usePathname: () => page.path }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: async () => ({ getAllActiveNodes: async () => [{ id: "inbox", systemRole: "inbox" }] }) }));

const request = () => useTriageStore.getState().ideaRequest;
const open = async () => {
  const { result } = renderHook(() => useOpenIdea());
  let went;
  await act(async () => void (went = await result.current("idea")));
  return went;
};
const settle = () => act(async () => { for (let tick = 0; tick < 10; tick += 1) await Promise.resolve(); });

beforeEach(() => {
  push.mockClear();
  page.path = "/";
  window.history.pushState(null, "", "/");
  useTriageStore.setState({ ideaRequest: null, triageWorkspaceMounted: false });
});

describe("opening an idea from another page", () => {
  it("goes to the Ideas page with the request waiting", async () => {
    expect(await open()).toBe("performed");
    expect(push).toHaveBeenCalledExactlyOnceWith("/grid/inbox");
    expect(request()).toEqual({ id: "idea", from: "/" });
  });

  it("closes the `+` menu first, one that is not drawn yet too", async () => {
    useQuickCaptureStore.getState().toggleEntry(false);
    push.mockImplementationOnce(() => expect(useQuickCaptureStore.getState().activeOverlay).toBeNull());
    expect(await open()).toBe("performed");
    expect(push).toHaveBeenCalledOnce();
  });

  it("asks for nothing when the page is not left", async () => {
    const leave = registerActiveTriageDeparture({ requestDeparture: () => "blocked" } as unknown as TriageDepartureController);
    expect(await open()).toBe("blocked");
    leave();
    expect(request()).toBeNull();
  });

  it("outlives the way to the Ideas page, and ends on any other", async () => {
    const { rerender } = renderHook(() => useIdeaRequestEnd());
    await open();
    rerender();
    await settle();
    expect(request()).not.toBeNull();
    page.path = "/grid/inbox";
    rerender();
    await settle();
    expect(request()).not.toBeNull();
    page.path = "/trash";
    rerender();
    await settle();
    expect(request()).toBeNull();
  });

  it("ends with a user change, not with the workspace's own mounting; a capture still asks for nothing", async () => {
    await open();
    const store = useTriageStore.getState();
    store.setTriageWorkspaceMounted(true);
    store.setTriageWorkspaceMounted(false);
    expect(request()).not.toBeNull();
    store.requestScratchSelection("captured");
    expect(useTriageStore.getState().requestedScratchSelectionId).toBeNull();
    store.resetAppSession();
    expect(request()).toBeNull();
  });
});
