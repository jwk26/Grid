"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { isFocusFree } from "@/lib/grid-stop"
import { dropKeyRepeats } from "./menu-part"

function Popover({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

function PopoverTrigger({
  onKeyDown,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return (
    <PopoverPrimitive.Trigger
      data-slot="popover-trigger"
      onKeyDown={(event) => {
        // A held key opens it, and does not go on to press what it holds.
        dropKeyRepeats(event)
        onKeyDown?.(event)
      }}
      {...props}
    />
  )
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          // The menu's surface tokens (Task 281); the popover's surface slot comes with its first
          // composite user (DESIGN_TOKENS Visual Stage Contract).
          "z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-[var(--menu-radius)] border border-[hsl(var(--border-strong))] bg-popover p-4 text-popover-foreground shadow-(shadow:--menu-shadow) outline-hidden data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}

/**
 * For a small window opened from a larger one, as its `onCloseAutoFocus`: its button gets the focus only when
 * nothing else has it and the larger window is still open. Radix would take it from the field pressed meanwhile
 * or, after the larger one closed, from what got it back.
 */
function giveBackToTrigger(event: Event, trigger: HTMLElement | null) {
  event.preventDefault()
  if (isFocusFree() && trigger?.closest('[data-state="closed"][role="dialog"]') === null) trigger.focus({ preventScroll: true })
}

function PopoverAnchor({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-1 text-sm", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <div
      data-slot="popover-title"
      className={cn("font-medium", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="popover-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverTrigger,
  PopoverContent,
  giveBackToTrigger,
  PopoverAnchor,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
}
