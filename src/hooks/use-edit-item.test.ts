import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { useLocaleStore } from "@/stores/locale-store";
import { useEditItem, type EditRequest } from "./use-edit-item";

const store = vi.hoisted(() => ({ getNode: vi.fn(), getBit: vi.fn(), getGridOccupancy: vi.fn(), updateNode: vi.fn(), updateBit: vi.fn() }));
const showMovedToast = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/datastore", () => ({ getDataStore: async () => store }));
vi.mock("@/lib/feedback/create-toast", () => ({ showMovedToast }));
vi.mock("@/hooks/use-open-item", () => ({ useOpenItem: () => vi.fn() }));
vi.mock("@/hooks/use-move-to-trash", () => ({ useMoveToTrash: () => vi.fn() }));

const trip = { ...baseEntities.node, id: "trip", title: "여행", systemRole: null, deletedAt: null, archivedAt: null };
const moved = { ...baseEntities.bit, id: "b", title: "두유", parentId: "trip", deletedAt: null, archivedAt: null };
const save = (request: EditRequest) => renderHook(() => useEditItem()).result.current.save(request);
const own = { report: false, language: "ko" };

beforeEach(() => {
  vi.resetAllMocks();
  useLocaleStore.setState({ language: "ko" });
  store.getNode.mockResolvedValue(trip);
  store.getBit.mockResolvedValue(moved);
  store.getGridOccupancy.mockResolvedValue(new Set(["9,0"]));
});

describe("useEditItem", () => {
  it("saves a project by one updateNode that always names the parent's deadline", async () => {
    expect(await save({ kind: "node", id: "n", changes: { color: "c4" } })).toEqual({ outcome: "saved" });
    await save({ kind: "node", id: "n", changes: { deadline: 1, deadlineAllDay: true }, extendParent: true });
    expect(store.updateNode.mock.calls).toEqual([
      ["n", { color: "c4" }, { ...own, parentDeadline: "refuse" }],
      ["n", { deadline: 1, deadlineAllDay: true }, { ...own, parentDeadline: "extend" }],
    ]);
    expect(showMovedToast).not.toHaveBeenCalled();
  });

  it("saves a task that stays without a cell or a look at its Grid", async () => {
    await save({ kind: "bit", id: "b", changes: { title: "두유" } });
    expect(store.updateBit.mock.calls).toEqual([["b", { title: "두유" }, { ...own, extendParent: false }]]);
    expect(store.getGridOccupancy).not.toHaveBeenCalled();
    expect(showMovedToast).not.toHaveBeenCalled();
  });

  it("moves a task with its other changes in one call, into the first empty cell of the right half", async () => {
    expect(await save({ kind: "bit", id: "b", changes: { title: "두유", parentId: "trip" }, extendParent: true })).toEqual({ outcome: "saved" });
    expect(store.updateBit.mock.calls).toEqual([["b", { title: "두유", parentId: "trip", x: 10, y: 0 }, { ...own, extendParent: true }]]);
    expect(showMovedToast).toHaveBeenCalledExactlyOnceWith({ title: "두유", parentId: "trip", place: "여행" }, expect.any(Function));
  });

  it("sends nothing to a full project, nor to one that is gone or built in", async () => {
    store.getGridOccupancy.mockResolvedValue(new Set(Array.from({ length: 162 }, (_, at) => `${at % 18},${Math.floor(at / 18)}`)));
    expect(await save({ kind: "bit", id: "b", changes: { parentId: "trip" } })).toMatchObject({ outcome: "full" });
    store.getNode.mockResolvedValue(undefined);
    expect(await save({ kind: "bit", id: "b", changes: { parentId: "trip" } })).toEqual({ outcome: "no-target" });
    store.getNode.mockResolvedValue({ ...trip, systemRole: "inbox" });
    expect(await save({ kind: "bit", id: "b", changes: { parentId: "trip" } })).toEqual({ outcome: "no-target" });
    expect(store.updateBit).not.toHaveBeenCalled();
  });

  it("takes an unknown outcome that was kept as saved, and hands on every other failure", async () => {
    store.updateBit.mockRejectedValueOnce(new WriteOutcomeUnknownError(true));
    expect(await save({ kind: "bit", id: "b", changes: { parentId: "trip" } })).toEqual({ outcome: "saved" });
    expect(showMovedToast).toHaveBeenCalledOnce();
    for (const error of [new WriteOutcomeUnknownError(null), new WriteOutcomeUnknownError(false), new WriteRejectedError("no", { code: "cell_taken" })]) {
      store.updateBit.mockRejectedValueOnce(error);
      expect(await save({ kind: "bit", id: "b", changes: { parentId: "trip" } })).toEqual({ outcome: "refused", error });
    }
    expect(showMovedToast).toHaveBeenCalledOnce();
  });

  it("says nothing of a move whose task is in Trash by then", async () => {
    store.getBit.mockResolvedValue({ ...moved, deletedAt: 1 });
    expect(await save({ kind: "bit", id: "b", changes: { parentId: "trip" } })).toEqual({ outcome: "saved" });
    expect(showMovedToast).not.toHaveBeenCalled();
  });
});
