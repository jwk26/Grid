import { COMMON_COPY } from "@/lib/copy/common";
import { CREATE_TOAST_COPY, createToastRows, type ToastRow } from "@/lib/copy/feedback";
import { pickCopy } from "@/lib/copy/resource";
import { closeToast, replaceToast, showActionToast, showToastIn, type ActionToast } from "@/lib/feedback/toast";
import { gridOnScreen, openItem, type Push } from "@/lib/open-item";
import { useLocaleStore } from "@/stores/locale-store";

// The toasts after a create (SPEC §Toasts, Create toasts), in the device language. Plain functions: the
// answer can come after the page that asked is gone.

export type CreatedItem = {
  kind: "node" | "bit";
  id: string;
  title: string;
  /** The Node whose Grid holds it, or `null` for Home. */
  parentId: string | null;
  /** That Node's title; unused for Home. */
  place: string;
};

export function showCreatedToast({ title, place, ...item }: CreatedItem, push: Push): void {
  const { language } = useLocaleStore.getState();
  const rows = createToastRows(language);
  // Judged now: the user may have gone to another page while the answer was on its way.
  if (gridOnScreen() === item.parentId) return showToastIn(language, rows.created, title);
  const common = pickCopy(COMMON_COPY, language);
  showOpening(rows.createdIn, [title, item.parentId === null ? common.home : place], common.open, () => openItem(item, push));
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
    const went = await Promise.resolve(open()).catch((): Went => "blocked");
    // The page stayed (its leave question, a running command): the button can be pressed again.
    if (went === "performed") closeToast(id);
    else replaceToast(id, content);
  };
  const content: ActionToast<Args> = { language, row, args, action: { label, onPress: () => void press() }, hasTimer: false };
  const id: string = showActionToast(content);
}
