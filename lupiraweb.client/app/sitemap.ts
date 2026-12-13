import type { MetadataRoute } from "next";
import { SITE_URL } from "@/src/site";

const paths = [
  "/",
  "/about",
  "/demos",
  "/demos/chat",
  "/demos/text-to-speech",
  "/demos/vision",
  "/kokos",
  "/cookies",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({ url: new URL(path, SITE_URL).toString() }));
}
