"use client";

import { useState } from "react";
import { PullWindow, type PullRequest } from "@/components/shared/pull-window";
import { Button } from "@/components/ui/button";
import { listPull, type LiveRows } from "@/lib/utils/pull-deadlines";
import type { Bit, Chunk, Node } from "@/types";

// The pulling window with made-up projects, listed by the rule itself: 이사 from 27 November to the 16th.

const at = (day: number, hour?: number) => ({ deadline: new Date(2026, 10, day, hour ?? 0).getTime(), deadlineAllDay: hour === undefined });
type At = ReturnType<typeof at>;
let place = 0;
const node = (id: string, parentId: string, title: string, icon: string, color: string, due: At) =>
  ({ id, parentId, title, icon, color, level: 1, x: 0, y: (place += 1), deletedAt: null, archivedAt: null, ...due }) as Node;
const bit = (id: string, parentId: string, title: string, due: At) =>
  ({ id, parentId, title, status: "active", x: 9, y: (place += 1), deletedAt: null, archivedAt: null, ...due }) as Bit;
const step = (id: string, parentId: string, title: string, due: At) =>
  ({ id, parentId, title, status: "incomplete", order: (place += 1), time: due.deadline, timeAllDay: due.deadlineAllDay }) as Chunk;

const ORANGE = "hsl(30, 60%, 45%)";
const BLUE = "hsl(210, 60%, 45%)";
const GREEN = "hsl(140, 60%, 45%)";

const FEW: LiveRows = {
  nodes: [node("kitchen", "move", "주방", "Utensils", ORANGE, at(23))],
  bits: [bit("pack", "move", "짐 싸기", at(22)), bit("net", "move", "인터넷 설치 기사 방문", at(20, 15)), bit("junk", "move", "안 쓰는 가구 버리기", at(24)), bit("bowls", "kitchen", "그릇 포장하기", at(21))],
  chunks: [step("books", "pack", "책 묶기", at(18)), step("clothes", "pack", "겨울옷 싸기", at(21))],
};
const MANY: LiveRows = {
  nodes: [...FEW.nodes, node("living", "move", "거실", "Lightbulb", BLUE, at(22))],
  bits: [
    ...FEW.bits,
    bit("washer", "move", "세탁기 분리 예약", at(19)),
    bit("curtain", "move", "커튼 떼어 세탁하고 새집 창문 크기에 맞는지 미리 재어 보기", at(21)),
    bit("hello", "move", "이웃에 인사하기", at(25)),
    bit("fridge", "kitchen", "냉장고 비우기", at(22)),
    bit("spice", "kitchen", "오래된 양념 버리기", at(19)),
    bit("shelf", "living", "책장 비우기", at(20)),
    bit("tv", "living", "텔레비전 포장하기", at(21)),
  ],
  chunks: [...FEW.chunks, step("paper", "bowls", "신문지 모으기", at(19))],
};
const DEEP: LiveRows = {
  nodes: [...FEW.nodes, node("dishes", "kitchen", "그릇장", "Box", GREEN, at(22))],
  bits: [...FEW.bits, bit("glass", "dishes", "유리컵 싸기", at(20)), bit("label", "dishes", "상자에 이름 쓰기", at(21))],
  chunks: [...FEW.chunks, step("wrap", "glass", "완충재 사 오기", at(18))],
};
const SAME_DAY: LiveRows = { nodes: [], bits: [bit("net", "move", "인터넷 설치 기사 방문", at(27, 15)), bit("fee", "move", "관리비 정산", at(27))], chunks: [] };

const ask = (rows: LiveRows, over: Partial<{ item: Parameters<typeof listPull>[0]; title: string; due: At }> = {}): PullRequest => {
  const { item = { table: "nodes", id: "move" }, title = "이사", due = at(16) } = over;
  const before = at(27);
  return { kind: item.table === "nodes" ? "project" : "task", title, before, due, rows: listPull(item, { before, due, rows }) };
};
const SPECIMENS = {
  few: ask(FEW),
  many: ask(MANY),
  "third level": ask(DEEP),
  "a task's steps": ask(FEW, { item: { table: "bits", id: "pack" }, title: "짐 싸기" }),
  "the same day": ask(SAME_DAY, { due: at(27, 14) }),
  "a long name": ask(FEW, { title: "세탁소에서 옷 찾아오면서 우산도 같이 맡기고 오는 길에 우체국 들르기" }),
};

export function PullWindowSpecimens() {
  const [request, setRequest] = useState<PullRequest | null>(null);
  const close = () => setRequest(null);
  return (
    <div className="flex flex-wrap gap-3 rounded-[10px] bg-white p-6">
      {Object.entries(SPECIMENS).map(([name, specimen]) => (
        <Button key={name} variant="normal" data-specimen-open={`pull-${name.replaceAll(/[^a-z]+/g, "-")}`} onClick={() => setRequest({ ...specimen })}>
          {name}
        </Button>
      ))}
      <PullWindow onAlone={close} onGiveUp={close} onTogether={close} request={request} />
    </div>
  );
}
