"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// The tooltip part (Task 281): `data-surface="balloon"` with `data-tail` (`up` `down` `left`
// `right`), the way the tail points. Radix may flip the balloon to the other side of its trigger
// to stay on screen, so the tail follows the side it was placed on (its `data-side`), not the side
// asked for; Radix's Arrow draws the tail and follows the trigger when the balloon shifts. The look
// lives in `src/app/parts.css`.

type Side = "top" | "right" | "bottom" | "left"
type Tail = "up" | "down" | "left" | "right"

const TAILS: Record<Side, Tail> = { bottom: "up", top: "down", left: "right", right: "left" }

/** The way the tail points for a balloon placed on `side` of its trigger. */
export function tailForSide(side: Side): Tail {
  return TAILS[side]
}

/** Keeps `data-tail` in step with the `data-side` Radix writes after placing the balloon. */
function useTailSlot() {
  const [node, setNode] = React.useState<HTMLElement | null>(null)
  React.useLayoutEffect(() => {
    if (!node) return
    const sync = () => {
      const side = node.getAttribute("data-side") as Side | null
      if (side && side in TAILS) node.setAttribute("data-tail", TAILS[side])
    }
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(node, { attributes: true, attributeFilter: ["data-side"] })
    return () => observer.disconnect()
  }, [node])
  return setNode
}

function TooltipProvider({
  delayDuration = 0,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      {...props}
    />
  )
}

function Tooltip({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  sideOffset = 6,
  children,
  ref,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  const setTailNode = useTailSlot()
  const setRefs = React.useCallback(
    (el: HTMLDivElement | null) => {
      setTailNode(el)
      if (typeof ref === "function") ref(el)
      else if (ref) ref.current = el
    },
    [ref, setTailNode]
  )
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        ref={setRefs}
        data-slot="tooltip-content"
        data-surface="balloon"
        sideOffset={sideOffset}
        className={cn(
          "z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in text-balance fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow width={10} height={6} className="z-50 fill-[hsl(var(--tooltip-bg))]" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
