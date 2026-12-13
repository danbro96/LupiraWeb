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
    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    const logo = await page.getByRole("banner").getByRole("img", { name: "Lupira" }).boundingBox();
    expect(logo?.width).toBe(32);
  });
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
