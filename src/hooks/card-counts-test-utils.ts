import type { CardCounts, StepCount } from "./use-card-counts";

/** Every task's steps are read, and there are none, whatever its id. */
class NoSteps extends Map<string, StepCount> {
  has() {
    return true;
  }
  get() {
    return { completed: 0, total: 0 };
  }
}

/**
 * For a mocked `useCardCounts()` of a test about something else: a Grid waits for the steps of its tasks,
 * so a mock with none of them read would draw no card.
 */
export const readCounts: CardCounts = { nodes: new Map(), steps: new NoSteps(), isFailed: false };
