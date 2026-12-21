// Pulls the scenes marked free for the web from the Content Studio and saves
// them to content/scenes/studio.json, which the build turns into static pages.
// Runs before every build (npm "prebuild"). Read-only: one authenticated GET.
//
// With no SITE_EXPORT_TOKEN, or if the Studio can't be reached, the committed
// snapshot is kept and the build goes on. A scene that doesn't match the
// site's contract is left out with a warning instead of failing the build.

import { readFileSync, writeFileSync } from "node:fs";

const SNAPSHOT = new URL("../content/scenes/studio.json", import.meta.url);
const STUDIO_URL = (process.env.STUDIO_URL || "https://shizen-studio.vercel.app").replace(/\/$/, "");
const TOKEN = process.env.SITE_EXPORT_TOKEN?.trim();
const TIMEOUT_MS = 30_000;

const log = (msg) => console.log(`[scenes] ${msg}`);
const warn = (msg) => console.warn(`[scenes] ${msg}`);

const isText = (v) => typeof v === "string" && v.trim() !== "";
const isTime = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0;
const isUrl = (v) => isText(v) && v.startsWith("https://");

/** Returns why a scene can't be used, or null when it matches lib/scenes.ts. */
function problem(scene) {
  if (!scene || typeof scene !== "object") return "not an object";
  if (!isText(scene.slug) || !/^[a-z0-9-]+$/.test(scene.slug)) return `bad slug ${JSON.stringify(scene.slug)}`;
  for (const key of ["title", "place", "level", "situation"]) if (!isText(scene[key])) return `missing ${key}`;
  if (scene.culturalNote != null && typeof scene.culturalNote !== "string") return "bad cultural note";
  if (!isUrl(scene.art)) return "art is not an https URL";
  if (!isUrl(scene.audio)) return "audio is not an https URL";
  if (!Array.isArray(scene.grammar) || !scene.grammar.every(isText)) return "bad grammar list";
  if (!Array.isArray(scene.lines) || scene.lines.length === 0) return "no lines";
  for (const line of scene.lines) {
    if (!Number.isInteger(line.id) || !isText(line.speaker) || !isText(line.ja) || typeof line.en !== "string") {
      return `line ${line.id}: missing id, speaker, ja or en`;
    }
    if (!isTime(line.start) || !isTime(line.end) || line.end < line.start) return `line ${line.id}: bad times`;
    if (!Array.isArray(line.tokens) || line.tokens.length === 0) return `line ${line.id}: no tokens`;
    // The page places each token in the line's text in order; a miss would fail the build.
    let cursor = 0;
    for (const t of line.tokens) {
      for (const key of ["surface", "reading", "pos", "meaning"]) {
        if (!isText(t[key])) return `line ${line.id}: token ${JSON.stringify(t.surface)} missing ${key}`;
      }
      if (!isTime(t.start) || !isTime(t.end)) return `line ${line.id}: token ${t.surface} has bad times`;
      const at = line.ja.indexOf(t.surface, cursor);
      if (at === -1) return `line ${line.id}: token ${t.surface} not found in the line`;
      cursor = at + t.surface.length;
    }
  }
  return null;
}

function readSnapshot() {
  try {
    return JSON.parse(readFileSync(SNAPSHOT, "utf8"));
  } catch {
    return { generatedAt: null, scenes: [] };
  }
}

async function main() {
  const snapshot = readSnapshot();
  const keep = (why) => warn(`${why} Keeping the snapshot (${snapshot.scenes.length} scenes from ${snapshot.generatedAt ?? "never"}).`);

  if (!TOKEN) return keep("SITE_EXPORT_TOKEN is not set.");

  let body;
  try {
    const response = await fetch(`${STUDIO_URL}/api/site/scenes`, {
      headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return keep(`The Studio answered HTTP ${response.status}.`);
    body = await response.json();
  } catch (error) {
    return keep(`Couldn't reach the Studio (${error.message}).`);
  }
  if (!Array.isArray(body?.scenes)) return keep("The Studio's answer has no scenes list.");

  for (const s of body.skipped ?? []) warn(`Studio skipped ${s.id}: ${s.reason}`);

  const seen = new Set();
  const scenes = [];
  for (const scene of body.scenes) {
    const why = problem(scene) ?? (seen.has(scene.slug) ? "duplicate slug" : null);
    if (why) {
      warn(`Leaving out ${scene?.slug ?? "a scene"}: ${why}`);
      continue;
    }
    seen.add(scene.slug);
    scenes.push(scene);
  }
  scenes.sort((a, b) => a.slug.localeCompare(b.slug));

  // Rewrite only when the scenes changed, so a build doesn't dirty the tree for nothing.
  if (JSON.stringify(scenes) === JSON.stringify(snapshot.scenes)) {
    log(`${scenes.length} scenes, unchanged.`);
    return;
  }
  writeFileSync(SNAPSHOT, JSON.stringify({ generatedAt: body.generatedAt ?? new Date().toISOString(), scenes }, null, 2) + "\n");
  log(`${scenes.length} scenes saved: ${scenes.map((s) => s.slug).join(", ") || "none"}.`);
}

await main();
