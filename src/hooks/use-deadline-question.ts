"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { dropUnseenAnswers } from "@/lib/launcher-open";

/** `ask`: later than its parent. `fits`: nothing to ask. `refuse`: a step later than the project too, which cannot be saved. */
export type Judgement = "fits" | "ask" | "refuse";

/** `read`: what a refusal showed of the parents, until the news of it has reached the window. */
type Asked<Choice, Parents> = { choice: Choice; read: Parents | null };

/**
 * The question of the task window about a deadline later than its parent's (SPEC Create and edit windows). It judges
 * by the parents as they are now: when their dates move out of the way, or in, `onSettled` gets the choice and what
 * it comes to. It sends nothing itself.
 */
export function useDeadlineQuestion<Choice, Parents>({
  parents,
  judge,
  onSettled,
}: {
  /** `null` when one is gone. */
  parents: Parents | null;
  judge: (choice: Choice, parents: Parents) => Judgement;
  onSettled: (choice: Choice, judgement: "fits" | "refuse") => void;
}) {
  const [asked, setAsked] = useState<Asked<Choice, Parents> | null>(null);
  const now = asked === null || parents === null ? null : judge(asked.choice, parents);
  // Nobody is left to ask about.
  if (asked !== null && parents === null) setAsked(null);
  // The news has come.
  else if (asked !== null && asked.read !== null && now === "ask") setAsked({ ...asked, read: null });

  // Decided by itself: it goes in this drawing, and its caller hears once.
  const [settled, setSettled] = useState<{ choice: Choice; judgement: "fits" | "refuse" } | null>(null);
  const isSettled = asked !== null && asked.read === null && now !== null && now !== "ask";
  if (isSettled) {
    setAsked(null);
    setSettled({ choice: asked.choice, judgement: now });
  }
  const tell = useEffectEvent(onSettled);
  useEffect(() => {
    if (settled !== null) tell(settled.choice, settled.judgement);
  }, [settled]);

  const isAsking = asked !== null && parents !== null && !isSettled;
  // Nobody answers it unseen: the user may still be typing.
  useEffect(() => {
    if (isAsking) dropUnseenAnswers();
  }, [isAsking]);

  return {
    /** The choice that waits for its answer, with the parents to show. */
    asked: isAsking ? { choice: asked.choice, parents: asked.read ?? parents } : null,
    ask: (choice: Choice, read: Parents | null = null) => setAsked({ choice, read }),
    close: () => setAsked(null),
  };
}
