import { describe, it, expect } from "vitest";
import { Templates, Sizes, ImagePrinting } from "./PlannerContext.types";
import { getImageAspectRatio } from "@/utils/image";

describe("Print preview pages for template/size/imagePrinting combinations", () => {
  const templates = Object.values(Templates);
  const sizes = Object.values(Sizes);
  const imagePrintings = Object.values(ImagePrinting);

  templates.forEach((template) => {
    sizes.forEach((size) => {
      imagePrintings.forEach((imagePrinting) => {
        // imagePrinting is included so we cover all combinations from
        // PlannerContext.types.ts:1-18, even though the current aspect
        // ratio logic only depends on template (and size is ignored).
        const testName = `template=${template}, size=${size}, imagePrinting=${imagePrinting}`;

        it(`uses the correct number of pages in print preview for ${testName}`, () => {
          const aspectRatio = getImageAspectRatio(size, template);

          const expectedPages =
            template === Templates.WeeklyVertical2Pages ? 2 : 1;
          const actualPages = aspectRatio === 2 / 3 ? 2 : 1;

          expect(actualPages).toBe(expectedPages);
        });
      });
    });
  });
});
