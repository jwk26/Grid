import type { CreateKind, DimReason, LauncherSection, LauncherTarget } from "@/lib/utils/launcher-results";

// The launcher behind a chip (SPEC §Launcher, Actions), pure: `Tab` on an action, then its title, and for a
// task made outside a Grid its parent.

/** `title` is null while it is typed; once it is a chip, a parent is chosen. */
export type ChipStep = { kind: CreateKind; title: string | null };

export function chipSections({
  kind,
  text,
  target,
  titleLimit,
}: {
  kind: CreateKind;
  /** As typed. */
  text: string;
  target: LauncherTarget | null;
  titleLimit: number;
}): LauncherSection[] {
  const title = text.trim();
  // Too long a title fits the dialog as little.
  const dim: DimReason | null = target?.dim ?? (title.length > titleLimit ? "title-too-long" : null);
  const rows: LauncherSection["rows"] = [{ type: "preview", key: "preview", kind, title, target, dim }];
  if (kind !== "idea") rows.push({ type: "options", key: "options", kind, target, dim });
  return [{ key: "chip", rows }];
}
