import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dropGridEntry, isGridEntryWanted, takeGridEntry } from "@/lib/grid-stop";
import { useLeavingPageStore, leavePage } from "@/stores/leaving-page-store";
import { useSendProject } from "./use-send-project";

const calls = vi.hoisted(() => [] as string[]);
const answer = vi.hoisted(() => ({ current: Promise.resolve() as Promise<void> }));
const connection = vi.hoisted(() => ({ isOffline: false }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: (href: string) => void calls.push(`replace ${href}`) }) }));
vi.mock("@/hooks/use-move-to-trash", () => ({ useMoveToTrash: () => ({ id }: { id: string }) => (calls.push(`trash ${id}`), answer.current) }));
vi.mock("@/hooks/use-archive", () => ({ useArchiveActions: () => ({ archive: (_: string, id: string) => (calls.push(`archive ${id}`), answer.current) }) }));
vi.mock("@/lib/db/connection", () => ({ getConnectionMonitor: () => ({ isOffline: () => connection.isOffline }) }));

const inside = { id: "move", parentId: "home" };
const onHome = { id: "camp", parentId: null };
const send = (...args: Parameters<ReturnType<typeof useSendProject>>) => renderHook(() => useSendProject()).result.current(...args);

beforeEach(() => {
  calls.length = 0;
  connection.isOffline = false;
  answer.current = Promise.resolve();
  window.history.replaceState(null, "", "/grid/gear");
});
afterEach(async () => {
  await act(async () => {});
  leavePage(null);
  takeGridEntry("nowhere");
  cleanup();
  vi.useRealTimers();
});

describe("a project sent from beside its page", () => {
  it.each([
    ["trash", inside, "replace /grid/home"],
    ["archive", inside, "replace /grid/home"],
    ["trash", onHome, "replace /"],
    ["archive", onHome, "replace /"],
  ] as const)("%s: leads to the level above and sends, at the press", (action, project, replaced) => {
    document.body.innerHTML = "<button></button>";
    document.querySelector("button")!.focus();
    send(action, project, true);
    expect(calls).toEqual([replaced, `${action} ${project.id}`]);
    expect(useLeavingPageStore.getState().nodeId).toBe("gear");
    expect(document.activeElement).toBe(document.body);
    // The Grid left does not take the focus; the one above does.
    expect(takeGridEntry("gear")).toBe(false);
    expect(takeGridEntry(project.parentId)).toBe(true);
  });

  it("stays on any other page", () => {
    send("trash", inside, false);
    expect(calls).toEqual(["trash move"]);
    expect(useLeavingPageStore.getState().nodeId).toBeNull();
    expect(isGridEntryWanted()).toBe(false);
  });

  it("stays when offline, and leaves it to the write to say so", () => {
    connection.isOffline = true;
    send("archive", onHome, true);
    expect(calls).toEqual(["archive camp"]);
    expect(useLeavingPageStore.getState().nodeId).toBeNull();
  });

  it("sends nothing for a second press until the first is answered", async () => {
    let done = () => {};
    answer.current = new Promise((resolve) => (done = resolve));
    send("trash", inside, true);
    send("archive", inside, true);
    expect(calls).toHaveLength(2);
    done();
    await act(async () => {});
    send("archive", inside, false);
    expect(calls).toHaveLength(3);
  });

  it("gives up on a page that never comes", () => {
    vi.useFakeTimers();
    send("trash", inside, true);
    vi.advanceTimersByTime(5000);
    expect(useLeavingPageStore.getState().nodeId).toBeNull();
    dropGridEntry("gear");
  });
});
