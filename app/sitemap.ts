import { readdirSync } from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";
import { GRAMMAR_PATH, grammarPagePath } from "@/lib/grammar";
import { isGrammarIndexable, listGrammarPages } from "@/lib/grammar-pages";
import { STATIC_ROUTES, UNLISTED_ROUTES, routeLastModified } from "@/lib/routes";
import { listScenes } from "@/lib/scenes";
import { CONTENT_LAST_MODIFIED, SITE_URL } from "@/lib/site";

/** Turns app/privacy/page.tsx into /privacy, dropping (groups). */
function pageFileToRoute(file: string) {
  const segments = path
    .dirname(file)
    .split(path.sep)
    .filter((segment) => segment !== "." && !/^\(.*\)$/.test(segment));
  return "/" + segments.join("/");
}

/** Fails the build if a page exists under app/ that the sitemap doesn't know about. */
function assertEveryPageIsListed() {
  const appDir = path.join(process.cwd(), "app");
  const known = new Set([...STATIC_ROUTES.map((r) => r.path), ...UNLISTED_ROUTES]);
  const missing = readdirSync(appDir, { recursive: true, encoding: "utf8" })
    .filter((file) => /(^|[\\/])page\.(tsx?|jsx?|mdx?)$/.test(file))
    .map(pageFileToRoute)
    .filter((route) => !known.has(route));

  if (missing.length > 0) {
    throw new Error(
      `sitemap: add these routes to lib/routes.ts (STATIC_ROUTES, or UNLISTED_ROUTES to leave them out): ${missing.join(", ")}`
    );
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Only while building: app/ isn't on the server when the sitemap refreshes.
  if (process.env.NEXT_PHASE === "phase-production-build") assertEveryPageIsListed();

  const pages = STATIC_ROUTES.map((route) => ({
    url: route.path === "/" ? SITE_URL : `${SITE_URL}${route.path}`,
    lastModified: routeLastModified(route),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
  const scenes = (await listScenes()).map((scene) => ({
    url: `${SITE_URL}/scenes/${scene.slug}`,
    lastModified: CONTENT_LAST_MODIFIED,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  const grammar = (await listGrammarPages()).filter(isGrammarIndexable);
  const grammarEntries = grammar.length ? [
    {
      url: `${SITE_URL}${GRAMMAR_PATH}`,
      lastModified: new Date(Math.max(...grammar.map((lesson) => Date.parse(lesson.reviewedAt)))),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    ...grammar.map((lesson) => ({
      url: `${SITE_URL}${grammarPagePath(lesson.slug)}`,
      lastModified: lesson.reviewedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ] : [];
  return [...pages, ...scenes, ...grammarEntries];
}
