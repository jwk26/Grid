import { COMMON_COPY } from "@/lib/copy/common";
import { CREATE_TOAST_COPY, createToastRows, type ToastRow } from "@/lib/copy/feedback";
import { pickCopy } from "@/lib/copy/resource";
import { closeToast, replaceToast, showActionToast, showToastIn, type ActionToast } from "@/lib/feedback/toast";
import { gridInView } from "@/lib/open-item";
import { leaveOpenWindow } from "@/lib/open-window";
import { useLocaleStore } from "@/stores/locale-store";

// The toasts after a create or a move by the edit window (SPEC §Toasts, Create toasts and Moved toast), in the device language. Plain functions: the
// answer can come after the page that asked is gone.

export type CreatedItem = {
  title: string;
  /** The Node whose Grid holds it, or `null` for Home. */
  parentId: string | null;
  /** That Node's title; unused for Home. */
  place: string;
};

/** `isTypedThere`: the title was typed on the Grid that holds the item, which was not being left. */
export type MadeItem = CreatedItem & { isTypedThere: boolean };

/** `open` opens the item and tells whether it went. */
export function showCreatedToast({ title, parentId, place, isTypedThere }: MadeItem, open: () => Went | Promise<Went>): void {
  const { language } = useLocaleStore.getState();
  const rows = createToastRows(language);
  // Judged again now: the user may have gone to another page, or asked for one, while the answer was on its way.
  if (isTypedThere && gridInView() === parentId) return showToastIn(language, rows.created, title);
  const common = pickCopy(COMMON_COPY, language);
  showOpening(rows.createdIn, [title, parentId === null ? common.home : place], common.open, open);
}

/** A task that its edit window moved, which is out of view now (SPEC §Toasts, Moved toast). */
export function showMovedToast({ title, place }: CreatedItem, open: () => Went | Promise<Went>): void {
  const { language } = useLocaleStore.getState();
  showOpening(createToastRows(language).movedTo, [title, place], pickCopy(COMMON_COPY, language).open, open);
}

/** An idea made in the launcher; `open` opens the Ideas page on it and tells whether it went. */
export function showIdeaToast(title: string, open: () => Went | Promise<Went>): void {
  const { language } = useLocaleStore.getState();
  showOpening(createToastRows(language).ideaAdded, [title], pickCopy(CREATE_TOAST_COPY, language).viewIdea, open);
}

type Went = "performed" | "blocked" | "decision-required";

function showOpening<Args extends unknown[]>(row: ToastRow<Args>, args: Args, label: string, open: () => Went | Promise<Went>) {
  const { language } = useLocaleStore.getState();
  const press = async () => {
    const giveFocusBack = await leaveOpenWindow();
    // Its text is kept: the button can be pressed again, and comes back if its time ran out during the question.
    if (giveFocusBack === null) return replaceToast(id, content);
    const went = await Promise.resolve(open()).catch((): Went => "blocked");
    // The page stayed (its leave question, a running command): the button can be pressed again.
    if (went === "performed") closeToast(id);
    else replaceToast(id, content);
    // A question of the page takes the focus itself.
    if (went !== "decision-required") giveFocusBack();
  };
  const content: ActionToast<Args> = { language, row, args, action: { label, onPress: () => void press() }, hasTimer: false };
  const id: string = showActionToast(content);
}
