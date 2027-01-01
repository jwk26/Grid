"use client";

// The overlay parts (Task 281): a dialog per kind and an alert per tone, opened one at a time from
// the list (each is modal); a popover and a tooltip on each side held open. Default light, in the
// screen language. Each specimen names itself in `data-specimen` for the comparison map.

import { useState, type ReactNode } from "react";
import { XIcon } from "lucide-react";
import { useScreenCopy, useScreenLanguage } from "@/components/layout/redrawn-screen";
import { ThemeWindow } from "@/components/layout/theme-window";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  type AlertTone,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  type DialogKind,
} from "@/components/ui/dialog";
import { DeadlineQuestion } from "@/components/ui/deadline-question";
import { DiscardQuestion } from "@/components/ui/discard-question";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ReasonLine } from "@/components/ui/reason-line";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { COLOR_THEMES, type ColorThemeId } from "@/lib/color-themes";
import { COMMON_COPY } from "@/lib/copy/common";
import { createToastRows } from "@/lib/copy/feedback";
import { GRID_COPY } from "@/lib/copy/grid";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { PARTS_CATALOG_MARKER } from "../catalog";
import { CatalogNav } from "../catalog-nav";
import { IdeaWindowSpecimens } from "./idea-window-specimens";
import { PullWindowSpecimens } from "./pull-window-specimens";

type Open = { type: "dialog"; kind: DialogKind | "none" } | { type: "alert"; tone: AlertTone } | { type: "alert-window" } | { type: "discard" } | { type: "due"; kind: "bit" | "step" } | { type: "themes"; count: number } | null;

const DIALOG_KINDS = ["none", "create", "account"] as const;
const TONES = ["stop", "caution", "note"] as const satisfies readonly AlertTone[];
const SIDES = ["bottom", "top", "right", "left"] as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="mb-4 text-[18px] leading-[23.4px] font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

