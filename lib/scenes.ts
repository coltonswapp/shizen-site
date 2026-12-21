import { SCENE_FILES } from "@/content/scenes";
import takoyakiBooth from "@/content/scenes/takoyaki-booth.json";
import { tokenRomaji } from "@/lib/romaji";
import { rubyParts } from "@/lib/ruby";

// ---- The data contract (one JSON file per scene, from the build brief) ----

export type SceneToken = {
  surface: string;
  reading: string;
  /** Dictionary form, when the surface is conjugated. */
  base?: string;
  pos: string;
  meaning: string;
  start: number;
  end: number;
};

export type SceneLine = {
  id: number;
  speaker: string;
  start: number;
  end: number;
  ja: string;
  en: string;
  tokens: SceneToken[];
};

export type Scene = {
  slug: string;
  title: string;
  place: string;
  level: string;
  situation: string;
  culturalNote?: string | null;
  art: string;
  audio: string;
  grammar: string[];
  lines: SceneLine[];
};

// ---- What the page renders, computed once at build time ----

/** A piece of a line's text: plain (punctuation) or a token, with ruby split off its kana. */
export type Segment =
  | { kind: "text"; text: string }
  | { kind: "token"; index: number; parts: RubyPart[] };

/** `rt` is set only on the kanji part, so 食べたい gets furigana over 食 alone. */
export type RubyPart = { text: string; rt?: string };

export type PreparedToken = SceneToken & { romaji: string };

export type PreparedLine = Omit<SceneLine, "tokens"> & {
  tokens: PreparedToken[];
  segments: Segment[];
  romaji: string;
  speakerIndex: number;
};

export type PreparedScene = Omit<Scene, "lines"> & {
  lines: PreparedLine[];
  speakers: string[];
  duration: number;
};

function segmentLine(line: SceneLine): Segment[] {
  const segments: Segment[] = [];
  let cursor = 0;
  line.tokens.forEach((token, index) => {
    const at = line.ja.indexOf(token.surface, cursor);
    if (at === -1) throw new Error(`Scene line ${line.id}: token "${token.surface}" not found in "${line.ja}"`);
    if (at > cursor) segments.push({ kind: "text", text: line.ja.slice(cursor, at) });
    segments.push({ kind: "token", index, parts: rubyParts(token.surface, token.reading) });
    cursor = at + token.surface.length;
  });
  if (cursor < line.ja.length) segments.push({ kind: "text", text: line.ja.slice(cursor) });
  return segments;
}

function isScene(value: unknown): value is Scene {
  const s = value as Scene;
  return Boolean(s && typeof s.slug === "string" && Array.isArray(s.lines) && s.lines.length > 0);
}

export function prepareScene(scene: Scene): PreparedScene {
  const speakers = [...new Set(scene.lines.map((l) => l.speaker))];
  const lines = scene.lines.map((line) => {
    const tokens = line.tokens.map((t) => ({ ...t, romaji: tokenRomaji(t.reading, t.pos) }));
    return {
      ...line,
      tokens,
      segments: segmentLine(line),
      romaji: tokens.map((t) => t.romaji).join(" "),
      speakerIndex: speakers.indexOf(line.speaker),
    };
  });
  return { ...scene, lines, speakers, duration: lines.at(-1)!.end };
}

const SCENES: Scene[] = SCENE_FILES.map((file) => {
  if (!isScene(file)) throw new Error("A file in content/scenes isn’t a scene (needs slug and lines).");
  if (file.slug === "takoyaki-booth" || file.slug === "festival-day-takoyaki-booth") {
    // The Studio's published takoyaki scene shares the fixture's dialogue.
    // Keep the editorial notes if the export has no grammar or cultural note yet.
    return {
      ...file,
      grammar: file.grammar.length ? file.grammar : takoyakiBooth.grammar,
      culturalNote: file.culturalNote || takoyakiBooth.culturalNote,
    };
  }
  return file;
});

export function listScenes() {
  return SCENES;
}

export function getScene(slug: string) {
  return SCENES.find((s) => s.slug === slug);
}

/** A few other scenes to suggest at the end, same level first. */
export function otherScenes(slug: string, count = 2) {
  const current = getScene(slug);
  return SCENES.filter((s) => s.slug !== slug)
    .sort((a, b) => Number(b.level === current?.level) - Number(a.level === current?.level))
    .slice(0, count);
}

/** The homepage demo plays this scene: its slug from the Studio export, then the fixture's. */
const DEMO_SCENE_SLUGS = ["festival-day-takoyaki-booth", "takoyaki-booth"];

/** The demo scene's page, when it's on the site. */
export function demoScene() {
  for (const slug of DEMO_SCENE_SLUGS) {
    const scene = getScene(slug);
    if (scene) return scene;
  }
}

/** The scene "Try a free scene" opens: the demo scene, else the first one. */
export function featuredScene() {
  return demoScene() ?? SCENES[0];
}

/** First scene for each place tag, for linking place cards. */
export function sceneForPlace(place: string) {
  return SCENES.find((s) => s.place === place);
}
