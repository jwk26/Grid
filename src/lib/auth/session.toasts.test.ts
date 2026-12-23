import { afterEach, expect, it, vi } from "vitest";

// Task 286: the app's own controller closes the toasts of an account when it drops the account.
const closeAllToasts = vi.hoisted(() => vi.fn());
vi.mock("@/lib/feedback/toast", () => ({ closeAllToasts }));

import { getSessionController, resetSessionControllerForTests } from "./session";

afterEach(() => resetSessionControllerForTests());

it("closes every toast when the account's data is dropped", () => {
  const { store } = getSessionController();
  expect(closeAllToasts).not.toHaveBeenCalled();
  store.reset();
  expect(closeAllToasts).toHaveBeenCalledTimes(1);
});
