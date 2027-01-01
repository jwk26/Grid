import type { Active, Over } from "@dnd-kit/core";
import { describe, expect, it } from "vitest";
import type { DropAnswer } from "@/lib/utils/drop-answer";
import { dragAnnouncements } from "./drag-announcements";

const active = { id: "draggable-x", data: { current: { id: "x", title: "콘텐츠", x: 3, y: 1 } } } as unknown as Active;
const over = { id: "o" } as unknown as Over;
const design = { id: "d", title: "디자인" };
const cell = { x: 5, y: 1 };

function hear(language: "ko" | "en", answers: (DropAnswer | null)[], end: "drop" | "cancel" = "drop") {
  let answer: DropAnswer | null = null;
  const speech = dragAnnouncements(language, () => answer);
  const heard = [speech.onDragStart({ active })];
  for (answer of answers) heard.push(speech.onDragOver({ active, over }));
  answer = answers.at(-1) ?? null;
  heard.push(end === "drop" ? speech.onDragEnd({ active, over }) : speech.onDragCancel({ active, over }));
  return heard;
}

describe("what a screen reader hears of a drag", () => {
  it("names the title and the place at each step, each with its own words", () => {
    expect(hear("ko", [{ kind: "move", cell }])).toEqual(["'콘텐츠', 2행 4열. 들었어요", "'콘텐츠', 2행 6열", "'콘텐츠', 2행 6열에 놓았어요"]);
    expect(hear("en", [{ kind: "move", cell }])).toEqual(["'콘텐츠', row 2, column 4. Picked up", "'콘텐츠', row 2, column 6", "'콘텐츠' dropped at row 2, column 6"]);
  });

  it("does not cut off the lift by the own cell, but names that cell when the card is back over it", () => {
    const origin: DropAnswer = { kind: "origin", cell: { x: 3, y: 1 } };
    expect(hear("ko", [origin])).toEqual(["'콘텐츠', 2행 4열. 들었어요", undefined, "'콘텐츠', 2행 4열로 돌아왔어요"]);
    expect(hear("ko", [origin, { kind: "move", cell }, origin])[3]).toBe("'콘텐츠', 2행 4열");
    // The next drag begins anew.
    expect(hear("ko", [origin])[1]).toBeUndefined();
  });

  it.each([
    [{ kind: "taken", cell, by: { id: "t", title: "우유" } }, "'콘텐츠', 2행 6열. 할 일이 있는 칸이에요", "'콘텐츠', 2행 4열로 돌아왔어요"],
    [{ kind: "refused", reason: "full", into: design, cell }, "'콘텐츠', '디자인' 안으로 옮길 수 없어요", "'콘텐츠', 2행 4열로 돌아왔어요"],
    [{ kind: "none" }, "'콘텐츠', 놓을 수 없는 곳이에요", "'콘텐츠', 2행 4열로 돌아왔어요"],
    [{ kind: "favorite", place: 2 }, "'콘텐츠', 즐겨찾기 3번째에 추가", "'콘텐츠', 즐겨찾기 3번째에 추가했어요"],
    // The question speaks for itself.
    [{ kind: "into", into: design, cell }, "'콘텐츠', '디자인' 안으로 옮기기", undefined],
    [{ kind: "into", into: { id: null, title: null }, cell: null }, "'콘텐츠', '홈' 안으로 옮기기", undefined],
  ] as [DropAnswer, string, string | undefined][])("says what a drop there does: $kind", (answer, during, after) => {
    expect(hear("ko", [answer]).slice(1)).toEqual([during, after]);
  });

  it("tells that a cancelled card is back, wherever it was", () => {
    expect(hear("ko", [{ kind: "into", into: design, cell }], "cancel").at(-1)).toBe("'콘텐츠', 2행 4열로 돌아왔어요");
  });

  it("never speaks an id: a card that left the page, or an account not read yet, is silent", () => {
    const speech = dragAnnouncements("ko", () => ({ kind: "none" }));
    const gone = { id: "draggable-x", data: { current: {} } } as unknown as Active;
    expect([speech.onDragStart({ active: gone }), speech.onDragOver({ active: gone, over }), speech.onDragEnd({ active: gone, over }), speech.onDragCancel({ active: gone, over })]).toEqual([undefined, undefined, undefined, undefined]);
    expect(hear("ko", [null])[1]).toBeUndefined();
  });
});
