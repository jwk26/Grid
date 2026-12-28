import { getConnectionMonitor } from "@/lib/db/connection";
import { WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { reportStepOrderFailure } from "@/lib/feedback/create-refusal";
import { stepOrder } from "@/lib/utils/step-place";
import type { Chunk } from "@/types";

// The order of a task's steps after a date (SPEC Bit Detail Popup, "A step's place"), apart from the window: it goes
// also when the window has closed, and a window opened again meets the same one. The server refuses an order that
// does not name every step, so a new step, a delete and an order never overlap.

/** One date chosen for a step. */
export type StepChoice = { stepId: string; at: number; /** The moves by hand before it. */ hand: number };

/** What became of a step's delete. */
export type DeleteAnswer = "gone" | "there" | "unknown";

type Window = {
  read: (bitId: string) => Promise<Chunk[]>;
  reorder: (bitId: string, ids: readonly string[], options: { report: false }) => Promise<void>;
  /** Right before the new order shows. */
  onPlacing: (moved: readonly string[]) => void;
};

export class StepQueue {
  /** The highest place that was given to a new step. */
  private lastPlace = -1;
  /** An order on its way. */
  reordering: Promise<unknown> | null = null;
  /** New steps and deletes without an answer. */
  private readonly onTheirWay = new Set<Promise<unknown>>();
  /** Steps whose date is saved, until they are placed. */
  private readonly dated = new Map<string, StepChoice>();
  /** Steps whose delete ended without an answer: they may still go. */
  private readonly unsure = new Set<string>();
  /** What the steps wait for: dates without an answer, a drag, a small window … */
  private readonly holds = new Set<object>();
  private choices = 0;
  private hand = 0;
  private window: Window | null = null;
  private isPlacing = false;

  constructor(private readonly bitId: string) {}

  /** Opens with the window; what it returns closes it. */
  open(window: Window): () => void {
    this.window = window;
    return () => {
      if (this.window === window) this.window = { ...window, onPlacing: () => {} };
    };
  }

  /** Nothing is placed until the returned function is called. */
  hold(): () => void {
    const mine = {};
    this.holds.add(mine);
    return () => {
      if (this.holds.delete(mine)) void this.place();
    };
  }

  choose(stepId: string): StepChoice {
    return { stepId, at: (this.choices += 1), hand: this.hand };
  }

  /** Its date is known to be saved. A move by hand since the choice wins. */
  saved(choice: StepChoice): void {
    if (choice.hand !== this.hand) return;
    const before = this.dated.get(choice.stepId);
    if (before === undefined || before.at < choice.at) this.dated.set(choice.stepId, choice);
    void this.place();
  }

  /** Its date is not known any more, so neither is its place. */
  forget(stepId: string): void {
    this.dated.delete(stepId);
  }

  movedByHand(): void {
    this.hand += 1;
    this.dated.clear();
  }

  /** Sends a new step or a delete once no order is on its way; the error, or `null`. */
  async follow(send: () => Promise<void>): Promise<unknown> {
    const sent = Promise.resolve(this.reordering).then(send).then(
      () => null,
      (refusal: unknown) => refusal,
    );
    this.onTheirWay.add(sent);
    const error = await sent;
    this.onTheirWay.delete(sent);
    return error;
  }

  /**
   * What the end of a delete says of the step. Once one had no answer, only a verdict ends that: another press that
   * was never sent, or an error, says nothing of the first.
   */
  judgeDelete(stepId: string, error: unknown): DeleteAnswer {
    const kept = error instanceof WriteOutcomeUnknownError ? error.kept : undefined;
    const isRejected = error instanceof WriteRejectedError;
    if (kept === null) this.unsure.add(stepId);
    else if (error === null || kept !== undefined || isRejected) this.unsure.delete(stepId);
    if (error === null || kept === true || (isRejected && error.rejection.code === "not_found")) return "gone";
    return this.unsure.has(stepId) ? "unknown" : "there";
  }

  /** The place of a new step: one more than the last, not the count, or after a delete two steps would share one. */
  placeAfter(places: readonly number[]): number {
    this.lastPlace = Math.max(this.lastPlace, ...places) + 1;
    return this.lastPlace;
  }

  /** The steps are there, or known not to be. */
  async arrived(): Promise<void> {
    while (this.onTheirWay.size > 0) await Promise.all(this.onTheirWay);
  }

  /** An order that is sent now. */
  track(sent: Promise<void>): Promise<void> {
    const settled = sent.catch(() => undefined);
    this.reordering = settled;
    void settled.then(() => {
      if (this.reordering === settled) this.reordering = null;
    });
    return sent;
  }

  private isFree = () => this.holds.size === 0 && this.onTheirWay.size === 0 && this.reordering === null;

  private async place(): Promise<void> {
    if (this.isPlacing) return;
    this.isPlacing = true;
    try {
      while (this.dated.size > 0 && this.holds.size === 0 && this.window !== null) {
        await this.arrived();
        await this.reordering;
        const { read, reorder } = this.window;
        const steps = (await read(this.bitId)).slice().sort((a, b) => a.order - b.order);
        // Something began meanwhile.
        if (!this.isFree()) continue;
        const chosen = [...this.dated.values()].sort((a, b) => a.at - b.at).map(({ stepId }) => stepId);
        this.dated.clear();
        const order = stepOrder(steps, chosen);
        if (order === null) return;
        const moved = chosen.filter((id) => order.indexOf(id) !== steps.findIndex((step) => step.id === id));
        const last = steps.find(({ id }) => id === (moved.at(-1) ?? chosen.at(-1)))?.title ?? "";
        // Asked before it is sent, so that one message says it all.
        if (getConnectionMonitor().isOffline()) return reportStepOrderFailure(null, last);
        this.window.onPlacing(moved);
        const error: unknown = await this.track(reorder(this.bitId, order, { report: false })).then(
          () => null,
          (refusal: unknown) => refusal,
        );
        if (error === null) continue;
        // The step or its task may be gone, and nothing is left to say of it.
        const isThere = error instanceof WriteOutcomeUnknownError || (await read(this.bitId)).some(({ id }) => id === moved.at(-1));
        if (isThere) reportStepOrderFailure(error, last);
      }
    } finally {
      this.isPlacing = false;
    }
  }
}

const queues = new Map<string, StepQueue>();

/** The one queue of a task, for as long as the app is open. */
export function stepQueue(bitId: string): StepQueue {
  const queue = queues.get(bitId) ?? new StepQueue(bitId);
  queues.set(bitId, queue);
  return queue;
}
