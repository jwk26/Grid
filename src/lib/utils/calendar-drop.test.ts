import { describe, expect, it } from "vitest";
import { calendarDrop, type CalendarDropAnswer, type CalendarDropItem } from "./calendar-drop";
import { calendarRows, type AccountRows } from "./calendar-list";
import { allDay, bit, chunk, june, madeUpAccount, node, timed } from "./calendar-rows.fixture";
import { getNodeCompletions } from "./completion";

const NONE = { deadline: null, deadlineAllDay: false };
type Date_ = { deadline: number | null; deadlineAllDay: boolean };
const stepDue = ({ deadline, deadlineAllDay }: Date_) => ({ time: deadline, timeAllDay: deadlineAllDay });

/** Site holds Pages and the task Copy, which holds the step Review. */
function account({ site = NONE, pages = NONE, copy = NONE, review = NONE }: { site?: Date_; pages?: Date_; copy?: Date_; review?: Date_ }): AccountRows {
  return calendarRows({
    nodes: [node("site", site), node("pages", { parentId: "site", x: 1, ...pages })],
    bits: [bit("copy", "site", copy)],
    chunks: [chunk("review", "copy", stepDue(review))],
  });
}
const SITE = { id: "site", type: "node" } as const;
const PAGES = { id: "pages", type: "node" } as const;
const COPY = { id: "copy", type: "bit" } as const;
const REVIEW = { id: "review", type: "chunk" } as const;
const onDay = (item: CalendarDropItem, day: number, rows: AccountRows) => calendarDrop(item, { kind: "day", day: june(day) }, rows);
/** What matters of an answer, in short. */
const short = (answer: CalendarDropAnswer) =>
  answer.kind === "day" ? { due: answer.due, asks: answer.earlierParent?.id ?? null, pull: answer.pull.map(({ id }) => id) } : answer.kind;

function inZone<T>(zone: string, run: () => T): T {
  const before = process.env.TZ;
  process.env.TZ = zone;
  try {
    return run();
  } finally {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  }
}

describe("the date that a drop gives", () => {
  const KINDS = [
    ["a project", PAGES, (due: Date_) => account({ pages: due })],
    ["a task", COPY, (due: Date_) => account({ copy: due })],
    ["a step", REVIEW, (due: Date_) => account({ review: due })],
  ] as const;

  it.each(KINDS)("%s without a date gets the day, all day", (_, item, rows) => {
    expect(short(onDay(item, 12, rows(NONE)))).toEqual({ due: allDay(12), asks: null, pull: [] });
    // Cleared, with the flag left from before; and the other way round no time comes back.
    expect(short(onDay(item, 12, rows({ deadline: null, deadlineAllDay: true })))).toMatchObject({ due: allDay(12) });
  });
  it.each(KINDS)("%s that is all day stays all day, and one with a time keeps it, earlier and later", (_, item, rows) => {
    for (const day of [8, 12]) {
      expect(short(onDay(item, day, rows(allDay(10))))).toMatchObject({ due: allDay(day) });
      expect(short(onDay(item, day, rows(timed(10, 15))))).toMatchObject({ due: timed(day, 15) });
      // Midnight is a time.
      expect(short(onDay(item, day, rows(timed(10, 0))))).toMatchObject({ due: timed(day, 0) });
    }
  });
  it("takes a day by any moment in it, and keeps a time to its seconds", () => {
    const at = (due: Date_) => calendarDrop(COPY, { kind: "day", day: june(12, 18, 30) }, account({ copy: due }));
    expect(at(allDay(10))).toMatchObject({ due: allDay(12) });
    expect(at({ deadline: june(10, 17, 5) + 7_089, deadlineAllDay: false })).toMatchObject({ due: { deadline: june(12, 17, 5) + 7_089, deadlineAllDay: false } });
  });
  it.each(KINDS)("%s let go on its own day is not written, later than its parent too", (_, item, rows) => {
    for (const due of [allDay(10), timed(10, 15), timed(10, 0), timed(10, 23)]) expect(onDay(item, 10, rows(due))).toEqual({ kind: "own-day" });
    const late = account({ site: allDay(5), pages: allDay(10), copy: item === COPY ? allDay(10) : allDay(6), review: allDay(10) });
    expect(onDay(item, 10, late)).toEqual({ kind: "own-day" });
  });
  it.each(KINDS)("%s loses its date on the left list only when it came from a day and has one", (_, item, rows) => {
    const onList = (due: Date_, isFromDay: boolean) => calendarDrop(item, { kind: "list", isFromDay }, rows(due)).kind;
    expect([onList(allDay(10), true), onList(timed(10, 9), true), onList(allDay(10), false), onList(NONE, true)]).toEqual(["clear", "clear", "none", "none"]);
  });
  it.each(KINDS)("%s that has gone is left alone", (_, { type }, rows) => {
    for (const target of [{ kind: "day", day: june(12) }, { kind: "list", isFromDay: true }] as const)
      expect(calendarDrop({ id: "gone", type }, target, rows(allDay(10)))).toEqual({ kind: "none" });
  });

  describe("where the clock changes", () => {
    const step = (time: Date, day: Date) =>
      calendarDrop(COPY, { kind: "day", day: day.getTime() }, { nodes: [node("site")], bits: [bit("copy", "site", { deadline: time.getTime(), deadlineAllDay: false })], chunks: [] });
    it("keeps the time by the clock over both changes", () =>
      inZone("America/New_York", () => {
        // 14 March 2027 has 23 hours and 7 November 25.
        for (const [month, day] of [[2, 14], [10, 7]]) {
          expect(step(new Date(2027, month, day - 1, 15, 30), new Date(2027, month, day))).toMatchObject({ due: { deadline: new Date(2027, month, day, 15, 30).getTime() } });
          expect(step(new Date(2027, month, day, 15, 30), new Date(2027, month, day + 1))).toMatchObject({ due: { deadline: new Date(2027, month, day + 1, 15, 30).getTime() } });
        }
      }));
    it("does not write the second 01:30 of a repeated hour on its own day", () =>
      inZone("America/New_York", () => {
        const second = new Date(new Date(2027, 10, 7, 1, 30).getTime() + 3_600_000);
        expect(second.getHours()).toBe(1);
        expect(step(second, new Date(2027, 10, 7))).toEqual({ kind: "own-day" });
      }));
  });
});

