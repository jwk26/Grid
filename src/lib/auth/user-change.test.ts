import { afterEach, describe, expect, it } from "vitest";
import { resetAppForUserChange, takeHomeReturn } from "@/lib/auth/user-change";
import { baseEntities } from "@/lib/db/boundary-cases";
import { keepFavoriteNodes, lastFavoriteNodes } from "@/stores/last-favorites";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useTriageStore } from "@/stores/triage-store";

afterEach(() => {
  takeHomeReturn();
  useTriageStore.getState().resetAppSession();
});

describe("resetAppForUserChange", () => {
  it("resets the Inbox app session, so the new user enters through the selection fallback", () => {
    useTriageStore.getState().selectScratch("scratch-of-the-old-user");
    resetAppForUserChange();
    expect(useTriageStore.getState().selectedScratchId).toBeNull();
  });

  it("ends a request to edit with the account, as one to create (flow review L11)", () => {
    useQuickCaptureStore.getState().openEditWindow({ kind: "bit", ...baseEntities.bit });
    expect(useQuickCaptureStore.getState().createDialog).not.toBeNull();
    resetAppForUserChange();
    expect(useQuickCaptureStore.getState().createDialog).toBeNull();
  });

  it("forgets the Favorites that the next rail would start with", () => {
    keepFavoriteNodes([baseEntities.node]);
    resetAppForUserChange();
    expect(lastFavoriteNodes()).toBeNull();
  });

  it("asks for one return to Home, taken once", () => {
    expect(takeHomeReturn()).toBe(false);
    resetAppForUserChange();
    expect(takeHomeReturn()).toBe(true);
    expect(takeHomeReturn()).toBe(false);
  });
});
