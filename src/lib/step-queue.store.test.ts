import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Chunk, ChunkPlaceByDate } from "@/lib/db/schema";
import { A, B, BIT, BOOM, C, LOST, stepServer, uuid } from "@/lib/db/step-server-test-utils";
import { WriteOfflineError, WriteOutcomeUnknownError } from "@/lib/db/write-errors";
import { sendCheckedDates, sendWaitingDates, StepQueue, stepQueue } from "./step-queue";

// The queue of a task's dates on the real store (SPEC Bit Detail Popup, "A step's place", From Phase 75).

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
const settle = (ms = 0) => vi.advanceTimersByTimeAsync(ms);
const D = uuid(14);

async function setup(options: Parameters<typeof stepServer>[0] & { queue?: StepQueue } = {}) {
  const t = await stepServer(options);
  const queue = options.queue ?? new StepQueue();
  const ends: string[] = [];
  const placed: string[] = [];
  const press = { over: Promise.resolve() };
  const read = vi.fn(() => t.store.getChunks(BIT));
  const open = () =>
    queue.open({
      pressOver: () => press.over,
      onPlacing: (id) => void placed.push(id),
      onRefused: (id) => void placed.push(`${id} back`),
    });
  const give = (id: string, day: number | null, more: { mark?: ReturnType<StepQueue["choose"]>; takesPlace?: boolean; check?: () => Promise<(() => void) | null> } = {}) =>
    queue.give(more.mark ?? queue.choose(id), {
      due: { deadline: day, deadlineAllDay: false },
      takesPlace: more.takesPlace ?? day !== null,
      read,
      check: more.check,
      write: (place?: ChunkPlaceByDate) => t.store.updateChunk(id, { time: day, timeAllDay: false }, { report: false, ...(place ? { place } : {}) }),
      onEnd: (error) => void ends.push(error === null ? "saved" : error instanceof WriteOutcomeUnknownError ? `unknown ${error.kept}` : error instanceof WriteOfflineError ? "offline" : "refused"),
    });
  const add = (title: string) =>
    queue.add(read, (order) => t.store.createChunk({ title, description: "", time: null, timeAllDay: false, order, parentId: BIT }, { report: false }).then(() => undefined));
  const byHand = async (ids: string[]) => {
    const release = queue.movedByHand();
    await queue.arrived();
    await queue.track(t.store.reorderChunks(BIT, ids, { report: false })).catch(() => undefined);
    release();
  };
  /** Each request is answered in its turn, until none is left. */
  const answerAll = async (from = 0) => {
    for (let turn = from; turn < t.requests.length; turn += 1) {
      await t.requests[turn].answer();
      await settle();
    }
  };
  return { ...t, queue, ends, placed, press, read, open, give, add, byHand, answerAll, remove: (id: string) => queue.follow(() => t.store.deleteChunk(id)) };
}

