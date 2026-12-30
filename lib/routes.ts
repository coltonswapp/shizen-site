import type { MetadataRoute } from "next";
import { CONTENT_LAST_MODIFIED } from "@/lib/site";

type SitemapEntry = MetadataRoute.Sitemap[number];

export type SiteRoute = {
  path: string;
  changeFrequency: SitemapEntry["changeFrequency"];
  priority: number;
  lastModified?: Date;
};

/**
 * Every indexable page on the site. `app/sitemap.ts` builds sitemap.xml from
 * this list and fails the build if a page under app/ is missing from it.
 * Dynamic routes (e.g. /scenes/[slug]) add their entries from their own data.
 */
export const STATIC_ROUTES: SiteRoute[] = [
  { path: "/", changeFrequency: "weekly", priority: 1, lastModified: new Date("2026-12-18T00:00:00.000Z") },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3, lastModified: new Date("2026-12-30T00:00:00.000Z") },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/app", changeFrequency: "monthly", priority: 0.8, lastModified: new Date("2026-12-17T00:00:00.000Z") },
  { path: "/feed", changeFrequency: "weekly", priority: 0.8 },
  { path: "/scenes", changeFrequency: "weekly", priority: 0.9, lastModified: new Date("2026-12-18T00:00:00.000Z") },
];

/** Route patterns under app/ that the sitemap lists from their own data, or leaves out. */
export const UNLISTED_ROUTES: string[] = [
  "/scenes/[slug]", // one entry per scene, from lib/scenes.ts
  "/learn/grammar", // listed once when at least one grammar page is indexable
  "/learn/grammar/[slug]", // only reviewed lessons with enough free audio examples
  "/beta/[feature]", // shared directly with testers
  "/homepage-preview", // local-only homepage mockup
  "/scene-preview", // local-only design comparison
];

export function routeLastModified(route: SiteRoute) {
  return route.lastModified ?? CONTENT_LAST_MODIFIED;
}
