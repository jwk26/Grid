/** Whether the launcher's key is ⌘K, and `Ctrl` with a press is a right-click. */
export const isMac = (): boolean => /mac/i.test(navigator.platform);
