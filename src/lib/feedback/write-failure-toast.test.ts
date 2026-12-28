import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toastCopy } from "@/lib/copy/feedback";

const showToast = vi.hoisted(() => vi.fn());
const showToastIn = vi.hoisted(() => vi.fn());
vi.mock("@/lib/feedback/toast", () => ({ showToast, showToastIn }));

import { useLocaleStore } from "@/stores/locale-store";
import { reportWriteFailure } from "./write-failure-toast";

beforeEach(() => {
  showToast.mockClear();
  showToastIn.mockClear();
});
afterEach(() => useLocaleStore.setState({ language: "ko" }));

describe("reportWriteFailure", () => {
  it.each([
    ["move", toastCopy.rolledBackMove],
    ["edit", toastCopy.rolledBackEdit],
    ["deadline", toastCopy.rolledBackDeadline],
    ["completion", toastCopy.rolledBackCompletion],
    ["create", toastCopy.rolledBackCreate],
    ["archive", toastCopy.rolledBackArchive],
  ] as const)("shows the %s row with the title", (kind, row) => {
    reportWriteFailure({ kind, title: "A" });
    expect(showToast).toHaveBeenCalledWith(row, "A");
  });

  it.each([
    ["ko", "'보고서'를 휴지통으로"],
    ["en", "Couldn't move '보고서' to Trash."],
  ] as const)("shows a rolled-back trash in the device language, %s, under its own key", (language, start) => {
    useLocaleStore.setState({ language });
    reportWriteFailure({ kind: "trash", title: "보고서" });
    expect(showToast).not.toHaveBeenCalled();
    const [raisedIn, row, title] = showToastIn.mock.calls[0];
    expect(raisedIn).toBe(language);
    expect(row.key).toBe("rolled-back-trash");
    expect(row.single(title)).toContain(start);
  });

  it.each([
    ["favorite-add", "ko", "'서울 여행'을 즐겨찾기에 추가하지 못했어요."],
    ["favorite-add", "ko", "'캠프'를 즐겨찾기에 추가하지 못했어요."],
    ["favorite-remove", "ko", "'캠프'를 즐겨찾기에서 제거하지 못했어요."],
    ["favorite-move", "ko", "즐겨찾기 순서를 바꾸지 못했어요."],
    ["favorite-add", "en", "Couldn't add '캠프' to favorites."],
    ["favorite-remove", "en", "Couldn't remove '캠프' from favorites."],
    ["favorite-move", "en", "Couldn't change the order of your favorites."],
  ] as const)("shows %s in the device language, %s", (kind, language, text) => {
    useLocaleStore.setState({ language });
    reportWriteFailure({ kind, title: text.includes("서울") ? "서울 여행" : "캠프" });
    const [raisedIn, row, title] = showToastIn.mock.calls[0];
    expect(raisedIn).toBe(language);
    expect(row.single(title)).toBe(text);
  });

  it("shows the deadline extension row without a title", () => {
    reportWriteFailure({ kind: "deadline-extension", title: "A" });
    expect(showToast).toHaveBeenCalledWith(toastCopy.rolledBackDeadlineExtension);
  });

  it("shows the account-limit row for a refused create", () => {
    reportWriteFailure({ kind: "create", title: "A", accountLimit: { limit: 100, items: "Nodes" } });
    expect(showToast).toHaveBeenCalledWith(toastCopy.accountLimit, "A", 100, "Nodes");
  });
});
