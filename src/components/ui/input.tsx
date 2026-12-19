import * as React from "react"

import { cn } from "@/lib/utils"

// The field and reason parts (Task 281): fixed slots of DESIGN_TOKENS Visual Stage Contract
// (`data-part="field"`, `data-invalid`, `data-disabled`; `data-part="reason"`), no look classes —
// the look lives in `src/app/parts.css`. A caller's own utility classes still win.

type AriaFlag = React.AriaAttributes["aria-invalid"]

/** `aria-invalid` turns the invalid state on only when it is true (not for "false" or "grammar"). */
export function isInvalid(value: AriaFlag): boolean {
  return value === true || value === "true"
}

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      data-part="field"
      data-invalid={isInvalid(props["aria-invalid"]) ? "" : undefined}
      data-disabled={props.disabled ? "" : undefined}
      className={cn(className)}
      {...props}
    />
  )
}

/** A reason line under a field: why it is invalid, or what it will do. */
function FieldReason({
  className,
  invalid = false,
  ...props
}: React.ComponentProps<"p"> & { invalid?: boolean }) {
  return (
    <p
      data-part="reason"
      data-invalid={invalid ? "" : undefined}
      className={cn(className)}
      {...props}
    />
  )
}

export { Input, FieldReason }
