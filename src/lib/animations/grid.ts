import type { TargetAndTransition, Transition, Variants } from "motion/react";
import {
  motionDistance,
  motionDuration,
  motionOpacity,
  motionScale,
  motionSpring,
} from "@/lib/animations/motion-language";

/** Twice, and the drawing after it: the two blinks of `card-blink` in `parts.css`. */
export const BLINK_MS = 2_000;

export const sinkingVariants: Variants = {
  visible: { y: 0, scale: 1, opacity: 1 },
  exit: {
    y: motionDistance.sink,
    scale: motionScale.sinkingExit,
    opacity: motionOpacity.sinkingExit,
    transition: { duration: motionDuration.completionExit, ease: "easeOut" },
  },
};

export const taskTossVariants: Variants = {
  idle: { scale: 1, rotate: 0 },
  tossed: {
    scale: motionScale.taskToss,
    rotate: 3,
    transition: motionSpring.taskToss,
  },
};

export const magnetSnapTransition: Transition = motionSpring.gridSnap;

export const creationVariants: Variants = {
  initial: { scale: motionScale.creationInitial, opacity: motionOpacity.hidden },
  animate: {
    scale: 1,
    opacity: motionOpacity.visible,
    transition: motionSpring.creation,
  },
  exit: {
    scale: motionScale.deletionExit,
    opacity: motionOpacity.hidden,
    y: motionDistance.itemExitY,
    transition: { duration: motionDuration.itemExit, ease: "easeIn" },
  },
};

/**
 * A card of the Grid. The cell it leaves is given what is on the Grid now (`AnimatePresence`'s `custom`): one that
 * only stands in another cell goes at once, without shrinking where it was.
 */
export function cardVariants(id: string): Variants {
  return {
    ...creationVariants,
    exit: (here?: ReadonlySet<string>) =>
      here?.has(id) ? { opacity: motionOpacity.hidden, transition: { duration: 0 } } : (creationVariants.exit as TargetAndTransition),
  };
}
