import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const root = process.cwd();
const css = readFileSync(path.join(root, "app/globals.css"), "utf8");
const tokens = Object.fromEntries(
  [...css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6})/gi)].map(([, name, hex]) => [name, hex])
);

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("theme tokens", () => {
  it.each([
    ["fg-subtle", "canvas"],
    ["fg-subtle", "surface"],
    ["link", "canvas"],
    ["link", "surface"],
    ["on-accent", "accent"],
    ["success", "surface"],
    ["signature", "surface"],
    ["danger", "surface"],
    ["fg-muted", "data-1"],
    ["fg", "data-2"],
    ["fg", "data-3"],
    ["on-accent", "data-4"],
    ["on-accent", "data-5"],
    ["surface", "fg"],
    ["surface", "fg-muted"],
    ["fg-subtle", "surface-raised"],
    ["link", "surface-raised"],
    ["fg-subtle", "data-1"],
  ])("%s on %s meets WCAG AA for text", (fg, bg) => {
    expect(tokens[fg], fg).toBeDefined();
    expect(tokens[bg], bg).toBeDefined();
    expect(contrast(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it("components use theme tokens, not raw palette colors", () => {
    const rawPalette = /\b(text|bg|border|ring|decoration|fill|stroke|shadow|outline)-(slate|gray|zinc|neutral|stone|teal|red|green|orange)-\d{2,3}\b/g;
    const offenders = ["app", "src"]
      .flatMap((dir) =>
        readdirSync(path.join(root, dir), { recursive: true, encoding: "utf8" })
          .filter((f) => f.endsWith(".tsx") && !f.endsWith(".test.tsx"))
          .map((f) => path.join(dir, f))
      )
      .flatMap((file) =>
        [...readFileSync(path.join(root, file), "utf8").matchAll(rawPalette)].map((m) => `${file}: ${m[0]}`)
      );
    expect(offenders).toEqual([]);
  });
});
