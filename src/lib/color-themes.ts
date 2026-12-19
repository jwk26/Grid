// The known themes: a stored id outside this list is unknown and treated as nothing stored.
export const COLOR_THEMES = [
  "griddo",
  "ink",
  "retro-mac",
  "neumorphism",
  "claymorphism",
] as const;

export type ColorThemeId = (typeof COLOR_THEMES)[number];

// The themes that can be chosen and applied. Each other theme joins when its skin phase
// closes (DESIGN_TOKENS "Theme set"); until then a device that stored it shows the default
// and keeps the stored value.
export const VISIBLE_COLOR_THEMES = ["griddo"] as const satisfies ReadonlyArray<ColorThemeId>;

export const DEFAULT_COLOR_THEME: ColorThemeId = "griddo";

export const COLOR_THEME_PERSISTENCE_KEY = "griddo-color-theme";

export const COLOR_THEME_LABELS: Record<ColorThemeId, string> = {
  griddo: "Grid",
  ink: "Ink",
  "retro-mac": "Retro Mac",
  neumorphism: "New Morphism",
  claymorphism: "3D Clay",
};

// "Valid" means known: one of the five ids, visible or not.
export function isValidColorTheme(value: unknown): value is ColorThemeId {
  return (COLOR_THEMES as ReadonlyArray<unknown>).includes(value);
}

export function validateColorTheme(value: unknown): ColorThemeId {
  return isValidColorTheme(value) ? value : DEFAULT_COLOR_THEME;
}

export function isVisibleColorTheme(
  value: unknown,
  visible: ReadonlyArray<ColorThemeId> = VISIBLE_COLOR_THEMES,
): value is ColorThemeId {
  return (visible as ReadonlyArray<unknown>).includes(value);
}

// The theme that goes on <html>: the stored id when it is visible, otherwise the default.
// Pure: it never rewrites what is stored.
export function resolveAppliedColorTheme(
  value: unknown,
  visible: ReadonlyArray<ColorThemeId> = VISIBLE_COLOR_THEMES,
): ColorThemeId {
  return isVisibleColorTheme(value, visible) ? value : DEFAULT_COLOR_THEME;
}

// Inline script for the document head: applies the persisted plain theme-id string before
// React hydrates, by the same rule as resolveAppliedColorTheme, preventing a flash of the
// default theme. It only reads storage.
export function buildNoFlashScript(
  visible: ReadonlyArray<ColorThemeId> = VISIBLE_COLOR_THEMES,
): string {
  return `(function(){var V=${JSON.stringify(visible)};var d=${JSON.stringify(DEFAULT_COLOR_THEME)};try{var t=localStorage.getItem(${JSON.stringify(COLOR_THEME_PERSISTENCE_KEY)});if(t&&V.indexOf(t)!==-1){document.documentElement.dataset.colorTheme=t;return;}}catch(e){}document.documentElement.dataset.colorTheme=d;})();`;
}
