import type { ColorThemeId } from "@/lib/color-themes";
import type { Language } from "@/lib/locale/language";

/** A theme's picture, taken from the running app by `node scripts/visual-compare/run.mjs previews`. */
export const themePreviewSrc = (theme: ColorThemeId, language: Language): string => `/theme-previews/${theme}-${language}.webp`;
