import { beforeEach, describe, expect, it, vi } from "vitest";
import { WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import type { Chunk } from "@/types";
import { StepQueue } from "./step-queue";

const report = vi.hoisted(() => vi.fn());
const connection = vi.hoisted(() => ({ isOffline: false }));
vi.mock("@/lib/feedback/create-refusal", () => ({ reportStepOrderFailure: report }));
vi.mock("@/lib/db/connection", () => ({ getConnectionMonitor: () => ({ isOffline: () => connection.isOffline }) }));

const day = (date: number | null) => (date === null ? null : new Date(2027, 0, date).getTime());
let account: Chunk[];
const has = (...steps: [string, number | null][]) => {
  account = steps.map(([id, date], order) => ({ id, title: id.toUpperCase(), time: day(date), timeAllDay: date !== null, order }) as Chunk);
};
const reorder = vi.fn<(bitId: string, ids: readonly string[], options: object) => Promise<void>>();
const onPlacing = vi.fn();
const read = vi.fn(async () => account);
const sent = () => reorder.mock.calls.map(([, ids]) => ids.join(""));
const settle = () => new Promise((resolve) => setTimeout(resolve, 5));
let queue: StepQueue;

beforeEach(() => {
  vi.clearAllMocks();
  connection.isOffline = false;
  reorder.mockReset().mockImplementation(async (_bit, ids) => {
    account = ids.map((id, order) => ({ ...account.find((step) => step.id === id)!, order }));
  });
  read.mockReset().mockImplementation(async () => account);
  queue = new StepQueue("bit");
  queue.open({ read, reorder, onPlacing });
  has(["a", 14], ["b", 18], ["c", 16]);
});

describe("StepQueue", () => {
  it("places a step once its date is saved, by one order that the store does not report", async () => {
    queue.saved(queue.choose("c"));
    await settle();
    expect(reorder.mock.calls).toEqual([["bit", ["a", "c", "b"], { report: false }]]);
    expect(onPlacing).toHaveBeenCalledExactlyOnceWith(["c"]);
  });

  it("sends nothing for a step that stands right", async () => {
    has(["a", 14], ["c", 16], ["b", 18]);
    queue.saved(queue.choose("c"));
    await settle();
    expect(reorder).not.toHaveBeenCalled();
  });

  it("waits for each hold, and places steps that waited together in the order they were chosen", async () => {
    has(["a", 16], ["b", 16], ["c", 14], ["d", 18]);
    const [one, two] = [queue.hold(), queue.hold()];
    const [first, second] = [queue.choose("a"), queue.choose("b")];
    // Answered the other way round.
    queue.saved(second);
    queue.saved(first);
    await settle();
    one();
    await settle();
    expect(reorder).not.toHaveBeenCalled();
    two();
    await settle();
    expect(sent()).toEqual(["cabd"]);
  });

  it("does not send what a hold that began during the read forbids", async () => {
    let release!: () => void;
    read.mockImplementationOnce(async () => {
      release = queue.hold();
      return account;
    });
    queue.saved(queue.choose("c"));
    await settle();
    expect(reorder).not.toHaveBeenCalled();
    release();
    await settle();
    expect(sent()).toEqual(["acb"]);
  });

  it("gives way to a move by hand since the choice, not to one before it", async () => {
    const before = queue.choose("c");
    queue.movedByHand();
    queue.saved(before);
    await settle();
    expect(reorder).not.toHaveBeenCalled();
    queue.saved(queue.choose("c"));
    await settle();
    expect(sent()).toEqual(["acb"]);
  });

  it("lets go of what waits when the steps are moved by hand, or its date is not known", async () => {
    for (const end of [() => queue.movedByHand(), () => queue.forget("c")]) {
      const release = queue.hold();
      queue.saved(queue.choose("c"));
      end();
      release();
      await settle();
    }
    expect(reorder).not.toHaveBeenCalled();
  });

  it("waits for a new step, and names it; the next new step waits for the order", async () => {
    let made!: () => void;
    void queue.follow(() => new Promise((resolve) => (made = () => resolve())));
    await settle();
    queue.saved(queue.choose("c"));
    await settle();
    expect(reorder).not.toHaveBeenCalled();
    account = [...account, { ...account[0], id: "n", time: null, order: 3 }];
    let ordered!: () => void;
    reorder.mockImplementationOnce(() => new Promise((resolve) => (ordered = () => resolve())));
    made();
    await settle();
    expect(sent()).toEqual(["acbn"]);
    const create = vi.fn(async () => {});
    void queue.follow(create);
    await settle();
    expect(create).not.toHaveBeenCalled();
    ordered();
    await settle();
    expect(create).toHaveBeenCalledOnce();
  });

  it("goes by the newer of two dates for one step, and counts it there", async () => {
    has(["a", 16], ["b", 16], ["c", 14]);
    const release = queue.hold();
    const [older, , newer] = [queue.choose("a"), queue.saved(queue.choose("b")), queue.choose("a")];
    queue.saved(newer);
    queue.saved(older);
    release();
    await settle();
    // b was chosen before a's newer date.
    expect(sent()).toEqual(["cba"]);
  });

  it("goes on without its window, and shows nothing there", async () => {
    const close = queue.open({ read, reorder, onPlacing });
    const release = queue.hold();
    queue.saved(queue.choose("c"));
    close();
    release();
    await settle();
    expect(sent()).toEqual(["acb"]);
    expect(onPlacing).not.toHaveBeenCalled();
  });

  it.each([
    ["refused", new WriteRejectedError("rejected", { code: "invalid_input" })],
    ["unknown", new WriteOutcomeUnknownError(null)],
  ])("tells once that the place of the step failed: %s", async (_how, error) => {
    reorder.mockReset().mockRejectedValueOnce(error);
    queue.saved(queue.choose("c"));
    await settle();
    expect(report).toHaveBeenCalledExactlyOnceWith(error, "C");
    expect(reorder).toHaveBeenCalledOnce();
  });

  it("sends nothing offline and says it once; says nothing of a step that is gone", async () => {
    connection.isOffline = true;
    queue.saved(queue.choose("c"));
    await settle();
    expect(reorder).not.toHaveBeenCalled();
    expect(report).toHaveBeenCalledExactlyOnceWith(null, "C");
    connection.isOffline = false;
    report.mockClear();
    reorder.mockReset().mockImplementationOnce(async () => {
      account = account.filter(({ id }) => id !== "c");
      throw new WriteRejectedError("rejected", { code: "invalid_input" });
    });
    queue.saved(queue.choose("c"));
    await settle();
    expect(report).not.toHaveBeenCalled();
  });
});
