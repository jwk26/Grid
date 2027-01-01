"use client";

import { Palette, XIcon } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { SidebarEntry } from "@/components/layout/sidebar-entry";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useClosesWithPage } from "@/hooks/use-rail-focus";
import { isWindowFocusWanted } from "@/lib/bit-window-focus";
import { COLOR_THEME_LABELS, VISIBLE_COLOR_THEMES, type ColorThemeId } from "@/lib/color-themes";
import { COMMON_COPY } from "@/lib/copy/common";
import { useSidebarCopy } from "@/lib/copy/sidebar";
import { isFocusFree, isGridEntryWanted } from "@/lib/grid-stop";
import { swallowSecondPress } from "@/lib/press";
import { themePreviewSrc } from "@/lib/theme-previews";
import { useAppliedColorTheme, useColorThemeStore } from "@/stores/color-theme-store";
import { useLanguage } from "@/stores/locale-store";

// The theme window (SPEC §Theme window): one preview for each visible theme. It is the theme picker, the one place
// that may name a theme (CLAUDE.md Rule 8), and even so it only hands on the ids of the list.

/** The previews stand three in a row in every window (`parts.css`). */
const ROW = 3;
const STEPS: Readonly<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -ROW, ArrowDown: ROW };

/** A held key acts once: what it opened, or what has the focus after it closed the window, would hear its repeats. */
const isHeldKey = (key: string): boolean => key === "Enter" || key === " " || key === "Escape";

type Choices = {
  themes: readonly ColorThemeId[];
  /** The theme on screen. */
  current: ColorThemeId;
  onChoose: (theme: ColorThemeId) => void;
};

/** One that does not load leaves its ground, without the browser's sign for it. */
function Picture({ src }: { src: string }) {
  const [hasFailed, setHasFailed] = useState(false);
  if (hasFailed) return null;
  return <Image alt="" draggable={false} height={250} loading="eager" onError={() => setHasFailed(true)} src={src} unoptimized width={356} />;
}

/**
 * One Tab stop. An arrow only moves the focus, where a radio group usually chooses: a choice changes the whole app, and
 * a device that stored a hidden theme keeps it until something is chosen.
 */
function Previews({ themes, current, onChoose }: Choices) {
  const copy = useSidebarCopy();
  const language = useLanguage();
  const [visited, setVisited] = useState<ColorThemeId | null>(null);
  const stop = visited ?? current;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = STEPS[event.key];
    if (step === undefined || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    // At the ends too: the window would scroll.
    event.preventDefault();
    const choices = [...event.currentTarget.children];
    const next = choices[choices.findIndex((choice) => choice === document.activeElement) + step];
    if (next instanceof HTMLElement) next.focus();
  }

  return (
    <div aria-label={copy.theme} data-slot="theme-list" onKeyDown={onKeyDown} role="radiogroup">
      {themes.map((theme) => (
        <button
          key={theme}
          aria-checked={theme === current}
          data-slot="theme-choice"
          // The one in use too: a device that stored a hidden theme chooses what it sees.
          onClick={() => onChoose(theme)}
          onFocus={() => setVisited(theme)}
          role="radio"
          tabIndex={theme === stop ? 0 : -1}
          type="button"
        >
          <span aria-hidden="true" data-slot="theme-preview">
            <Picture key={language} src={themePreviewSrc(theme, language)} />
          </span>
          <span data-slot="theme-name">
            {COLOR_THEME_LABELS[theme]}
            {theme === current ? (
              // `aria-checked` says it.
              <span aria-hidden="true" data-part="tag">
                {copy.themeInUse}
              </span>
            ) : null}
          </span>
        </button>
      ))}
    </div>
  );
}

export function ThemeWindow({
  open,
  onOpenChange,
  onCloseAutoFocus,
  onChoose,
  ...choices
}: Choices & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus?: (event: Event) => void;
}) {
  const copy = useSidebarCopy();
  const language = useLanguage();
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        aria-describedby={undefined}
        // An open row editor of the Ideas page keeps its draft while the focus is in here.
        data-presentation-toggle=""
        kind="theme"
        onCloseAutoFocus={onCloseAutoFocus}
        onKeyDown={(event) => dropKeyRepeats(event, isHeldKey)}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          contentRef.current?.querySelector<HTMLElement>('[role="radio"][tabindex="0"]')?.focus();
        }}
        // The second press of a double click would reach what lies behind.
        onPointerDownOutside={(event) => swallowSecondPress(event.detail.originalEvent)}
        showCloseButton={false}
      >
        <div data-slot="theme-head">
          <DialogTitle>{copy.theme}</DialogTitle>
          <TooltipProvider>
            <Tooltip disableHoverableContent>
              <TooltipTrigger asChild>
                <DialogClose
                  aria-describedby={undefined}
                  aria-label={copy.themeClose}
                  data-part="close"
                  onClick={(event: MouseEvent) => {
                    if (event.detail > 0) swallowSecondPress(event);
                  }}
                >
                  <XIcon aria-hidden="true" />
                </DialogClose>
              </TooltipTrigger>
              {/* The balloon is the top layer and takes the first `Esc`, which it promises to the window. */}
              <TooltipContent side="bottom" onEscapeKeyDown={() => onOpenChange(false)}>
                <span className="flex items-center gap-2.5">
                  {copy.themeClose}
                  <kbd className="font-sans font-medium opacity-70">{COMMON_COPY.escKey[language]}</kbd>
                </span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        {/* Fading out, it still has the focus and takes a press. */}
        <Previews {...choices} onChoose={(theme) => open && onChoose(theme)} />
      </DialogContent>
    </Dialog>
  );
}

/** 테마 on the rail, with its window. */
export function ThemeEntry() {
  const copy = useSidebarCopy();
  const [isOpen, setIsOpen] = useState(false);
  const entryRef = useRef<HTMLButtonElement>(null);
  const current = useAppliedColorTheme();
  const setColorTheme = useColorThemeStore((state) => state.setColorTheme);
  useClosesWithPage(isOpen, () => setIsOpen(false));

  return (
    <>
      <SidebarEntry
        ref={entryRef}
        aria-haspopup="dialog"
        data-presentation-toggle=""
        icon={Palette}
        isOpen={isOpen}
        label={copy.theme}
        onClick={(event) => {
          // The second press of a double click would land outside the window and close it.
          if (event.detail > 0) swallowSecondPress(event);
          setIsOpen(true);
        }}
        sidebarKey="theme"
      />
      <ThemeWindow
        current={current}
        onChoose={setColorTheme}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          // Something else has it, or a Grid or a task window on its way will take it.
          if (isFocusFree() && !isGridEntryWanted() && !isWindowFocusWanted()) entryRef.current?.focus();
        }}
        onOpenChange={setIsOpen}
        open={isOpen}
        themes={VISIBLE_COLOR_THEMES}
      />
    </>
  );
}
