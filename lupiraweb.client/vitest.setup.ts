import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// next/font/google only exists under Next's compiler; outside it the module exports nothing.
vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "font-geist" }),
  Geist_Mono: () => ({ variable: "font-geist-mono" }),
}));
