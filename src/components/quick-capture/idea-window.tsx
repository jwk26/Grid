"use client";

import { NotebookPen } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useEffect, useEffectEvent, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { PendingLoader } from "@/components/feedback/pending-loader";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { WINDOW_VEIL } from "@/components/ui/dialog";
import { DiscardQuestion } from "@/components/ui/discard-question";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { ReasonLine } from "@/components/ui/reason-line";
import { useOpenIdea } from "@/hooks/use-open-idea";
import { isWindowFocusWanted } from "@/lib/bit-window-focus";
import { BIT_TITLE_MAX_LENGTH } from "@/lib/constants";
import { COMMON_COPY } from "@/lib/copy/common";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { LAUNCHER_COPY } from "@/lib/copy/launcher";
import { MENU_COPY } from "@/lib/copy/menu";
import { fill, pickCopy } from "@/lib/copy/resource";
import { getConnectionMonitor } from "@/lib/db/connection";
import { ideaRefusalLine, reportLateCreateRefusal } from "@/lib/feedback/create-refusal";
import { showIdeaToast } from "@/lib/feedback/create-toast";
import { reportOfflineWrite } from "@/lib/feedback/offline-write";
import { isInToastStack } from "@/lib/feedback/toast-stack";
import { isFocusFree, isGridEntryWanted } from "@/lib/grid-stop";
import { dropUnseenAnswers, giveFocusBack, passLauncherOpener } from "@/lib/launcher-open";
import { isImeComposing } from "@/lib/locale/composition";
import { registerOpenWindow, type GiveFocusBack } from "@/lib/open-window";
import { swallowSecondPress } from "@/lib/press";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useTriageStore } from "@/stores/triage-store";

type IdeaWindowProps = {
  /** Makes an idea and gives its id; it registers it, so the Ideas page knows it for its own. */
  onCreateIdea: (title: string) => Promise<string>;
  /** The idea was saved from this window, which has closed by then. */
  onCaptured: (id: string) => void;
};

/** The idea window (SPEC §Quick Capture, "The idea window"): one line, over any page. */
export function IdeaWindow(props: IdeaWindowProps) {
  const isOpen = useQuickCaptureStore((state) => state.activeOverlay === "scratch");
  const opening = useQuickCaptureStore((state) => state.idea.opening);
  // Each opening starts anew; the last one stays while it fades out.
  return <OpenedWindow key={opening} {...props} isOpen={isOpen} opening={opening} />;
}

/** A question of the page that a late answer opens over the window; it has a hold on the focus of its own. */
const QUESTION = '[data-slot="alert-dialog-content"], [data-slot="dialog-content"]';
/** A screen over the whole app, which gives the focus back as it goes. */
const COVER = '[data-inert-exempt], [data-app-role="restoring-screen"]';
/** How often it looks whether the question has gone. */
const QUESTION_CHECK_MS = 100;

/** What the toast's action opened may still be on its way, and takes the focus as it comes. */
const TAKEN_MS = 100;
const isFocusWanted = () => isGridEntryWanted() || isWindowFocusWanted() || useTriageStore.getState().ideaRequest !== null;

