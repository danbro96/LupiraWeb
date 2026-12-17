import { test, expect, type Page } from "@playwright/test";

const groupHeadings = (page: Page) => page.getByRole("main").getByRole("heading", { level: 2 });

test("grouping by maturity regroups the skills and updates the URL", async ({ page }) => {
  await page.goto("/skills");
  await expect(groupHeadings(page)).toHaveText(["Stub area"]);

  await page.getByRole("group", { name: "Group by" }).getByRole("button", { name: "Maturity" }).click();

  await expect(groupHeadings(page)).toHaveText(["Fluent", "Working"]);
  await expect(page).toHaveURL(/\/skills\?group=maturity$/);
});

test("a shared level filter loads filtered", async ({ page }) => {
  await page.goto("/skills?level=Fluent");
  await expect(page.getByRole("link", { name: "Stub skill" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Stub tool" })).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Maturity" }).getByRole("button", { name: "Fluent" })).toHaveAttribute("aria-pressed", "true");
});

test("a parent skill adds up its children", async ({ page }) => {
  await page.goto("/skills/stub-area");

  const includes = page.getByRole("region", { name: "Includes" });
  await expect(includes.getByRole("listitem").first()).toContainText("Stub skill");
  await expect(includes.getByRole("listitem").first()).toContainText("~100 h");
  await expect(page.getByRole("region", { name: "Used in" })).toContainText("via Stub skill");
});
