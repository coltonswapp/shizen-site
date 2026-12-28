import "server-only";
import { cacheLife } from "next/cache";
import takoyakiBooth from "@/content/scenes/takoyaki-booth.json";
import type { Scene } from "@/lib/scenes";

// The scenes marked free in the Content Studio (GET /api/site/scenes).
// Server only: SITE_EXPORT_TOKEN must never reach the browser.

const STUDIO_URL = (process.env.STUDIO_URL || "https://shizen-studio.vercel.app").replace(/\/$/, "");
const TIMEOUT_MS = 30_000;

const isText = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";
const isTime = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
const isUrl = (v: unknown) => isText(v) && v.startsWith("https://");

/** Returns why a scene can't be used, or null when it matches lib/scenes.ts. */
function problem(value: unknown): string | null {
  const scene = value as Scene | null;
  if (!scene || typeof scene !== "object") return "not an object";
  if (!isText(scene.slug) || !/^[a-z0-9-]+$/.test(scene.slug)) return `bad slug ${JSON.stringify(scene.slug)}`;
  for (const key of ["title", "place", "level", "situation"] as const) {
    if (!isText(scene[key])) return `missing ${key}`;
  }
  if (scene.culturalNote != null && typeof scene.culturalNote !== "string") return "bad cultural note";
  if (!isUrl(scene.art)) return "art is not an https URL";
  if (!isUrl(scene.audio)) return "audio is not an https URL";
  if (!Array.isArray(scene.grammar) || !scene.grammar.every(isText)) return "bad grammar list";
  if (!Array.isArray(scene.lines) || scene.lines.length === 0) return "no lines";
  for (const line of scene.lines) {
    if (!line || !Number.isInteger(line.id) || !isText(line.speaker) || !isText(line.ja) || typeof line.en !== "string") {
      return `line ${line?.id}: missing id, speaker, ja or en`;
    }
    if (!isTime(line.start) || !isTime(line.end) || line.end < line.start) return `line ${line.id}: bad times`;
    if (!Array.isArray(line.tokens) || line.tokens.length === 0) return `line ${line.id}: no tokens`;
    // The page places each token in the line's text in order; a miss would fail the page.
    let cursor = 0;
    for (const t of line.tokens) {
      for (const key of ["surface", "reading", "pos", "meaning"] as const) {
        if (!isText(t?.[key])) return `line ${line.id}: token ${JSON.stringify(t?.surface)} missing ${key}`;
      }
      if (!isTime(t.start) || !isTime(t.end)) return `line ${line.id}: token ${t.surface} has bad times`;
      const at = line.ja.indexOf(t.surface, cursor);
      if (at === -1) return `line ${line.id}: token ${t.surface} not found in the line`;
      cursor = at + t.surface.length;
    }
  }
  return null;
}

/**
 * Checked again in the background once five minutes old, and never expires.
 *
 * Throws when the Studio can't be reached or answers badly. Next.js then keeps
 * serving the last good page and tries again on a later visit, so don't return
 * a fallback here: it would replace the good page. A build fails instead, which
 * leaves the live deployment in place.
 */
export async function fetchStudioScenes(): Promise<Scene[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300 });

  const token = process.env.SITE_EXPORT_TOKEN?.trim();
  if (!token) {
    // Production must not swap the real scenes for the fixture.
    if (process.env.VERCEL_ENV === "production") throw new Error("[scenes] SITE_EXPORT_TOKEN is not set.");
    console.warn("[scenes] SITE_EXPORT_TOKEN is not set. Showing the takoyaki-booth fixture.");
    return [takoyakiBooth];
  }

  const response = await fetch(`${STUDIO_URL}/api/site/scenes`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`[scenes] The Studio answered HTTP ${response.status}.`);
  const body: { scenes?: unknown; skipped?: { id: string; reason: string }[] } | null = await response.json();
  if (!Array.isArray(body?.scenes)) throw new Error("[scenes] The Studio's answer has no scenes list.");

  for (const s of body.skipped ?? []) console.warn(`[scenes] Studio skipped ${s.id}: ${s.reason}`);

  const seen = new Set<string>();
  const scenes: Scene[] = [];
  for (const scene of body.scenes as Scene[]) {
    const why = problem(scene) ?? (seen.has(scene.slug) ? "duplicate slug" : null);
    if (why) {
      console.warn(`[scenes] Leaving out ${scene?.slug ?? "a scene"}: ${why}`);
      continue;
    }
    seen.add(scene.slug);
    scenes.push(scene);
  }
  return scenes.sort((a, b) => a.slug.localeCompare(b.slug));
}
