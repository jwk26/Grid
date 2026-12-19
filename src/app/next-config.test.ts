import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER } from "next/constants";
import { describe, expect, it } from "vitest";
import { pageExtensionsFor } from "../../next.config";

// Task 279: `page.dev.tsx` routes (the parts catalog) exist only on the development server.
describe("pageExtensionsFor", () => {
  it("reads dev.tsx pages only on the development server", () => {
    expect(pageExtensionsFor(PHASE_DEVELOPMENT_SERVER)).toContain("dev.tsx");
    expect(pageExtensionsFor(PHASE_PRODUCTION_BUILD)).not.toContain("dev.tsx");
    expect(pageExtensionsFor(PHASE_PRODUCTION_SERVER)).not.toContain("dev.tsx");
  });
});
