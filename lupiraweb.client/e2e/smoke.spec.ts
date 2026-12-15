import { test, expect } from "@playwright/test";

const routes: { path: string; title: RegExp }[] = [
  { path: "/", title: /Lupira$/ },
  { path: "/about", title: /^About - Lupira$/ },
  { path: "/experience", title: /^Experience - Lupira$/ },
  { path: "/skills", title: /^Skills - Lupira$/ },
  { path: "/skills/stub-skill", title: /^Stub skill - Lupira$/ },
  { path: "/work", title: /^Work - Lupira$/ },
  { path: "/work/timeline", title: /^Work timeline - Lupira$/ },
  { path: "/work/stub-work", title: /^Stub work - Lupira$/ },
  { path: "/demos", title: /^Demos - Lupira$/ },
  { path: "/kokos", title: /^Kokos - Lupira$/ },
];

for (const { path, title } of routes) {
  test(`${path} renders with correct title`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(title);
  });
}

test("unknown path serves the not-found page", async ({ page }) => {
  const response = await page.goto("/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
});

test("unknown work slug serves the not-found page", async ({ page }) => {
  const response = await page.goto("/work/does-not-exist");
  expect(response?.status()).toBe(404);
});

test("unknown skill slug serves the not-found page", async ({ page }) => {
  const response = await page.goto("/skills/does-not-exist");
  expect(response?.status()).toBe(404);
});

test("about page shows the hobbies, the current role and the Kokos memorial", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("region", { name: "Hobbies" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Languages" })).toContainText("Stub language Native");
  await expect(page.getByText("Stub role at Stub Org")).toBeVisible();
  await page.getByRole("link", { name: /Photos/ }).click();
  await expect(page).toHaveURL(/\/kokos$/);
});

test("experience page lists the current role and links skills", async ({ page }) => {
  await page.goto("/experience");
  const org = page.getByRole("article", { name: "Stub Org" });
  await expect(org.getByText("Stub role")).toBeVisible();
  await org.getByRole("link", { name: "Stub skill" }).click();
  await expect(page.getByText("Stub reason")).toBeVisible();
});

test("work timeline groups projects by year and links to the case study", async ({ page }) => {
  await page.goto("/work/timeline");
  await expect(page.getByRole("heading", { level: 2, name: "2024" })).toBeVisible();
  await page.getByRole("link", { name: /Stub work/ }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Problem" })).toBeVisible();
});

test("work page links to the case study", async ({ page }) => {
  await page.goto("/work");
  await page.getByRole("link", { name: /Stub work/ }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: "Problem" })
  ).toBeVisible();
});

test("readiness probe follows the backend", async ({ request }) => {
  expect((await request.get("/readyz")).status()).toBe(200);
});

test("landing page greets with the profile from the backend", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Hi, I'm Stub Person" })
  ).toBeVisible();
  await expect(page.getByText("Stub bio.")).toBeVisible();
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "+46 70 000 00 00" })
  ).toHaveAttribute("href", "tel:+46700000000");
});

test("share preview image renders", async ({ page, request }) => {
  await page.goto("/");
  const ogImage = await page
    .locator('meta[property="og:image"]')
    .getAttribute("content");
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
    "content",
    "Stub Person"
  );
  const { pathname, search } = new URL(ogImage!);
  const response = await request.get(pathname + search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
});
