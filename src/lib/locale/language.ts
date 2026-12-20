// The interface language (SPEC Copy and Localization "Locale"): Korean first, English the
// alternative, no browser detection. A device preference in localStorage, applied to `<html lang>`
// before hydration by the no-flash script below, as the colour theme is.

export const LANGUAGES = ["ko", "en"] as const;

export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = "ko";

export const LANGUAGE_STORAGE_KEY = "griddo-language";

export function isLanguage(value: unknown): value is Language {
  return (LANGUAGES as ReadonlyArray<unknown>).includes(value);
}

/** The language in use: the stored id when it is known, otherwise Korean. Never rewrites storage. */
export function resolveLanguage(value: unknown): Language {
  return isLanguage(value) ? value : DEFAULT_LANGUAGE;
}

/**
 * Inline script for the document head: sets `<html lang>` from the stored plain id before React
 * hydrates, by the same rule as `resolveLanguage`. It only reads storage.
 */
export function buildLanguageNoFlashScript(): string {
  return `(function(){var L=${JSON.stringify(LANGUAGES)};var d=${JSON.stringify(DEFAULT_LANGUAGE)};try{var t=localStorage.getItem(${JSON.stringify(LANGUAGE_STORAGE_KEY)});if(t&&L.indexOf(t)!==-1){document.documentElement.lang=t;return;}}catch(e){}document.documentElement.lang=d;})();`;
}