function OpenedWindow({ isOpen, opening, onCreateIdea, onCaptured }: IdeaWindowProps & { isOpen: boolean; opening: number }) {
  const language = useLanguage();
  const common = pickCopy(COMMON_COPY, language);
  const copy = pickCopy(ITEM_WINDOW_COPY, language);
  const openIdea = useOpenIdea();
  const [text, setText] = useState("");
  const [isAsking, setAsking] = useState(false);
  const [isSaving, setSaving] = useState(false);
  const [refusal, setRefusal] = useState<{ error: unknown; title: string } | null>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Before the first drawing with it, a second `Enter` would save again.
  const saving = useRef(false);
  const captured = useRef<string | null>(null);
  /** A toast's action that waits for the window to be left. */
  const waiting = useRef<((left: GiveFocusBack | null) => void) | null>(null);
  const id = useId();

  const title = text.trim();
  const isTooLong = title.length > BIT_TITLE_MAX_LENGTH;
  const reason = isTooLong
    ? fill(pickCopy(MENU_COPY, language).shortenTitle, { n: BIT_TITLE_MAX_LENGTH })
    : refusal && ideaRefusalLine(refusal.error, refusal.title, language);

  /** Read by a call, after an answer too: another opening may be shown by then. */
  function isShown(): boolean {
    const { activeOverlay, idea } = useQuickCaptureStore.getState();
    return activeOverlay === "scratch" && idea.opening === opening;
  }
  function close() {
    if (isShown()) useQuickCaptureStore.getState().closeAll();
  }
  /** Any way out: text that nothing saves is asked about. */
  function leave() {
    if (title === "" || saving.current) close();
    else setAsking(true);
  }
  function answerWaiting(left: GiveFocusBack | null) {
    waiting.current?.(left);
    waiting.current = null;
  }

  // Closed: Radix no longer holds the focus, since its effects end before this one runs. The field only fades
  // out, so the focus leaves it now, and what a toast opens can take it.
  const onClosed = useEffectEvent(() => {
    const focused = document.activeElement;
    const question = focused?.closest('[data-slot="alert-dialog-content"]');
    if (focused instanceof HTMLElement && (question || windowRef.current?.contains(focused))) focused.blur();
    const { opener } = useQuickCaptureStore.getState().idea;
    if (waiting.current) {
      answerWaiting(() => setTimeout(() => isFocusFree() && !isFocusWanted() && giveFocusBack(opener), TAKEN_MS));
    } else if (isFocusFree()) giveFocusBack(opener);
    if (captured.current !== null) onCaptured(captured.current);
  });
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !isOpen) onClosed();
    wasOpen.current = isOpen;
  }, [isOpen]);

  const onAsked = useEffectEvent(() => {
    // The newest press is the one that goes on.
    answerWaiting(null);
    return new Promise<GiveFocusBack | null>((resolve) => {
      waiting.current = resolve;
      leave();
    });
  });
  useEffect(() => (isOpen ? registerOpenWindow(() => onAsked()) : undefined), [isOpen]);

  // The page behind it can take the focus as an answer comes. Radix would take it back with the whole text
  // selected, for the next key to replace: this hears it first, and the field keeps its caret. What asked for the
  // focus gets it when the window closes, if what had it is gone.
  useEffect(() => {
    if (!isOpen || isAsking) return;
    const until = new AbortController();
    const first = { capture: true, signal: until.signal };
    const isBehind = (target: EventTarget | null) =>
      target instanceof Element && !windowRef.current?.contains(target) && target.closest(QUESTION) === null;
    let question: Element | null = null;
    const backFromQuestion = () => {
      if (until.signal.aborted) return;
      if (question?.isConnected) return void setTimeout(backFromQuestion, QUESTION_CHECK_MS);
      question = null;
      if (isFocusFree()) inputRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener("focusout", (event) => isBehind(event.relatedTarget) && event.stopImmediatePropagation(), first);
    window.addEventListener(
      "focusin",
      (event) => {
        const target = event.target as Element;
        const asking = windowRef.current?.contains(target) ? null : target.closest(QUESTION);
        if (asking !== null && question === null) {
          question = asking;
          dropUnseenAnswers();
          backFromQuestion();
        }
        if (!isBehind(target)) return;
        event.stopImmediatePropagation();
        if (target.closest(COVER) !== null) return;
        if (!isInToastStack(target)) passLauncherOpener(target);
        inputRef.current?.focus({ preventScroll: true });
      },
      first,
    );
    return () => until.abort();
  }, [isOpen, isAsking]);

  // 취소: back in the text at once, while the question still fades out.
  const wasAsking = useRef(false);
  useEffect(() => {
    if (wasAsking.current && !isAsking && isOpen) inputRef.current?.focus({ preventScroll: true });
    wasAsking.current = isAsking;
  }, [isAsking, isOpen]);

  async function save() {
    if (saving.current || title === "" || isTooLong || !isShown()) return;
    if (getConnectionMonitor().isOffline()) return reportOfflineWrite(language);
    saving.current = true;
    setSaving(true);
    setRefusal(null);
    try {
      const ideaId = await onCreateIdea(title);
      if (isShown()) {
        captured.current = ideaId;
        close();
      }
      showIdeaToast(title, () => openIdea(ideaId));
    } catch (error) {
      if (isShown()) setRefusal({ error, title });
      else reportLateCreateRefusal(error, title);
    }
    saving.current = false;
    setSaving(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || isImeComposing(event)) return;
    event.preventDefault();
    if (event.repeat) return;
    // Held, it would press what gets the focus after the save, or send a refused text again.
    dropKeyRepeats(event, (key) => key === "Enter");
    void save();
  }

  function handleEscape(event: globalThis.KeyboardEvent) {
    // The one that ends a syllable is the keyboard's.
    if (isImeComposing(event)) return;
    // Taken: a task window under this one stays.
    event.preventDefault();
    if (event.repeat) return;
    dropKeyRepeats(event, (key) => key === "Escape");
    leave();
  }

  return (
    <RedrawnScreen>
      {/* Every way out is this window's own. */}
      <DialogPrimitive.Root open={isOpen} onOpenChange={() => {}}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay
            className={cn(
              "fixed inset-0 z-50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0",
              WINDOW_VEIL,
            )}
            data-slot="idea-veil"
            onClick={(event) => {
              swallowSecondPress(event);
              // Not the second press of a double click on what opened it.
              if (event.detail < 2) leave();
            }}
            onMouseDown={keepFocus}
          />
          <DialogPrimitive.Content
            ref={windowRef}
            aria-describedby={`${id}-later`}
            className="fixed top-[var(--launcher-top)] left-[50%] z-50 w-[calc(100%-2rem)] translate-x-[-50%] duration-200 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
            data-kind="idea"
            data-surface="window"
            onCloseAutoFocus={(event) => event.preventDefault()}
            onEscapeKeyDown={handleEscape}
            onMouseDown={keepFocus}
          >
            <DialogPrimitive.Title className="sr-only">{common.addIdea}</DialogPrimitive.Title>
            <div data-slot="launcher-input">
              <NotebookPen aria-hidden="true" />
              <input
                ref={inputRef}
                aria-busy={isSaving}
                aria-describedby={reason ? `${id}-reason` : undefined}
                aria-invalid={isTooLong ? true : undefined}
                aria-label={pickCopy(LAUNCHER_COPY, language).title}
                autoComplete="off"
                enterKeyHint="done"
                onChange={(event) => {
                  setText(event.target.value);
                  setRefusal(null);
                }}
                onKeyDown={handleKeyDown}
                placeholder={copy.ideaPlaceholder}
                readOnly={isSaving}
                spellCheck={false}
                type="text"
                value={text}
              />
              <PendingLoader busy={isSaving} sentence={copy.saving} />
              <kbd aria-hidden="true" data-part="key">
                {common.escKey}
              </kbd>
            </div>
            {reason ? <ReasonLine id={`${id}-reason`}>{reason}</ReasonLine> : null}
            <footer data-slot="launcher-footer">
              <span>
                <kbd aria-hidden="true" data-part="key">
                  ↵
                </kbd>
                <span data-slot="hint">{copy.saveToIdeas}</span>
              </span>
              <span id={`${id}-later`}>{copy.placeLater}</span>
            </footer>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
      <DiscardQuestion
        body={copy.discardBody}
        discard={copy.discard}
        onDiscard={() => {
          setAsking(false);
          close();
        }}
        onGone={() => {
          if (isShown() && isFocusFree()) inputRef.current?.focus({ preventScroll: true });
        }}
        onStay={() => {
          setAsking(false);
          answerWaiting(null);
        }}
        open={isOpen && isAsking}
        stay={common.cancel}
        title={copy.discardIdea}
      />
    </RedrawnScreen>
  );
}

/** A press beside the text leaves the focus in the field. */
function keepFocus(event: MouseEvent) {
  if (!(event.target instanceof HTMLInputElement)) event.preventDefault();
}
