import type { MetadataRoute } from "next";
import { unstable_rethrow } from "next/navigation";
import { listWork } from "@/src/api/lupiraWebServerApi";
import { SITE_URL } from "@/src/site";

const paths = [
  "/",
  "/about",
  "/work",
  "/demos",
  "/demos/chat",
  "/demos/text-to-speech",
  "/demos/vision",
  "/kokos",
  "/cookies",
];

async function workPaths(): Promise<string[]> {
  try {
    return (await listWork()).data.map((w) => `/work/${w.slug}`);
  } catch (err) {
    unstable_rethrow(err);
    console.error("Sitemap work fetch failed", err);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [...paths, ...(await workPaths())].map((path) => ({
    url: new URL(path, SITE_URL).toString(),
  }));
}
