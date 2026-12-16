import { test, expect, type Page } from "@playwright/test";

const projects = (page: Page) => page.getByRole("list", { name: "Projects" });

test("a status filter narrows the work list and the URL", async ({ page }) => {
  await page.goto("/work");
  await expect(projects(page).getByRole("heading")).toHaveText(["Stub tool", "Stub work"]);

  await page.getByRole("checkbox", { name: /^Active/ }).check();

  await expect(projects(page).getByRole("heading")).toHaveText(["Stub tool"]);
  await expect(page).toHaveURL(/\/work\?status=Active$/);
});

test("a shared filter URL loads filtered", async ({ page }) => {
  await page.goto("/work?status=Active");
  await expect(projects(page).getByRole("heading")).toHaveText(["Stub tool"]);
  await expect(page.getByRole("checkbox", { name: /^Active/ })).toBeChecked();
});

test("a portrait lead leaves the narrative in view", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/work/stub-portrait");
  await expect(page.getByRole("heading", { name: "Portrait narrative" })).toBeInViewport();
});

test("a work page shows its milestones", async ({ page }) => {
  await page.goto("/work/stub-work");

  const milestones = page.getByRole("region", { name: "Milestones" });
  await expect(milestones.getByText("Stub milestone", { exact: true })).toBeVisible();
  await expect(milestones.getByText("Stub milestone note")).toBeVisible();
});

test("a work page summarises role, team, audience and impact", async ({ page }) => {
  await page.goto("/work/stub-work");

  const facts = page.getByRole("region", { name: "At a glance" });
  await expect(facts.getByText("4 people")).toBeVisible();
  await expect(facts.getByText("Customers")).toBeVisible();
  await expect(facts.getByText("42 units")).toBeVisible();
});
