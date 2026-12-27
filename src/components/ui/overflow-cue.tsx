"use client";

import { ArrowDown } from "lucide-react";
import { useEffect, useRef, useState, type HTMLAttributes, type Ref } from "react";
import { useScreenCopy } from "@/components/layout/redrawn-screen";
import { COMMON_COPY } from "@/lib/copy/common";
import { cn } from "@/lib/utils";

/**
 * A list that scrolls inside its box, with the cue 아래에 더 있어요 at its lower edge while more lies below
 * (DESIGN_TOKENS "Parts (Phase 61)", the overflow cue): `data-more` on the scroll part. The look is in
 * `parts.css`. The box takes its height from where it stands. What hangs out of the
 * content, a last margin or a part placed under it, is not counted.
 */
export function ScrollWithCue({
  children,
  className,
  viewportRef,
  viewportTabIndex,
  ...props
}: HTMLAttributes<HTMLDivElement> & { viewportRef?: Ref<HTMLDivElement>; /** `-1`: the keys of a field over it move the list, so it is no stop of its own. */ viewportTabIndex?: number }) {
  const copy = useScreenCopy(COMMON_COPY);
  const contentRef = useRef<HTMLDivElement>(null);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    const content = contentRef.current;
    const viewport = content?.parentElement;
    if (!content || !viewport) return;
    // By its place, not by `scrollHeight`: that counts a row that slides below the end, and nothing tells when it has stopped.
    const measure = () => {
      const top = content.offsetTop - (content.offsetParent === viewport ? 0 : viewport.offsetTop);
      const end = top + content.offsetHeight + (parseFloat(getComputedStyle(viewport).paddingBottom) || 0);
      setHasMore(end - viewport.clientHeight - viewport.scrollTop > 1);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    observer.observe(viewport);
    viewport.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      viewport.removeEventListener("scroll", measure);
    };
  }, []);

  return (
    <div {...props} className={cn("relative flex min-h-0 flex-col", className)} data-part="scroll" data-more={hasMore ? "" : undefined}>
      <div ref={viewportRef} tabIndex={viewportTabIndex} data-slot="scroll-viewport" className="min-h-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div ref={contentRef}>{children}</div>
      </div>
      {hasMore ? (
        <div aria-hidden="true" data-slot="more-cue">
          <span>
            {copy.moreBelow} <ArrowDown />
          </span>
        </div>
      ) : null}
    </div>
  );
}
