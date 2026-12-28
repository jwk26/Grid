"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";
import { isInToastStack } from "@/lib/feedback/toast-stack";
import { isFocusFree } from "@/lib/grid-stop";
import { dropUnseenAnswers, passLauncherOpener } from "@/lib/launcher-open";

/** A question of the page that a late answer opens over the window; it has a hold on the focus of its own. */
const QUESTION = '[data-slot="alert-dialog-content"], [data-slot="dialog-content"]';
/** A screen over the whole app, which gives the focus back as it goes. */
const COVER = '[data-inert-exempt], [data-app-role="restoring-screen"]';
/** A small window that the window opened, drawn outside it. */
const OWN_POPOVER = '[data-slot="popover-content"]';
/** How often it looks whether the question has gone. */
const QUESTION_CHECK_MS = 100;

/**
 * An open window keeps the focus when the page behind it takes it, as an answer comes. Radix would take it back
 * with a field's whole text selected, for the next key to replace: this hears it first, and `takeBack` gives it
 * to what had it, a field with its caret. What asked for the focus gets it when the window closes, if what had it
 * is gone.
 */
export function useHoldFocus({
  isActive,
  windowRef,
  takeBack,
  above,
}: {
  isActive: boolean;
  windowRef: RefObject<HTMLElement | null>;
  takeBack: () => void;
  /** What else may lie over the window and hold the focus. */
  above?: string;
}): void {
  const onTaken = useEffectEvent(takeBack);
  useEffect(() => {
    if (!isActive) return;
    const until = new AbortController();
    const first = { capture: true, signal: until.signal };
    const isInside = (target: Element) => windowRef.current?.contains(target) || target.closest(above ? `${OWN_POPOVER}, ${above}` : OWN_POPOVER) !== null;
    const isBehind = (target: EventTarget | null) =>
      target instanceof Element && !isInside(target) && target.closest(QUESTION) === null;
    let question: Element | null = null;
    const backFromQuestion = () => {
      if (until.signal.aborted) return;
      if (question?.isConnected) return void setTimeout(backFromQuestion, QUESTION_CHECK_MS);
      question = null;
      if (isFocusFree()) onTaken();
    };
    window.addEventListener("focusout", (event) => isBehind(event.relatedTarget) && event.stopImmediatePropagation(), first);
    window.addEventListener(
      "focusin",
      (event) => {
        const target = event.target as Element;
        const asking = isInside(target) ? null : target.closest(QUESTION);
        // One question can follow another that still fades out.
        if (asking !== null && asking !== question) {
          const isFirst = question === null;
          question = asking;
          dropUnseenAnswers();
          if (isFirst) backFromQuestion();
        }
        if (!isBehind(target)) return;
        event.stopImmediatePropagation();
        if (target.closest(COVER) !== null) return;
        if (!isInToastStack(target)) passLauncherOpener(target);
        onTaken();
      },
      first,
    );
    return () => until.abort();
  }, [isActive, windowRef, above]);
}
