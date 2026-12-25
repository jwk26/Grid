export type Hint = readonly [key: string, does: string];

/** What the keys do, under the launcher and the parent list. */
export function LauncherFooter({ hints }: { hints: readonly Hint[] }) {
  return (
    <footer aria-hidden="true" data-slot="launcher-footer">
      {hints.map(([key, does]) => (
        <span key={key}>
          <kbd data-part="key">{key}</kbd>
          <span data-slot="hint">{does}</span>
        </span>
      ))}
    </footer>
  );
}