describe("a date given for a step", () => {
  it.each([["never open", false, false], ["closed", true, true], ["open", true, false]])("is one request with its place, its task's window %s", async (_how, isOpened, isClosed) => {
    const t = await setup();
    const close = isOpened ? t.open() : () => {};
    if (isClosed) close();
    t.give(C, 26);
    await settle();
    expect(await t.shown()).toBe("a25 c26 b27");
    expect(t.sent()).toEqual(["c26 after a"]);
    expect(t.placed).toEqual(isOpened && !isClosed ? [C] : []);
    expect(t.queue.getShown().get(C)).toEqual({ deadline: 26, deadlineAllDay: false });
    await t.answerAll();
    expect([t.server(), t.ends, t.queue.getShown().size, t.requests.length]).toEqual(["a25 c26 b27", ["saved"], 0, 1]);
  });

  it("goes back whole when it is refused, and offline nothing goes", async () => {
    const t = await setup();
    t.open();
    t.give(C, 26);
    await settle();
    await t.requests[0].answer(BOOM);
    await settle();
    expect([await t.shown(), t.ends, t.placed]).toEqual(["a25 b27 c31", ["refused"], [C, `${C} back`]]);
    const off = await setup({ offline: true });
    off.give(C, 26);
    await settle();
    expect([off.requests.length, off.ends, off.queue.getShown().size]).toEqual([0, ["offline"], 0]);
  });

  it("waits for a hold, also one that began as the steps were read, and shows meanwhile", async () => {
    const t = await setup();
    const held = t.queue.hold();
    t.give(C, 26);
    await settle(60_000);
    expect([t.requests.length, t.queue.getShown().has(C)]).toEqual([0, true]);
    let later = () => {};
    t.read.mockImplementationOnce(async () => {
      later = t.queue.hold();
      return t.store.getChunks(BIT);
    });
    held();
    await settle();
    expect(t.requests).toHaveLength(0);
    later();
    await settle();
    expect(t.sent()).toEqual(["c26 after a"]);
  });

  it("waits for the press of the window that is open then", async () => {
    const t = await setup();
    t.open();
    let over = () => {};
    t.press.over = new Promise((resolve) => (over = resolve));
    t.give(C, 26);
    await settle();
    expect(t.requests).toHaveLength(0);
    // Nothing of it holds a date that moves no row.
    t.give(B, null);
    await settle();
    expect(t.sent()).toEqual(["b"]);
    over();
    await settle();
    await t.answerAll();
    expect(t.sent()).toEqual(["b", "c26"]);
    // No row moved, so none is marked. The next press holds the next date.
    expect(t.placed).toEqual([]);
    t.press.over = new Promise(() => {});
    t.give(C, 20);
    await settle();
    expect(t.requests).toHaveLength(2);
  });

  it("goes at once and without a place under a hold when no row moves, and closes no gap", async () => {
    const t = await setup({ orders: [0, 4, 9] });
    t.queue.hold();
    t.give(C, 30);
    await settle();
    await t.answerAll();
    expect([t.sent(), await t.shown()]).toEqual([["c30"], "a25 b27 c30 at 0,4,9"]);
  });

  it("is not sent when the step has it already, or is gone, or its task is, or the account was left", async () => {
    const t = await setup();
    const held = t.queue.hold();
    t.give(C, 26);
    t.change((steps) => steps.filter(({ id }) => id !== C));
    await t.snapshot.refetch();
    held();
    t.give(B, 27);
    await settle();
    const again = t.queue.hold();
    t.give(B, 20);
    t.snapshot.reset();
    again();
    await settle();
    expect([t.requests.length, t.ends, t.queue.getShown().size]).toEqual([0, [], 0]);
  });
});

describe("one choice waits for each step", () => {
  it("a newer one takes its place, and so does a clear", async () => {
    const t = await setup();
    const held = t.queue.hold();
    const older = t.queue.choose(C);
    t.give(C, 26, { mark: older });
    expect(t.queue.isNewest(older)).toBe(true);
    t.give(C, 20);
    expect(t.queue.isNewest(older)).toBe(false);
    held();
    await settle();
    await t.answerAll();
    expect([t.sent(), t.ends]).toEqual([["c20 after none"], ["saved"]]);
    t.queue.hold();
    t.give(B, 19);
    t.give(B, null);
    await settle();
    await t.answerAll(1);
    expect(t.sent().slice(1)).toEqual(["b"]);
  });

  it("taken back, nothing goes, and the one on its way is the newest again", async () => {
    const t = await setup();
    const sent = t.queue.choose(C);
    t.give(C, 26, { mark: sent });
    await settle();
    const held = t.queue.hold();
    t.give(C, 20);
    expect(t.queue.isNewest(sent)).toBe(false);
    t.queue.takeBack(C);
    held();
    await t.answerAll();
    expect([t.queue.isNewest(sent), t.sent(), t.queue.getShown().size]).toEqual([true, ["c26 after a"], 0]);
  });

  it("given while the steps are read, the newer one alone goes", async () => {
    const t = await setup();
    t.read.mockImplementationOnce(async () => {
      t.give(C, 20);
      return t.store.getChunks(BIT);
    });
    t.give(C, 26);
    await settle();
    await t.answerAll();
    expect(t.sent()).toEqual(["c20 after none"]);
  });

  it("the answer to an older one leaves the newer one showing", async () => {
    const t = await setup();
    t.give(C, 26);
    await settle();
    t.give(C, 20);
    await settle();
    await t.requests[0].answer();
    expect(t.queue.getShown().get(C)?.deadline).toBe(20);
  });

  it("only its time cleared, the new day keeps its place", async () => {
    const t = await setup();
    const held = t.queue.hold();
    t.give(C, 26);
    t.give(C, 20, { takesPlace: false });
    held();
    await settle();
    expect(t.sent()).toEqual(["c20 after none"]);
  });
});

