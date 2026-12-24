"use client";

import { ChevronDown } from "lucide-react";
import { useRef, useState } from "react";
import { ProjectIcon } from "@/components/icons/project-icons";
import { IconPicker } from "@/components/ui/icon-picker";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { giveBackToTrigger, Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DEFAULT_ICON, isProjectIconName, type ProjectIconName } from "@/lib/constants/node-icons";
import { ICON_NAME_COPY } from "@/lib/copy/icon-names";
import type { ItemWindowCopy } from "@/lib/copy/item-window";
import { fill, pickCopy } from "@/lib/copy/resource";
import type { Language } from "@/lib/locale/language";
import { projectColorNumber } from "@/lib/utils/project-color";

type IconFieldProps = {
  value: string;
  color: string | null;
  copy: ItemWindowCopy;
  language: Language;
  readOnly: boolean;
  onChoose: (name: ProjectIconName) => void;
};

/** The icon button and its small window (SPEC Create and edit windows, Icon). */
export function IconField({ value, color, copy, language, readOnly, onChoose }: IconFieldProps) {
  const [isOpen, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  // A stored one that has no drawing shows as Folder, and stays until another is chosen.
  const shown = isProjectIconName(value) ? value : DEFAULT_ICON;
  const name = pickCopy(ICON_NAME_COPY, language)[shown];
  return (
    <Popover open={isOpen} onOpenChange={(open) => setOpen(open && !readOnly)}>
      <PopoverTrigger asChild>
        <button ref={button} type="button" aria-label={fill(copy.iconNamed, { 이름: name, name })} data-slot="icon-button">
          <span data-slot="item-tile" data-c={color === null ? undefined : projectColorNumber(color)}>
            <ProjectIcon name={value} />
          </span>
          <span>{name}</span>
          <ChevronDown aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={copy.chooseIcon}
        className="w-auto rounded-(--date-picker-radius) p-0"
        sideOffset={8}
        onCloseAutoFocus={(event) => giveBackToTrigger(event, button.current)}
        onKeyDown={(event) => dropKeyRepeats(event, (key) => key === "Enter" || key === " " || key === "Escape")}
      >
        <IconPicker
          aria-label={copy.chooseIcon}
          value={value}
          onChoose={(chosen) => {
            if (chosen !== shown) onChoose(chosen);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
