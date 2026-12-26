"use client";

import { useId, type Ref } from "react";
import { oneLine, titleState } from "@/components/item-window/item-form";
import { useScreenCopy } from "@/components/layout/redrawn-screen";
import { COMMON_COPY } from "@/lib/copy/common";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { fill } from "@/lib/copy/resource";
import { TASK_WINDOW_COPY } from "@/lib/copy/task-window";
import { isImeComposing } from "@/lib/locale/composition";

type NewStepFieldProps = {
  ref: Ref<HTMLInputElement>;
  text: string;
  onType: (text: string) => void;
  onAdd: () => void;
};

/** The last row of the steps (SPEC Bit Detail Popup): `Enter` alone adds. Left, it keeps its text while the window is open. */
export function NewStepField({ ref, text, onType, onAdd }: NewStepFieldProps) {
  const { addStep } = useScreenCopy(COMMON_COPY);
  const { enterAdds } = useScreenCopy(TASK_WINDOW_COPY);
  const { tooLong } = useScreenCopy(ITEM_WINDOW_COPY);
  const reason = useId();
  const { limit, length, over } = titleState("bit", text);
  return (
    <div data-slot="step-new">
      <div data-slot="step-new-row">
        <i aria-hidden="true" data-slot="step-new-circle" />
        <label data-invalid={over > 0 ? "" : undefined} data-slot="step-new-box">
          <input
            ref={ref}
            aria-describedby={over > 0 ? reason : undefined}
            aria-invalid={over > 0 ? true : undefined}
            aria-label={addStep}
            autoComplete="off"
            enterKeyHint="done"
            onChange={(event) => onType(event.target.value)}
            onKeyDown={(event) => {
              if (isImeComposing(event)) return;
              if (event.key === "Enter") {
                event.preventDefault();
                if (!event.repeat && over === 0) onAdd();
              }
              // With nothing typed the key is the window's.
              if (event.key === "Escape" && text !== "") {
                event.preventDefault();
                onType("");
              }
            }}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData("text/plain");
              if (oneLine(pasted) !== pasted && document.execCommand?.("insertText", false, oneLine(pasted))) event.preventDefault();
            }}
            placeholder={addStep}
            spellCheck={false}
            type="text"
            value={text}
          />
          <kbd aria-hidden="true">{enterAdds}</kbd>
        </label>
      </div>
      {over > 0 ? (
        <div id={reason} data-slot="title-count" data-invalid="">
          <span role="status">{fill(tooLong, { n: limit })}</span>
          <span>
            {length} / {limit}
          </span>
        </div>
      ) : null}
    </div>
  );
}