describe("dates that waited together", () => {
  it("one that is cleared goes at once, and one that waited for another once that is taken back", async () => {
    const t = await setup();
    t.queue.hold();
    t.give(B, 19);
    t.give(C, 30);
    t.give(A, 40);
    t.give(A, null);
    await settle();
    await t.answerAll();
    expect(t.sent()).toEqual(["a"]);
    t.queue.takeBack(B);
    await settle();
    expect(t.sent()).toEqual(["a", "c30"]);
  });

  it("go in the order they were chosen, each by its own call; those that wait count as undated", async () => {
    const t = await setup({ days: [1, 3, 5] });
    const held = t.queue.hold();
    t.give(C, 2);
    t.give(B, 2);
    held();
    await settle();
    await t.answerAll();
    expect([t.server(), t.requests.length]).toEqual(["a1 b2 c2", 2]);
  });

  it("the mark says the order, not the moment they were given", async () => {
    const t = await setup({ days: [16, 16, 14, 18] });
    const held = t.queue.hold();
    const [first, second] = [t.queue.choose(A), t.queue.choose(B)];
    t.give(B, 15, { mark: second });
    t.give(A, 15, { mark: first });
    held();
    await settle();
    await t.answerAll();
    expect(t.server()).toBe("c14 a15 b15 d18");
  });

  it("one for which no row moves does not go before another that may change that", async () => {
    const t = await setup();
    const held = t.queue.hold();
    t.give(B, 24);
    t.give(C, 26);
    await settle();
    expect(t.requests).toHaveLength(0);
    t.queue.takeBack(B);
    held();
    await settle();
    await t.answerAll();
    expect(t.server()).toBe("a25 c26 b27");
  });
});

describe("a date under a hold beside a write without an answer", () => {
  it.each([
    ["a clear", (t: Awaited<ReturnType<typeof setup>>) => t.give(B, null), "a25 c26 b27"],
    ["an order by hand", (t: Awaited<ReturnType<typeof setup>>) => void t.byHand([A, C, B]), "a25 c26 b27"],
  ])("waits when %s could still be refused, and then stands right", async (_what, begin, wanted) => {
    const t = await setup();
    begin(t);
    await settle();
    const held = t.queue.hold();
    t.give(C, 26);
    await settle();
    expect(t.requests).toHaveLength(1);
    await t.requests[0].answer(BOOM);
    await settle();
    // It would move now, and the rows are still held.
    expect(t.requests).toHaveLength(1);
    held();
    await settle();
    await t.answerAll(1);
    expect(t.server()).toBe(wanted);
  });

  it("waits for the read after one that was lost", async () => {
    const t = await setup();
    t.fetchSnapshot.mockRejectedValueOnce(new Error("offline"));
    t.give(B, null);
    await settle();
    await t.requests[0].answer(LOST);
    await settle();
    expect(t.ends).toEqual(["unknown null"]);
    const held = t.queue.hold();
    t.give(C, 30);
    await settle();
    expect(t.requests).toHaveLength(1);
    held();
    await settle();
    await t.answerAll(1);
    expect(t.server()).toBe("a25 b27 c30");
    // The steps are right again: one for which no row moves goes at once.
    t.queue.hold();
    t.give(C, 29);
    await settle();
    expect(t.sent().at(-1)).toBe("c29");
  });

  it.each([["an order by hand that comes late", "late"], ["a change that the queue does not know of", "pull"]])("stands right after %s", async (_what, kind) => {
    const t = await setup();
    if (kind === "late") {
      void t.byHand([C, A, B]);
      await settle();
      await settle(1_000);
    } else void t.store.updateChunk(B, { time: null }, { report: false }).catch(() => undefined);
    await settle();
    t.queue.hold();
    t.give(C, kind === "late" ? 30 : 26);
    await settle();
    await t.requests[0].answer(kind === "late" ? undefined : BOOM);
    await settle();
    await t.answerAll(1);
    expect(t.server()).toBe(kind === "late" ? "a25 b27 c30" : "a25 c26 b27");
  });

  it("goes under the hold once the write before it has its answer", async () => {
    const t = await setup();
    t.give(C, 26);
    await settle();
    t.queue.hold();
    t.give(B, 28);
    await settle();
    expect(t.requests).toHaveLength(1);
    await t.requests[0].answer();
    await settle();
    expect(t.sent()).toEqual(["c26 after a", "b28"]);
  });

  it("moves no row under the hold once a delete before it makes it move", async () => {
    const t = await setup({ days: [31, 25, 27] });
    void t.remove(B);
    await settle();
    const held = t.queue.hold();
    t.give(C, 26);
    await settle();
    await t.requests[0].answer();
    await settle();
    expect(t.requests).toHaveLength(1);
    held();
    await settle();
    await t.answerAll(1);
    expect(t.server()).toBe("c26 a31");
  });

  it("goes under the hold once a delete before it has its answer", async () => {
    const t = await setup();
    void t.remove(A);
    await settle();
    t.queue.hold();
    t.give(C, 30);
    await settle();
    expect(t.requests).toHaveLength(1);
    await t.requests[0].answer();
    await settle();
    expect(t.sent()).toEqual(["delete_chunk", "c30"]);
  });
});

