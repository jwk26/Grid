// What the address says is open. Opening an item is `useOpenItem()`.

/** The Node whose page a path is, a built-in one included. */
export const nodeIdOf = (pathname: string): string | undefined => /^\/grid\/([^/]+)\/?$/.exec(pathname)?.[1];

/** The Grid in the address: a Node's id, `null` for Home, `undefined` on a page that is no Grid. */
export function gridOnScreen(): string | null | undefined {
  const { pathname } = window.location;
  return pathname === "/" ? null : nodeIdOf(pathname);
}
