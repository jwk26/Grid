"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Palette } from "lucide-react";
import { SidebarEntry } from "@/components/layout/sidebar-entry";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useSidebarCopy } from "@/lib/copy/sidebar";
import { cn } from "@/lib/utils";
import { COLOR_THEME_LABELS, VISIBLE_COLOR_THEMES } from "@/lib/color-themes";
import { useAppliedColorTheme, useColorThemeStore } from "@/stores/color-theme-store";

export function ColorThemeToggle({ isDim = false }: { isDim?: boolean }) {
  const copy = useSidebarCopy();
  const [open, setOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  // The row marked as current is the theme on screen, so a device that stored a hidden theme
  // sees Grid marked and focused.
  const appliedColorTheme = useAppliedColorTheme();
  const setColorTheme = useColorThemeStore((state) => state.setColorTheme);

  useEffect(() => {
    if (!open) return;

    const selectedRow = contentRef.current?.querySelector<HTMLButtonElement>(
      '[aria-pressed="true"]',
    );
    selectedRow?.focus();
  }, [open]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <SidebarEntry
          // An open row editor of the Ideas page keeps its draft while the focus is here.
          data-presentation-toggle=""
          icon={Palette}
          isDim={isDim}
          isOpen={open}
          label={copy.theme}
          sidebarKey="theme"
        />
      </PopoverTrigger>
      <PopoverContent
        ref={contentRef}
        side="right"
        align="end"
        sideOffset={12}
        className="w-56 p-1 bg-popover border border-border shadow-md rounded-lg"
      >
        {VISIBLE_COLOR_THEMES.map((theme) => {
          const isSelected = theme === appliedColorTheme;

          return (
            <button
              key={theme}
              type="button"
              aria-pressed={isSelected}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors",
                isSelected
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
              onClick={() => {
                setColorTheme(theme);
                setOpen(false);
              }}
            >
              <span
                aria-hidden="true"
                className="h-4 w-4 rounded-full ring-1 ring-border/40 shrink-0"
                style={{ backgroundColor: `var(--color-theme-swatch-${theme})` }}
              />
              {COLOR_THEME_LABELS[theme]}
              {isSelected && <Check className="h-4 w-4 ml-auto shrink-0" />}
            </button>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}