describe("a move by hand", () => {
  it("while the date waits: the date goes without its place, before the order", async () => {
    const t = await setup();
    t.queue.hold();
    t.give(C, 26);
    await settle();
    void t.byHand([C, B, A]);
    await settle();
    await t.answerAll();
    expect([t.sent(), t.server()]).toEqual([["c26", "reorder_chunks"], "c26 b27 a25"]);
  });

  it("while it is on its way: the order follows and wins, also when the date is refused", async () => {
    for (const end of [undefined, BOOM]) {
      const t = await setup();
      t.give(C, 26);
      await settle();
      void t.byHand([B, A, C]);
      await settle();
      expect(t.requests).toHaveLength(1);
      await t.requests[0].answer(end);
      await settle();
      await t.answerAll(1);
      expect(t.server()).toBe(end ? "b27 a25 c31" : "b27 a25 c26");
      expect(await t.shown()).toBe(t.server());
    }
  });

  it("before the choice does not stop it; the date waits for the order's answer", async () => {
    const t = await setup();
    void t.byHand([B, A, C]);
    await settle();
    t.give(C, 26);
    await settle();
    expect(t.requests).toHaveLength(1);
    await t.answerAll();
    expect(t.server()).toBe("b27 a25 c26");
    void t.byHand([A, B, C]);
    await settle();
    t.give(B, 20);
    await settle();
    expect(t.queue.getShown().has(B)).toBe(true);
    expect((await t.store.getChunks(BIT)).find(({ id }) => id === B)?.time).toBe(27);
    await t.answerAll(2);
    expect(t.server()).toBe("b20 a25 c26");
    // Chosen before the move, and given after it.
    const mark = t.queue.choose(A);
    void t.byHand([C, B, A]);
    await settle();
    t.give(A, 19, { mark });
    await settle();
    await t.answerAll(4);
    expect(t.server()).toBe("c26 b20 a19");
  });
});

