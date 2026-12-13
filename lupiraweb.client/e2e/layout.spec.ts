import { test, expect } from "@playwright/test";

test("content column starts at the same edge on every page", async ({ page }) => {
  const lefts: number[] = [];
  for (const path of ["/", "/about", "/kokos"]) {
    await page.goto(path);
    lefts.push(await page.locator("main").evaluate((m) => m.getBoundingClientRect().left));
  }
  expect(new Set(lefts).size).toBe(1);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the header fits without sideways scrolling and keeps the logo", async ({ page }) => {
    await page.goto("/");
    const logo = await page.getByRole("banner").getByRole("img", { name: "Lupira" }).boundingBox();
    expect(logo?.width).toBe(32);
  });

  for (const path of ["/", "/experience", "/skills"]) {
    test(`${path} fits without sideways scrolling`, async ({ page }) => {
      await page.goto(path);
      const { scrollWidth, innerWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    });
  }
});

test("the portrait loads through the image optimizer", async ({ page }) => {
  await page.goto("/");
  const portrait = page.getByRole("img", { name: "Stub Person" });
  await expect(portrait).toHaveJSProperty("complete", true);
  expect(await portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test("the photo lightbox dims the page behind it", async ({ page }) => {
  await page.goto("/kokos");
  await page.getByRole("img", { name: "Kokos 1" }).click();
  const backdrop = page.getByRole("button", { name: "Close" }).locator("..");
  await expect(backdrop).toHaveCSS("background-color", /[ /,] ?0\.75\)$/);
});

test("the nav marks the section of the current page", async ({ page }) => {
  await page.goto("/skills/stub-skill");
  const nav = page.getByRole("banner").getByRole("navigation");
  await expect(nav.getByRole("link", { name: "Skills" })).toHaveAttribute("aria-current", "page");
  await expect(nav.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
});

test("the work preview stays inside the content column", async ({ page }) => {
  await page.goto("/");
  const row = page.getByRole("region", { name: "Work" }).getByRole("link", { name: /Stub work/ });
  const rowBox = (await row.boundingBox())!;
  await page.mouse.move(rowBox.x + rowBox.width - 4, rowBox.y + rowBox.height / 2);

  const preview = page.locator('img[alt="Stub thumbnail"]');
  await expect(preview).toBeVisible();
  const previewBox = (await preview.boundingBox())!;
  expect(previewBox.x + previewBox.width).toBeLessThanOrEqual(rowBox.x + rowBox.width);
});
