import { test, expect } from "@playwright/test";

const pages = [
  "/",
  "/about",
  "/experience",
  "/skills",
  "/skills/stub-skill",
  "/work",
  "/work/timeline",
  "/work/stub-work",
  "/demos",
  "/demos/chat",
  "/kokos",
];

for (const path of pages) {
  test(`${path} has no broken same-origin links or images`, async ({
    page,
    request,
    baseURL,
  }) => {
    await page.goto(path);
    const targets = await page.evaluate(() => [
      ...Array.from(document.querySelectorAll("a[href]"), (a) =>
        a.getAttribute("href")!
      ),
      ...Array.from(document.querySelectorAll("img[src]"), (i) =>
        i.getAttribute("src")!
      ),
    ]);
    const sameOrigin = [
      ...new Set(
        targets
          .map((t) => new URL(t, baseURL))
          .filter((u) => u.origin === new URL(baseURL!).origin)
          .map((u) => u.pathname + u.search)
      ),
    ];

    for (const target of sameOrigin) {
      const response = await request.get(target);
      expect.soft(response.status(), target).toBeLessThan(400);
    }
  });
}
