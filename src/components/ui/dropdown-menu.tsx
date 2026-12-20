"use client"

import * as React from "react"
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// The menu part (DESIGN_TOKENS Visual Stage Contract "Fixed `data-*` slots"; Task 282): the content
// is `data-surface="menu"`, each row `data-part="item"` with `data-variant="danger"`, `data-dim`
// (with an optional `data-part="reason"` line) and Radix's own `data-disabled` and
// `data-highlighted`. The look lives in `src/app/parts.css`, keyed by these slots; the classes left
// here are Radix layout and motion only. The checkbox, radio, label, shortcut and sub-menu exports
// of the shadcn file had no caller and went with Task 282.

function DropdownMenu({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuTrigger({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return (
    <DropdownMenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      {...props}
    />
  )
}

function DropdownMenuContent({
  className,
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        data-surface="menu"
        sideOffset={sideOffset}
        className={cn(
          "z-50 max-h-(--radix-dropdown-menu-content-available-height) origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
          className
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

type DropdownMenuItemProps = React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  variant?: "danger"
  /** Shown but not available: dimmed, focusable, and it runs nothing. */
  dim?: boolean
  /** A line under the label that says why (the `reason` part). */
  reason?: React.ReactNode
}

function DropdownMenuItem({
  className,
  variant,
  dim = false,
  reason,
  children,
  onSelect,
  onClick,
  ...props
}: DropdownMenuItemProps) {
  // The reason describes the row; it is not part of its name (stage 1 review 9).
  const reasonId = React.useId()
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-part="item"
      data-variant={variant}
      data-dim={dim ? "" : undefined}
      aria-disabled={dim ? true : undefined}
      aria-describedby={reason === undefined ? undefined : reasonId}
      className={className}
      onSelect={(event) => {
        if (dim) {
          // A dim item keeps the menu open and runs nothing (Task 282 work-plan review 8).
          event.preventDefault()
          return
        }
        onSelect?.(event)
      }}
      onClick={(event) => {
        if (dim) return
        onClick?.(event)
      }}
      {...props}
    >
      {children}
      {reason === undefined ? null : <span id={reasonId} aria-hidden="true" data-part="reason">{reason}</span>}
    </DropdownMenuPrimitive.Item>
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={className}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
}
