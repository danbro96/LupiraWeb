import type { MetadataRoute } from "next";
import { unstable_rethrow } from "next/navigation";
import { getSkills, listWork } from "@/src/api/lupiraWebServerApi";
import { SITE_URL } from "@/src/site";

const paths = [
  "/",
  "/about",
  "/experience",
  "/skills",
  "/work",
  "/work/timeline",
  "/demos",
  "/demos/chat",
  "/demos/text-to-speech",
  "/demos/vision",
  "/kokos",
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

async function skillPaths(): Promise<string[]> {
  try {
    return (await getSkills()).data.map((s) => `/skills/${s.slug}`);
  } catch (err) {
    unstable_rethrow(err);
    console.error("Sitemap skills fetch failed", err);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [work, skills] = await Promise.all([workPaths(), skillPaths()]);
  return [...paths, ...work, ...skills].map((path) => ({
    url: new URL(path, SITE_URL).toString(),
  }));
}