describe("the question about the parent", () => {
  it("is asked for a task later than its project, in its own time", () => {
    expect(short(onDay(COPY, 12, account({ site: allDay(11) })))).toEqual({ due: allDay(12), asks: "site", pull: [] });
    expect(short(onDay(COPY, 11, account({ site: allDay(11) })))).toMatchObject({ asks: null });
    expect(short(onDay(COPY, 11, account({ site: timed(11, 15), copy: timed(9, 14) })))).toMatchObject({ asks: null });
    expect(short(onDay(COPY, 11, account({ site: timed(11, 15), copy: timed(9, 16) })))).toMatchObject({ asks: "site" });
  });
  it("is asked for a task without a time on the very day its project is due at one", () => {
    expect(short(onDay(COPY, 11, account({ site: timed(11, 15) })))).toEqual({ due: allDay(11), asks: "site", pull: [] });
  });
  it("is never asked for a project", () => {
    expect(short(onDay(PAGES, 12, account({ site: allDay(11) })))).toEqual({ due: allDay(12), asks: null, pull: [] });
  });
  it("is asked for a step later than its task, and names the task", () => {
    expect(short(onDay(REVIEW, 12, account({ copy: allDay(11) })))).toEqual({ due: allDay(12), asks: "copy", pull: [] });
    expect(short(onDay(REVIEW, 11, account({ copy: timed(11, 15) })))).toMatchObject({ asks: "copy" });
    expect(short(onDay(REVIEW, 12, account({ site: allDay(12), copy: allDay(11) })))).toMatchObject({ asks: "copy" });
  });
  it("gives no date to a step that is later than its project too", () => {
    expect(onDay(REVIEW, 13, account({ site: allDay(12), copy: allDay(11) }))).toMatchObject({ kind: "refused", title: "review" });
    expect(onDay(REVIEW, 12, account({ site: timed(12, 15), copy: allDay(11) }))).toMatchObject({ kind: "refused", title: "review" });
  });
  it("lets a step pass its project's deadline while its task has none, or is that late itself", () => {
    expect(short(onDay(REVIEW, 13, account({ site: allDay(12) })))).toMatchObject({ asks: null });
    expect(short(onDay(REVIEW, 13, account({ site: allDay(12), copy: allDay(14) })))).toMatchObject({ asks: null });
  });
});

describe("what is later inside", () => {
  it("is listed for a first or an earlier date of a project and of a task", () => {
    expect(short(onDay(SITE, 10, account({ copy: allDay(12), pages: allDay(11) })))).toEqual({ due: allDay(10), asks: null, pull: ["copy", "pages"] });
    expect(short(onDay(COPY, 10, account({ copy: timed(14, 9), review: allDay(12) })))).toEqual({ due: timed(10, 9), asks: null, pull: ["review"] });
    expect(short(onDay(COPY, 15, account({ copy: allDay(14), review: allDay(16) })))).toMatchObject({ pull: [] });
  });
  it("can come with the question about the parent", () => {
    expect(short(onDay(COPY, 10, account({ site: allDay(9), review: allDay(12) })))).toEqual({ due: allDay(10), asks: "site", pull: ["review"] });
  });
});

