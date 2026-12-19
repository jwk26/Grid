import * as React from "react"

import { cn } from "@/lib/utils"
import { isInvalid } from "@/components/ui/input"

// The field part, multi-line (Task 281; see `input.tsx`). `field-sizing-content` keeps its height
// following its text, as before.

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      data-part="field"
      data-invalid={isInvalid(props["aria-invalid"]) ? "" : undefined}
      data-disabled={props.disabled ? "" : undefined}
      className={cn("field-sizing-content", className)}
      {...props}
    />
  )
}

export { Textarea }