describe("a new step beside a place", () => {
  it.each([["saved", undefined, "a25 c26 b27 n m"], ["refused", BOOM, "a25 b27 c31 n m"]])("takes its number once the place is %s, in a list with gaps", async (_how, end, wanted) => {
    const t = await setup({ orders: [0, 4, 9] });
    t.give(C, 26);
    await settle();
    void t.add("n");
    void t.add("m");
    await settle();
    expect(t.requests).toHaveLength(1);
    await t.requests[0].answer(end);
    await settle();
    await t.answerAll(1);
    expect(t.server()).toBe(wanted);
    expect(new Set(t.list().map(({ order }) => order)).size).toBe(5);
  });

  it("that waits for a place goes before the next place", async () => {
    const t = await setup({ orders: [0, 4, 9] });
    t.give(C, 26);
    await settle();
    void t.add("n");
    t.give(B, 24);
    await settle();
    await t.requests[0].answer();
    await settle();
    expect(t.sent()).toEqual(["c26 after a", "create_chunk"]);
    await t.answerAll(1);
    expect(t.server()).toBe("b24 a25 c26 n");
  });

  it("waits for both of two places", async () => {
    const t = await setup({ orders: [0, 4, 9] });
    t.give(C, 26);
    t.give(B, 24);
    await settle();
    void t.add("n");
    await settle();
    await t.requests[0].answer();
    await settle();
    expect(t.requests).toHaveLength(2);
    await t.requests[1].answer(BOOM);
    await settle();
    await t.answerAll(2);
    // The known limit: 26 was placed while 24 waited, and 24 was refused.
    expect(t.server()).toBe("a25 b27 c26 n");
  });

  it("without an answer holds a date with a place back, not one that moves no row", async () => {
    const t = await setup();
    void t.add("n");
    await settle();
    t.give(B, null);
    await settle();
    expect(t.sent()).toEqual(["create_chunk", "b"]);
    await t.requests[1].answer();
    t.give(C, 20);
    await settle();
    expect(t.requests).toHaveLength(2);
    await t.answerAll();
    expect([t.sent().at(-1), t.server()]).toEqual(["c20 after none", "c20 a25 b n"]);
  });

  it("made and deleted beside a place does not come back from the late answer", async () => {
    const t = await setup();
    t.give(C, 26);
    await settle();
    void t.add("n");
    await settle();
    expect(t.sent()).toEqual(["c26 after a"]);
    await t.requests[0].answer();
    await settle();
    await t.requests[1].answer();
    const made = (await t.store.getChunks(BIT)).find(({ title }: Chunk) => title === "n")!;
    void t.remove(made.id);
    t.give(C, 20);
    await settle();
    await t.answerAll(2);
    expect([t.server(), await t.shown()]).toEqual(["c20 a25 b27", "c20 a25 b27"]);
  });
});

describe("a delete beside a date", () => {
  it.each([["gone", undefined, "b27 c28"], ["refused", BOOM, "a25 b27 c28"]])("the date with its place waits for it: %s", async (_how, end, wanted) => {
    const t = await setup({ days: [25, 27, 20] });
    void t.remove(A);
    await settle();
    t.queue.hold()();
    t.give(C, 28);
    await settle();
    expect(t.requests).toHaveLength(1);
    await t.requests[0].answer(end);
    await settle();
    await t.answerAll(1);
    expect(t.server()).toBe(wanted);
  });

  it("waits for a place on its way", async () => {
    const t = await setup();
    t.give(C, 26);
    await settle();
    void t.remove(A);
    await settle();
    expect(t.requests).toHaveLength(1);
    await t.answerAll();
    expect([t.server(), await t.shown()]).toEqual(["c26 b27", "c26 b27 at 1,2"]);
  });
});

describe("two places on their way", () => {
  it("the first refused: the second stands right", async () => {
    const t = await setup();
    t.give(C, 2);
    t.give(B, 3);
    await settle();
    expect(await t.shown()).toBe("c2 b3 a25");
    await t.requests[0].answer(BOOM);
    await settle();
    await t.answerAll(1);
    expect([t.server(), await t.shown(), t.ends]).toEqual(["b3 a25 c31", "b3 a25 c31", ["refused", "saved"]]);
  });
});

it("sends what waits without its place before the task goes", async () => {
  const t = await setup({ queue: stepQueue("leaving") });
  t.queue.hold();
  t.give(C, 26);
  t.give(B, 20);
  await sendWaitingDates("leaving");
  await t.answerAll();
  expect(t.server()).toBe("a25 b20 c26");
  await sendWaitingDates("never given");
});

