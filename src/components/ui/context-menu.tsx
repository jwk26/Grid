"use client";

import * as React from "react";
import { ContextMenu as ContextMenuPrimitive, Slot } from "radix-ui";
import { cn } from "@/lib/utils";
import { createMenuItem, KEEP_INSIDE_MENU, MENU_CONTENT_CLASS, MENU_EDGE } from "./menu-part";

// The menu part opened by a right-click, at the pointer (Phase 60, Task 287).

const ContextMenu = ContextMenuPrimitive.Root;

/** Drops the press that Radix hands down, which starts its hold timer; the child keeps its own. */
function WithoutHold({ onPointerDown: _hold, ...props }: React.ComponentProps<typeof Slot.Root>) {
  void _hold;
  return <Slot.Root {...props} />;
}

/**
 * The area whose right-click opens the menu. Radix would also open it after a finger or a pen was held
 * for 700 ms; a card shares its press with the drag, so its own sensor decides instead
 * (`dnd-sensors.ts`) and `touchHold` is off there. Then it needs one child to draw the area.
 */
function ContextMenuTrigger({
  touchHold = true,
  children,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Trigger> & { touchHold?: boolean }) {
  return (
    <ContextMenuPrimitive.Trigger {...props} asChild={!touchHold || props.asChild}>
      {touchHold ? children : <WithoutHold>{children}</WithoutHold>}
    </ContextMenuPrimitive.Trigger>
  );
}

function ContextMenuContent({ className, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Content>) {
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Content
        data-slot="context-menu-content"
        data-surface="menu"
        collisionPadding={MENU_EDGE}
        className={cn(
          "max-h-(--radix-context-menu-content-available-height) origin-(--radix-context-menu-content-transform-origin)",
          // Radix places it 2px from the pointer; SPEC puts its corner at the pointer.
          "data-[side=left]:-mr-0.5 data-[side=right]:-ml-0.5",
          MENU_CONTENT_CLASS,
          className,
        )}
        {...KEEP_INSIDE_MENU}
        {...props}
      />
    </ContextMenuPrimitive.Portal>
  );
}

const ContextMenuItem = createMenuItem(ContextMenuPrimitive.Item, "context-menu-item");

function ContextMenuSeparator(props: React.ComponentProps<typeof ContextMenuPrimitive.Separator>) {
  return <ContextMenuPrimitive.Separator data-slot="context-menu-separator" {...props} />;
}

export { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuSeparator };
