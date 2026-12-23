export const TOAST_STACK_SELECTOR = "[data-sonner-toaster]";

/**
 * Whether an event's target is in the toast stack. The stack lies above every open layer without
 * being part of it, so a surface that closes on a press outside itself leaves such a press alone.
 */
export const isInToastStack = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest(TOAST_STACK_SELECTOR) !== null;