export function OverlaysCatalog() {
  const copy = useScreenCopy(COMMON_COPY);
  const item = useScreenCopy(ITEM_WINDOW_COPY);
  const grid = useScreenCopy(GRID_COPY);
  const [open, setOpen] = useState<Open>(null);
  const unsettled = createToastRows(useScreenLanguage()).unsettled.single("세탁소에서 옷 찾아오면서 우산도 같이 맡기고 오는 길에 우체국 들르기, 돌아와서 영수증 정리하기");
  // Kept while its question fades out.
  const [from, setFrom] = useState<"idea" | "quick-add">("idea");
  // A choice here changes no page; a theme without a picture shows its empty ground.
  const [theme, setTheme] = useState<ColorThemeId>("griddo");
  const [themeCount, setThemeCount] = useState(1);
  const close = () => setOpen(null);

  return (
    <div className="h-screen overflow-auto" data-parts-catalog={PARTS_CATALOG_MARKER} style={{ background: "var(--page-bg)" }}>
      <div className="mx-auto max-w-[1400px] px-10 py-8">
        <h1 className="mb-1 text-[26px] leading-[33.8px] font-extrabold tracking-[-0.26px]">Parts catalog · Overlays</h1>
        <p className="mb-4 text-[13.5px]" style={{ color: "hsl(var(--body-fg))" }}>
          Dialog, alert, popover and tooltip — Default theme, light. A dialog or alert opens from the list, one at a time.
        </p>
        <CatalogNav />

        <Section title="Dialog · by kind">
          <div className="flex flex-wrap gap-3 rounded-[10px] bg-white p-6">
            {DIALOG_KINDS.map((kind) => (
              <Button key={kind} variant="normal" data-specimen-open={`dialog-${kind}`} onClick={() => setOpen({ type: "dialog", kind })}>
                dialog · {kind}
              </Button>
            ))}
            {[1, 2, 5].map((count) => (
              <Button
                key={count}
                variant="normal"
                data-specimen-open={`themes-${count}`}
                onClick={() => {
                  setThemeCount(count);
                  setOpen({ type: "themes", count });
                }}
              >
                theme window · {count}
              </Button>
            ))}
          </div>
        </Section>

        <Section title="Alert · by tone">
          <div className="flex flex-wrap gap-3 rounded-[10px] bg-white p-6">
            {TONES.map((tone) => (
              <Button key={tone} variant="normal" data-specimen-open={`alert-${tone}`} onClick={() => setOpen({ type: "alert", tone })}>
                alert · {tone}
              </Button>
            ))}
            <Button variant="normal" data-specimen-open="alert-window" onClick={() => setOpen({ type: "alert-window" })}>
              alert as the account window
            </Button>
            {(["idea", "quick-add"] as const).map((name) => (
              <Button
                key={name}
                variant="normal"
                data-specimen-open={`discard-${name}`}
                onClick={() => {
                  setFrom(name);
                  setOpen({ type: "discard" });
                }}
              >
                question before text is lost · {name}
              </Button>
            ))}
            {(["bit", "step"] as const).map((kind) => (
              <Button key={kind} variant="normal" data-specimen-open={kind === "bit" ? "due" : "due-step"} onClick={() => setOpen({ type: "due", kind })}>
                question about the parent&apos;s deadline{kind === "step" ? " · step" : ""}
              </Button>
            ))}
          </div>
        </Section>

        <Section title="Pulling window">
          <PullWindowSpecimens />
        </Section>

        <Section title="Idea window">
          <IdeaWindowSpecimens />
        </Section>

        <Section title="Refusal line">
          <div className="grid w-[640px] gap-4 rounded-[10px] bg-white p-6">
            {([["limit", item.ideaLimit], ["not-saved", item.notSaved], ["unsettled", unsettled]] as const).map(([id, reason]) => (
              <div key={id} data-specimen={`reason-line-${id}`}>
                <ReasonLine>{reason}</ReasonLine>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Close part · rest, hot, focus (inside a dialog surface)">
          <div className="flex flex-wrap gap-6">
            {([["rest", {}], ["hot", { "data-hot": "" }], ["focus", { "data-focus": "" }]] as const).map(([state, props]) => (
              <div key={state} data-surface="dialog" className="relative h-[72px] w-[220px]" data-specimen={`close-${state}`}>
                <button type="button" data-part="close" className="absolute top-4 right-4" {...props}>
                  <XIcon aria-hidden="true" />
                  <span className="sr-only">{copy.close}</span>
                </button>
                <div className="font-mono text-[11px]" style={{ color: "hsl(var(--muted-foreground))" }}>
                  close · {state}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Popover · held open (the menu's surface tokens)">
          <div className="h-[220px] rounded-[10px] bg-white p-6">
            <Popover open>
              <PopoverTrigger asChild>
                <Button variant="normal" data-specimen="popover-trigger">
                  {copy.dueDate}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" data-specimen="popover" onOpenAutoFocus={(event) => event.preventDefault()}>
                <div className="grid gap-2">
                  <div className="text-[13.5px] font-bold">{copy.dueDate}</div>
                  <div className="flex gap-2">
                    <Button variant="normal" size="sm">
                      {copy.inAWeek}
                    </Button>
                    <Button variant="normal" size="sm">
                      {copy.cancel}
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </Section>

        <Section title="Tooltip · held open, the tail toward the trigger">
          <TooltipProvider>
            <div className="grid grid-cols-4 gap-6 rounded-[10px] bg-white px-6 pt-16 pb-24">
              {SIDES.map((side) => (
                <div key={side} className="flex justify-center" data-specimen={`tooltip-${side}`}>
                  <Tooltip open>
                    <TooltipTrigger asChild>
                      <Button variant="normal" size="sm">
                        {side}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side={side} data-specimen={`balloon-${side}`}>
                      {copy.inAWeek} <kbd className="ml-1 font-sans">W</kbd>
                    </TooltipContent>
                  </Tooltip>
                </div>
              ))}
            </div>
          </TooltipProvider>
        </Section>
      </div>

      <ThemeWindow current={theme} onChoose={setTheme} onOpenChange={(next) => !next && close()} open={open?.type === "themes"} themes={COLOR_THEMES.slice(0, themeCount)} />
      <Dialog open={open?.type === "dialog"} onOpenChange={(next) => !next && close()}>
        {open?.type === "dialog" ? (
          <DialogContent kind={open.kind === "none" ? undefined : open.kind} data-specimen={`dialog-${open.kind}`}>
            <DialogHeader>
              <DialogTitle>{open.kind === "account" ? "김지원" : open.kind === "create" ? copy.addTask : copy.edit}</DialogTitle>
              <DialogDescription>{copy.alreadyDeepest}</DialogDescription>
            </DialogHeader>
            {open.kind === "create" ? <Input aria-label={copy.addTask} placeholder={copy.addTask} /> : null}
            <DialogFooter>
              <Button variant="normal" onClick={close}>
                {copy.cancel}
              </Button>
              <Button onClick={close}>{open.kind === "create" ? copy.addTask : copy.open}</Button>
            </DialogFooter>
          </DialogContent>
        ) : null}
      </Dialog>

      {/* The alert primitive used as a window, as the account and backup dialogs' main steps are. */}
      <AlertDialog open={open?.type === "alert-window"} onOpenChange={(next) => !next && close()}>
        {open?.type === "alert-window" ? (
          <AlertDialogContent surface="dialog" kind="account" data-specimen="alert-window">
            <AlertDialogHeader>
              <AlertDialogTitle>{copy.home}</AlertDialogTitle>
              <AlertDialogDescription>{copy.alreadyDeepest}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <Button variant="danger">{copy.moveToTrash}</Button>
              <AlertDialogCancel>{copy.cancel}</AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        ) : null}
      </AlertDialog>

      <AlertDialog open={open?.type === "alert"} onOpenChange={(next) => !next && close()}>
        {open?.type === "alert" ? (
          <AlertDialogContent tone={open.tone} data-specimen={`alert-${open.tone}`}>
            <AlertDialogHeader>
              <AlertDialogTitle>{open.tone === "note" ? copy.restore : `${copy.moveToTrash}?`}</AlertDialogTitle>
              <AlertDialogDescription>{copy.alreadyDeepest}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{copy.cancel}</AlertDialogCancel>
              <AlertDialogAction variant={open.tone === "note" ? "default" : "danger"}>
                {open.tone === "note" ? copy.restore : copy.moveToTrash}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        ) : null}
      </AlertDialog>

      <DiscardQuestion
        {...(from === "quick-add"
          ? { title: grid.discardTitle, body: grid.discardBody, discard: grid.discard }
          : { title: item.discardIdea, body: item.discardBody, discard: item.discard })}
        onDiscard={close}
        onGone={() => {}}
        onStay={close}
        open={open?.type === "discard"}
        stay={copy.cancel}
      />
      <DeadlineQuestion
        item={{ deadline: new Date(2026, 10, 18).getTime(), deadlineAllDay: true }}
        kind={open?.type === "due" ? open.kind : "bit"}
        onExtend={close}
        onStay={close}
        open={open?.type === "due"}
        title="접근성 점검"
        parent={{ title: "사이트 개편", deadline: new Date(2026, 10, 15).getTime(), deadlineAllDay: true }}
      />
    </div>
  );
}
