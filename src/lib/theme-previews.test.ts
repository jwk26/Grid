import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { VISIBLE_COLOR_THEMES } from "@/lib/color-themes";
import { LANGUAGES } from "@/lib/locale/language";
import { themePreviewSrc } from "@/lib/theme-previews";

/** Width and height of a WebP file, by its first chunk. */
function webpSize(file: Buffer): [number, number] {
  expect(file.toString("latin1", 0, 4) + file.toString("latin1", 8, 12)).toBe("RIFFWEBP");
  const kind = file.toString("latin1", 12, 16);
  if (kind === "VP8 ") return [file.readUInt16LE(26) & 0x3fff, file.readUInt16LE(28) & 0x3fff];
  if (kind === "VP8L") {
    const bits = file.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  return [file.readUIntLE(24, 3) + 1, file.readUIntLE(27, 3) + 1];
}

describe.each([...VISIBLE_COLOR_THEMES])("the previews of %s", (theme) => {
  const files = LANGUAGES.map((language) => path.join(process.cwd(), "public", themePreviewSrc(theme, language)));

  // Missing: `node scripts/visual-compare/run.mjs previews`.
  it("are there for each language, at twice the size they are shown in", () => {
    for (const file of files) {
      expect(existsSync(file), file).toBe(true);
      expect(webpSize(readFileSync(file))).toEqual([712, 500]);
    }
  });

  it("differ by language", () => {
    const [first, second] = files.map((file) => readFileSync(file));
    expect(first.equals(second)).toBe(false);
  });
});
