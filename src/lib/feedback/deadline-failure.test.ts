import { beforeEach, describe, expect, it, vi } from "vitest";
import { toastCopy } from "@/lib/copy/feedback";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { markReported } from "@/lib/db/write-failure";

const showToast = vi.hoisted(() => vi.fn());
const showNamedToast = vi.hoisted(() => vi.fn());
vi.mock("@/lib/feedback/toast", () => ({ showToast, showNamedToast }));
const { tellDeadlineFailure } = await import("./deadline-failure");

const refused = () => new WriteRejectedError("rejected", { code: "invalid_input" } as never);
beforeEach(() => vi.clearAllMocks());

describe("tellDeadlineFailure", () => {
  it.each([refused(), new Error("500"), new WriteOutcomeUnknownError(false)])("tells a refusal, an error and a lost answer that is not kept (%#)", (error) => {
    tellDeadlineFailure(error, "이사", { isReplaced: false, hasPulled: true });
    expect(showToast).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackDeadline, "이사");
  });
  it("tells of both deadlines when the parent's moved too", () => {
    tellDeadlineFailure(refused(), "이사", { isReplaced: false, isExtended: true, hasPulled: false });
    expect(showToast).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackDeadlineExtension);
  });
  it.each([markReported(new WriteOfflineError()), new WriteOutcomeUnknownError(true), new WriteOutcomeUnknownError(null)])("has nothing to tell of what was told, kept or is not known (%#)", (error) => {
    tellDeadlineFailure(error, "이사", { isReplaced: true, hasPulled: true });
    expect(showToast).not.toHaveBeenCalled();
    expect(showNamedToast).not.toHaveBeenCalled();
  });
  it("tells a replaced one only of what was to move along", () => {
    tellDeadlineFailure(refused(), "이사", { isReplaced: true, hasPulled: false });
    expect(showNamedToast).not.toHaveBeenCalled();
    tellDeadlineFailure(refused(), "이사", { isReplaced: true, hasPulled: true });
    expect(showNamedToast.mock.calls[0][1]).toMatchObject({ key: "pull-not-saved" });
    expect(showToast).not.toHaveBeenCalled();
  });
});
