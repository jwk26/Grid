"use client";

import { useEffect, useState } from "react";
import { defaultColor } from "@/hooks/use-create-item";
import { liveRead } from "@/lib/db/datastore";

/**
 * The colour a new project's window starts with, `null` until it is read. The first one stays: the item on its
 * way is in view at once, and the next colour after it would jump in under the user.
 */
export function useFirstColor(): string | null {
  const [color, setColor] = useState<string | null>(null);
  useEffect(() => {
    const subscription = liveRead((store) => defaultColor(store)).subscribe({
      next: (next) => setColor((first) => first ?? next),
      error: (error) => console.error("project colour error:", error),
    });
    return () => subscription.unsubscribe();
  }, []);
  return color;
}
