import puppeteer, { Page } from "puppeteer";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const APP_URL = "http://localhost:8080/";

const templates = [
  "monthly",
  "weekly-horizontal",
  "weekly-vertical",
  "weekly-vertical-2-pages",
];

const sizes = ["a4", "a3"];

const imagePrintings = [
  "print-with-images",
  "placeholder-10x15",
  "placeholder-11x17",
];

const setConfig = async (
  page: Page,
  template: string,
  size: string,
  imagePrinting: string,
) => {
  await page.click("[data-testid='template-select-trigger']");
  await page.click(`[data-testid='template-option-${template}']`);
  await page.click("[data-testid='size-select-trigger']");
  await page.click(`[data-testid='size-option-${size}']`);
  await page.click("[data-testid='image-printing-select-trigger']");
  await page.click(`[data-testid='image-printing-option-${imagePrinting}']`);
};

const printPreview = async (
  page: Page,
  template: string,
  size: string,
  imagePrinting: string,
) => {
  await page.click("[data-testid='print-preview-button']");
  const pdfBuffer = await page.pdf({
    format: size === "a4" ? "A4" : "A3",
    preferCSSPageSize: true,
    printBackground: true,
    margin: { top: "5mm", right: "0mm", bottom: "5mm", left: "0mm" },
    displayHeaderFooter: false,
    path: `./generated/${template}-${size}-${imagePrinting}.pdf`,
  });

  return Buffer.from(pdfBuffer).toString("latin1");
};

const countPdfPages = (pdfText: string) => {
  const matches = pdfText.match(/\/Type\s*\/Page\b/g);
  return matches ? matches.length : 0;
};

const isFirstUpload = (
  template: string,
  size: string,
  imagePrinting: string,
) => {
  if (
    template === "monthly" &&
    size === "a4" &&
    imagePrinting === "print-with-images"
  ) {
    return true;
  } else if (
    template === "weekly-horizontal" &&
    size === "a4" &&
    imagePrinting === "print-with-images"
  ) {
    return true;
  }
  return false;
};

describe("App.js", () => {
  let browser;
  let page;

  beforeAll(async () => {
    browser = await puppeteer.launch();
    page = await browser.newPage();

    await page.goto("http://localhost:8080");
    await page.waitForSelector("[data-testid='app-root']");
  });

  templates.forEach((template) => {
    describe(`Template: ${template}`, () => {
      sizes.forEach((size) => {
        describe(`Size: ${size}`, () => {
          imagePrintings.forEach((imagePrinting) => {
            it(`renders correct number of PDF pages for ${template}, ${size}, ${imagePrinting}`, async () => {
              await setConfig(page, template, size, imagePrinting);

              if (isFirstUpload(template, size, imagePrinting)) {
                // Wait until React has re-rendered and the input actually exists
                await page.waitForSelector(
                  "[data-testid='add-header-image-input']",
                );

                const input = await page.$(
                  "[data-testid='add-header-image-input']",
                );
                const filePath = path.resolve(process.cwd(), "tests/test.png");
                await input!.uploadFile(filePath);

                await page.waitForSelector(
                  "[data-testid='header-image-container']",
                );
              }

              const pdfText = await printPreview(
                page,
                template,
                size,
                imagePrinting,
              );
              const pageCount = countPdfPages(pdfText);

              const expectedPages =
                template === "weekly-vertical-2-pages" ? 2 : 1;

              console.log(pageCount, expectedPages);
              expect(pageCount).toBe(expectedPages);
            });
          });
        });
      });
    });
  });

  afterAll(() => browser.close());
});
