import { PROJECT_COLORS } from "@/lib/constants/color-palette";

// Which of the eight project colours a stored colour counts as (SCHEMA `nodes`, `color`): the nearest by
// distance in OKLab, where equal steps look about equally large. The stored value is never rewritten.

/** How much a difference in lightness counts beside one in hue and strength. */
const LIGHTNESS_WEIGHT = 1;

type Triple = readonly [number, number, number];

const STORED = /^hsl\(\s*(\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?)%,\s*(\d+(?:\.\d+)?)%\s*\)$/;

/** The sRGB channels, 0 to 1, of a stored `hsl(…)` string; `null` for anything else. */
export function readHsl(color: string): Triple | null {
  const match = STORED.exec(color);
  if (match === null) return null;
  // The demo has hues past 360.
  const hue = Number(match[1]) % 360;
  const saturation = Math.min(Number(match[2]), 100) / 100;
  const lightness = Math.min(Number(match[3]), 100) / 100;
  const reach = saturation * Math.min(lightness, 1 - lightness);
  const channel = (offset: number) => {
    const at = (offset + hue / 30) % 12;
    return lightness - reach * Math.max(-1, Math.min(at - 3, 9 - at, 1));
  };
  return [channel(0), channel(8), channel(4)];
}

/** Björn Ottosson's OKLab, from sRGB. */
function toOklab(rgb: Triple): Triple {
  const [r, g, b] = rgb.map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

const EIGHT = PROJECT_COLORS.map((color) => toOklab(readHsl(color)!));

/** 1 to 8. A tie takes the lower number; a string that is no stored colour is 1. */
export const projectColorNumber = (color: string): number => nearestOfEight(color, LIGHTNESS_WEIGHT);

/** Apart, so that the parts catalog can show another weight beside the one in use. */
export function nearestOfEight(color: string, lightnessWeight: number): number {
  const rgb = readHsl(color);
  if (rgb === null) return 1;
  const [lightness, a, b] = toOklab(rgb);
  let nearest = 0;
  let least = Infinity;
  EIGHT.forEach((one, index) => {
    const distance = Math.hypot(lightnessWeight * (one[0] - lightness), one[1] - a, one[2] - b);
    if (distance < least) {
      nearest = index;
      least = distance;
    }
  });
  return nearest + 1;
}
