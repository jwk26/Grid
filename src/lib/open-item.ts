// What the address says is open. Opening an item is `useOpenItem()`.

/** The Node whose page a path is, a built-in one included. */
export const nodeIdOf = (pathname: string): string | undefined => /^\/grid\/([^/]+)\/?$/.exec(pathname)?.[1];

/** The Grid in the address: a Node's id, `null` for Home, `undefined` on a page that is no Grid. */
export function gridOnScreen(): string | null | undefined {
  const { pathname } = window.location;
  return gridOf(pathname);
}

const gridOf = (pathname: string): string | null | undefined => (pathname === "/" ? null : nodeIdOf(pathname));

/** The path of the page asked for last; until it is drawn the address still names the page that is being left. */
let asked: string | null = null;

/** Called by `src/instrumentation-client.ts` alone. */
export function notePageAsked(url: string): void {
  asked = new URL(url, window.location.href).pathname;
}

/** The Grid on screen that nothing leads away from: `undefined` once another page was asked for. */
export function gridInView(): string | null | undefined {
  const grid = gridOnScreen();
  return asked === null || gridOf(asked) === grid ? grid : undefined;
}
