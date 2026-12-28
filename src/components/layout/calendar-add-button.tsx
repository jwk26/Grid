"use client";

import { Layers, Plus, Zap } from "lucide-react";
import { useRef, useState } from "react";
import { SidebarEntry } from "@/components/layout/sidebar-entry";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useSidebarCopy } from "@/lib/copy/sidebar";

const ROW_CLASS =
  "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1";

/** The Calendar's own `+`, until the `+` menu is the same on every page (Phase 70, Task 326). */
export function CalendarAddButton({ onNodeCreate, onBitCreate }: { onNodeCreate?: () => void; onBitCreate?: () => void }) {
  const copy = useSidebarCopy();
  const [isOpen, setIsOpen] = useState(false);
  const isChosen = useRef(false);
  const choose = (create?: () => void) => () => {
    isChosen.current = true;
    setIsOpen(false);
    create?.();
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <SidebarEntry data-app-role="add-button" icon={Plus} isOpen={isOpen} label={copy.add} sidebarKey="add" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="flex w-32 flex-col gap-0.5 rounded-lg border border-border bg-popover p-1 shadow-md"
        // Closed without a choice it gives the focus back to the `+`; a dialog that opens takes it.
        onCloseAutoFocus={(event) => {
          if (isChosen.current) event.preventDefault();
          isChosen.current = false;
        }}
        onKeyDown={dropKeyRepeats}
        side="right"
        sideOffset={12}
      >
        <button className={ROW_CLASS} onClick={choose(onNodeCreate)} type="button">
          <Layers className="h-4 w-4" />
          Node
        </button>
        <button className={ROW_CLASS} onClick={choose(onBitCreate)} type="button">
          <Zap className="h-4 w-4" />
          Bit
        </button>
      </PopoverContent>
    </Popover>
  );
}
