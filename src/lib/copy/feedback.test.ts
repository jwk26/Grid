import { describe, expect, it } from "vitest";
import {
  ACCOUNT_DELETED,
  ACCOUNT_MODAL,
  createToastRows,
  DELETION_GRACE,
  moveToastRows,
  toastCopy,
  trashToastRows,
} from "./feedback";

describe("toastCopy", () => {
  it("states each SPEC single sentence", () => {
    expect(toastCopy.rolledBackMove.single("A")).toBe("Couldn't move “A”. It's back where it was.");
    expect(toastCopy.rolledBackEdit.single("A")).toBe(
      "Couldn't save the change to “A”. The saved version is back.",
    );
    expect(toastCopy.rolledBackDeadline.single("A")).toBe(
      "Couldn't change the deadline of “A”. The previous one is back.",
    );
    expect(toastCopy.rolledBackDeadlineExtension.single()).toBe(
      "Couldn't change the deadlines. The previous ones are back.",
    );
    expect(toastCopy.rolledBackCompletion.single("A")).toBe("Couldn't update “A”. It's back as it was.");
    expect(toastCopy.rolledBackCreate.single("A")).toBe("Couldn't create “A”. It was removed.");
    expect(toastCopy.rolledBackArchive.single("A")).toBe("Couldn't archive “A”. It's back in place.");
    expect(toastCopy.accountLimit.single("A", 100, "Nodes")).toBe(
      "Couldn't create “A”. This account has reached its limit of 100 Nodes.",
    );
    expect(toastCopy.offlineWrite.single()).toBe("You're offline. Changes can't be saved right now.");
    expect(toastCopy.restoreSucceeded.single("A")).toBe("Restored “A”.");
    expect(toastCopy.restoreBlocked.single("A")).toBe("Couldn't restore “A”. Its Grid has no empty cell.");
    expect(toastCopy.restoreFailed.single("A")).toBe("Couldn't restore “A”. It's still in Trash.");
    expect(toastCopy.permanentDeleteSucceeded.single("A")).toBe("Deleted “A” permanently.");
    expect(toastCopy.permanentDeleteFailed.single("A")).toBe("Couldn't delete “A”. It's still in Trash.");
    expect(toastCopy.emptyTrashSucceeded.single()).toBe("Trash emptied.");
    expect(toastCopy.emptyTrashFailed.single()).toBe("Couldn't empty Trash. Nothing was deleted.");
    expect(toastCopy.stepDeleteFailed.single("A")).toBe("Couldn't delete “A”. It's still there.");
    expect(toastCopy.archiveRestoreFailed.single("A")).toBe("Couldn't restore “A”. It's still in Archive.");
    expect(toastCopy.accountDeletionScheduled.single()).toBe(
      "Your account will be deleted after 24 hours. Sign in again to cancel.",
    );
  });

  it("states each SPEC counted sentence", () => {
    expect(toastCopy.rolledBackMove.counted(3)).toBe("Couldn't save 3 changes. They were put back.");
    expect(toastCopy.accountLimit.counted(3)).toBe(
      "Couldn't create 3 items. This account has reached its limit.",
    );
    expect(toastCopy.offlineWrite.counted(3)).toBe("You're offline. 3 changes weren't saved.");
    expect(toastCopy.restoreSucceeded.counted(3)).toBe("Restored 3 items.");
    expect(toastCopy.permanentDeleteSucceeded.counted(3)).toBe("Deleted 3 items permanently.");
  });

  it("shares one key across the rolled-back rows and gives every other row its own", () => {
    const rolledBack = Object.entries(toastCopy).filter(([name]) => name.startsWith("rolledBack"));
    expect(new Set(rolledBack.map(([, row]) => row.key)).size).toBe(1);

    const others = Object.entries(toastCopy).filter(([name]) => !name.startsWith("rolledBack"));
    const keys = others.map(([, row]) => row.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).not.toContain(rolledBack[0][1].key);
  });

  it("keeps one tone with each key", () => {
    const toneByKey = new Map<string, string>();
    for (const row of Object.values(toastCopy)) {
      expect(toneByKey.get(row.key) ?? row.tone).toBe(row.tone);
      toneByKey.set(row.key, row.tone);
    }
    expect(toastCopy.restoreSucceeded.tone).toBe("success");
    expect(toastCopy.offlineWrite.tone).toBe("warning");
    expect(toastCopy.rolledBackMove.tone).toBe("failure");
  });
});