it("holds a new step back until every order that is tracked has ended", async () => {
  const queue = new StepQueue();
  let end = () => {};
  void queue.track(new Promise((resolve) => (end = resolve)));
  void queue.track(Promise.resolve());
  const send = vi.fn(async () => {});
  void queue.add(async () => [], send);
  await settle();
  expect(send).not.toHaveBeenCalled();
  end();
  await settle();
  expect(send).toHaveBeenCalledOnce();
});

it("says what a delete's end means for the step", () => {
  const queue = new StepQueue();
  expect(queue.judgeDelete(D, new WriteOutcomeUnknownError(null))).toBe("unknown");
  expect(queue.judgeDelete(D, new WriteOfflineError())).toBe("unknown");
  expect(queue.judgeDelete(D, new WriteOutcomeUnknownError(false))).toBe("there");
  expect(queue.judgeDelete(D, new WriteOfflineError())).toBe("there");
  expect(queue.judgeDelete(D, null)).toBe("gone");
});

// A yes on the Calendar reads the account before its date goes (Task 364).
describe("a date with a check", () => {
  function checking() {
    let end!: (refuse: (() => void) | null) => void;
    const check = vi.fn(() => new Promise<(() => void) | null>((resolve) => (end = resolve)));
    return { check, end: async (refuse: (() => void) | null) => (end(refuse), await settle()) };
  }

  it("shows at once, is checked once, and goes with its place when it may", async () => {
    const t = await setup();
    const press = t.open();
    const c = checking();
    t.give(C, 26, c);
    await settle();
    expect([t.requests.length, t.queue.getShown().has(C)]).toEqual([0, true]);
    await c.end(null);
    expect(t.sent()).toEqual(["c26 after a"]);
    await t.answerAll();
    expect([c.check.mock.calls.length, t.ends, t.server()]).toEqual([1, ["saved"], "a25 c26 b27"]);
    press();
  });

  it.each(["before", "after"])("refused, it goes back and says so once, and another step's date chosen %s it is sent", async (when) => {
    const t = await setup();
    const c = checking();
    const told = vi.fn();
    if (when === "before") t.give(A, 28);
    t.give(C, 26, c);
    if (when === "after") t.give(A, 28);
    await settle();
    // It waited for nobody, and the other counts as undated.
    expect(t.sent()).toEqual(["a28 after b"]);
    await c.end(told);
    await t.answerAll();
    expect([told.mock.calls.length, t.requests.length, t.server(), t.queue.getShown().size]).toEqual([1, 1, "b27 a28 c31", 0]);
  });

  it("counts as undated for the place of another, whatever is stored", async () => {
    const t = await setup();
    t.give(C, 26, checking());
    t.give(A, 32);
    await settle();
    expect(t.sent()).toEqual(["a32 after b"]);
  });

  it("a clear of another step goes at once meanwhile", async () => {
    const t = await setup();
    t.give(C, 26, checking());
    t.give(A, null);
    await settle();
    expect(t.sent()).toEqual(["a"]);
  });

  it("says nothing once it was taken back, or replaced", async () => {
    const t = await setup();
    const [first, second] = [checking(), checking()];
    const told = vi.fn();
    t.give(C, 26, first);
    t.queue.takeBack(C);
    await first.end(told);
    t.give(C, 26, second);
    t.give(C, 28);
    await second.end(told);
    await t.answerAll();
    expect([told.mock.calls.length, t.sent()]).toEqual([0, ["c28"]]);
  });

  it("Trash does not wait for it, and a promotion does", async () => {
    const queue = stepQueue("checked-task");
    const t = await setup({ queue });
    const c = checking();
    t.give(C, 26, c);
    const order: string[] = [];
    void sendWaitingDates("checked-task").then(() => order.push("trash"));
    void sendCheckedDates("checked-task").then(() => order.push("promotion"));
    await settle();
    expect([order, t.requests.length]).toEqual([["trash"], 0]);
    await c.end(null);
    expect([order, t.requests.length]).toEqual([["trash", "promotion"], 1]);
  });

  it("is over without a word when its task has gone by then", async () => {
    const t = await setup();
    const c = checking();
    t.give(C, 26, c);
    t.read.mockResolvedValue([]);
    await c.end(null);
    expect([t.requests.length, t.ends, t.queue.getShown().size]).toEqual([0, [], 0]);
  });
});
