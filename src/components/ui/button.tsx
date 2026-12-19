import * as React from "react"
import { cva } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

// The button part (Task 281). A part button carries the fixed slots of DESIGN_TOKENS Visual Stage
// Contract ("Fixed `data-*` slots": `data-part="button"`, `data-variant` normal | default | danger,
// `data-small`, the states) and no look classes: its look lives in `src/app/parts.css`, keyed by
// those slots, so a skin phase changes CSS only. A caller's own utility classes still win (the part
// rules sit in `@layer components`).
//
// `ghost` is not a part: its callers (the date picker's days and arrows, the Calendar header, the
// Inbox inline text actions) are redrawn by later phases, so it keeps today's shadcn classes until
// then (Task 281 work plan, "Mixed, not broken"). `data-size` (today's attribute, kept) tells the
// part stylesheet that an `icon*` size is square: CSS cannot see that a button holds no text.

type PartVariant = "default" | "normal" | "danger"
type ButtonVariant = PartVariant | "ghost"
type ButtonSize = "default" | "xs" | "sm" | "icon" | "icon-xs" | "icon-sm"

const SMALL_SIZES: ReadonlySet<ButtonSize> = new Set(["xs", "sm", "icon-xs", "icon-sm"])

/** Today's classes, kept for `ghost` only (and for callers that style a non-button as one). */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        ghost: "hover:bg-accent hover:text-accent-foreground",
        // Part variants take their look from the slots; listed so a caller that takes any
        // button variant (`calendar.tsx`, Task 282) still type-checks.
        default: "",
        normal: "",
        danger: "",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5",
        icon: "size-9",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: {
      variant: "ghost",
      size: "default",
    },
  }
)

function isOn(value: React.AriaAttributes["aria-busy"]): boolean {
  return value === true || value === "true"
}

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & {
  variant?: ButtonVariant
  size?: ButtonSize
  asChild?: boolean
}) {
  const Comp = asChild ? Slot.Root : "button"

  if (variant === "ghost") {
    return (
      <Comp
        data-slot="button"
        data-size={size}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    )
  }

  return (
    <Comp
      data-slot="button"
      data-part="button"
      data-variant={variant}
      data-small={SMALL_SIZES.has(size) ? "" : undefined}
      data-size={size}
      data-disabled={props.disabled ? "" : undefined}
      data-busy={isOn(props["aria-busy"]) ? "" : undefined}
      className={cn(className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }
export type { ButtonVariant, ButtonSize }
