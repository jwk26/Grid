"use client"

import * as React from "react"
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { createMenuItem, dropKeyRepeats, KEEP_INSIDE_MENU, MENU_CONTENT_CLASS, MENU_EDGE } from "./menu-part"

// The menu part opened by a button (`menu-part.tsx` holds what it shares with the context menu).
// The checkbox, radio, label, shortcut and sub-menu exports of the shadcn file had no caller and went
// with Task 282.

function DropdownMenu({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuTrigger({
  onKeyDown,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return (
    <DropdownMenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      onKeyDown={(event) => {
        dropKeyRepeats(event)
        onKeyDown?.(event)
      }}
      {...props}
    />
  )
}

/**
 * Puts the focus on the first row. Radix does so only when it has heard a key, and in the app, whose root is
 * the document, the Grid hears the key first: its menu was open before Radix knew. Radix takes the handler,
 * though its types leave it out.
 */
const FOCUS_FIRST_ROW = {
  onOpenAutoFocus: (event: Event) => {
    event.preventDefault()
    ;(event.currentTarget as HTMLElement).querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true })
  },
} as object

function DropdownMenuContent({
  className,
  sideOffset = 4,
  openedByKey = false,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content> & { openedByKey?: boolean }) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        data-surface="menu"
        sideOffset={sideOffset}
        collisionPadding={MENU_EDGE}
        className={cn(
          "max-h-(--radix-dropdown-menu-content-available-height) origin-(--radix-dropdown-menu-content-transform-origin)",
          MENU_CONTENT_CLASS,
          className
        )}
        {...KEEP_INSIDE_MENU}
        {...(openedByKey ? FOCUS_FIRST_ROW : undefined)}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

const DropdownMenuItem = createMenuItem(DropdownMenuPrimitive.Item, "dropdown-menu-item")

function DropdownMenuSeparator(props: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return <DropdownMenuPrimitive.Separator data-slot="dropdown-menu-separator" {...props} />
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
}