describe("trashToastRows (Phase 60, Task 286)", () => {
  it("renders every row in both languages, the particle from the name", () => {
    const ko = trashToastRows("ko");
    const en = trashToastRows("en");
    expect(ko.moved.single("보고서", 0)).toBe("'보고서'를 휴지통으로 옮겼어요");
    expect(ko.moved.single("보고서", 3)).toBe("'보고서' 외 3개를 휴지통으로 옮겼어요");
    expect(en.moved.single("Report", 0)).toBe("Moved 'Report' to Trash");
    expect(en.moved.single("Report", 1)).toBe("Moved 'Report' and 1 more to Trash");
    expect(ko.restoreFailed.single("캠핑")).toBe("'캠핑'을 복원하지 못했어요. 아직 휴지통에 있어요.");
    expect(ko.gridFull.single("캠핑")).toBe("'캠핑'을 복원하지 못했어요. 그 자리에 빈 칸이 없어요.");
    expect(ko.nearestCell.single("보고서")).toMatch(/^'보고서'를 /);
    expect(ko.rolledBack.single("보고서")).toMatch(/^'보고서'를 /);
    expect(ko.rolledBack.counted?.(2)).toMatch(/^2개를 /);
    expect(en.rolledBack.counted?.(2)).toMatch(/2 items/);
  });

  it("gives the rolled-back trash its own key, apart from today's English rolled-back rows", () => {
    const { rolledBack } = trashToastRows("ko");
    expect(Object.values(toastCopy).map((row) => row.key as string)).not.toContain(rolledBack.key);
    expect(rolledBack.tone).toBe("failure");
  });

  it("marks the move with the trash icon and the failures as failures", () => {
    const rows = trashToastRows("en");
    expect(rows.moved).toMatchObject({ tone: "success", glyph: "trash" });
    expect(rows.nearestCell.tone).toBe("success");
    expect([rows.restoreFailed.tone, rows.gridFull.tone]).toEqual(["failure", "failure"]);
  });
});

describe("moveToastRows (Phase 67, Task 313)", () => {
  it("names the card, and the place where that is the reason, in both languages", () => {
    const [ko, en] = [moveToastRows("ko"), moveToastRows("en")];
    expect(ko.full.single("보고서", "캠핑")).toBe("'보고서'를 옮기지 못했어요. '캠핑'에 빈 칸이 없어요.");
    expect(ko.full.single("보고서", null)).toBe("'보고서'를 옮기지 못했어요. 홈에 빈 칸이 없어요.");
    expect(ko.itself.single("캠핑", "장보기")).toBe("'캠핑'을 옮기지 못했어요. 자기 안으로는 옮길 수 없어요.");
    expect(ko.deep.single("캠핑", "장보기")).toBe("'캠핑'을 옮기지 못했어요. 이미 가장 깊은 층이에요.");
    expect(ko.tall.single("콘텐츠", "디자인")).toBe("'콘텐츠'를 옮기지 못했어요. 하위 프로젝트가 있어 더 깊이 넣을 수 없어요.");
    expect(en.full.single("Report", null)).toBe("Couldn't move 'Report'. There are no empty cells in Home.");
    expect(new Set(Object.values(ko).map(({ key }) => key)).size).toBe(4);
  });
});

describe("account-state screens", () => {
  it("state the SPEC titles and bodies", () => {
    expect(ACCOUNT_DELETED.title).toBe("This account was deleted.");
    expect(ACCOUNT_DELETED.reason).toBe("Its data is gone. You can continue as a guest.");
  });

  it("states the deletion toast and the deletion-grace dialog copy", () => {
    expect(toastCopy.accountDeletionScheduled.single()).toBe(
      "Your account will be deleted after 24 hours. Sign in again to cancel.",
    );
    expect(ACCOUNT_MODAL.confirm.body).toBe(
      "You can cancel within 24 hours by signing in again. After that, your account, its data and its backups are deleted.",
    );
    expect(DELETION_GRACE.title).toBe("This account will be deleted");
    expect(DELETION_GRACE.deadline("Nov 10, 2026, 3:00 PM")).toBe("You can cancel until Nov 10, 2026, 3:00 PM.");
    expect(DELETION_GRACE.countdownLabel).toBe("left to cancel");
    expect(DELETION_GRACE.zero).toBe("The deletion can start at any time now.");
    expect(DELETION_GRACE.cancel).toBe("Cancel deletion");
    expect(DELETION_GRACE.continueAsGuest).toBe("Continue as guest");
    expect(DELETION_GRACE.cancelFailed).toBe("Couldn't cancel the deletion. Try again.");
  });
});

describe("createToastRows", () => {
  const ko = createToastRows("ko");
  const en = createToastRows("en");

  it("puts the item and its place each in its own slot, the particle after the item", () => {
    expect(ko.createdIn.single("우유 사기", "장보기")).toBe("'우유 사기'를 '장보기'에 만들었어요");
    expect(ko.createdIn.single("Milk", null)).toBe("'Milk'을(를) 홈에 만들었어요");
    expect(en.createdIn.single("Milk", "Shopping")).toBe("Created 'Milk' in 'Shopping'");
    expect(ko.createdIn.single("{이름}", "장보기")).toBe("'{이름}'을(를) '장보기'에 만들었어요");
  });

  it("names the kind whose limit was reached", () => {
    expect(ko.accountLimit.single("치과", "bit")).toBe("'치과'를 만들지 못했어요. 할 일이 가득 찼으니 안 쓰는 것을 지우고 휴지통을 비워 주세요.");
    expect(en.accountLimit.single("Trip", "node")).toBe("Couldn't create 'Trip'. You're out of room for projects. Delete some and empty the Trash.");
  });

  it("counts no failed creates, and keeps them apart from today's rolled-back rows", () => {
    expect(ko.failed).not.toHaveProperty("counted");
    expect(ko.failed.key).not.toBe(toastCopy.rolledBackCreate.key);
  });
});
