"use client";

import { classifyCreateRefusal, reportLateCreateRefusal } from "@/lib/feedback/create-refusal";
import { Check, CornerDownLeft, Loader2, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  useIsPresent,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import {
  type FormEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  motionDuration,
  motionSpring,
} from "@/lib/animations/motion-language";
import { cn } from "@/lib/utils";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { guardSubmitEnter } from "@/lib/locale/composition";

type ScratchModalProps = {
  open: boolean;
  onClose: () => void;
  /** Called once with the last captured ID when the surface goes away by any path. */
  onCaptured?: (capturedId: string) => void;
  onSubmit: (title: string) => Promise<string | void>;
  inboxNodeId?: string;
};

type SubmissionState = "idle" | "submitting" | "success";

const AUTO_CLOSE_DELAY_MS = 3000;

export function ScratchModal({
  open,
  onClose,
  onCaptured,
  onSubmit,
  inboxNodeId,
}: ScratchModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <ScratchModalContent
          inboxNodeId={inboxNodeId}
          onCaptured={onCaptured}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </AnimatePresence>
  );
}

function ScratchModalContent({
  onClose,
  onCaptured,
  onSubmit,
  inboxNodeId,
}: Omit<ScratchModalProps, "open">) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const isPresent = useIsPresent();
  // Whether the window is still shown when an answer comes: not once it is closing or gone.
  const isShownRef = useRef(true);
  useEffect(() => {
    isShownRef.current = isPresent;
    return () => {
      isShownRef.current = false;
    };
  }, [isPresent]);
  const inputRef = useRef<HTMLInputElement>(null);
  const autoCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // True while a mouse or pen pointer is over the panel; a touch tap never counts (ST10).
  const pointerOverPanelRef = useRef(false);
  const capturedIdRef = useRef<string | undefined>(undefined);
  const capturedReportedRef = useRef(false);
  const onCapturedRef = useRef(onCaptured);
  useEffect(() => {
    onCapturedRef.current = onCaptured;
  }, [onCaptured]);
  const [title, setTitle] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [submissionState, setSubmissionState] =
    useState<SubmissionState>("idle");
  // The server refused the capture: an inline line, the typed title stays (SPEC Feedback copy).
  const [submitError, setSubmitError] = useState<string | null>(null);
  const trimmedTitle = title.trim();
  const hasContent = trimmedTitle.length > 0;
  const isSubmitting = submissionState === "submitting";
  const isSuccess = submissionState === "success";
  const contentExitDuration = shouldReduceMotion
    ? motionDuration.modalExit
    : motionDuration.contentExit;
  const contentEnterDuration = shouldReduceMotion
    ? motionDuration.modalEnter
    : motionDuration.contentEnter;

  const clearAutoCloseTimer = useCallback(() => {
    if (autoCloseTimerRef.current !== null) {
      clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
  }, []);

  const reportCaptured = useCallback(() => {
    const capturedId = capturedIdRef.current;
    if (capturedId === undefined || capturedReportedRef.current) return;
    capturedReportedRef.current = true;
    onCapturedRef.current?.(capturedId);
  }, []);

  // The surface can also go away without handleClose (another overlay replaces it).
  useEffect(() => reportCaptured, [reportCaptured]);

  const handleClose = useCallback(() => {
    clearAutoCloseTimer();
    reportCaptured();
    onClose();
  }, [clearAutoCloseTimer, onClose, reportCaptured]);

  const startAutoCloseTimer = useCallback(() => {
    clearAutoCloseTimer();
    autoCloseTimerRef.current = setTimeout(() => {
      handleClose();
    }, AUTO_CLOSE_DELAY_MS);
  }, [clearAutoCloseTimer, handleClose]);

  useEffect(() => {
    // A window that is closing must not take the focus from what is open by then.
    if (submissionState !== "idle" || !isPresent) {
      return;
    }

    inputRef.current?.focus();
  }, [submissionState, isPresent]);

  useEffect(() => {
    if (!isSuccess) {
      return;
    }

    if (!pointerOverPanelRef.current) {
      startAutoCloseTimer();
    }

    return () => {
      clearAutoCloseTimer();
    };
  }, [clearAutoCloseTimer, isSuccess, startAutoCloseTimer]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      // Not one that a layer over this one took, nor one more while this one fades out.
      if (event.key === "Escape" && !event.defaultPrevented && isPresent) {
        // Taken: a task window under this one stays.
        event.preventDefault();
        handleClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleClose, isPresent]);

  const backdropVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: motionDuration.modalEnter, ease: "easeOut" },
    },
    exit: {
      opacity: 0,
      transition: { duration: motionDuration.modalExit, ease: "easeIn" },
    },
  };

  const panelVariants: Variants = {
    hidden: {
      opacity: 0,
      scale: shouldReduceMotion ? 1 : 0.98,
      y: shouldReduceMotion ? 0 : 10,
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: shouldReduceMotion
        ? { duration: motionDuration.modalEnter, ease: "easeOut" }
        : {
            opacity: motionSpring.creation,
            scale: motionSpring.scale,
            y: motionSpring.creation,
          },
    },
    exit: {
      opacity: 0,
      scale: shouldReduceMotion ? 1 : 0.98,
      y: shouldReduceMotion ? 0 : 10,
      transition: { duration: motionDuration.modalExit, ease: "easeIn" },
    },
  };

  const captureContentVariants: Variants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 4,
      transition: {
        duration: contentExitDuration,
        ease: "easeIn",
      },
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: contentEnterDuration,
        ease: "easeOut",
      },
    },
    exit: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : -4,
      transition: {
        duration: contentExitDuration,
        ease: "easeIn",
      },
    },
  };

  const confirmationContentVariants: Variants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 4,
      transition: {
        duration: contentExitDuration,
        ease: "easeIn",
      },
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: contentEnterDuration,
        ease: "easeOut",
      },
    },
    exit: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : -4,
      transition: {
        duration: contentExitDuration,
        ease: "easeIn",
      },
    },
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasContent || isSubmitting) {
      return;
    }

    setSubmissionState("submitting");
    setSubmitError(null);

    try {
      const capturedId = await onSubmit(trimmedTitle);
      if (typeof capturedId === "string") {
        capturedIdRef.current = capturedId;
      }
      setSubmissionState("success");
    } catch (error) {
      // No `{target}`: SPEC's "can't hold it" line is for the Node and Bit dialogs, so every
      // refusal but the account limit keeps the try-again line here.
      const refusal = classifyCreateRefusal(error, { title: trimmedTitle, target: null, kind: "bit" });
      if (refusal.outcome === "kept") {
        setSubmissionState("success");
        return;
      }
      if (!isShownRef.current) reportLateCreateRefusal(error, trimmedTitle);
      else if (refusal.outcome === "line") setSubmitError(refusal.text);
      setSubmissionState("idle");
    }
  }

  function handleCaptureAnother() {
    clearAutoCloseTimer();
    setTitle("");
    setSubmissionState("idle");
  }

  function handleOpenInbox() {
    if (inboxNodeId !== undefined) {
      router.push(`/grid/${inboxNodeId}`);
    }

    handleClose();
  }

  function handlePanelPointerEnter(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch") {
      return;
    }

    pointerOverPanelRef.current = true;
    if (isSuccess) {
      clearAutoCloseTimer();
    }
  }

  function handlePanelPointerLeave(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch") {
      return;
    }

    pointerOverPanelRef.current = false;
    if (isSuccess) {
      startAutoCloseTimer();
    }
  }

  return (
    <>
      <motion.div
        animate="visible"
        aria-hidden="true"
        className="fixed inset-0 z-[400] bg-background/80 backdrop-blur-sm"
        exit="exit"
        initial="hidden"
        onMouseDown={handleClose}
        variants={backdropVariants}
      />
      <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 pointer-events-none">
        <motion.div
          animate="visible"
          aria-label="Scratch capture"
          aria-modal="true"
          className={cn(
            "pointer-events-auto relative w-full max-w-lg bg-popover border border-border shadow-2xl rounded-2xl overflow-hidden p-4 transition-colors",
            isFocused && "ring-2 ring-ring ring-offset-2 border-primary/30",
          )}
          exit="exit"
          initial="hidden"
          onPointerEnter={handlePanelPointerEnter}
          onPointerLeave={handlePanelPointerLeave}
          role="dialog"
          data-state={isPresent ? "open" : "closed"}
          variants={panelVariants}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isSuccess ? (
              <motion.div
                animate="visible"
                className="flex min-h-11 items-center gap-3"
                exit="exit"
                initial="hidden"
                key="confirmation"
                variants={confirmationContentVariants}
              >
                <Check className="w-5 h-5 shrink-0 text-emerald-500 fill-emerald-500/10" />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="text-sm font-medium text-foreground">
                    Idea captured!
                  </div>
                  <div className="text-muted-foreground text-xs">
                    Saved to Inbox
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    autoFocus={inboxNodeId !== undefined}
                    className="text-xs text-primary hover:text-primary/80 hover:underline outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm disabled:pointer-events-none disabled:opacity-50"
                    disabled={inboxNodeId === undefined}
                    onClick={handleOpenInbox}
                    type="button"
                  >
                    Open Inbox
                  </button>
                  <button
                    autoFocus={inboxNodeId === undefined}
                    className="text-muted-foreground hover:text-foreground bg-secondary px-2 py-1 rounded text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    onClick={handleCaptureAnother}
                    type="button"
                  >
                    Capture another
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                animate="visible"
                exit="exit"
                initial="hidden"
                key="capture"
                variants={captureContentVariants}
              >
                <form
                  className={cn(
                    "flex min-h-11 items-center gap-3",
                    isSubmitting && "opacity-50",
                  )}
                  onKeyDown={(event) => {
                    guardSubmitEnter(event);
                    // Held, it would press "Open Inbox", which takes the focus after the capture.
                    dropKeyRepeats(event, (key) => key === "Enter");
                  }}
                  onSubmit={handleSubmit}
                >
                  <Zap className="w-5 h-5 shrink-0 text-primary fill-primary" />
                  <input
                    aria-label="Scratch title"
                    autoFocus
                    className="min-w-0 flex-1 bg-transparent text-lg text-foreground placeholder:text-[hsl(var(--placeholder-fg))] outline-none disabled:cursor-not-allowed"
                    disabled={isSubmitting}
                    onBlur={() => setIsFocused(false)}
                    onChange={(event) => {
                      setTitle(event.target.value);
                      setSubmitError(null);
                    }}
                    onFocus={() => setIsFocused(true)}
                    placeholder="Capture your ideas..."
                    ref={inputRef}
                    type="text"
                    value={title}
                  />
                  <button
                    aria-label="Capture scratch"
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-primary transition outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      hasContent
                        ? "opacity-100 scale-100 hover:bg-accent"
                        : "pointer-events-none opacity-0 scale-95",
                    )}
                    disabled={!hasContent || isSubmitting}
                    style={{
                      transitionDuration: `${motionDuration.affordance}s`,
                    }}
                    type="submit"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    ) : (
                      <CornerDownLeft className="w-4 h-4" />
                    )}
                  </button>
                </form>
                {submitError !== null && (
                  <p className="mt-2 pl-8 text-xs text-destructive" role="alert">
                    {submitError}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </>
  );
}