// The rule again, written apart.
it("says what a second, separately written rule says, on made-up accounts", () => {
  const end = (due: Date_) => {
    const d = new Date(due.deadline!);
    return due.deadlineAllDay ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() - 1 : d.getTime();
  };
  const isLater = (a: Date_, b: Date_ | undefined) => b !== undefined && a.deadline !== null && b.deadline !== null && end(a) > end(b);
  const dateOf = (row: object) => ("time" in row ? { deadline: row.time, deadlineAllDay: (row as { timeAllDay?: boolean }).timeAllDay } : row) as Date_;
  const met: Record<string, number> = {};
  for (let seed = 1; seed <= 60; seed += 1) {
    const rows = calendarRows(madeUpAccount(seed));
    const done = getNodeCompletions(rows.nodes, rows.bits);
    const isOpen = (row: { id: string }) => ("status" in row ? row.status !== "complete" : done.get(row.id) !== "complete");
    for (const [type, list] of [["node", rows.nodes], ["bit", rows.bits], ["chunk", rows.chunks]] as const) {
      for (const row of list) {
        const now = dateOf(row);
        const parent = [...rows.nodes, ...rows.bits].find(({ id }) => id === row.parentId);
        for (let day = 7; day <= 13; day += 1) {
          const hour = now.deadline === null || now.deadlineAllDay ? null : new Date(now.deadline).getHours();
          const due = hour === null ? allDay(day) : timed(day, hour);
          const answer = onDay({ id: row.id, type }, day, rows);
          let expected: unknown;
          if (now.deadline !== null && new Date(now.deadline).getDate() === day) expected = "own-day";
          else {
            const isPastParent = type !== "node" && isLater(due, parent);
            const project = type === "chunk" ? rows.nodes.find(({ id }) => id === parent?.parentId) : undefined;
            const inside = type === "node" ? [...rows.nodes, ...rows.bits] : type === "bit" ? rows.chunks : [];
            const isEarlier = now.deadline === null || end(now) > end(due);
            const pulls = isEarlier && inside.some((child) => child.parentId === row.id && isOpen(child) && isLater(dateOf(child), due));
            expected = isPastParent && isLater(due, project) ? "refused" : { due, asks: isPastParent ? parent!.id : null, pulls };
          }
          const said = short(answer);
          const plain = typeof said === "string" ? said : { due: said.due, asks: said.asks, pulls: said.pull.length > 0 };
          expect(plain).toEqual(expected);
          const name = typeof plain === "string" ? plain : `${type}${plain.asks ? " asks" : ""}${plain.pulls ? " pulls" : ""}`;
          met[name] = (met[name] ?? 0) + 1;
        }
      }
    }
  }
  expect(Object.keys(met).sort()).toEqual(["bit", "bit asks", "bit asks pulls", "bit pulls", "chunk", "chunk asks", "node", "node pulls", "own-day", "refused"]);
  for (const count of Object.values(met)) expect(count).toBeGreaterThan(20);
});

// What is on screen while a date of the item waits, over what is stored (Task 364).
describe("with a date on screen that is not stored yet", () => {
  const drop = (item: CalendarDropItem, target: Parameters<typeof calendarDrop>[1], rows: AccountRows, due: Date_) => calendarDrop(item, target, rows, new Map([[item.id, due]]));
  const day = (date: number) => ({ kind: "day", day: june(date) }) as const;
  const LIST = { kind: "list", isFromDay: true } as const;

  it.each([["a task", COPY, "copy"], ["a step", REVIEW, "review"]] as const)("%s", (_, item, key) => {
    const rows = account({ [key]: allDay(10) });
    // The day it shows, and the one it has stored.
    expect(drop(item, day(12), rows, allDay(12))).toEqual({ kind: "own-day" });
    expect(drop(item, day(10), rows, allDay(12))).toMatchObject({ kind: "back" });
    // The time that shows is kept, so the stored day alone is not what is stored.
    expect(drop(item, day(10), rows, timed(12, 15))).toMatchObject({ kind: "day", due: timed(10, 15) });
    expect(drop(item, day(13), rows, timed(12, 15))).toMatchObject({ kind: "day", due: timed(13, 15) });
    // A first date that waits is taken back on the left list, and a clear that waits by the stored day.
    expect(drop(item, LIST, account({}), allDay(12))).toMatchObject({ kind: "back" });
    expect(drop(item, LIST, rows, allDay(12))).toEqual({ kind: "clear" });
    expect(drop(item, day(10), rows, NONE)).toMatchObject({ kind: "back" });
    expect(drop(item, LIST, rows, NONE)).toEqual({ kind: "none" });
  });
  it("takes a stored date back also when it is later than every parent's", () => {
    const rows = account({ site: allDay(5), copy: allDay(6), review: allDay(10) });
    expect(drop(REVIEW, day(10), rows, allDay(4))).toMatchObject({ kind: "back" });
  });
  it("lists what is inside by the stored date, which is what moves", () => {
    const rows = account({ copy: allDay(10), review: allDay(18) });
    expect(short(drop(COPY, day(15), rows, allDay(20)))).toMatchObject({ pull: [] });
    expect(short(drop(COPY, day(9), rows, allDay(20)))).toMatchObject({ pull: ["review"] });
  });
});
