import { test, expect } from "@playwright/test";

test("the slash key opens a search that navigates to the chosen work", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("combobox", { name: "Search work, skills and experience" });
  await expect(async () => {
    await page.keyboard.press("/");
    await expect(search).toBeFocused({ timeout: 250 });
  }).toPass();

  await search.fill("stub t");
  await expect(page.getByRole("group", { name: "Work" }).getByRole("option", { name: /Stub tool/ })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await search.press("Enter");

  await expect(page).toHaveURL(/\/work\/stub-tool$/);
});

test("the search finds a skill by its alias", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "Search work, skills and experience" }).fill("Stub alias");

  await expect(page.getByRole("option", { name: /Stub skill/ })).toBeVisible();
});
