import type { ChunkPlaceByDate } from "@/lib/db/schema";
import { WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { sameDue, type Due } from "@/lib/utils/deadline-question";
import { neighbourByDate } from "@/lib/utils/step-place";
import type { Chunk } from "@/types";

// The dates of a task's steps on their way to the store, each with its place by time in one call (SPEC Bit Detail
// Popup, "A step's place"), apart from the window: it sends also when the window has closed or was never open. An order
// that does not name every step is refused, and a new step beside a place could land in the middle, so new steps,
// deletes and orders never overlap. Two places can: the store sends them in turn.

/** The moment at which a date was chosen for a step. */
export type StepChoice = { stepId: string; at: number; /** The moves by hand before it. */ hand: number };

/** What became of a step's delete. */
export type DeleteAnswer = "gone" | "there" | "unknown";

export type StepDate = {
  due: Due;
  /** A date that was cleared takes none. */
  takesPlace: boolean;
  /** The steps of the task as they are now, read right before `write`; none when the task is gone. */
  read: () => Promise<readonly Chunk[]>;
  /** Its one call. */
  write: (place?: ChunkPlaceByDate) => Promise<void>;
  /**
   * What has to be known before it may go, asked once; it never throws. `null`: it goes. Otherwise it does not, and what
   * comes back is called, unless the date was taken back or replaced by then.
   */
  check?: () => Promise<(() => void) | null>;
  /** With `null` once it is saved, before the step shows what is stored; never for one that was not sent. */
  onEnd?: (error: unknown) => void;
};
type Waiting = StepDate & { mark: StepChoice; /** The newest choice before it. */ before: number | undefined; /** Its check has ended. */ isReady: boolean };

/** What an open window adds. */
type Window = {
  /** Waits for the press in progress: a row that moves under it would lose its click. */
  pressOver: () => Promise<void>;
  /** Right before the step shows in its new place. */
  onPlacing: (stepId: string) => void;
  /** It goes back. */
  onRefused: (stepId: string) => void;
};

const inOrder = (steps: readonly Chunk[]) => steps.toSorted((a, b) => a.order - b.order);

export class StepQueue {
  /** The highest place that was given to a new step. */
  private lastPlace = -1;
  /** Orders, and dates with their place, on their way. */
  reordering: Promise<unknown> | null = null;
  /** New steps and deletes without an answer. */
  private readonly onTheirWay = new Set<Promise<unknown>>();
  /** What can still change the steps that are there, their dates or their order: deletes, dates, orders by hand. */
  private readonly unsettled = new Set<object>();
  /** One of them ended without an answer: the steps may not be what the server has. */
  private isBehind = false;
  /** One date for each step, not sent yet. */
  private readonly waiting = new Map<string, Waiting>();
  private readonly newest = new Map<string, number>();
  /** Sent, without an answer. */
  private readonly sent = new Map<string, number>();
  /** What each step shows from its choice to the answer. */
  private shown: ReadonlyMap<string, Due> = new Map();
  private readonly listeners = new Set<() => void>();
  /** Steps whose delete ended without an answer: they may still go. */
  private readonly unsure = new Set<string>();
  /** What the rows must not move under: a drag, a small window … */
  private readonly holds = new Set<object>();
  private choices = 0;
  private hand = 0;
  private window: Window | null = null;
  private press: Promise<void> | null = null;
  private isPressOver = false;
  private running: Promise<void> | null = null;
  private readonly checks = new Set<Promise<void>>();
  private isAgain = false;

  /** Opens with the window; what it returns closes it. */
  open(window: Window): () => void {
    this.window = window;
    return () => {
      if (this.window === window) this.window = null;
    };
  }

  /** No row moves until the returned function is called. */
  hold(): () => void {
    const mine = {};
    this.holds.add(mine);
    return () => {
      if (this.holds.delete(mine)) void this.run();
    };
  }

  choose(stepId: string): StepChoice {
    return { stepId, at: (this.choices += 1), hand: this.hand };
  }

  /** Sends the date as soon as it may go, in place of one that waits for the step. */
  give(mark: StepChoice, date: StepDate): void {
    const { stepId } = mark;
    const older = this.waiting.get(stepId);
    // Its time alone was cleared: the day is as new as before.
    const isDayLeft = older !== undefined && this.takesPlace(older) && date.due.deadline !== null;
    const mine: Waiting = {
      ...date,
      mark,
      takesPlace: date.takesPlace || isDayLeft,
      before: older === undefined ? this.newest.get(stepId) : older.before,
      isReady: date.check === undefined,
    };
    this.waiting.set(stepId, mine);
    this.newest.set(stepId, mark.at);
    this.show(stepId, date.due);
    if (date.check !== undefined) this.check(mine, date.check);
    void this.run();
  }

  /** That date alone waits for it; the others go meanwhile. */
  private check(mine: Waiting, ask: () => Promise<(() => void) | null>): void {
    const { stepId } = mine.mark;
    const checked = ask().then((refuse) => {
      this.checks.delete(checked);
      if (this.waiting.get(stepId) !== mine) return;
      if (refuse === null) mine.isReady = true;
      else {
        this.forget(mine);
        refuse();
      }
      void this.run();
    });
    this.checks.add(checked);
  }

  /** The date that waits for the step is not wanted any more. */
  takeBack(stepId: string): void {
    const older = this.waiting.get(stepId);
    if (older === undefined) return;
    this.forget(older);
    // Another may have waited for it.
    void this.run();
  }

  private forget({ mark: { stepId }, before }: Waiting): void {
    this.waiting.delete(stepId);
    if (before === undefined) this.newest.delete(stepId);
    else this.newest.set(stepId, before);
    this.show(stepId, null);
  }

  /** A date of it was sent, and what became of it is not known yet. */
  isOnItsWay = (stepId: string): boolean => this.sent.has(stepId);

  /** No newer date was given for its step. */
  isNewest = ({ stepId, at }: StepChoice): boolean => (this.newest.get(stepId) ?? at) <= at;

  getShown = (): ReadonlyMap<string, Due> => this.shown;
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  get isWaiting(): boolean {
    return this.waiting.size > 0;
  }

  /** Every check has ended. */
  async checked(): Promise<void> {
    while (this.checks.size > 0) await Promise.all(this.checks);
  }

  /** The task itself is about to go: what waits is sent now, without its place; not what is still being checked. */
  async sendAll(): Promise<void> {
    for (const date of this.waiting.values()) date.takesPlace = false;
    await this.run();
  }

  /** The steps were moved by hand: what was chosen before keeps its date alone. Ends with the returned function. */
  movedByHand(): () => void {
    this.hand += 1;
    const release = this.hold();
    const mine = {};
    this.unsettled.add(mine);
    void this.run();
    return () => {
      this.unsettled.delete(mine);
      release();
    };
  }

  /** Sends a delete once no order is on its way; the error, or `null`. */
  async follow(send: () => Promise<void>): Promise<unknown> {
    const mine = {};
    this.unsettled.add(mine);
    const error = await this.afterOrders(send);
    this.unsettled.delete(mine);
    this.noteOutcome(error);
    void this.run();
    return error;
  }

  /** Sends a new step once no order is on its way, with its place after the steps as they are by then. */
  async add(read: () => Promise<readonly Chunk[]>, send: (order: number) => Promise<void>): Promise<unknown> {
    const error = await this.afterOrders(async () => {
      const steps = await read();
      await send(this.placeAfter(steps.map(({ order }) => order)));
    });
    void this.run();
    return error;
  }

  private async afterOrders(send: () => Promise<void>): Promise<unknown> {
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
  private placeAfter(places: readonly number[]): number {
    this.lastPlace = Math.max(this.lastPlace, ...places) + 1;
    return this.lastPlace;
  }

  /** The steps are there, or known not to be. */
  async arrived(): Promise<void> {
    while (this.onTheirWay.size > 0) await Promise.all(this.onTheirWay);
  }

  /** An order, or a date with its place, that is sent now. Several can be on their way. */
  track(sent: Promise<void>): Promise<void> {
    const settled = Promise.all([this.reordering, sent.catch(() => undefined)]);
    this.reordering = settled;
    void settled.then(() => {
      if (this.reordering === settled) this.reordering = null;
    });
    return sent;
  }

  private show(stepId: string, due: Due | null): void {
    const next = new Map(this.shown);
    if (due === null) next.delete(stepId);
    else next.set(stepId, due);
    this.shown = next;
    for (const listener of [...this.listeners]) listener();
  }

  private noteOutcome(error: unknown): void {
    if (error instanceof WriteOutcomeUnknownError && error.kept === null) this.isBehind = true;
  }

  private readonly takesPlace = ({ takesPlace, mark }: Waiting) => takesPlace && mark.hand === this.hand;

  /** Sends what may go. Whatever it waits for starts it again. */
  private run(): Promise<void> {
    this.isAgain = true;
    this.running ??= (async () => {
      try {
        while (this.isAgain) {
          this.isAgain = false;
          await this.sendWhatMay();
        }
      } finally {
        this.isPressOver = false;
        this.running = null;
      }
    })();
    return this.running;
  }

  private async sendWhatMay(): Promise<void> {
    while (this.waiting.size > 0) {
      const dates = [...this.waiting.values()].sort((a, b) => a.mark.at - b.mark.at);
      const ready = dates.filter(({ isReady }) => isReady);
      if (ready.length === 0) return;
      let steps: Chunk[] = [];
      // Each: its write goes by what it has read last.
      for (const date of ready) steps = inOrder(await date.read());
      // Another was given, or one taken back, meanwhile.
      if (dates.length !== this.waiting.size || dates.some((date) => this.waiting.get(date.mark.stepId) !== date)) continue;

      const over = ready.find(({ mark, due }) => {
        const step = steps.find(({ id }) => id === mark.stepId);
        // What an earlier one of it comes to is not known yet: what the step shows says nothing.
        return step === undefined || (!this.isOnItsWay(mark.stepId) && sameDue(due, { deadline: step.time, deadlineAllDay: step.timeAllDay }));
      });
      // Its step or its task is gone, or has the date already: nothing to send, and nothing to say.
      if (over !== undefined) {
        this.waiting.delete(over.mark.stepId);
        this.show(over.mark.stepId, null);
        continue;
      }

      const isSettled = dates.length === 1 && this.unsettled.size === 0 && !this.isBehind;
      const atOnce = ready.find((date) => !this.takesPlace(date) || (isSettled && !this.moves(steps, date)));
      if (atOnce !== undefined) {
        // By the rule all the same: a write that the queue does not know of, as a deadline that pulls the steps along,
        // can still be refused. Where no row moves the store sends no place.
        this.send(atOnce, this.takesPlace(atOnce) ? { by: "date", waiting: [] } : undefined);
        continue;
      }
      if (this.holds.size > 0 || this.onTheirWay.size > 0) return;
      if (!this.isPressOver) return this.waitForPress();
      const [first] = ready;
      if (this.moves(steps, first)) this.window?.onPlacing(first.mark.stepId);
      this.send(first, { by: "date", waiting: dates.filter((date) => date !== first).map(({ mark }) => mark.stepId) });
    }
  }

  private moves(steps: readonly Chunk[], { mark, due }: Waiting): boolean {
    const dated = steps.map((step) => (step.id === mark.stepId ? { ...step, time: due.deadline, timeAllDay: due.deadlineAllDay } : step));
    return neighbourByDate(dated, mark.stepId, new Set(this.waiting.keys())) !== null;
  }

  private waitForPress(): void {
    this.press ??= (this.window?.pressOver() ?? Promise.resolve()).then(() => {
      this.press = null;
      this.isPressOver = true;
      void this.run();
    });
  }

  private send(date: Waiting, place?: ChunkPlaceByDate): void {
    const { stepId } = date.mark;
    this.waiting.delete(stepId);
    this.sent.set(stepId, date.mark.at);
    const sent = date.write(place);
    this.unsettled.add(sent);
    const end = (error: unknown) => {
      this.unsettled.delete(sent);
      if (this.sent.get(stepId) === date.mark.at) this.sent.delete(stepId);
      this.noteOutcome(error);
      // A date with its place is sent only from rows that are right.
      if (error === null && place !== undefined) this.isBehind = false;
      if (error !== null && place !== undefined) this.window?.onRefused(stepId);
      date.onEnd?.(error);
      if (this.shown.get(stepId) === date.due) this.show(stepId, null);
      void this.run();
    };
    void (place === undefined ? sent : this.track(sent)).then(() => end(null), end);
  }
}

const queues = new Map<string, StepQueue>();

/** The one queue of a task, for as long as the app is open. */
export function stepQueue(bitId: string): StepQueue {
  const known = queues.get(bitId);
  if (known !== undefined) return known;
  const queue = new StepQueue();
  queues.set(bitId, queue);
  queue.subscribe(() => {
    allShown = new Map([...queues.values()].flatMap((one) => [...one.getShown()]));
    for (const listener of [...allListeners]) listener();
  });
  return queue;
}

let allShown: ReadonlyMap<string, Due> = new Map();
const allListeners = new Set<() => void>();
/** What the steps of every task show from their choice to the answer, for a screen that draws them all. */
export const getShownSteps = (): ReadonlyMap<string, Due> => allShown;
export const subscribeShownSteps = (listener: () => void): (() => void) => {
  allListeners.add(listener);
  return () => void allListeners.delete(listener);
};

export const hasWaitingDates = (bitId: string): boolean => queues.get(bitId)?.isWaiting === true;
/** Before the task goes to Trash or becomes a project: the dates that wait for its steps go first. */
export const sendWaitingDates = async (bitId: string): Promise<void> => queues.get(bitId)?.sendAll();
/** What is still being checked too, which Trash does not wait for. */
export async function sendCheckedDates(bitId: string): Promise<void> {
  await queues.get(bitId)?.checked();
  await sendWaitingDates(bitId);
}
