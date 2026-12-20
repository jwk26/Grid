import { afterEach, describe, expect, it, vi } from "vitest";
import { getUrgencyLevel, isPastDeadline } from "@/lib/utils/urgency";

describe("urgency utilities", () => {
  const now = 1_700_000_000_000;

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("derives urgency levels from the deadline offset", () => {
    vi.spyOn(Date, "now").mockReturnValue(now);

    expect(getUrgencyLevel(null)).toBeNull();
    expect(getUrgencyLevel(now + 4 * 86_400_000)).toBeNull();
    expect(getUrgencyLevel(now + 3 * 86_400_000)).toBe(1);
    expect(getUrgencyLevel(now + 2 * 86_400_000)).toBe(2);
    expect(getUrgencyLevel(now + 86_400_000)).toBe(3);
    expect(getUrgencyLevel(now - 1)).toBe(3);
  });

  it("detects whether a deadline is already in the past", () => {
    vi.spyOn(Date, "now").mockReturnValue(now);

    expect(isPastDeadline(null)).toBe(false);
    expect(isPastDeadline(now)).toBe(false);
    expect(isPastDeadline(now - 1)).toBe(true);
  });

  it("reads an all-day deadline, stored at 00:00, as passing at the end of its day (mi-6)", () => {
    const dueDay = new Date(2026, 2, 25).getTime();
    vi.spyOn(Date, "now").mockReturnValue(new Date(2026, 2, 25, 12, 0).getTime());
    expect(isPastDeadline(dueDay, true)).toBe(false);
    expect(isPastDeadline(dueDay)).toBe(true);
    vi.spyOn(Date, "now").mockReturnValue(new Date(2026, 2, 25, 23, 59).getTime());
    expect(isPastDeadline(dueDay, true)).toBe(false);
    vi.spyOn(Date, "now").mockReturnValue(new Date(2026, 2, 26, 0, 0, 1).getTime());
    expect(isPastDeadline(dueDay, true)).toBe(true);
  });
});
